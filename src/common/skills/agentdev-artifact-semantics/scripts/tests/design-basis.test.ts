import { test, expect, describe, beforeEach, afterEach } from "bun:test";
import { mkdtempSync, mkdirSync, writeFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { assessDesignBasis } from "../lib/design-basis.ts";
import { resolveBasis } from "../../../agentdev-adopted-conventions/scripts/lib/resolve.ts";
import type { SchemaIssue } from "../../../agentdev-adopted-conventions/scripts/lib/schema.ts";
import type { RequirementCoverageRelation } from "../lib/coverage-report.ts";

let root: string;

const REQ = "REQ-900-001";

const ADOPTED_SCRIPTS = fileURLToPath(
  new URL("../../agentdev-adopted-conventions/scripts", new URL("..", import.meta.url)),
);

function adoptedDeclarationYaml(artifacts: readonly { path: string }[]): string {
  return [
    "version: adopted-conventions-v1",
    'adoptedAt: "2026-10-10"',
    "processes:",
    "  - id: design",
    "    requires: []",
    "requiredArtifacts:",
    ...artifacts.map((a) => `  - process: design\n    path: ${a.path}`),
    "exclusions: []",
    "",
  ].join("\n");
}

function writeAdoptedDeclaration(yaml: string): void {
  mkdirSync(join(root, ".agentdev"), { recursive: true });
  writeFileSync(join(root, ".agentdev", "adopted-conventions.yaml"), yaml, "utf-8");
}

function resolveBasisViaCli(): Record<string, unknown> {
  const spawned = Bun.spawnSync([process.execPath, "src/resolve.ts", "--root", root], {
    cwd: ADOPTED_SCRIPTS,
    stdout: "pipe",
    stderr: "pipe",
  });
  expect(spawned.exitCode).toBe(0);
  return JSON.parse(spawned.stdout.toString()) as Record<string, unknown>;
}

function createArtifact(relativePath: string): string {
  const absolute = join(root, relativePath);
  mkdirSync(join(absolute, ".."), { recursive: true });
  writeFileSync(absolute, `# basis artifact\n`, "utf-8");
  return relativePath;
}

function coverageJson(relations: RequirementCoverageRelation[]): string {
  return JSON.stringify({ mode: "requirement", reqId: REQ, relations });
}

beforeEach(() => {
  root = mkdtempSync(join(tmpdir(), "artifact-semantics-basis-"));
  mkdirSync(join(root, "docs", "requirements"), { recursive: true });
  writeFileSync(join(root, "docs", "requirements", "REQ-900.md"), `| ${REQ} | test line |\n`, "utf-8");
});

afterEach(() => {
  rmSync(root, { recursive: true, force: true });
});

describe("単一の有効規約解決の消費（独自の解決経路を持たない）", () => {
  test("採用宣言あり: 解決器の公開操作（resolve CLI）と同じ basis を投影する", () => {
    writeAdoptedDeclaration(adoptedDeclarationYaml([{ path: "docs/designs/required.md" }]));
    const assessment = assessDesignBasis(root, coverageJson([]));
    const resolverOutput = resolveBasisViaCli();
    expect(assessment.basis).toBe("adopted");
    expect(resolverOutput["basis"]).toBe(assessment.basis);
    expect(resolveBasis(root).basis).toBe(assessment.basis);
  });

  test("採用宣言なし: 移行期デフォルト接続（transition-default）を投影し、現に実効している運用を機械事実として反映する", () => {
    const assessment = assessDesignBasis(root, coverageJson([]));
    expect(assessment.basis).toBe("transition-default");
    expect(resolveBasis(root).basis).toBe("transition-default");
    expect(assessment.independentDesignRequired).toBe(true);
    expect(assessment.alternativeDesignBasisAllowed).toBe(true);
  });

  test("読取不能（YAML 不正）: 判断留保（unresolvable）を返し、移行期デフォルトへ降格せず構造的な判定も下さない", () => {
    writeAdoptedDeclaration("version: [この行は YAML として不正");
    const assessment = assessDesignBasis(root, coverageJson([{ role: "design", file: "docs/designs/x.md", line: 1 }]));
    expect(assessment.basis).toBe("unresolvable");
    expect(assessment.reason).toBeDefined();
    expect(assessment.independentDesignDeclarations).toEqual([]);
    expect(assessment.alternativeDesignDeclarations).toEqual([]);
    expect(assessment.designValidity).toBe("not-evaluated-by-this-tool");
  });

  test("schema 不適合（循環）: 判断留保（unresolvable）を返し、検査結果を証拠として出力する", () => {
    writeAdoptedDeclaration([
      "version: adopted-conventions-v1",
      'adoptedAt: "2026-10-10"',
      "processes:",
      "  - id: a",
      "    requires: [b]",
      "  - id: b",
      "    requires: [a]",
      "requiredArtifacts: []",
      "exclusions: []",
      "",
    ].join("\n"));
    const assessment = assessDesignBasis(root, coverageJson([]));
    expect(assessment.basis).toBe("unresolvable");
    expect(assessment.issues?.some((i) => (i as SchemaIssue).detail?.includes("循環"))).toBe(true);
  });
});

describe("解決結果に基づく機械事実と構造的事実", () => {
  test("counts an existing independent design document declaration as basis evidence (REQ-105-002)", () => {
    const artifact = createArtifact(join("docs", "designs", "basis.md"));
    const result = assessDesignBasis(root, coverageJson([{ role: "design", file: artifact, line: 7 }]));
    expect(result.missingReason).toBeUndefined();
    expect(result.independentDesignDeclarations).toEqual([{ file: artifact, line: 7 }]);
  });

  test("counts an alternative artifact declaration under the migration default (REQ-105-002)", () => {
    // 独立 Design 文書がないことだけを理由に設計責務を未成立としない:
    // 採用規約（移行期デフォルト）が認める適切な成果物からの設計根拠宣言を根拠に数える
    const basisArtifact = createArtifact(join("docs", "knowledge", "basis-note.md"));
    const result = assessDesignBasis(root, coverageJson([{ role: "design", file: basisArtifact, line: 3 }]));
    expect(result.missingReason).toBeUndefined();
    expect(result.alternativeDesignDeclarations).toEqual([{ file: basisArtifact, line: 3 }]);
  });

  test("detects missing design basis when no declaration exists (REQ-105-003)", () => {
    const result = assessDesignBasis(root, coverageJson([]));
    expect(result.missingReason).toBe("no-design-basis-declaration");
    expect(result.independentDesignRequired).toBe(true);
  });

  test("does not count a declaration whose referenced artifact does not exist (REQ-105-004)", () => {
    // 対応宣言の存在だけを根拠に合格にしない: 参照先成果物が実在しない宣言は根拠に数えない
    const missingArtifact = join("docs", "designs", "ghost.md");
    const result = assessDesignBasis(root, coverageJson([{ role: "design", file: missingArtifact, line: 1 }]));
    expect(result.missingReason).toBe("declared-artifact-not-found");
    expect(result.unresolvedDeclarations).toEqual([{ file: missingArtifact, line: 1 }]);
  });

  test("does not count an alternative declaration the adopted conventions do not recognize", () => {
    // 独立設計書のみを必須成果物として採用した場合、代替成果物を認めない採用では欠落を見逃さない
    writeAdoptedDeclaration(adoptedDeclarationYaml([{ path: "docs/designs/required.md" }]));
    createArtifact(join("docs", "designs", "required.md"));
    const basisArtifact = createArtifact(join("docs", "knowledge", "basis-note.md"));
    const result = assessDesignBasis(root, coverageJson([{ role: "design", file: basisArtifact, line: 3 }]));
    expect(result.basis).toBe("adopted");
    expect(result.alternativeDesignBasisAllowed).toBe(false);
    expect(result.missingReason).toBe("alternative-basis-not-allowed-by-conventions");
  });

  test("counts an alternative declaration the adopted conventions recognize as a required artifact", () => {
    writeAdoptedDeclaration(adoptedDeclarationYaml([
      { path: "docs/designs/required.md" },
      { path: "docs/knowledge/note.md" },
    ]));
    createArtifact(join("docs", "designs", "required.md"));
    const basisArtifact = createArtifact(join("docs", "knowledge", "note.md"));
    const result = assessDesignBasis(root, coverageJson([{ role: "design", file: basisArtifact, line: 3 }]));
    expect(result.missingReason).toBeUndefined();
    expect(result.alternativeDesignDeclarations).toEqual([{ file: basisArtifact, line: 3 }]);
  });

  test("never outputs a design validity verdict from declarations or existence (REQ-105-004)", () => {
    // 宣言が根拠一覧に載っても、妥当性の合格値を出力しない構造保証
    const artifact = createArtifact(join("docs", "designs", "basis.md"));
    const withBasis = assessDesignBasis(root, coverageJson([{ role: "design", file: artifact, line: 7 }]));
    expect(withBasis.designValidity).toBe("not-evaluated-by-this-tool");
    const withoutBasis = assessDesignBasis(root, coverageJson([]));
    expect(withoutBasis.designValidity).toBe("not-evaluated-by-this-tool");
  });

  test("ignores non-design relations when classifying design basis", () => {
    const artifact = createArtifact(join("src", "impl.ts"));
    const result = assessDesignBasis(root, coverageJson([{ role: "implementation", file: artifact, line: 1 }]));
    expect(result.missingReason).toBe("no-design-basis-declaration");
  });

  test("returns the same assessment for identical inputs across runs", () => {
    const artifact = createArtifact(join("docs", "designs", "basis.md"));
    const coverage = coverageJson([{ role: "design", file: artifact, line: 7 }]);
    const first = assessDesignBasis(root, coverage);
    const second = assessDesignBasis(root, coverage);
    expect(second).toEqual(first);
  });
});
