/**
 * 組立検査証拠の再開時照合（純粋関数）。
 *
 * Design「組立検査証拠の同一実行内引継ぎ」節の契約に従う:
 * - 同一実行の再開では現在条件を照合し、すべて一致した有効な証拠だけを再利用する
 * - 欠損・不一致なら影響する検査を再実行し、意味判断への影響も再評価する
 * - 影響しない証拠まで一律に破棄しない（invalidates の2区分で影響範囲を区別する）
 * - 欠損・形状不備の証拠は検証済みと扱わない（fail-closed）
 *
 * execution_conditions は旧文・新文のハッシュ、操作、期待件数を含み、
 * target_content_sha256（対象版）と check_scope（位置）と checks_summary（検査結果）と
 * 併せて照合対象とする。stored 側の検査結果が all_ok: false または
 * 欠損・形状不備の証拠は、条件一致でも再利用しない。
 * checks_summary と diff_compact は現在側の生成結果と比較する。
 * executed_at は存在を確認し、生成時刻の相違だけでは証拠を無効化しない。
 */

import { type AssemblyEvidence } from "./assemble-draft-section.ts";

export type AssemblyEvidenceMatch = {
  reusable: boolean;
  mismatch_reasons: string[];
  invalidates: { assembly: boolean; inspection: boolean };
};

const REQUIRED_STORED_FIELDS = [
  "target_file",
  "target_content_sha256",
  "check_scope",
  "execution_conditions",
  "checker",
  "result_affecting_references",
  "checks_summary",
  "diff_compact",
  "executed_at",
] as const;

type ChecksSummary = {
  pre: { count: number; all_ok: boolean };
  post: { count: number; all_ok: boolean };
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function hasRequiredFields(value: Record<string, unknown>): boolean {
  return REQUIRED_STORED_FIELDS.every((field) => value[field] !== undefined);
}

function isChecksSummary(value: unknown): value is ChecksSummary {
  if (!isRecord(value)) return false;
  const pre = value.pre;
  const post = value.post;
  return (
    isRecord(pre) &&
    isRecord(post) &&
    typeof pre.all_ok === "boolean" &&
    typeof post.all_ok === "boolean" &&
    isCount(pre.count, 1) &&
    isCount(post.count, 1)
  );
}

function isCount(value: unknown, minimum: number): value is number {
  return typeof value === "number" && Number.isSafeInteger(value) && value >= minimum;
}

function isHash(value: unknown): value is string {
  return typeof value === "string" && /^[a-f0-9]{64}$/.test(value);
}

function hasEvidenceShape(value: Record<string, unknown>): boolean {
  const scope = value.check_scope;
  const conditions = value.execution_conditions;
  const checker = value.checker;
  const references = value.result_affecting_references;
  const diff = value.diff_compact;
  if (!(typeof value.target_file === "string" && value.target_file.length > 0 &&
    isHash(value.target_content_sha256) &&
    typeof value.executed_at === "string" && Number.isFinite(Date.parse(value.executed_at)) &&
    isRecord(scope) && typeof scope.heading === "string" && scope.heading.length > 0 &&
    isCount(scope.start_line, 1) && isCount(scope.end_line, scope.start_line) &&
    isRecord(conditions) && isHash(conditions.new_text_sha256) &&
    isRecord(checker) && typeof checker.name === "string" && typeof checker.version === "string" &&
    isRecord(checker.settings) && typeof checker.settings.heading_match === "string" &&
    typeof checker.settings.old_text_count_check === "boolean" &&
    isRecord(references) && typeof references.heading_match_rule === "string" && typeof references.scan_scope === "string" &&
    isRecord(diff) && isCount(diff.changed_lines_count, 0) && isCount(diff.added, 0) && isCount(diff.removed, 0))) return false;
  switch (conditions.operation) {
    case "replace": return isHash(conditions.old_text_sha256) && isCount(conditions.expected_old_count, 1);
    case "append": return conditions.old_text_sha256 === null && conditions.expected_old_count === null;
    default: return false;
  }
}

function deepEqual(left: unknown, right: unknown): boolean {
  if (left === right) return true;
  if (Array.isArray(left) && Array.isArray(right)) {
    return left.length === right.length && left.every((item, index) => deepEqual(item, right[index]));
  }
  if (isRecord(left) && isRecord(right)) {
    const leftKeys = Object.keys(left).sort();
    const rightKeys = Object.keys(right).sort();
    if (leftKeys.length !== rightKeys.length) return false;
    if (!leftKeys.every((key, index) => key === rightKeys[index])) return false;
    return leftKeys.every((key) => deepEqual(left[key], right[key]));
  }
  return false;
}

export function matchAssemblyEvidence(stored: unknown, current: AssemblyEvidence): AssemblyEvidenceMatch {
  if (!isRecord(stored) || !hasRequiredFields(stored) || !isRecord(current) || !hasRequiredFields(current)) {
    return {
      reusable: false,
      mismatch_reasons: ["evidence-missing"],
      invalidates: { assembly: true, inspection: true },
    };
  }

  const mismatch_reasons: string[] = [];
  let assembly = false;
  let inspection = false;

  const invalidateAssembly = () => {
    assembly = true;
    inspection = true;
  };

  const storedSummary = stored.checks_summary;
  if (!hasEvidenceShape(stored) || !hasEvidenceShape(current)) {
    mismatch_reasons.push("evidence-malformed");
    invalidateAssembly();
  }
  if (!isChecksSummary(storedSummary)) {
    mismatch_reasons.push("checks_summary-malformed");
    invalidateAssembly();
  } else if (!storedSummary.pre.all_ok || !storedSummary.post.all_ok) {
    if (!storedSummary.pre.all_ok) mismatch_reasons.push("checks_summary:pre");
    if (!storedSummary.post.all_ok) mismatch_reasons.push("checks_summary:post");
    invalidateAssembly();
  }
  if (!isChecksSummary(current.checks_summary) || !current.checks_summary.pre.all_ok || !current.checks_summary.post.all_ok) {
    mismatch_reasons.push("current-checks-invalid");
    invalidateAssembly();
  }

  if (stored.target_file !== current.target_file) {
    mismatch_reasons.push("target_file");
    invalidateAssembly();
  }
  if (stored.target_content_sha256 !== current.target_content_sha256) {
    mismatch_reasons.push("target_content_sha256");
    invalidateAssembly();
  }
  if (!deepEqual(stored.check_scope, current.check_scope)) {
    mismatch_reasons.push("check_scope");
    invalidateAssembly();
  }
  if (!deepEqual(stored.execution_conditions, current.execution_conditions)) {
    mismatch_reasons.push("execution_conditions");
    assembly = true;
  }
  if (!deepEqual(stored.checker, current.checker)) {
    mismatch_reasons.push("checker");
    inspection = true;
  }
  if (!deepEqual(stored.result_affecting_references, current.result_affecting_references)) {
    mismatch_reasons.push("result_affecting_references");
    inspection = true;
  }
  if (isChecksSummary(storedSummary) && !deepEqual(storedSummary, current.checks_summary)) {
    mismatch_reasons.push("checks_summary");
    invalidateAssembly();
  }
  if (!deepEqual(stored.diff_compact, current.diff_compact)) {
    mismatch_reasons.push("diff_compact");
    invalidateAssembly();
  }

  if (mismatch_reasons.length === 0) {
    return { reusable: true, mismatch_reasons: [], invalidates: { assembly: false, inspection: false } };
  }
  return { reusable: false, mismatch_reasons, invalidates: { assembly, inspection } };
}
