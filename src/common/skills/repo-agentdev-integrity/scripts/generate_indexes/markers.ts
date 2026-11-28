// AUTOGEN マーカー検出とブロック操作（generate_indexes.ts 分割モジュール）。
//
// 自動生成マーカー形式（SC-002 Design、IR-061 準拠）:
//   <!-- AUTOGEN:BEGIN:id=<id> -->
//   ... 自動生成領域 ...
//   <!-- AUTOGEN:END -->
//
// 検出は行全体一致方式（Issue #1771）。説明文中の backtick 囲み（インラインコード）
// marker 文字列を実 marker と誤認しないため、部分一致（line.includes）ではなく
// 行全体が正規マーカー形式に一致するかで判定する。backtick 文脈判定のような
// 部分一致ロジックは併用しない（index-auto-generation.md「AUTOGEN marker 検出契約」）。

import { computeCodeBlockLineMask } from "../../../agentdev-artifact-validation/scripts/lib/markdown-structure.ts";

/** AUTOGEN:BEGIN マーカー行全体一致パターン。id は非空白文字列。 */
const AUTOGEN_BEGIN_LINE_RE = /^\s*<!-- AUTOGEN:BEGIN:id=(\S+) -->\s*\r?$/;
/** AUTOGEN:END マーカー行全体一致パターン。 */
const AUTOGEN_END_LINE_RE = /^\s*<!-- AUTOGEN:END -->\s*\r?$/;

/**
 * 行全体が AUTOGEN:BEGIN マーカー形式（`<!-- AUTOGEN:BEGIN:id=<id> -->`）に一致するか判定する。
 * backtick 囲み等の部分一致は行全体一致判定で自動的に除外される。
 */
export function isAutogenBeginLine(line: string): boolean {
  return AUTOGEN_BEGIN_LINE_RE.test(line);
}

/**
 * 行全体が AUTOGEN:END マーカー形式（`<!-- AUTOGEN:END -->`）に一致するか判定する。
 */
export function isAutogenEndLine(line: string): boolean {
  return AUTOGEN_END_LINE_RE.test(line);
}

/**
 * AUTOGEN:BEGIN マーカー行から id を抽出する。
 * 行全体が BEGIN マーカー形式に一致しない場合は null を返す。
 */
export function extractAutogenBeginId(line: string): string | null {
  const match = line.match(AUTOGEN_BEGIN_LINE_RE);
  return match ? (match[1] ?? null) : null;
}

export interface AutogenBlock {
  id: string;
  /** マーカー開始行から終了行まで（マーカー自身を含む）。 */
  startLine: number;
  endLine: number;
  /** 現在のコードブロック内行配列（マーカー間、マーカー自身は含まず）。 */
  currentBody: string[];
}

export interface AutogenBlockIssue {
  kind: "nested_begin" | "duplicate_id" | "unclosed_begin" | "orphan_end";
  id?: string;
  line: number;
  message: string;
}

/**
 * content 内の AUTOGEN マーカーの構造破損（コードブロック外）を検出する。
 * 入れ子 BEGIN、重複 id、未閉鎖 BEGIN、孤立 END を報告する。
 */
export function findAutogenBlockIssues(content: string): AutogenBlockIssue[] {
  const lines = content.split("\n");
  const codeMask = computeCodeBlockLineMask(lines);
  const issues: AutogenBlockIssue[] = [];
  const seenIds = new Set<string>();
  let openBlock: { id: string; line: number } | null = null;

  for (let i = 0; i < lines.length; i++) {
    if (codeMask[i]) continue;
    const line = lines[i]!;
    const beginId = extractAutogenBeginId(line);
    if (beginId !== null) {
      if (openBlock !== null) {
        issues.push({
          kind: "nested_begin",
          id: beginId,
          line: i + 1,
          message: `nested AUTOGEN:BEGIN (id=${beginId}) inside open block '${openBlock.id}' (started at line ${openBlock.line})`,
        });
      } else {
        if (seenIds.has(beginId)) {
          issues.push({
            kind: "duplicate_id",
            id: beginId,
            line: i + 1,
            message: `duplicate AUTOGEN block id '${beginId}' at line ${i + 1}`,
          });
        }
        seenIds.add(beginId);
        openBlock = { id: beginId, line: i + 1 };
      }
      continue;
    }
    if (isAutogenEndLine(line)) {
      if (openBlock === null) {
        issues.push({
          kind: "orphan_end",
          line: i + 1,
          message: `orphan AUTOGEN:END without matching AUTOGEN:BEGIN at line ${i + 1}`,
        });
      } else {
        openBlock = null;
      }
    }
  }
  if (openBlock !== null) {
    issues.push({
      kind: "unclosed_begin",
      id: openBlock.id,
      line: openBlock.line,
      message: `unclosed AUTOGEN:BEGIN (id=${openBlock.id}) at line ${openBlock.line}`,
    });
  }
  return issues;
}

/**
 * content から AUTOGEN ブロックを検出する（フェンスドコードブロック内は無視する）。
 */
