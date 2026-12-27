/**
 * IR（Integrity Rule）番号採番スクリプト（採番規約「新規採番」節に基づく本 skill 正規所有）。
 *
 * IR ファイルは frontmatter の id を持たないため、ファイル名（IR-{NNN}-{slug}.md 形式の
 * slug 部に対応した正規表現）の番号を現行ファイル群と Git 履歴（--all、削除・改名・
 * 移動済みを含む）の両方から確認し、採番対象集合（「新規採番」の和集合）の最大番号
 * に 1 を加えた値を採番する。削除済み番号は再発行しない（欠番埋め禁止）。
 * 番号は任意桁数を BigInt で比較する（切詰め・精度落ちなし）。
 * 履歴が不足する場合（Git リポジトリ外、shallow clone、履歴取得失敗）は推測で
 * 採番せず非ゼロ終了で停止する。履歴と現行ファイルが空の新規番号空間は最小番号
 * （1）から採番する。同一番号が異なるファイルで競合する場合は停止する。
 *
 * 本スクリプトは self-contained であり、外部 lib import に依存しない。
 *
 * I/O:
 *   入力: argv[2] = IR ディレクトリパス（例: docs/designs/integrity/rules）
 *   出力: stdout に JSON { ok: true, allocated: "IR-NNN", max: "<10進文字列>" }
 *   エラー: 非ゼロ終了コード + stderr メッセージ
 */

import { spawnSync } from "node:child_process";
import { existsSync, readdirSync, statSync } from "node:fs";
import { basename, dirname, join } from "node:path";

/** IR ファイル名形式 IR-{NNN}-{slug}.md（番号は最小幅3桁・上限なし、slug 部を要求する）。 */
const IR_FILENAME_PATTERN = /^IR-(\d{3,})-[A-Za-z0-9][A-Za-z0-9-]*\.md$/;

/** 採番を確定できない場合の停止エラー（新規発行を行わない）。 */
export class AllocationBlockedError extends Error {}

interface GitResult {
  ok: boolean;
  stdout: string;
  stderr: string;
  /** git 起動失敗・出力バッファ超過等、stderr が空のまま失敗する場合の説明。 */
  error: string | null;
}

function git(args: string[], cwd: string): GitResult {
  const r = spawnSync("git", args, {
    cwd: resolvableCwd(cwd),
    encoding: "utf-8",
    // `git log --all --name-only` の出力は履歴規模に依存して大きくなるため、
    // 既定の 1MB では実リポジトリで ENOBUFS になる。上限超過は履歴取得失敗として
    // 停止し、推測で採番しない。
    maxBuffer: 256 * 1024 * 1024,
  });
  return {
    ok: r.status === 0,
    stdout: r.stdout ?? "",
    stderr: r.stderr ?? "",
    error: r.error ? String(r.error) : null,
  };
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
    throw new AllocationBlockedError(
      `採番停止: Git の状態を確認できない: ${[shallow.error, shallow.stderr.trim()].filter(Boolean).join(" ")}`,
    );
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
 * Git 履歴（--all、削除済み・改名前・移動元を含む）に現れた IR ファイル名の
 * 番号一覧（10進正準文字列の集合）。リポジトリ全体を走査し配置ディレクトリで
 * 絞らない（移動・改名前の履歴欠落を防ぐ）。履歴取得失敗時は停止。
 */
function historyIssuedNumbers(dir: string): Set<string> {
  const log = git(["log", "--all", "--format=", "--name-only", "--no-renames"], dir);
  if (!log.ok) {
    throw new AllocationBlockedError(
      `採番停止: Git 履歴を取得できない（履歴を取得してから再実行すること）: ${[log.error, log.stderr.trim()].filter(Boolean).join(" ")}`,
    );
  }
  const numbers = new Set<string>();
  for (const line of log.stdout.split("\n")) {
    const m = IR_FILENAME_PATTERN.exec(basename(line.trim()));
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
export function nextIrNumber(existingNumbers: bigint[]): bigint {
  let max = 0n;
  for (const n of existingNumbers) {
    if (n > max) max = n;
  }
  return max + 1n;
}

/** 番号から `IR-NNN` 形式の ID（最小幅3桁ゼロ埋め、切詰めなし）を生成する（純粋関数）。 */
export function formatIrId(n: bigint): string {
  return `IR-${n.toString().padStart(3, "0")}`;
}

/**
 * 現行ファイル群と Git 履歴から既発行 IR 番号を収集する。
 * IR ファイルは frontmatter の id を持たないためファイル名のみを根拠とし、
 * ファイル名形式に合わない .md は採番対象外とする。読取失敗・同一番号競合時は停止。
 */
export function collectIssuedIrNumbers(dir: string): bigint[] {
  const issued = new Map<string, string>();

  for (const filename of listMarkdownFilesStrict(dir)) {
    const m = IR_FILENAME_PATTERN.exec(filename);
    if (m && m[1]) {
      addIssuedNumber(issued, BigInt(m[1]).toString(), filename);
    }
  }

  // Git 履歴（削除・改名・移動済みを含む）。履歴側は現行との重複も既発行として UNION する。
  const history = historyIssuedNumbers(dir);
  for (const n of history) issued.set(n, issued.get(n) ?? `git-history:${n}`);

  return [...issued.keys()].map((s) => BigInt(s));
}

async function main(): Promise<void> {
  const dir = process.argv[2];
  if (!dir) {
    emitError("Usage: alloc-ir-number <ir-dir>");
  }

  assertGitHistoryUsable(dir!);
  const numbers = collectIssuedIrNumbers(dir!);

  const next = nextIrNumber(numbers);
  const max = next - 1n;
  emitJson({ ok: true, allocated: formatIrId(next), max: max.toString() });
}

if (import.meta.main) {
  await main();
}
