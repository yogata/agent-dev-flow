// wave-minimality.ts の単体検証。導出（最長経路深さ → Wave 番号）と
// 最小性検査（fail-closed 拒否）、入力検証を純関数で検証する。
import { describe, expect, test } from "bun:test";
import {
  deriveWaveAssignment,
  runWaveMinimality,
  validateInput,
} from "../src/wave-minimality.ts";

describe("deriveWaveAssignment（Wave 割当の決定的導出）", () => {
  test("依存 0 件の集合はすべて単一 Wave（Wave 1）に割り当てられる", () => {
    const outcome = deriveWaveAssignment([
      { issue: "X", dependencies: [] },
      { issue: "Y", dependencies: [] },
      { issue: "Z", dependencies: [] },
    ]);
    expect(outcome.ok).toBe(true);
    if (!outcome.ok) throw new Error("unreachable");
    expect(outcome.derivedWaves).toEqual([{ wave: 1, issues: ["X", "Y", "Z"] }]);
  });

  test("同一最長経路深さの子 Issue は同一 Wave に割り当てられる（diamond DAG を含む）", () => {
    // B → (A, C) → D の diamond: B は深さ 0、A と C は最長経路深さ 1、D は最長経路深さ 2
    const outcome = deriveWaveAssignment([
      { issue: "D", dependencies: ["A", "C"] },
      { issue: "A", dependencies: ["B"] },
      { issue: "C", dependencies: ["B"] },
      { issue: "B", dependencies: [] },
    ]);
    expect(outcome.ok).toBe(true);
    if (!outcome.ok) throw new Error("unreachable");
    expect(outcome.derivedWaves).toEqual([
      { wave: 1, issues: ["B"] },
      { wave: 2, issues: ["A", "C"] },
      { wave: 3, issues: ["D"] },
    ]);
  });

  test("依存サイクルを検出した場合は構成不備として停止する（Wave 割当を行わない）", () => {
    const outcome = deriveWaveAssignment([
      { issue: "A", dependencies: ["B"] },
      { issue: "B", dependencies: ["A"] },
    ]);
    expect(outcome.ok).toBe(false);
    if (outcome.ok) throw new Error("unreachable");
    expect(outcome.failure).toContain("依存サイクル");
  });

  test("自己依存も依存サイクルとして停止する", () => {
    const outcome = deriveWaveAssignment([{ issue: "A", dependencies: ["A"] }]);
    expect(outcome.ok).toBe(false);
    if (outcome.ok) throw new Error("unreachable");
    expect(outcome.failure).toContain("依存サイクル");
  });

  test("必須依存の相手が子 Issue 集合に存在しない場合は DAG 整合不成立として停止する", () => {
    const outcome = deriveWaveAssignment([{ issue: "A", dependencies: ["X"] }]);
    expect(outcome.ok).toBe(false);
    if (outcome.ok) throw new Error("unreachable");
    expect(outcome.failure).toContain("X");
  });

  test("子 Issue の識別子が重複している場合は構成不備として停止する", () => {
    const outcome = deriveWaveAssignment([
      { issue: "A", dependencies: [] },
      { issue: "A", dependencies: [] },
    ]);
    expect(outcome.ok).toBe(false);
    if (outcome.ok) throw new Error("unreachable");
    expect(outcome.failure).toContain("重複");
  });

  test("子 Issue が 0 件の場合は構成不備として停止する", () => {
    const outcome = deriveWaveAssignment([]);
    expect(outcome.ok).toBe(false);
    if (outcome.ok) throw new Error("unreachable");
    expect(outcome.failure.length).toBeGreaterThan(0);
  });
});