export function findAutogenBlocks(content: string): AutogenBlock[] {
  const lines = content.split("\n");
  const codeMask = computeCodeBlockLineMask(lines);
  const blocks: AutogenBlock[] = [];
  let i = 0;
  while (i < lines.length) {
    if (codeMask[i]) {
      i++;
      continue;
    }
    const line = lines[i]!;
    const beginId = extractAutogenBeginId(line);
    if (beginId !== null) {
      const startLine = i;
      const body: string[] = [];
      let j = i + 1;
      while (j < lines.length && (codeMask[j] || !isAutogenEndLine(lines[j]!))) {
        body.push(lines[j]!.replace(/\r$/, ""));
        j++;
      }
      if (j >= lines.length) {
        i++;
        continue;
      }
      blocks.push({
        id: beginId,
        startLine,
        endLine: j,
        currentBody: body,
      });
      i = j + 1;
    } else {
      i++;
    }
  }
  return blocks;
}

/**
 * 指定 id の AUTOGEN ブロック本文を newBody で置換した content を返す。
 * コードブロック内のマーカーは無視し、人手領域の改行コードを含めてバイト保全する。
 * ブロック未検出時は content を unchanged で返す。
 */
export function replaceAutogenBlock(
  content: string,
  id: string,
  newBody: string[],
): string {
  const eol = content.includes("\r\n") ? "\r\n" : "\n";
  const lines = content.split("\n");
  const codeMask = computeCodeBlockLineMask(lines);
  const out: string[] = [];
  let i = 0;
  let replaced = false;
  while (i < lines.length) {
    const line = lines[i]!;
    if (!codeMask[i] && extractAutogenBeginId(line) === id && !replaced) {
      const lineEol = line.endsWith("\r") ? "\r" : (eol === "\r\n" ? "\r" : "");
      out.push(line);
      for (const bodyLine of newBody) {
        out.push(lineEol ? `${bodyLine}${lineEol}` : bodyLine);
      }
      let j = i + 1;
      while (j < lines.length && (codeMask[j] || !isAutogenEndLine(lines[j]!))) {
        j++;
      }
      if (j < lines.length) {
        out.push(lines[j]!);
        i = j + 1;
        replaced = true;
      } else {
        i = i + 1;
        replaced = true;
      }
    } else {
      out.push(line);
      i++;
    }
  }
  return out.join("\n");
}

// ─── AUTOGEN block ID レジストリ ─────────────────────────────────────────────

// catalog 内の AUTOGEN ブロック ID（レジストリ単一ソース。DEC-065 決定3 により
// rules/index.ts のレジストリから生成する単一ブロック構成へ再編）。
export const CATALOG_BLOCK_ID = "catalog-ir-entries";

// rule-ownership 内の AUTOGEN ブロック ID（IR 別関連マッピング appendix）。
export const RULE_OWNERSHIP_BLOCK_ID = "rule-ownership-ir-crossref";

// req-impact-map 内の AUTOGEN ブロック ID（REQ → 影響する Rule IDs の逆方向対応）。
// IR 文書 frontmatter related_req から導出する（rule-ownership.md
// 「対応表の機械検証への移行（B3-1）」、REQ-047-013）。
export const REQ_IMPACT_MAP_BLOCK_ID = "req-impact-map-req-ir-crossref";

// docs/decisions/README.md 内の AUTOGEN block ID。
// index-auto-generation Design「AUTOGEN block ID 命名パターン」採用 ID 参照例の
// Decision README 系。旧 ADR README（docs/adr/README.md、adr-* block ID 群）は
// DEC-009 で廃止済みであり採用しない。
export const DECISION_BASELINE_COUNT_BLOCK_ID = "decision-baseline-count";
export const DECISION_BASELINE_TABLE_BLOCK_ID = "decision-baseline-table";
export const DECISION_STATUS_ACCEPTED_BLOCK_ID = "decision-status-accepted";
export const DECISION_STATUS_PROPOSED_BLOCK_ID = "decision-status-proposed";
export const DECISION_STATUS_SUPERSEDED_BLOCK_ID =
  "decision-status-superseded";
export const DECISION_STATUS_DEPRECATED_BLOCK_ID =
  "decision-status-deprecated";

// Decision README 関連REQ表（REQ-059-002、REQ-059-003）。
// 混合領域構成: 生成処理は Decision 列と関連REQ列のみ上書きし、
// 「説明」列（人手判断列）は現在の README 内容から抽出して保持する
// （index-auto-generation.md「Decision 関連REQ表の自動生成」）。
export const DECISION_RELATED_REQ_TABLE_BLOCK_ID = "decision-related-req-table";

// docs/requirements/README.md 内の AUTOGEN block ID（AG-009）。
export const REQ_ACTIVE_COUNT_BLOCK_ID = "req-active-count";
export const REQ_ACTIVE_TABLE_BLOCK_ID = "req-active-table";

// docs/README.md「要件」セクション冒頭の件数表明 AUTOGEN ブロック ID（AG-006候補2・Phase E 残）。
export const README_REQ_SUMMARY_COUNT_BLOCK_ID = "readme-req-summary-count";
export const README_REQ_SUMMARY_TABLE_BLOCK_ID = "readme-req-summary-table";

// docs/README.md「## Decision」セクションの Decision 静的表 AUTOGEN block ID
// （index-auto-generation.md「AUTOGEN block ID 命名パターン」採用 ID 参照例）。
export const README_DECISION_SUMMARY_TABLE_BLOCK_ID =
  "readme-decision-summary-table";
