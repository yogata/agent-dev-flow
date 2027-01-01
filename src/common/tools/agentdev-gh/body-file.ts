// agentdev-gh Custom Tool の本文ファイル入出力と sha256 照合。
//
// Design「本文のファイル入出力と sha256 照合」節の実装本体:
//   - 本文ファイルの読み取り（UTF-8〔BOM なし〕のテキストとして厳密に復号する。
//     不在・読取不能・BOM あり・不正なバイト列は副作用の発生前に invalid-input）
//   - パスの境界（解決結果が作業ツリーのルート配下、またはメイン repo root 配下の
//     `.agentdev/tmp/` のいずれかにある場合にのみ受理。判定はシンボリックリンクと
//     ジャンクションを解決した実パスで行い、Windows では大文字小文字を区別しない。
//     領域外・解決不能は path-unresolvable。オペレーティングシステムの一時領域は
//     許可しない。プロセスのカレントディレクトリには依存しない）
//   - 改行正規化（CRLF を LF へ置換し、末尾の改行を除去する）後の sha256 照合。
//     正規化の規則は本文を扱う 7 操作で同一とする
//   - 文字列本文（4 create 操作の body）の一時ファイル書込みと削除（メイン
//     repo root 配下の .agentdev/tmp/ へ UTF-8〔BOM なし〕で書込み、操作の
//     終了時に Tool が削除する）
//   - 読取操作の出力先への本文書込み（改行を LF に正規化して UTF-8〔BOM なし〕で
//     保存。出力ファイルは Tool が自動削除せず、回収は呼出側の責務）
//
// 本文ファイルの読み取りは engine が行い、GitHub 版・Local 版の runner とホスト接続
// 領域の adapter は読み取り済みの本文を受け取る。パスの解決を runner や配布物が担わない。

import * as crypto from "node:crypto";
import * as fs from "node:fs";
import * as path from "node:path";
import { defaultCloseAcceptanceIo, resolveMainRepoRoot, type CloseAcceptanceIo } from "./close-acceptance.ts";

/** 本文を扱う 7 操作で同一の改行正規化（CRLF を LF へ置換し、末尾の改行を除去する）。 */
export function normalizeVerificationBody(v: string): string {
  return v.replace(/\r\n/g, "\n").replace(/\n+$/, "");
}

/** 読取操作の出力用の改行正規化（CRLF を LF へ置換。末尾の改行は保持する）。 */
export function normalizeLf(v: string): string {
  return v.replace(/\r\n/g, "\n");
}

/** 正規化済みテキストの sha256（16 進・小文字）。 */
export function sha256Hex(text: string): string {
  return crypto.createHash("sha256").update(text, "utf8").digest("hex");
}

/** 送信本文の照合値（正規化後の本文の sha256。16 進・小文字）。 */
export function verificationSha256(body: string): string {
  return sha256Hex(normalizeVerificationBody(body));
}

/** パス境界判定と本文ファイル読み取りに注入する実行コンテキスト。 */
export interface BodyPathContext {
  /** Tool の実行コンテキストが示す作業ツリーのルート（絶対パス。相対パス解決の基準）。 */
  readonly cwd: string;
  /** メイン repo root 解決に使う I/O（省略時は既定の node + git 実装）。 */
  readonly closeAcceptanceIo?: CloseAcceptanceIo;
}

/** パス境界と本文ファイル読み取りの構造化失敗（invalid-input または path-unresolvable）。 */
export type BodyPathFailure = {
  readonly kind: "invalid-input" | "path-unresolvable";
  readonly retryable: boolean;
  readonly detail: string;
};

/** comment_list の出力先ディレクトリ解決の構造化失敗（存在確認を含む）。 */
export type BodyOutDirFailure = {
  readonly kind: "path-unresolvable" | "operation-failed";
  readonly detail: string;
};

function failure(kind: "invalid-input" | "path-unresolvable", detail: string): BodyPathFailure {
  return { kind, retryable: kind === "invalid-input", detail };
}

function normalizePathCase(p: string): string {
  return process.platform === "win32" ? p.toLowerCase() : p;
}

