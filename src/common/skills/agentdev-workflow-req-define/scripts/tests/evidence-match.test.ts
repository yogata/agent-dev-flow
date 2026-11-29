import { describe, expect, test } from "bun:test";
import { createHash } from "node:crypto";
import { ASSEMBLY_CHECKER, assembleDraftSection, type AssemblyEvidence } from "../src/assemble-draft-section.ts";
import { matchAssemblyEvidence } from "../src/evidence-match.ts";

const original = "# Doc\n\n## Target\n\nold phrase\nkeep this\n\n## Other\nuntouched\n";

function runReplace(): AssemblyEvidence {
  const result = assembleDraftSection({
    operation: "replace",
    target_file: "doc.md",
    target_area: "## Target",
    old_text: "old phrase",
    new_text: "new phrase",
  }, original, "2026-01-01T00:00:00.000Z");
  if (!result.ok) throw new Error("expected success");
  return result.evidence;
}

describe("matchAssemblyEvidence", () => {
  test("reuses a fully matching evidence without invalidating anything", () => {
    const evidence = runReplace();
    const match = matchAssemblyEvidence(structuredClone(evidence), evidence);

    expect(match.reusable).toBe(true);
    expect(match.mismatch_reasons).toEqual([]);
    expect(match.invalidates.assembly).toBe(false);
    expect(match.invalidates.inspection).toBe(false);
  });

  test("treats missing evidence as not verified", () => {
    for (const stored of [null, undefined, {}, "string"]) {
      const match = matchAssemblyEvidence(stored, runReplace());
      expect(match.reusable).toBe(false);
      expect(match.mismatch_reasons).toContain("evidence-missing");
      expect(match.invalidates.assembly).toBe(true);
      expect(match.invalidates.inspection).toBe(true);
    }
  });

  test("treats changed source content as invalidating assembly and inspection", () => {
    const evidence = runReplace();
    const changed = { ...evidence, target_content_sha256: "0".repeat(64) };
    const match = matchAssemblyEvidence(changed, evidence);

    expect(match.reusable).toBe(false);
    expect(match.mismatch_reasons).toContain("target_content_sha256");
    expect(match.invalidates.assembly).toBe(true);
    expect(match.invalidates.inspection).toBe(true);
  });

  test("treats changed edit conditions as invalidating assembly", () => {
    const evidence = runReplace();
    const changed = {
      ...evidence,
      execution_conditions: { ...evidence.execution_conditions, expected_old_count: 2 },
    };
    const match = matchAssemblyEvidence(changed, evidence);

    expect(match.reusable).toBe(false);
    expect(match.mismatch_reasons).toContain("execution_conditions");
    expect(match.invalidates.assembly).toBe(true);
  });

  test("treats a checker version change as invalidating inspection only", () => {
    const evidence = runReplace();
    const changed = { ...evidence, checker: { ...evidence.checker, version: "9.9.9" } };
    const match = matchAssemblyEvidence(changed, evidence);

    expect(match.reusable).toBe(false);
    expect(match.mismatch_reasons).toContain("checker");
    expect(match.invalidates.assembly).toBe(false);
    expect(match.invalidates.inspection).toBe(true);
  });

  test("treats changed result-affecting references as invalidating inspection only", () => {
    const evidence = runReplace();
    const changed = {
      ...evidence,
      result_affecting_references: { ...evidence.result_affecting_references, scan_scope: "whole document" },
    };
    const match = matchAssemblyEvidence(changed, evidence);

    expect(match.reusable).toBe(false);
    expect(match.mismatch_reasons).toContain("result_affecting_references");
    expect(match.invalidates.assembly).toBe(false);
    expect(match.invalidates.inspection).toBe(true);
  });

  test("treats changed check scope as invalidating assembly and inspection", () => {
    const evidence = runReplace();
    const changed = { ...evidence, check_scope: { ...evidence.check_scope, end_line: evidence.check_scope.end_line + 5 } };
    const match = matchAssemblyEvidence(changed, evidence);

    expect(match.reusable).toBe(false);
    expect(match.mismatch_reasons).toContain("check_scope");
    expect(match.invalidates.assembly).toBe(true);
    expect(match.invalidates.inspection).toBe(true);
  });

  test("ignores timestamp changes when execution conditions and results match", () => {
    const evidence = runReplace();
    const stale = { ...evidence, executed_at: "1999-01-01T00:00:00.000Z" };
    const match = matchAssemblyEvidence(stale, evidence);

    expect(match.reusable).toBe(true);
  });

  test("treats a stored evidence without checks_summary as not verified", () => {
    const evidence = runReplace();
    const { checks_summary: _removed, ...withoutSummary } = evidence;
    const match = matchAssemblyEvidence(withoutSummary, evidence);

    expect(match.reusable).toBe(false);
    expect(match.mismatch_reasons).toContain("evidence-missing");
    expect(match.invalidates.assembly).toBe(true);
    expect(match.invalidates.inspection).toBe(true);
  });

  test("treats a malformed checks_summary as not reusable (fail-closed)", () => {
    const evidence = runReplace();
    const malformed = {
      ...evidence,
      checks_summary: { ...evidence.checks_summary, pre: { count: 2, all_ok: "yes" } },
    };
    const match = matchAssemblyEvidence(malformed, evidence);

    expect(match.reusable).toBe(false);
    expect(match.mismatch_reasons).toContain("checks_summary-malformed");
    expect(match.invalidates.assembly).toBe(true);
    expect(match.invalidates.inspection).toBe(true);
  });

  test("never reuses a stored evidence whose pre-check failed (all_ok: false)", () => {
    const evidence = runReplace();
    const failed = {
      ...evidence,
      checks_summary: { ...evidence.checks_summary, pre: { count: evidence.checks_summary.pre.count, all_ok: false } },
    };
    const match = matchAssemblyEvidence(failed, evidence);

    expect(match.reusable).toBe(false);
    expect(match.mismatch_reasons).toContain("checks_summary:pre");
    expect(match.invalidates.assembly).toBe(true);
    expect(match.invalidates.inspection).toBe(true);
  });

  test("never reuses a stored evidence whose post-check failed (all_ok: false)", () => {
    const evidence = runReplace();
    const failed = {
      ...evidence,
      checks_summary: { ...evidence.checks_summary, post: { count: evidence.checks_summary.post.count, all_ok: false } },
    };
    const match = matchAssemblyEvidence(failed, evidence);

    expect(match.reusable).toBe(false);
    expect(match.mismatch_reasons).toContain("checks_summary:post");
    expect(match.invalidates.assembly).toBe(true);
    expect(match.invalidates.inspection).toBe(true);
  });

  test("treats a changed check-result summary as invalidating assembly and inspection", () => {
    const evidence = runReplace();
    const changed = {
      ...evidence,
      checks_summary: { ...evidence.checks_summary, post: { count: evidence.checks_summary.post.count + 1, all_ok: true } },
    };
    const match = matchAssemblyEvidence(changed, evidence);

    expect(match.reusable).toBe(false);
    expect(match.mismatch_reasons).toContain("checks_summary");
    expect(match.invalidates.assembly).toBe(true);
    expect(match.invalidates.inspection).toBe(true);
  });

  test("treats changed old-text and new-text hashes as invalidating assembly", () => {
    const evidence = runReplace();
    const changedOld = {
      ...evidence,
      execution_conditions: { ...evidence.execution_conditions, old_text_sha256: "1".repeat(64) },
    };
    const matchOld = matchAssemblyEvidence(changedOld, evidence);
    expect(matchOld.reusable).toBe(false);
    expect(matchOld.mismatch_reasons).toContain("execution_conditions");
    expect(matchOld.invalidates.assembly).toBe(true);

    const changedNew = {
      ...evidence,
      execution_conditions: { ...evidence.execution_conditions, new_text_sha256: "2".repeat(64) },
    };
    const matchNew = matchAssemblyEvidence(changedNew, evidence);
    expect(matchNew.reusable).toBe(false);
    expect(matchNew.mismatch_reasons).toContain("execution_conditions");
    expect(matchNew.invalidates.assembly).toBe(true);
  });

  test("records the old-text, new-text, position, expected count, and check results in the evidence", () => {
    const evidence = runReplace();

    expect(evidence.execution_conditions.old_text_sha256).toBe(createHash("sha256").update("old phrase").digest("hex"));
    expect(evidence.execution_conditions.new_text_sha256).toBe(createHash("sha256").update("new phrase").digest("hex"));
    expect(evidence.execution_conditions.expected_old_count).toBe(1);
    expect(evidence.target_content_sha256).toBe(createHash("sha256").update(original).digest("hex"));
    expect(evidence.check_scope).toEqual({ heading: "## Target", start_line: 3, end_line: 7 });
    expect(evidence.checks_summary.pre.all_ok).toBe(true);
    expect(evidence.checks_summary.post.all_ok).toBe(true);
  });

  test("matches the shipped checker identity", () => {
    expect(ASSEMBLY_CHECKER.settings.heading_match).toBe("exact-after-normalization");
  });

  test.each(["target_file", "target_content_sha256", "check_scope", "execution_conditions", "checker", "result_affecting_references", "checks_summary", "diff_compact", "executed_at"])("rejects missing %s even when both inputs have the same omission", (field) => {
    const evidence = { ...runReplace() };
    Reflect.deleteProperty(evidence, field);
    expect(matchAssemblyEvidence(evidence, evidence).reusable).toBe(false);
  });

  test.each(["operation", "old_text_sha256", "new_text_sha256", "expected_old_count"])("rejects missing execution condition %s on both sides", (field) => {
    const evidence = structuredClone(runReplace());
    Reflect.deleteProperty(evidence.execution_conditions, field);
    expect(matchAssemblyEvidence(evidence, evidence).reusable).toBe(false);
  });

  test.each([0, -1, 1.5, NaN, Infinity])("rejects invalid check count %s on both sides", (count) => {
    const evidence = runReplace();
    evidence.checks_summary.pre.count = count;
    expect(matchAssemblyEvidence(evidence, evidence).reusable).toBe(false);
  });

  test("rejects an altered diff summary", () => {
    const evidence = runReplace();
    const changed = { ...evidence, diff_compact: { ...evidence.diff_compact, added: 42 } };
    expect(matchAssemblyEvidence(changed, evidence).reusable).toBe(false);
  });

  test.each(["heading", "start_line", "end_line"])("rejects missing scope %s on both sides", (field) => {
    const evidence = structuredClone(runReplace());
    Reflect.deleteProperty(evidence.check_scope, field);
    expect(matchAssemblyEvidence(evidence, evidence).reusable).toBe(false);
  });

  test("rejects evidence for a different target file", () => {
    const evidence = runReplace();
    expect(matchAssemblyEvidence({ ...evidence, target_file: "other.md" }, evidence).reusable).toBe(false);
  });

  test("rejects evidence for a different operation", () => {
    const evidence = runReplace();
    const changed = { ...evidence, execution_conditions: { ...evidence.execution_conditions, operation: "append", old_text_sha256: null, expected_old_count: null } };
    expect(matchAssemblyEvidence(changed, evidence).reusable).toBe(false);
  });

  test("reuses matching append evidence with null old-text conditions", () => {
    const result = assembleDraftSection({ operation: "append", target_file: "doc.md", anchor: "Target", content: "item" }, original);
    if (!result.ok) throw new Error(result.reason);
    expect(matchAssemblyEvidence(structuredClone(result.evidence), result.evidence).reusable).toBe(true);
  });
});
