import { test, expect, describe, beforeEach, afterEach } from "bun:test";
import { readFileSync, rmSync, mkdtempSync, mkdirSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { assessFinalization, ARTIFACT_PHASES, FinalizationError } from "../lib/finalization.ts";
import type { ArtifactCoverageRelation } from "../lib/coverage-report.ts";

let root: string;

const DESIGN_ARTIFACT = "docs/designs/plan.md";
const UPSTREAM_REQ = "REQ-900-001";
const UNKNOWN_REQ = "REQ-900-999";
const VERIFICATION_TEST = "tests/plan.test.ts";

function createArtifact(relativePath: string, content = "# plan\n"): string {
  const absolute = join(root, relativePath);
  mkdirSync(join(absolute, ".."), { recursive: true });
  writeFileSync(absolute, content, "utf-8");
  return relativePath;
}

function artifactCoverageJson(relations: ArtifactCoverageRelation[], artifact = DESIGN_ARTIFACT): string {
  return JSON.stringify({ mode: "artifact", artifact, relations });
}

beforeEach(() => {
  root = mkdtempSync(join(tmpdir(), "artifact-semantics-finalization-"));
  // 現行要件行（docs/requirements）と検証根拠、設計成果物を用意する
  mkdirSync(join(root, "docs", "requirements"), { recursive: true });
  writeFileSync(join(root, "docs", "requirements", "REQ-900.md"), `| ${UPSTREAM_REQ} | test line |\n`, "utf-8");
  createArtifact(VERIFICATION_TEST, "// verification evidence\n");
  createArtifact(DESIGN_ARTIFACT);
});

afterEach(() => {
  rmSync(root, { recursive: true, force: true });
});

describe("assessFinalization", () => {
  test("provides structural establishment for a design artifact before implementation exists (REQ-105-006)", () => {
    // 後続工程（実装）の成果物を要求せず、設計工程の成果物の構造的成立を確認できる
    const result = assessFinalization(
      root,
      DESIGN_ARTIFACT,
      "design",
      [UPSTREAM_REQ],
      [VERIFICATION_TEST],
      artifactCoverageJson([{ reqId: UPSTREAM_REQ, role: "design", line: 1 }]),
    );
    expect(result.artifactExists).toBe(true);
    expect(result.roleOwned).toBe(true);
    expect(result.upstreamAlignment.aligned).toEqual([UPSTREAM_REQ]);
    expect(result.verificationEvidence.resolved).toEqual([VERIFICATION_TEST]);
  });

  test("never returns a finalization judgment value (REQ-105-011)", () => {
    // 構造的成立だけでは確定を表さない: 確定を表す判定値（finalized）を返さない
    const established = assessFinalization(
      root,
      DESIGN_ARTIFACT,
      "design",
      [UPSTREAM_REQ],
      [VERIFICATION_TEST],
      artifactCoverageJson([{ reqId: UPSTREAM_REQ, role: "design", line: 1 }]),
    );
    expect(Object.hasOwn(established, "finalized")).toBe(false);
    const incomplete = assessFinalization(root, DESIGN_ARTIFACT, "design", [], [], artifactCoverageJson([]));
    expect(Object.hasOwn(incomplete, "finalized")).toBe(false);
  });

  test("never derives requirement satisfaction from structural establishment (REQ-105-007)", () => {
    // 構造的成立の確認をもって最終的な要求充足済みと判定しない構造保証
    const result = assessFinalization(
      root,
      DESIGN_ARTIFACT,
      "design",
      [UPSTREAM_REQ],
      [VERIFICATION_TEST],
      artifactCoverageJson([{ reqId: UPSTREAM_REQ, role: "design", line: 1 }]),
    );
    expect(result.requirementSatisfaction.status).toBe("not-assessed-by-this-tool");
    expect(result.requirementSatisfaction.reason.length).toBeGreaterThan(0);
  });

  test("does not align upstream when no upstream is requested (fail-closed)", () => {
    const result = assessFinalization(root, DESIGN_ARTIFACT, "design", [], [VERIFICATION_TEST], artifactCoverageJson([]));
    expect(result.upstreamAlignment.aligned).toEqual([]);
  });

  test("does not resolve verification when verification evidence is absent (fail-closed)", () => {
    const result = assessFinalization(root, DESIGN_ARTIFACT, "design", [UPSTREAM_REQ], [], artifactCoverageJson([{ reqId: UPSTREAM_REQ, role: "design", line: 1 }]));
    expect(result.verificationEvidence.resolved).toEqual([]);
    expect(result.verificationEvidence.missing).toEqual([]);
  });

  test("does not align upstream when it references an unknown requirement line", () => {
    const result = assessFinalization(
      root,
      DESIGN_ARTIFACT,
      "design",
      [UNKNOWN_REQ],
      [VERIFICATION_TEST],
      artifactCoverageJson([{ reqId: UNKNOWN_REQ, role: "design", line: 1 }]),
    );
    expect(result.upstreamAlignment.unknownRequirementLines).toEqual([UNKNOWN_REQ]);
    expect(result.upstreamAlignment.aligned).toEqual([]);
  });

  test("does not align upstream when alignment lacks a declared relation", () => {
    // 上流整合の決定的根拠（対応宣言）が無い場合、整合した構造事実を提供しない
    const result = assessFinalization(root, DESIGN_ARTIFACT, "design", [UPSTREAM_REQ], [VERIFICATION_TEST], artifactCoverageJson([]));
    expect(result.upstreamAlignment.undeclaredRelations).toEqual([UPSTREAM_REQ]);
    expect(result.upstreamAlignment.aligned).toEqual([]);
  });

  test("reports a missing artifact as a structural fact", () => {
    const result = assessFinalization(
      root,
      "docs/designs/ghost.md",
      "design",
      [UPSTREAM_REQ],
      [VERIFICATION_TEST],
      artifactCoverageJson([{ reqId: UPSTREAM_REQ, role: "design", line: 1 }], "docs/designs/ghost.md"),
    );
    expect(result.artifactExists).toBe(false);
  });

  test("does not resolve verification evidence missing on disk or not verification-typed", () => {
    const ghost = "tests/ghost.test.ts";
    const notVerification = createArtifact("src/helper.ts");
    const missingType = assessFinalization(root, DESIGN_ARTIFACT, "design", [UPSTREAM_REQ], [ghost], artifactCoverageJson([{ reqId: UPSTREAM_REQ, role: "design", line: 1 }]));
    expect(missingType.verificationEvidence.missing).toEqual([ghost]);

    const wrongType = assessFinalization(root, DESIGN_ARTIFACT, "design", [UPSTREAM_REQ], [notVerification], artifactCoverageJson([{ reqId: UPSTREAM_REQ, role: "design", line: 1 }]));
    expect(wrongType.verificationEvidence.missing).toEqual([notVerification]);
  });

  test("rejects coverage report whose artifact differs from the target (fail-closed)", () => {
    expect(() =>
      assessFinalization(root, DESIGN_ARTIFACT, "design", [UPSTREAM_REQ], [VERIFICATION_TEST], artifactCoverageJson([], "docs/designs/other.md")),
    ).toThrow(FinalizationError);
  });

  test("accepts every artifact role as a phase", () => {
    expect(ARTIFACT_PHASES).toEqual(["requirement", "decision", "design", "implementation", "verification"]);
  });

  test("does not mutate the artifact or repository state when assessing", () => {
    // 判定は確定操作を伴わない: 判定の実行前後で成果物の内容・frontmatter・状態が変化しない
    const before = readFileSync(join(root, DESIGN_ARTIFACT), "utf-8");
    const result = assessFinalization(
      root,
      DESIGN_ARTIFACT,
      "design",
      [UPSTREAM_REQ],
      [VERIFICATION_TEST],
      artifactCoverageJson([{ reqId: UPSTREAM_REQ, role: "design", line: 1 }]),
    );
    expect(result.artifactExists).toBe(true);
    const after = readFileSync(join(root, DESIGN_ARTIFACT), "utf-8");
    expect(after).toBe(before);
  });

  test("returns the same verdict for identical inputs across runs", () => {
    // 判定は既存情報（成果物・coverage 報告・REQ ファイル・検証根拠）のみから決定的に再現する
    const coverage = artifactCoverageJson([{ reqId: UPSTREAM_REQ, role: "design", line: 1 }]);
    const first = assessFinalization(root, DESIGN_ARTIFACT, "design", [UPSTREAM_REQ], [VERIFICATION_TEST], coverage);
    const second = assessFinalization(root, DESIGN_ARTIFACT, "design", [UPSTREAM_REQ], [VERIFICATION_TEST], coverage);
    expect(second).toEqual(first);
  });
});