/** child が root 配下（root 自身を含む）にあるか。Windows では大文字小文字を区別しない。 */
function isWithin(childReal: string, rootReal: string): boolean {
  const child = normalizePathCase(childReal);
  const root = normalizePathCase(rootReal);
  if (child === root) return true;
  return child.startsWith(root.endsWith(path.sep) ? root : root + path.sep);
}

/**
 * 許可ルートの実パス一覧を解決する。(1) 作業ツリーのルート（実在前提）、
 * (2) メイン repo root 配下の `.agentdev/tmp/`（ディレクトリが実在する場合のみ）。
 * メイン repo root の解決規則は issue_close の終了前提の判定記録の保存場所と同一
 * （git-common-dir 導出。worktree 内の cwd からもメイン repo root 側へ解決する）。
 */
function resolveAllowedRoots(context: BodyPathContext): { ok: true; roots: string[] } | { ok: false; detail: string } {
  const cwd = context.cwd;
  if (typeof cwd !== "string" || cwd.length === 0 || !path.isAbsolute(cwd)) {
    return { ok: false, detail: "the worktree root of the execution context must be an absolute path" };
  }
  const worktreeReal = realPathOrNull(cwd);
  if (worktreeReal === null) {
    return { ok: false, detail: `the worktree root could not be resolved as a real path: ${cwd}` };
  }
  const roots = [worktreeReal];
  const io = context.closeAcceptanceIo ?? defaultCloseAcceptanceIo();
  const mainRoot = resolveMainRepoRoot(io, cwd);
  if (mainRoot.ok) {
    const tmpArea = path.join(mainRoot.root, ".agentdev", "tmp");
    const tmpReal = realPathOrNull(tmpArea);
    if (tmpReal !== null) {
      roots.push(tmpReal);
    }
  }
  return { ok: true, roots };
}

/** 存在する対象の実パス（シンボリックリンク・ジャンクション解決）。存在しない等は null。 */
function realPathOrNull(p: string): string | null {
  try {
    return fs.realpathSync(p);
  } catch {
    return null;
  }
}

/**
 * 対象が実在するかと種別を確認する。実在しない場合は null を返す。
 * ディレクトリは「本文ファイルとして読み取れない」対象として dir を返す。
 */
function statTarget(absolute: string): { exists: true; kind: "file" | "dir" } | { exists: false } {
  let st: fs.Stats;
  try {
    st = fs.statSync(absolute);
  } catch {
    return { exists: false };
  }
  return { exists: true, kind: st.isDirectory() ? "dir" : "file" };
}

/**
 * 対象パスの領域判定。存在する対象は実パスで判定する。存在しない対象（読取操作の
 * 出力先の新規作成等）は、実在する最も深い祖先の実パスへ残りの経路を連結して判定する。
 */
function resolveRealPathForBoundary(absolute: string): string | null {
  const direct = realPathOrNull(absolute);
  if (direct !== null) return direct;
  let dir = path.dirname(absolute);
  let tail = path.basename(absolute);
  for (;;) {
    const ancestor = realPathOrNull(dir);
    if (ancestor !== null) {
      return path.join(ancestor, tail);
    }
    const parent = path.dirname(dir);
    if (parent === dir) return null;
    tail = path.join(path.basename(dir), tail);
    dir = parent;
  }
}

function boundaryReject(absolute: string): BodyPathFailure {
  return failure(
    "path-unresolvable",
    `the path resolves outside the allowed areas: ${absolute} ` +
      `(allowed: the worktree root of the execution context, or ${path.join(".agentdev", "tmp")} under the main repo root)`,
  );
}

/**
 * body_file（本文ファイルの読み取り元）の解決。パス境界判定と UTF-8〔BOM なし〕の
 * 厳密読み取りを行う。不在・読取不能・BOM あり・不正なバイト列は invalid-input、
 * 領域外・解決不能は path-unresolvable として副作用の発生前に拒否する。
 * 復号は不正なバイト列を検出する方式で行い、検出されずに置き換えられた文字を
 * 本文として送らない。
 */
