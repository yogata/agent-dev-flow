// rules/ir-067.ts — referenced-req-row-existence。
// ルール詳細: docs/designs/integrity/rules/IR-067-referenced-req-row-existence.md

import type {
  IntegrityContext,
  IntegrityRule,
  RuleViolation,
} from "../engine/types.ts";
import {
  buildAutogenLineMask,
  computeCodeBlockLineMask,
  extractTableFirstCell,
  isInsideCodeSpan,
  stripHtmlComments,
} from "../../agentdev-artifact-validation/scripts/lib/markdown-structure.ts";

export const REQ_ROW_ID_RE = /(?<!v2:)(?<![\w-])REQ-(\d+)-(\d+)(?![\w-])/g;

export { buildAutogenLineMask };

/** 1つの REQ ファイルの行配列から実定義の要件行 ID のみを収集する。 */
export function collectReqRowDefsFromLines(
  lines: readonly string[],
  parentReqNum?: number,
): Set<string> {
  const rows = new Set<string>();
  const codeMask = computeCodeBlockLineMask(lines);
  const autogenMask = buildAutogenLineMask(lines);
  const strippedLines = stripHtmlComments(lines, codeMask);

  for (let i = 0; i < strippedLines.length; i++) {
    if (codeMask[i] || autogenMask[i]) continue;
    const firstCell = extractTableFirstCell(strippedLines[i] ?? "");
    if (!firstCell) continue;
    const m = /^(REQ-(\d+)-(\d+))$/.exec(firstCell);
    if (!m || !m[1] || !m[2]) continue;
    if (parentReqNum !== undefined && Number(m[2]) !== parentReqNum) continue;
    rows.add(m[1]);
  }
  return rows;
}

/** docs/requirements の REQ テーブル行（先頭定義欄のみ）から行 ID 集合を構築する。 */
export function buildReqRowIndex(ctx: IntegrityContext): Set<string> {
  const rows = new Set<string>();
  for (const file of ctx.getFilesByGlob("docs/requirements/**/*.md")) {
    const fileName = file.path.split("/").pop() ?? "";
    const fnMatch = /^REQ-(\d+)\.md$/.exec(fileName);
    if (!fnMatch || !fnMatch[1]) continue;
    const parentReqNum = Number(fnMatch[1]);
    for (const id of collectReqRowDefsFromLines(file.lines, parentReqNum)) {
      rows.add(id);
    }
  }
  return rows;
}

/** 階層 REQ 行ID が旧4桁番号帯（v2 歴史帯）かを判定する。 */
export function isV2HistoricalReqRowId(id: string): boolean {
  const m = /^REQ-(\d+)-\d+$/.exec(id);
  if (!m) return false;
  return m[1]!.length === 4 && Number(m[1]) < 141;
}

const TARGET_GLOBS = [
  "docs/designs/**/*.md",
  "docs/requirements/*.md",
  "docs/decisions/*.md",
  "docs/guides/*.md",
  "src/common/**/*.md",
  "src/common/**/*.yaml",
  ".agentdev/extensions/**/*.md",
  ".agentdev/extensions/**/*.yaml",
] as const;

const EXCLUDES = [
  "docs/reports/",
  "src/common/commands/agentdev/templates/",
];

function isTemplatePath(relPath: string): boolean {
  return (
    relPath.startsWith("src/common/commands/agentdev/templates/") ||
    /^src\/common\/skills\/[^/]+\/templates\//.test(relPath) ||
    /(^|\/)_template\.md$/.test(relPath)
  );
}

function isIntegrityRuleDescriptionFile(relPath: string): boolean {
  return /docs\/designs\/integrity\/rules\/IR-\d+/.test(relPath);
}

export const ir067: IntegrityRule = {
  id: "IR-067",
  slug: "referenced-req-row-existence",
  title: "referenced-req-row-existence",
  description:
    "docs 本文が引用する階層 REQ 行 ID（REQ-NNN-NNN）の実在性を検査しファントム引用を検出する。",
  relatedReqs: ["REQ-010-069", "REQ-010-065", "REQ-010-068"],
  targetGlobs: [
    "docs/**/*.md",
    "src/common/**/*.md",
    "src/common/**/*.yaml",
    ".agentdev/extensions/**",
    "README.md",
  ],
  globalScan: true,
  severity: "strict",
  check(ctx: IntegrityContext): RuleViolation[] {
    const violations: RuleViolation[] = [];
    const rowIndex = buildReqRowIndex(ctx);

    const seen = new Set<string>();
    const targets: string[] = [];
    for (const glob of TARGET_GLOBS) {
      for (const file of ctx.getFilesByGlob(glob)) {
        if (seen.has(file.path)) continue;
        seen.add(file.path);
        targets.push(file.path);
      }
    }
    for (const single of ["README.md", "docs/README.md"]) {
      const file = ctx.readFile(single);
      if (file !== null && !seen.has(single)) {
        seen.add(single);
        targets.push(single);
      }
    }

    for (const targetPath of targets) {
      if (EXCLUDES.some((p) => targetPath.startsWith(p))) continue;
      if (isTemplatePath(targetPath)) continue;
      if (isIntegrityRuleDescriptionFile(targetPath)) continue;
      const file = ctx.readFile(targetPath);
      if (file === null) continue;
      const codeMask = computeCodeBlockLineMask(file.lines);
      const autogenMask = buildAutogenLineMask(file.lines);
      const effectiveLines = stripHtmlComments(file.lines, codeMask, {
        preserveComment: (c) => /^<!--\s*ADF-COVERS\b/.test(c),
      });
      const reportedOnLine = new Set<string>();
      for (let i = 0; i < effectiveLines.length; i++) {
        if (codeMask[i] || autogenMask[i]) continue;
        const line = effectiveLines[i] ?? "";
        REQ_ROW_ID_RE.lastIndex = 0;
        let m: RegExpExecArray | null;
        while ((m = REQ_ROW_ID_RE.exec(line)) !== null) {
          if (isInsideCodeSpan(line, m.index ?? 0)) continue;
          const id = m[0];
          if (isV2HistoricalReqRowId(id)) continue;
          const dedupeKey = `${i}:${id}`;
          if (reportedOnLine.has(dedupeKey)) continue;
          reportedOnLine.add(dedupeKey);
          if (rowIndex.has(id)) continue;
          const reqPartNumber = Number(m[1]);
          violations.push({
            ruleId: "IR-067",
            severity: "error",
            filePath: targetPath,
            line: i + 1,
            message: `Phantom REQ row citation '${id}' is referenced but no requirement row exists (REQ-010-069, IR-067)`,
            remediationHint: `${id} must exist as a requirement row in docs/requirements/REQ-${String(reqPartNumber).padStart(3, "0")}.md`,
          });
        }
      }
    }
    return violations;
  },
};
