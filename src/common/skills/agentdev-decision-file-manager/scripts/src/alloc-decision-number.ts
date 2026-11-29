/**
 * Decision番号採番スクリプト（「Script 所有権と委譲契約」に基づく本 skill 正規所有。req-file-manager 配下から移管済み）。
 *
 * 既発行番号を現行ファイル群と Git 履歴（--all、削除・改名・移動済みを含む）の
 * 両方から確認し、採番対象集合（numbering-policy「新規採番」の和集合）の最大番号
 * に 1 を加えた値を採番する。削除済み番号は再発行しない（欠番埋め禁止）。
 * 番号は任意桁数を BigInt で比較する（切詰め・精度落ちなし）。
 * 履歴が不足する場合（Git リポジトリ外、shallow clone、履歴取得失敗）は推測で
 * 採番せず非ゼロ終了で停止する。履歴と現行ファイルが空の新規番号空間は最小番号
 * （1）から採番する。ファイル名と frontmatter id の番号が数値として一致しない
 * 場合、同一番号が異なるファイルで競合する場合は停止する。
 *
 * 本スクリプトは self-contained であり、外部 lib import に依存しない
 * （artifact-contracts Design「Script 所有権と委譲契約」準拠、兄弟 skill の lib 直接参照禁止）。
 *
 * I/O:
 *   入力: argv[2] = Decision ディレクトリパス（例: docs/decisions）
 *   出力: stdout に JSON { ok: true, allocated: "DEC-NNN", max: "<10進文字列>" }
 *   エラー: 非ゼロ終了コード + stderr メッセージ
 */

