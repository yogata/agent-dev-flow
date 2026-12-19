/**
 * REQ番号採番スクリプト（artifact-contracts Design「Script 所有権と委譲契約」に基づく本 skill 正規所有）。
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
 * I/O:
 *   入力: argv[2] = REQ ディレクトリパス（例: docs/requirements）
 *   出力: stdout に JSON { ok: true, allocated: "REQ-NNN", max: "<10進文字列>" }
 *   エラー: 非ゼロ終了コード + stderr メッセージ
 */

import { join } from "node:path";
import {
  AllocationBlockedError,
  addIssuedNumber,
  assertGitHistoryUsable,
  historyIssuedNumbers,
  listMarkdownFilesStrict,
  pad3Big,
  readFileStrict,
} from "../lib/issued-ids.ts";
import { emitJson, emitError } from "../lib/result.ts";

/** ファイル名 `REQ-<digits>.md`（桁数上限なし）から番号部を取り出す。 */
const REQ_FILE_RE = /^REQ-(\d+)\.md$/;

/** 既存番号のリストから次番号（max+1）を計算する（純粋関数）。空の場合は 1n。 */
export function nextReqNumber(existingNumbers: bigint[]): bigint {
  let max = 0n;
  for (const n of existingNumbers) {
    if (n > max) max = n;
  }
  return max + 1n;
}

/** 番号から `REQ-NNN` 形式の ID（最小幅3桁ゼロ埋め、切詰めなし）を生成する（純粋関数）。 */
export function formatReqId(n: bigint): string {
  return `REQ-${pad3Big(n)}`;
}

/**
 * 現行ファイル群と Git 履歴から既発行 REQ 番号を収集する。
 * ファイル名由来を優先し、ファイル名が形式に合わない場合は frontmatter id 由来。
 * 表記不一致・同一番号競合・読取失敗時は AllocationBlockedError。
 * REQ ディレクトリが存在しない場合は履歴だけを確認する（新規の空の番号空間の候補）。
 */
export function collectIssuedReqNumbers(dir: string): bigint[] {
  const issued = new Map<string, string>();
  const files = listMarkdownFilesStrict(dir);

  for (const filename of files) {
    const fromName = REQ_FILE_RE.exec(filename);
    const content = readFileStrict(join(dir, filename));
    const fromId = extractReqNumberFromContent(content);
    if (fromName && fromName[1]) {
      const nameNumber = BigInt(fromName[1]).toString();
      if (fromId !== null && fromId !== nameNumber) {
        throw new AllocationBlockedError(
          `採番停止: ファイル名 REQ-${nameNumber} と frontmatter id（${fromId}）の番号が不一致（${filename}）`,
        );
      }
      addIssuedNumber(issued, nameNumber, filename);
    } else if (fromId !== null) {
      addIssuedNumber(issued, fromId, filename);
    }
  }

  // Git 履歴（削除・改名・移動済みを含む）。履歴側は現行との重複も既発行として UNION する。
  // 引用・例示は発行と数えない（ファイル名のみ対象）。
  const history = historyIssuedNumbers(dir, REQ_FILE_RE);
  for (const n of history) issued.set(n, issued.get(n) ?? `git-history:${n}`);

  return [...issued.keys()].map((s) => BigInt(s));
}

async function main(): Promise<void> {
  const dir = process.argv[2];
  if (!dir) {
    emitError("Usage: alloc-req-number <req-dir>");
  }

  assertGitHistoryUsable(dir!);
  const numbers = collectIssuedReqNumbers(dir!);

  const next = nextReqNumber(numbers);
  const max = next - 1n;
  emitJson({ ok: true, allocated: formatReqId(next), max: max.toString() });
}

function extractReqNumberFromContent(content: string): string | null {
  // テスト容易性のため frontmatter.ts の関数を直接呼ばず、ここで簡易抽出
  const match = /^---\r?\n([\s\S]*?)\r?\n---/.exec(content);
  if (!match || match[1] === undefined) return null;
  for (const line of match[1].split(/\r?\n/)) {
    const m = /^id:\s*(.*)$/.exec(line);
    if (m && m[1] !== undefined) {
      const id = /^REQ-(\d+)$/.exec(m[1].trim());
      if (id && id[1]) return BigInt(id[1]).toString();
    }
  }
  return null;
}

if (import.meta.main) {
  await main();
}
