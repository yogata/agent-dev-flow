// scripts/tests/reporter-advisory.test.ts — advisory 報告水準（REQ-010-086）の
// engine 期待値テスト。computeSummary・formatMarkdownReport・emitIntake が
// advisory を NG・Warning の集計、失敗判定（終了コードの算出入力）、自動起票の
// いずれに含めないことを検証する（列挙は省略しない）。

import { describe, expect, test } from "bun:test";
import { mkdirSync, mkdtempSync, rmSync } from "node:fs";
import { join, resolve } from "node:path";
import {
  computeSummary,
  emitIntake,
  formatMarkdownReport,
} from "../../engine/reporter.ts";
import type { ReportMeta } from "../../engine/reporter.ts";
import type { RuleResult, RuleViolation } from "../../engine/types.ts";

function violation(severity: RuleViolation["severity"]): RuleViolation {
  return {
    ruleId: "IR-TEST",
    severity,
    filePath: "docs/x.md",
    line: 1,
    message: "test violation",
    remediationHint: "fix it",
  };
}

function result(...severities: RuleViolation["severity"][]): RuleResult {
  return { ruleId: "IR-TEST", violations: severities.map(violation) };
}

describe("computeSummary の advisory 扱い", () => {
  test("advisory のみの実行は OK 計上で NG・Warning 0（終了コード 0 の入力になる）", () => {
    expect(computeSummary([result("advisory")])).toEqual({
      ok: 1,
      violations: 0,
      warnings: 0,
      errors: 0,
    });
  });

  test("error と advisory の混在は error のみが NG 計上（失敗の原因は error だけ）", () => {
    expect(computeSummary([result("error", "advisory")])).toEqual({
      ok: 0,
      violations: 1,
      warnings: 0,
      errors: 0,
    });
  });

  test("warning と advisory の混在は warning のみが Warning 計上", () => {
    expect(computeSummary([result("warning", "advisory")])).toEqual({
      ok: 0,
      violations: 0,
      warnings: 1,
      errors: 0,
    });
  });
});

describe("formatMarkdownReport の advisory 列挙", () => {
  const meta: ReportMeta = {
    timestamp: "2026-12-02T00:00:00.000Z",
    mode: "full",
    repoRootLabel: "(test)",
    scannedFiles: 1,
    changedFiles: 0,
    rulesRun: 1,
    skipped: [],
  };

  test("advisory は ADVISORY ラベルで列挙されサマリ表は NG・Warning 0", () => {
    const results = [result("advisory")];
    const report = formatMarkdownReport(meta, computeSummary(results), results);
    expect(report).toContain("**[ADVISORY]** IR-TEST:");
    expect(report).toContain("| NG | 0 |");
    expect(report).toContain("| Warning | 0 |");
    expect(report).not.toContain("**[WARNING]**");
  });
});

describe("emitIntake の advisory 扱い", () => {
  test("warning と advisory の混在では warning のみ起票する", () => {
    const temp = resolve(".agentdev/tmp");
    mkdirSync(temp, { recursive: true });
    const root = mkdtempSync(join(temp, "advisory-intake-"));
    try {
      const intake = emitIntake(root, [violation("advisory"), violation("warning")]);
      expect(intake.written.map((w) => w.ruleId)).toEqual(["IR-TEST"]);
      expect(intake.skipped).toEqual([]);
    } finally {
      rmSync(root, { recursive: true, force: true });
    }
  });

  test("advisory のみでは起票せず written 0", () => {
    const temp = resolve(".agentdev/tmp");
    mkdirSync(temp, { recursive: true });
    const root = mkdtempSync(join(temp, "advisory-intake-"));
    try {
      const intake = emitIntake(root, [violation("advisory")]);
      expect(intake.written).toHaveLength(0);
      expect(intake.skipped).toEqual([]);
    } finally {
      rmSync(root, { recursive: true, force: true });
    }
  });
});
