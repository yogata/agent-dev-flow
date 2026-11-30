import { describe, expect, it } from "bun:test";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import {
  scanCorpus,
  POLICY_FILE_REL,
} from "../../../../skills/agentdev-traceability/scripts/lib/corpus.ts";
import { currentRequirementLineIds } from "../../../../skills/agentdev-traceability/scripts/lib/requirements.ts";
import { parseVerificationPolicy } from "../../../../skills/agentdev-traceability/scripts/lib/verification_scope.ts";

// 本物リポジトリの policy.yaml と corpus の不変条件を検査する
// （任意登録は行ごと再評価の記録規約 REQ-012-030 と、恒続的な対象を持たない行のみ
// optional へ明示登録する規約に従うことの恒常 pin）。
const REPO_ROOT = process.cwd();

describe("policy.yaml の任意登録と現行 corpus の不変条件", () => {
  const policy = parseVerificationPolicy(readFileSync(join(REPO_ROOT, POLICY_FILE_REL), "utf8"));
  const scan = scanCorpus(REPO_ROOT);
  const current = new Set(currentRequirementLineIds(REPO_ROOT));

  const manualByRole = new Map<string, Set<string>>();
  for (const d of scan.declarations) {
    // 導出された宣言は対応関係の存在に留まり、任意登録の根拠にしない（手動宣言のみで判定）。
    if (d.source === "derived") continue;
    if (!manualByRole.has(d.role)) manualByRole.set(d.role, new Set());
    for (const id of d.reqIds) manualByRole.get(d.role)!.add(id);
  }

  it("policy.yaml は schema 違反なく解析される", () => {
    expect(policy.issues).toEqual([]);
  });

  it("optional 登録行はすべて現行要件行である", () => {
    for (const set of [policy.optionalReqIds, policy.designOptionalReqIds, policy.implementationOptionalReqIds]) {
      for (const id of set) expect(current.has(id)).toBe(true);
    }
  });

  it("対応宣言が実在する行は optional に登録しない（恒続的な対象を持つ行のみ optional）", () => {
    const optionalByAxis = new Map<string, ReadonlySet<string>>([
      ["verification", policy.optionalReqIds],
      ["design", policy.designOptionalReqIds],
      ["implementation", policy.implementationOptionalReqIds],
    ]);
    for (const [role, optional] of optionalByAxis) {
      const declared = manualByRole.get(role) ?? new Set();
      const overlap = [...optional].filter((id) => declared.has(id));
      expect(overlap).toEqual([]);
    }
  });

  it("誤対応整理で除去した宣言は再出現せず、実装対応の実在しない行は任意維持されている", () => {
    for (const id of ["REQ-114-013", "REQ-108-024"]) {
      expect(scan.declarations.some((d) => d.role === "implementation" && d.reqIds.includes(id))).toBe(false);
      expect(policy.implementationOptionalReqIds.has(id)).toBe(true);
    }
  });
});