describe("runWaveMinimality（提案 Wave 割当の最小性検査）", () => {
  test("waves 未指定の場合は導出結果のみを報告する", () => {
    const report = runWaveMinimality({
      children: [
        { issue: "A", dependencies: ["B"] },
        { issue: "B", dependencies: [] },
      ],
    });
    expect(report.ok).toBe(true);
    expect(report.violations).toEqual([]);
    expect(report.derivedWaves).toEqual([
      { wave: 1, issues: ["B"] },
      { wave: 2, issues: ["A"] },
    ]);
  });

  test("同一最長経路深さの子 Issue を別 Wave へ割り当てる構成は最小性違反として拒否する", () => {
    // A と C はどちらも最長経路深さ 1（Wave 2）。C を Wave 3 へ割り当てる構成は最小性違反
    const report = runWaveMinimality({
      children: [
        { issue: "A", dependencies: ["B"] },
        { issue: "C", dependencies: ["B"] },
        { issue: "B", dependencies: [] },
      ],
      waves: [
        { issue: "B", wave: 1 },
        { issue: "A", wave: 2 },
        { issue: "C", wave: 3 },
      ],
    });
    expect(report.ok).toBe(false);
    expect(report.derivedWaves).toBeUndefined();
    expect(report.violations).toEqual([
      { kind: "same-depth-different-wave", issue: "C", derivedWave: 2, proposedWave: 3 },
    ]);
  });

  test("依存エッジ 0 件の集合を複数 Wave に割り当てる構成は最小性違反として拒否する", () => {
    const report = runWaveMinimality({
      children: [
        { issue: "X", dependencies: [] },
        { issue: "Y", dependencies: [] },
      ],
      waves: [
        { issue: "X", wave: 1 },
        { issue: "Y", wave: 2 },
      ],
    });
    expect(report.ok).toBe(false);
    expect(report.derivedWaves).toBeUndefined();
    expect(report.violations).toEqual([
      { kind: "dependency-free-multi-wave", issue: "Y", derivedWave: 1, proposedWave: 2 },
    ]);
  });

  test("提案 Wave 割当が導出と一致する場合は合格する", () => {
    const report = runWaveMinimality({
      children: [
        { issue: "A", dependencies: ["B"] },
        { issue: "B", dependencies: [] },
      ],
      waves: [
        { issue: "B", wave: 1 },
        { issue: "A", wave: 2 },
      ],
    });
    expect(report.ok).toBe(true);
    expect(report.violations).toEqual([]);
    expect(report.derivedWaves).toEqual([
      { wave: 1, issues: ["B"] },
      { wave: 2, issues: ["A"] },
    ]);
  });

  test("提案 Wave 割当が子 Issue 集合を網羅しない場合は構成不備として停止する", () => {
    const report = runWaveMinimality({
      children: [
        { issue: "A", dependencies: ["B"] },
        { issue: "B", dependencies: [] },
      ],
      waves: [{ issue: "B", wave: 1 }],
    });
    expect(report.ok).toBe(false);
    expect(report.failure).toContain("網羅");
    expect(report.violations).toBeUndefined();
  });

  test("提案 Wave 割当に子 Issue 集合に存在しない識別子が含まれる場合は構成不備として停止する", () => {
    const report = runWaveMinimality({
      children: [{ issue: "A", dependencies: [] }],
      waves: [
        { issue: "A", wave: 1 },
        { issue: "X", wave: 2 },
      ],
    });
    expect(report.ok).toBe(false);
    expect(report.failure).toContain("X");
    expect(report.violations).toBeUndefined();
  });
});

describe("validateInput（入力 JSON の型構造検証）", () => {
  test("children が配列でない場合は拒否する", () => {
    expect(() => validateInput({ children: "A" })).toThrow(/children/);
  });

  test("issue が空文字の場合は拒否する", () => {
    expect(() => validateInput({ children: [{ issue: "", dependencies: [] }] })).toThrow(/issue/);
  });

  test("wave が 1 未満の整数の場合は拒否する", () => {
    expect(() => validateInput({ children: [{ issue: "A" }], waves: [{ issue: "A", wave: 0 }] })).toThrow(/wave/);
  });

  test("wave が整数でない場合は拒否する", () => {
    expect(() => validateInput({ children: [{ issue: "A" }], waves: [{ issue: "A", wave: 1.5 }] })).toThrow(/wave/);
  });

  test("dependencies 省略時は依存 0 件として正規化する", () => {
    const input = validateInput({ children: [{ issue: "A" }] });
    expect(input.children[0]?.dependencies).toEqual([]);
  });
});
