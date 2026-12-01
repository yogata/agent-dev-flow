// rules/ir-075.ts — ir-file-size（行数・UTF-8 バイト数の二軸上限・DEC-065 決定5）。
// ルール詳細: docs/designs/integrity/rules/IR-075-ir-file-size.md
// 判定: YAML Frontmatter を含む総行数と UTF-8 実バイト数（末尾の単一改行は行に数えない）。
// SKILL.md と references/ は 250 行または 12,288 バイト、commands/ は 200 行または
// 10,240 バイト。行のみ・バイトのみ・双方の超過を区別して検出し、references/ も検査対象。
// 違反の severity は advisory で報告する（全件是正完了までは正規検査を失敗させない
// 二段階執行の第 1 段階。hard fail 化〔severity: error への切替〕は後続単位で有効化）。

import type {
  IntegrityContext,
  IntegrityRule,
  RuleViolation,
} from "../engine/types.ts";

/** 種別ごとの文書上限（行数と UTF-8 バイト数）。 */
export interface Ir075DocLimit {
  lines: number;
  bytes: number;
}

/** 対象種別。commands 配下 / references 配下 / SKILL.md 本体。 */
export type Ir075TargetKind = "skill" | "references" | "command";

/** 超過区分。行のみ / バイトのみ / 双方。 */
export type Ir075ExcessKind = "lines-only" | "bytes-only" | "both";

export const IR075_SKILL_DOC_LIMIT: Ir075DocLimit = { lines: 250, bytes: 12288 };
export const IR075_COMMAND_DOC_LIMIT: Ir075DocLimit = { lines: 200, bytes: 10240 };

const RULE_ID = "IR-075";

export const IR075_TARGET_GLOBS = [
  "src/common/commands/**/*.md",
  "src/common/skills/*/SKILL.md",
  "src/common/skills/*/references/**/*.md",
] as const;

/**
 * YAML Frontmatter を含む総行数。末尾の単一改行は行として数えない
 * （エディタ表示行数・`wc -l` と一致させる。末尾改行なしの最終行も 1 行として数える）。
 */
export function countFileLines(rawContent: string): number {
  let text = rawContent;
  if (text.endsWith("\n")) text = text.slice(0, -1);
  if (text === "") return 0;
  return text.split("\n").length;
}

/** 対象パスの種別を判定する（commands 配下 / references 配下 / SKILL.md 本体）。 */
export function classifyIr075Target(relPath: string): Ir075TargetKind {
  if (relPath.startsWith("src/common/commands/")) return "command";
  if (relPath.includes("/references/")) return "references";
  return "skill";
}

export function ir075LimitFor(kind: Ir075TargetKind): Ir075DocLimit {
  return kind === "command" ? IR075_COMMAND_DOC_LIMIT : IR075_SKILL_DOC_LIMIT;
}

export function ir075ExcessKind(
  lineCount: number,
  byteCount: number,
  limit: Ir075DocLimit,
): Ir075ExcessKind {
  const linesOver = lineCount > limit.lines;
  const bytesOver = byteCount > limit.bytes;
  if (linesOver && bytesOver) return "both";
  if (linesOver) return "lines-only";
  return "bytes-only";
}

function collectTargets(ctx: IntegrityContext): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const pattern of IR075_TARGET_GLOBS) {
    for (const file of ctx.getFilesByGlob(pattern)) {
      if (seen.has(file.path)) continue;
      seen.add(file.path);
      out.push(file.path);
    }
  }
  return out.sort();
}

export const ir075: IntegrityRule = {
  id: RULE_ID,
  slug: "ir-file-size",
  title: "ir-file-size",
  description:
    "配布コマンド・SKILL.md・references/ の行数と UTF-8 バイト数によるコンテキスト予算超過を機械検査する（frontmatter 込み二軸判定、行のみ・バイトのみの超過も検出、references/ も検査対象）。",
  relatedReqs: ["REQ-125-015", "REQ-125-019"],
  targetGlobs: [...IR075_TARGET_GLOBS],
  globalScan: false,
  severity: "strict",
  check(ctx: IntegrityContext): RuleViolation[] {
    const violations: RuleViolation[] = [];
    for (const relPath of collectTargets(ctx)) {
      const content = ctx.readRaw(relPath);
      if (content === null) continue;
      const kind = classifyIr075Target(relPath);
      const limit = ir075LimitFor(kind);
      const lineCount = countFileLines(content);
      const byteCount = Buffer.byteLength(content, "utf-8");
      if (lineCount <= limit.lines && byteCount <= limit.bytes) continue;
      const excess = ir075ExcessKind(lineCount, byteCount, limit);
      violations.push({
        ruleId: RULE_ID,
        severity: "advisory",
        filePath: relPath,
        message: `file exceeds the context budget (kind: ${kind}, lines: ${lineCount}/${limit.lines}, bytes: ${byteCount}/${limit.bytes}, excess: ${excess})`,
        remediationHint:
          "split into a control-flow skeleton and references/ sub-documents within the per-kind limits (SKILL.md and references/: 250 lines / 12,288 bytes, commands: 200 lines / 10,240 bytes)",
      });
    }
    return violations;
  },
};
