/**
 * 複合ID（要件行ID）採番スクリプト（artifact-contracts Design「Script 所有権と委譲契約」に基づく本 skill 正規所有）。
 *
 * 親 REQ の現行表記（親ファイル名の番号部）をそのまま前置し、行番号は現行本文と
 * Git 履歴（--all -p、削除行を含む）に現れた同一親の行 ID から最大 + 1 を採番する。
 * 削除行の番号は再発行しない（欠番埋め禁止）。本文の引用・例示のうち履歴 diff に
 * 現れた同一親の行 ID も発行済みとして数える（履歴欠落の再発行を防ぐため）。
 * 親ファイル名の桁表記は変更しない（3桁親を4桁へ組み直さない）。
 * 番号は任意桁数を BigInt で比較する（切詰め・精度落ちなし）。
 * 履歴が不足する場合、親ファイルが読めない場合、親番号指定が不正な場合は
 * 推測で採番せず非ゼロ終了で停止する。
 *
 * I/O:
 *   入力: argv[2] = 対象 REQ ファイルパス、argv[3] = 親 REQ 番号（省略可。省略時はファイル名から）
 *   出力: stdout に JSON { ok: true, allocated: "REQ-<親表記>-MMM", req: "<親表記>", max: "<10進文字列>" }
 *   エラー: 非ゼロ終了コード + stderr メッセージ
 */

import {
  AllocationBlockedError,
  assertGitHistoryUsable,
  historyContentIds,
  pad3Big,
  readFileStrict,
} from "../lib/issued-ids.ts";
import { emitJson, emitError } from "../lib/result.ts";
import { basename, dirname } from "node:path";
import { spawnSync } from "node:child_process";

/** 本文・履歴から複合ID（REQ-<digits>-<digits>、桁数上限なし）を抽出する正規表現。 */
const COMPOSITE_ID_RE = /(?<![\w-])REQ-(\d+)-(\d+)(?![\w-])/g;

/** 親 REQ ファイル名 `REQ-<digits>.md` から番号部（表記を保持する文字列）を取り出す。 */
const REQ_FILE_RE = /^REQ-(\d+)\.md$/;

/** 既存の行番号リストから次の行番号（max+1）を計算する（純粋関数）。空の場合は 1n。 */
export function nextRowNumber(existingRows: bigint[]): bigint {
  let max = 0n;
  for (const n of existingRows) {
    if (n > max) max = n;
  }
  return max + 1n;
}

/** 親の現行表記（番号部文字列）と行番号から複合IDを生成する（純粋関数）。 */
export function formatCompositeId(reqSegment: string, row: bigint): string {
  return `REQ-${reqSegment}-${pad3Big(row)}`;
}

/**
 * 本文から複合IDを全て抽出する（純粋関数）。前置一致と後続数字の非消費により
 * 部分一致を防ぐ。重複除去は行わない（重複は整合性チェックの対象）。
 */
export function extractAllCompositeIds(content: string): string[] {
  const ids: string[] = [];
  const re = new RegExp(COMPOSITE_ID_RE.source, COMPOSITE_ID_RE.flags);
  let m: RegExpExecArray | null;
  while ((m = re.exec(content)) !== null) {
    if (m[0]) ids.push(m[0]);
  }
  return ids;
}

/** 複合IDを親番号部・行番号部（10進正準文字列）に分解する（純粋関数）。未整形式は null。 */
export function parseCompositeId(id: string): { req: string; row: string } | null {
  const m = /^REQ-(\d+)-(\d+)$/.exec(id);
  if (!m || !m[1] || !m[2]) return null;
  return { req: BigInt(m[1]).toString(), row: BigInt(m[2]).toString() };
}

/** repo ルートを解決する（解決できない場合は null）。 */
function gitRepoRoot(cwd: string): string | null {
  const r = spawnSync("git", ["rev-parse", "--show-toplevel"], { cwd, encoding: "utf-8" });
  return r.status === 0 && r.stdout ? r.stdout.trim() : null;
}

/**
 * 現行本文と Git 履歴から、親番号（数値比較）に一致する既発行行番号を収集する。
 * 履歴取得失敗時は AllocationBlockedError。
 */
export function collectIssuedRowNumbers(parentFilePath: string, parentNumber: bigint): bigint[] {
  const content = readFileStrict(parentFilePath);
  const ids = extractAllCompositeIds(content);
  // Git 履歴（削除行を含む）。対象親ファイルの実内容のみを発行と数える。
  const root = gitRepoRoot(dirname(parentFilePath));
  if (root === null) {
    throw new AllocationBlockedError("採番停止: Git リポジトリ内ではなく履歴を確認できない");
  }
  const historyIds = historyContentIds(root, parentFilePath, COMPOSITE_ID_RE);

  const rows = new Set<string>();
  for (const id of [...ids, ...historyIds]) {
    const parsed = parseCompositeId(id);
    if (parsed === null) continue;
    if (BigInt(parsed.req) === parentNumber) rows.add(parsed.row);
  }
  return [...rows].map((s) => BigInt(s));
}

async function main(): Promise<void> {
  const filePath = process.argv[2];
  if (!filePath) {
    emitError("Usage: alloc-composite-id <req-file-path> [req-number]");
  }

  assertGitHistoryUsable(dirname(filePath!));

  // 親の現行表記は親ファイル名の番号部から採る（組み直さない）
  const fromName = REQ_FILE_RE.exec(basename(filePath!));
  if (!fromName || !fromName[1]) {
    emitError(`採番停止: 親 REQ ファイル名が REQ-<digits>.md 形式でない: ${basename(filePath!)}`);
  }
  const reqSegment = fromName![1]!;

  const explicit = process.argv[3];
  if (explicit !== undefined) {
    if (!/^\d+$/.test(explicit)) {
      emitError(`採番停止: 不正な親番号指定（数字のみを指定すること）: ${explicit}`);
    }
    if (BigInt(explicit) !== BigInt(reqSegment)) {
      emitError(`採番停止: 指定親番号 ${explicit} が親ファイル REQ-${reqSegment} と不一致`);
    }
  }

  const parentNumber = BigInt(reqSegment);
  const rows = collectIssuedRowNumbers(filePath!, parentNumber);

  const next = nextRowNumber(rows);
  const max = next - 1n;
  emitJson({
    ok: true,
    allocated: formatCompositeId(reqSegment, next),
    req: reqSegment,
    max: max.toString(),
  });
}

if (import.meta.main) {
  await main();
}