import { spawnSync } from "node:child_process";
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { basename, dirname, join } from "node:path";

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
function assertGitHistoryUsable(dir: string): void {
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

/** stdout に JSON を出力する（argv/stdin → stdout JSON 契約）。 */
function emitJson(value: unknown): void {
  process.stdout.write(JSON.stringify(value, null, 2) + "\n");
}

/** stderr にエラーを出力し非ゼロ終了コードで終了する。 */
function emitError(message: string, code = 1): never {
  process.stderr.write(message + "\n");
  process.exit(code);
}

/**
 * 指定ディレクトリ直下の `.md` ファイル名一覧（非再帰）。
 * ディレクトリが存在しない場合だけ空配列（新規の空の番号空間の候補）。
 * 存在するのに列挙できない場合は停止する（取得不能と空を区別する）。
 */
function listMarkdownFilesStrict(dir: string): string[] {
  try {
    const entries = readdirSync(dir, { withFileTypes: true });
    return entries
      .filter((e) => e.isFile() && e.name.endsWith(".md"))
      .map((e) => e.name);
  } catch (e) {
    if ((e as NodeJS.ErrnoException).code === "ENOENT") return [];
    throw new AllocationBlockedError(`採番停止: ディレクトリを読み取れない: ${dir}`);
  }
}

/**
 * Git 履歴（--all、削除済み・改名前・移動元を含む）に現れた `DEC-<digits>.md` の
 * 番号一覧（10進正準文字列の集合）。リポジトリ全体を走査し配置ディレクトリで
 * 絞らない（移動・改名前の履歴欠落を防ぐ）。履歴取得失敗時は停止。
 */
function historyIssuedNumbers(dir: string): Set<string> {
  const log = git(["log", "--all", "--format=", "--name-only", "--no-renames"], dir);
  if (!log.ok) {
    throw new AllocationBlockedError(`採番停止: Git 履歴を取得できない（履歴を取得してから再実行すること）: ${log.stderr.trim()}`);
  }
  const numbers = new Set<string>();
  for (const line of log.stdout.split("\n")) {
    const m = /^DEC-(\d{3,})\.md$/.exec(basename(line.trim()));
    if (m && m[1]) numbers.add(BigInt(m[1]).toString());
  }
  return numbers;
}

/** 既発行番号集合に番号を追加する。同じ番号が異なるファイル由来で重複したら競合として停止する。 */
function addIssuedNumber(issued: Map<string, string>, number: string, source: string): void {
  const prev = issued.get(number);
  if (prev !== undefined && prev !== source) {
    throw new AllocationBlockedError(
      `採番停止: 同一番号の競合（${prev} と ${source}）があり正しい現行定義を確定できない`,
    );
  }
  issued.set(number, source);
}

/** 既存番号のリストから次番号（max+1）を計算する（純粋関数）。空の場合は 1n。 */
export function nextDecisionNumber(existingNumbers: bigint[]): bigint {
  let max = 0n;
  for (const n of existingNumbers) {
    if (n > max) max = n;
  }
  return max + 1n;
}

/** 番号から `DEC-NNN` 形式の ID（最小幅3桁ゼロ埋め、切詰めなし）を生成する（純粋関数）。 */
export function formatDecisionId(n: bigint): string {
  return `DEC-${n.toString().padStart(3, "0")}`;
}

/**
 * 現行ファイル群と Git 履歴から既発行 DEC 番号を収集する。
 * ファイル名由来を優先し、ファイル名が形式に合わない場合は frontmatter id 由来。
 * 表記不一致・同一番号競合・読取失敗時は停止。
 */
export function collectIssuedDecisionNumbers(dir: string): bigint[] {
  const issued = new Map<string, string>();
  const files = listMarkdownFilesStrict(dir);

  for (const filename of files) {
    const fromName = /^DEC-(\d{3,})\.md$/.exec(filename);
    const content = readFileSyncStrict(join(dir, filename));
    const fromId = extractDecisionNumberFromContent(content);
    if (fromName && fromName[1]) {
      const nameNumber = BigInt(fromName[1]).toString();
      if (fromId !== null && fromId !== nameNumber) {
        throw new AllocationBlockedError(
          `採番停止: ファイル名 DEC-${nameNumber} と frontmatter id（${fromId}）の番号が不一致（${filename}）`,
        );
      }
      addIssuedNumber(issued, nameNumber, filename);
    } else if (fromId !== null) {
      addIssuedNumber(issued, fromId, filename);
    }
  }

  // Git 履歴（削除・改名・移動済みを含む）。履歴側は現行との重複も既発行として UNION する。
  // 引用・例示は発行と数えない（ファイル名のみ対象）。
  const history = historyIssuedNumbers(dir);
  for (const n of history) issued.set(n, issued.get(n) ?? `git-history:${n}`);

  return [...issued.keys()].map((s) => BigInt(s));
}

/** ファイル内容を読む。読取失敗は停止（取得不能と空を区別する）。 */
function readFileSyncStrict(path: string): string {
  try {
    return readFileSync(path, "utf-8");
  } catch {
    throw new AllocationBlockedError(`採番停止: ファイルを読み取れない: ${path}`);
  }
}

async function main(): Promise<void> {
  const dir = process.argv[2];
  if (!dir) {
    emitError("Usage: alloc-decision-number <decision-dir>");
  }

  assertGitHistoryUsable(dir!);
  const numbers = collectIssuedDecisionNumbers(dir!);

  const next = nextDecisionNumber(numbers);
  const max = next - 1n;
  emitJson({ ok: true, allocated: formatDecisionId(next), max: max.toString() });
}

function extractDecisionNumberFromContent(content: string): string | null {
  const match = /^---\r?\n([\s\S]*?)\r?\n---/.exec(content);
  if (!match || match[1] === undefined) return null;
  for (const line of match[1].split(/\r?\n/)) {
    const m = /^id:\s*(.*)$/.exec(line);
    if (m && m[1] !== undefined) {
      const id = /^DEC-(\d{3,})$/.exec(m[1].trim());
      if (id && id[1]) return BigInt(id[1]).toString();
    }
  }
  return null;
}

if (import.meta.main) {
  await main();
}
