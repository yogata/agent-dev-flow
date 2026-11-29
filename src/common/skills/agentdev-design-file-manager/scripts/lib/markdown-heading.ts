/**
 * 見出し・節走査の共有 lib（supported lib interface）。
 *
 * 正規所有は agentdev-artifact-validation scripts/lib の markdown-heading.ts であり、
 * 本ファイルは再エクスポートのみを行う。走査規則の複製を本 skill 配下に持たない。
 */

export {
  buildCodeFenceLineMask,
  findHeadingLines,
  findSectionEnd,
  headingMatchesTarget,
  normalizeTargetArea,
} from "../../../agentdev-artifact-validation/scripts/lib/markdown-heading.ts";

export type { HeadingLine } from "../../../agentdev-artifact-validation/scripts/lib/markdown-heading.ts";