export function readBodyFile(
  requestedPath: string,
  context: BodyPathContext,
): { ok: true; body: string; absolutePath: string } | { ok: false; failure: BodyPathFailure } {
  const absolute = path.resolve(context.cwd, requestedPath);
  const stat = statTarget(absolute);
  if (!stat.exists) {
    return {
      ok: false,
      failure: failure("invalid-input", `the body file does not exist: ${absolute}`),
    };
  }
  if (stat.kind === "dir") {
    return {
      ok: false,
      failure: failure("invalid-input", `the body file is a directory and cannot be read as text: ${absolute}`),
    };
  }
  const allowed = resolveAllowedRoots(context);
  if (!allowed.ok) {
    return { ok: false, failure: failure("path-unresolvable", allowed.detail) };
  }
  const targetReal = realPathOrNull(absolute);
  if (targetReal === null) {
    return {
      ok: false,
      failure: failure("path-unresolvable", `the body file path could not be resolved as a real path: ${absolute}`),
    };
  }
  if (!allowed.roots.some((root) => isWithin(targetReal, root))) {
    return { ok: false, failure: boundaryReject(absolute) };
  }
  let bytes: Buffer;
  try {
    bytes = fs.readFileSync(absolute);
  } catch (e) {
    return {
      ok: false,
      failure: failure(
        "invalid-input",
        `the body file could not be read: ${absolute} (${e instanceof Error ? e.message : String(e)})`,
      ),
    };
  }
  if (bytes.length >= 3 && bytes[0] === 0xef && bytes[1] === 0xbb && bytes[2] === 0xbf) {
    return {
      ok: false,
      failure: failure("invalid-input", `the body file must be UTF-8 without a BOM: ${absolute}`),
    };
  }
  let text: string;
  try {
    text = new TextDecoder("utf-8", { fatal: true }).decode(bytes);
  } catch (e) {
    return {
      ok: false,
      failure: failure(
        "invalid-input",
        `the body file is not strictly decodable as UTF-8 (invalid byte sequence): ${absolute} ` +
          `(${e instanceof Error ? e.message : String(e)})`,
      ),
    };
  }
  return { ok: true, body: text, absolutePath: absolute };
}

/**
 * 文字列本文（4 create 操作の body）の一時ファイルの書込み。engine が文字列
 * 本文の要求を解決する際、メイン repo root 配下の `.agentdev/tmp/` へ
 * UTF-8〔BOM なし〕で書き込む（一時ディレクトリが無い場合は作成する）。
 * メイン repo root の解決規則は resolveAllowedRoots と同一
 * （git-common-dir 導出。worktree 内の cwd からもメイン repo root 側へ解決する）。
 * 解決不能・書込み不能は副作用の発生前に path-unresolvable として拒否する。
 * 戻り値は操作の終了時に削除すべき一時ファイルの絶対パス（削除は engine の
 * finally が deleteBodyTempFile で担う）。ファイル名は呼出ごとに一意とする。
 */
export function writeBodyTempFile(
  body: string,
  context: BodyPathContext,
): { ok: true; absolutePath: string } | { ok: false; detail: string } {
  const io = context.closeAcceptanceIo ?? defaultCloseAcceptanceIo();
  const mainRoot = resolveMainRepoRoot(io, context.cwd);
  if (!mainRoot.ok) {
    return { ok: false, detail: `the string body temp file location could not be resolved: ${mainRoot.detail}` };
  }
  const tempDir = path.join(mainRoot.root, ".agentdev", "tmp");
  const absolutePath = path.join(tempDir, `gh-body-${crypto.randomUUID()}.md`);
  try {
    fs.mkdirSync(tempDir, { recursive: true });
    fs.writeFileSync(absolutePath, body, "utf8");
  } catch (e) {
    return {
      ok: false,
      detail: `the string body temp file could not be written: ${absolutePath} ` +
        `(${e instanceof Error ? e.message : String(e)})`,
    };
  }
  return { ok: true, absolutePath };
}

/**
 * 文字列本文の一時ファイルの削除（操作の終了時のクリーンアップ）。削除に失敗した
 * 場合（既に存在しない等）も操作の結果を変えない（クリーンアップのベストエフォート）。
 */
export function deleteBodyTempFile(absolutePath: string): void {
  try {
    fs.rmSync(absolutePath, { force: true });
  } catch {
    // 削除失敗は握りつぶしではなく、上記契約のとおり操作の結果に影響させない
    // クリーンアップとして無視する（失敗時に報告先の結果形状が存在しない）。
  }
}

