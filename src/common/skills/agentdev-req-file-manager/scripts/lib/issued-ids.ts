/**
 * 既発行識別子の収集と採番停止判定（REQ 採番用。本 skill 正規所有）。
 *
 * numbering-policy「新規採番」に基づき、採番対象集合を現行実定義の番号と
 * 到達可能な Git 履歴（`git log --all` 相当。reflog 不使用）で使用されたことの
 * ある番号の和集合とする。履歴が取得できない環境（Git リポジトリ外、shallow
 * clone、履歴取得失敗）は推測で採番せず AllocationBlockedError で停止する。
 * 番号は任意桁数を BigInt で比較する（切詰め・精度落ちなし）。
 * 本ファイルは REQ 採番スクリプトの正規所有下にあり、Decision 採番スクリプト
 * （self-contained 規定）は同機構を自スクリプト内で保有する。
 */

import { spawnSync } from "node:child_process";
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { basename, dirname } from "node:path";

/** 採番を確定できない場合の停止エラー（新規発行を行わない）。 */
export class AllocationBlockedError extends Error {}

interface GitResult {
  ok: boolean;
  stdout: string;
  stderr: string;
}

function git(args: string[], cwd: string): GitResult {
  const r = spawnSync("git", args, { cwd: resolvableCwd(cwd), encoding: "utf-8" });
  return { ok: r.status === 0, stdout: r.stdout ?? "", stderr: r.stderr ?? "" };
}

/** git 実行用の cwd を解決する（対象が存在しない・ディレクトリでない場合は最も近い既存のディレクトリ）。 */
function resolvableCwd(dir: string): string {
  let cur = dir;
  for (let i = 0; i < 64; i++) {
    if (existsSync(cur) && statSync(cur).isDirectory()) return cur;
    const parent = dirname(cur);
    if (parent === cur) break;
    cur = parent;
  }
  return process.cwd();
}

/**
 * 採番の前提として Git 履歴が確認可能であることを検査する。
 * 履歴の取得不能（リポジトリ外）と履歴の不完全（shallow clone）は停止対象。
 * コミット不在（履歴が空）は取得可能な空の履歴であり停止対象にしない。
 */
export function assertGitHistoryUsable(dir: string): void {
  const top = git(["rev-parse", "--show-toplevel"], dir);
  if (!top.ok) {
    throw new AllocationBlockedError(
      `採番停止: ${dir} は Git リポジトリ内ではなく履歴を確認できない（既発行番号の非再利用を保証できない）`,
    );
  }
  const shallow = git(["rev-parse", "--is-shallow-repository"], dir);
  if (!shallow.ok) {
    throw new AllocationBlockedError(`採番停止: Git の状態を確認できない: ${shallow.stderr.trim()}`);
  }
  if (shallow.stdout.trim() === "true") {
    throw new AllocationBlockedError(
      "採番停止: shallow clone であり履歴が不足している（完全な履歴を取得してから再実行すること）",
    );
  }
}

/**
 * Git 履歴（--all、削除済み・改名前・移動元を含む）に現れた、指定正規表現に一致する
 * ファイル名の番号部一覧を返す（10進正準化した文字列の集合）。リポジトリ全体を走査し
 * 配置ディレクトリで絞らない（移動・改名前の履歴欠落を防ぐ）。履歴コマンドが失敗した
 * 場合は AllocationBlockedError。
 */
export function historyIssuedNumbers(dir: string, filenameRe: RegExp): Set<string> {
  const log = git(["log", "--all", "--format=", "--name-only", "--no-renames"], dir);
  if (!log.ok) {
    throw new AllocationBlockedError(`採番停止: Git 履歴を取得できない（履歴を取得してから再実行すること）: ${log.stderr.trim()}`);
  }
  const numbers = new Set<string>();
  for (const line of log.stdout.split("\n")) {
    const m = filenameRe.exec(basename(line.trim()));
    if (m && m[1]) numbers.add(BigInt(m[1]).toString());
  }
  return numbers;
}

/**
 * Git 履歴（--all、-p、削除行を含む）から、指定ファイルの過去・現在の内容に
 * 現れた識別子（正規表現の第1・第2グループを番号部とする）を返す。
 * 引用・例示を含む全出現を返すため、呼び出し側で定義か参照かを判別すること。
 */
export function historyContentIds(repoRoot: string, filePath: string, idRe: RegExp): string[] {
  const rel = relativeIfInside(repoRoot, filePath) ?? filePath;
  const log = git(["log", "--all", "-p", "--format=", "--", rel], repoRoot);
  if (!log.ok) {
    throw new AllocationBlockedError(`採番停止: Git 履歴を取得できない（履歴を取得してから再実行すること）: ${log.stderr.trim()}`);
  }
  const ids: string[] = [];
  let m: RegExpExecArray | null;
  const re = new RegExp(idRe.source, idRe.flags.includes("g") ? idRe.flags : idRe.flags + "g");
  while ((m = re.exec(log.stdout)) !== null) {
    if (m[0]) ids.push(m[0]);
  }
  return ids;
}

/** repoRoot 内のパスを相対化する（外なら null）。 */
function relativeIfInside(repoRoot: string, filePath: string): string | null {
  const rel = spawnSync("git", ["ls-files", "--full-name", filePath], { cwd: repoRoot, encoding: "utf-8" });
  const out = (rel.stdout ?? "").trim();
  return rel.status === 0 && out ? out : null;
}

/** 3桁以上の最小幅ゼロ埋め（切詰めなし）。 */
export function pad3Big(n: bigint): string {
  return n.toString().padStart(3, "0");
}

/**
 * ディレクトリ直下の `.md` ファイル一覧（非再帰）。
 * ディレクトリが存在しない場合だけ空配列とする（新規の空の番号空間の候補）。
 * 存在するのに列挙できない場合は AllocationBlockedError（取得不能と空を区別する）。
 */
export function listMarkdownFilesStrict(dir: string): string[] {
  try {
    const entries = readdirSync(dir, { withFileTypes: true });
    return entries.filter((e) => e.isFile() && e.name.endsWith(".md")).map((e) => e.name);
  } catch (e) {
    if ((e as NodeJS.ErrnoException).code === "ENOENT") return [];
    throw new AllocationBlockedError(`採番停止: ディレクトリを読み取れない: ${dir}`);
  }
}

/** ファイル内容を読む。読取失敗は AllocationBlockedError。 */
export function readFileStrict(path: string): string {
  try {
    return readFileSync(path, "utf-8");
  } catch {
    throw new AllocationBlockedError(`採番停止: ファイルを読み取れない: ${path}`);
  }
}

/** 既発行番号集合に番号を追加する。同じ番号が異なるファイル由来で重複したら競合として停止する。 */
export function addIssuedNumber(issued: Map<string, string>, number: string, source: string): void {
  const prev = issued.get(number);
  if (prev !== undefined && prev !== source) {
    throw new AllocationBlockedError(
      `採番停止: 同一番号の競合（${prev} と ${source}）があり正しい現行定義を確定できない`,
    );
  }
  issued.set(number, source);
}