/**
 * 読取操作の出力先（body_out_file）の領域判定。出力先は実在しないことが通常のため、
 * 実在する最も深い祖先の実パスへ残りの経路を連結して領域判定する。領域内の場合は
 * 絶対化したパスを返す（成功結果の「出力先のパス」は書込みに使用するこの値）。
 */
export function resolveBodyOutFile(
  requestedPath: string,
  context: BodyPathContext,
): { ok: true; absolutePath: string } | { ok: false; failure: BodyPathFailure } {
  const absolute = path.resolve(context.cwd, requestedPath);
  const allowed = resolveAllowedRoots(context);
  if (!allowed.ok) {
    return { ok: false, failure: failure("path-unresolvable", allowed.detail) };
  }
  const stat = statTarget(absolute);
  if (stat.exists && stat.kind === "dir") {
    return {
      ok: false,
      failure: failure("path-unresolvable", `the output path is a directory: ${absolute}`),
    };
  }
  const targetReal = resolveRealPathForBoundary(absolute);
  if (targetReal === null) {
    return {
      ok: false,
      failure: failure("path-unresolvable", `the output path could not be resolved as a real path: ${absolute}`),
    };
  }
  if (!allowed.roots.some((root) => isWithin(targetReal, root))) {
    return { ok: false, failure: boundaryReject(absolute) };
  }
  return { ok: true, absolutePath: absolute };
}

/**
 * comment_list の出力先ディレクトリ（body_out_dir）の解決。パス境界判定の後、
 * 存在確認を行う。存在しない場合は operation-failed（ディレクトリを作成しない）、
 * 存在するがディレクトリでない場合は operation-failed（書込みが成立しない）とする。
 * 領域外・解決不能は副作用の発生前に path-unresolvable として拒否する。
 * 戻り値は書込みに使用する絶対パス。
 */
export function resolveBodyOutDir(
  requestedPath: string,
  context: BodyPathContext,
): { ok: true; absolutePath: string } | { ok: false; failure: BodyOutDirFailure } {
  const absolute = path.resolve(context.cwd, requestedPath);
  const allowed = resolveAllowedRoots(context);
  if (!allowed.ok) {
    return { ok: false, failure: { kind: "path-unresolvable", detail: allowed.detail } };
  }
  const targetReal = resolveRealPathForBoundary(absolute);
  if (targetReal === null) {
    return {
      ok: false,
      failure: {
        kind: "path-unresolvable",
        detail: `the output directory path could not be resolved as a real path: ${absolute}`,
      },
    };
  }
  if (!allowed.roots.some((root) => isWithin(targetReal, root))) {
    return {
      ok: false,
      failure: {
        kind: "path-unresolvable",
        detail: boundaryReject(absolute).detail,
      },
    };
  }
  const stat = statTarget(absolute);
  if (!stat.exists) {
    return {
      ok: false,
      failure: {
        kind: "operation-failed",
        detail: `the output directory does not exist: ${absolute}`,
      },
    };
  }
  if (stat.kind !== "dir") {
    return {
      ok: false,
      failure: {
        kind: "operation-failed",
        detail: `the output directory is not a directory: ${absolute}`,
      },
    };
  }
  return { ok: true, absolutePath: absolute };
}

/**
 * 読取操作の出力先への本文書込み。改行を LF に正規化して UTF-8〔BOM なし〕で保存する。
 * 出力ファイルは操作ごとの Tool による自動削除の対象とせず、回収は呼出側の責務である。
 * 書込みに失敗した場合は呼出側（engine）が operation-failed として分類する
 * （外部への副作用は発生していない）。
 */
export function writeBodyOutFile(
  absolutePath: string,
  body: string,
): { ok: true; sha256: string } | { ok: false; detail: string } {
  const content = normalizeLf(body);
  try {
    fs.mkdirSync(path.dirname(absolutePath), { recursive: true });
    fs.writeFileSync(absolutePath, content, "utf8");
  } catch (e) {
    return {
      ok: false,
      detail: `the output body file could not be written: ${absolutePath} ` +
        `(${e instanceof Error ? e.message : String(e)})`,
    };
  }
  return { ok: true, sha256: sha256Hex(content) };
}
