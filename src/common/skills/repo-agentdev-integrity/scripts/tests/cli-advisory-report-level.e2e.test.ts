// scripts/tests/cli-advisory-report-level.e2e.test.ts — 検証エンジンの advisory 報告水準テスト。
// 本テストは CLI プロセス全体を起動する外部試験ではなく、engine の関数を import して直接呼び出し、
// 仮の規則（テストローカルの fixture rule。advisory を返す最小ルール）を流す内部結合試験である。
// 現行版では CLI プロセス全体を起動する外部試験は実施していない。本テストの結果を CLI 正規経路の
// 外部試験の証拠として扱うことはできず、当該経路は証拠不足として扱う。advisory を用いるルールは
// 現行レジストリに存在しないため、本テストの対象は仮の規則である。advisory を用いるルールを正規
// レジストリへ導入する際は、正規 CLI の実行経路で終了コード・出力・自動起票の契約を検証する。
// 本テストで検証する advisory の報告契約: advisory の違反は省略せずに報告され、NG・warning の集計、
// 終了コードの入力、失敗判定、自動起票のいずれにも含まれないこと。
// fixture rule・定数・engine 取り込みは同ディレクトリの `cli-advisory-report-level.e2e.fixtures.ts` に集約し、
// 本テスト本体の相対 import は fixture モジュール 1 本に限定する。
// 検証シナリオ（すべて engine 関数の直接呼び出しで実現する CLI 正規経路相当であり、CLI プロセスは起動しない）:
//   1. 全量スキャン相当（JSON レポート生成）: advisory は results に列挙され、NG/Warning/Error 集計は 0
//      （CLI 正規経路の終了コード判断〔violations>0 || warnings>0 || ルール実行エラー → 1〕の入力が
//      すべて 0 となることまで検証）
//   2. 全量スキャン相当（Markdown レポート生成）: Markdown レポートへ ADVISORY ラベルで列挙され
//      NG/Warning 行は 0、レポートファイルにも同一内容が反映される
//   3. 単一ルール選択（--rule 指定相当）: 単一ルール選択でも advisory 列挙・集計 0
//   4. targeted docs guard --files 相当: advisory は failures に含まれず Exit 0、
//      warnings チャネルへ [ADVISORY] 行が表示される
//   5. targeted docs guard --base-ref 相当: 一時 git リポジトリのコミット済み差分を対象にしても
//      同一の扱い（差分列挙が files_checked を導出することまで検証）
//   6. advisory と error の混在: error は NG 集計 1 の失敗判定となり、advisory 列挙は失われない
//   7. 自動起票なし（--emit-intake 相当）: advisory のみでは起票せず inbox にファイルを書かない
// fixture は gitignore 管理の .agentdev/tmp 配下に作成し、各テストの finally で除去する。
// 固定 sleep・ポーリングは使わず、結果の解析のみで判定する。

import { describe, expect, test } from "bun:test";
import { spawnSync } from "node:child_process";
import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  readdirSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { join, resolve } from "node:path";
import {
  ADVISORY_RULE_ID,
  ADVISORY_SKILL_REL,
  ERROR_RULE_ID,
  advisoryFixtureRule,
  buildContext,
  computeSummary,
  createNodeTargetedDeps,
  emitIntake,
  errorFixtureRule,
  formatJsonReport,
  formatMarkdownReport,
  overLimitSkill,
  runRules,
  runTargetedDocsGate,
  selectRules,
  writeReportFile,
} from "./cli-advisory-report-level.e2e.fixtures.ts";

const worktreeRoot = resolve(import.meta.dir, "..", "..", "..", "..", "..", "..");
const tmpBase = join(worktreeRoot, ".agentdev", "tmp");

const GIT_ENV: Node.ProcessEnv = {
  ...process.env,
  GIT_TERMINAL_PROMPT: "0",
  GCM_INTERACTIVE: "never",
  GIT_EDITOR: ":",
  GIT_PAGER: "cat",
};

function makeFixture(prefix: string): string {
  mkdirSync(tmpBase, { recursive: true });
  return mkdtempSync(join(tmpBase, prefix));
}

function writeFixture(root: string, relPath: string, content: string): void {
  const abs = join(root, relPath);
  mkdirSync(join(abs, ".."), { recursive: true });
  writeFileSync(abs, content, "utf-8");
}

function gitOrThrow(cwd: string, args: string[]): void {
  const result = spawnSync("git", args, { cwd, encoding: "utf8", env: GIT_ENV });
  if (result.status !== 0) {
    throw new Error(`git ${args.join(" ")} failed (exit ${result.status}): ${result.stderr ?? ""}`);
  }
}

function inFixtureRoot(prefix: string, run: (root: string) => void | Promise<void>): Promise<void> {
  const root = makeFixture(prefix);
  return Promise.resolve(run(root)).finally(() => {
    rmSync(root, { recursive: true, force: true });
  });
}

interface ReportMetaInput {
  mode: "full" | "changed" | "rule";
  repoRootLabel: string;
  scannedFiles: number;
  rulesRun: number;
  skipped: string[];
}

function metaFor(input: ReportMetaInput) {
  return {
    timestamp: new Date().toISOString(),
    mode: input.mode,
    repoRootLabel: input.repoRootLabel,
    scannedFiles: input.scannedFiles,
    changedFiles: 0,
    rulesRun: input.rulesRun,
    skipped: input.skipped,
  };
}

function expectExitInputZero(summary: { violations: number; warnings: number; errors: number }): void {
  // CLI 正規経路の終了コード判断（violations>0 || warnings>0 || ルール実行エラー → 1）が
  // 参照する集計入力がすべて 0 であること（CLI プロセスは起動せず集計値で検証する）。
  expect(summary.violations).toBe(0);
  expect(summary.warnings).toBe(0);
  expect(summary.errors).toBe(0);
}

interface FullJsonReport {
  summary: { ok: number; violations: number; warnings: number; errors: number };
  results: { ruleId: string; violations: { severity: string; message: string }[] }[];
}

describe("検証エンジン advisory 報告水準の内部結合試験（engine 関数を直接呼び出し、仮の規則を流す）", () => {
  test("全量スキャン相当（JSON レポート生成）: advisory 列挙・NG/Warning/Error 0・終了コード判断入力 0", async () => {
    await inFixtureRoot("e2e-adv-full-json-", async (root) => {
      writeFixture(root, ADVISORY_SKILL_REL, overLimitSkill());
      const ctx = buildContext(root, []);
      const results = await runRules([advisoryFixtureRule], ctx);
      expect(results).toHaveLength(1);
      const violations = results[0]!.violations;
      expect(violations).toHaveLength(1);
      expect(violations[0]!.severity).toBe("advisory");
      expect(violations[0]!.message).toContain("lines: 251/250");
      const summary = computeSummary(results);
      expect(summary).toEqual({ ok: 1, violations: 0, warnings: 0, errors: 0 });
      expectExitInputZero(summary);
      const parsed = JSON.parse(
        formatJsonReport(metaFor({ mode: "full", repoRootLabel: root, scannedFiles: ctx.files.length, rulesRun: 1, skipped: [] }), summary, results),
      ) as FullJsonReport;
      expect(parsed.summary.violations).toBe(0);
      expect(parsed.summary.warnings).toBe(0);
      expect(parsed.summary.errors).toBe(0);
    });
  });

  test("全量スキャン相当（Markdown レポート生成）: ADVISORY ラベル列挙・NG/Warning 行なし・レポートファイルにも反映", async () => {
    await inFixtureRoot("e2e-adv-full-md-", async (root) => {
      writeFixture(root, ADVISORY_SKILL_REL, overLimitSkill());
      const ctx = buildContext(root, []);
      const results = await runRules([advisoryFixtureRule], ctx);
      const summary = computeSummary(results);
      const meta = metaFor({ mode: "full", repoRootLabel: root, scannedFiles: ctx.files.length, rulesRun: 1, skipped: [] });
      const markdown = formatMarkdownReport(meta, summary, results);
      expect(markdown).toContain("**[ADVISORY]** IR-E2E-ADV:");
      expect(markdown).toContain("lines: 251/250");
      expect(markdown).toContain("| NG | 0 |");
      expect(markdown).toContain("| Warning | 0 |");
      expect(markdown).not.toContain("**[WARNING]** IR-E2E-ADV:");
      expect(markdown).not.toContain("**[NG]** IR-E2E-ADV:");
      const reportPath = writeReportFile(root, markdown);
      expect(existsSync(reportPath)).toBe(true);
      const report = readFileSync(reportPath, "utf-8");
      expect(report).toContain("**[ADVISORY]** IR-E2E-ADV:");
      expect(report).toContain("| NG | 0 |");
      expect(report).toContain("| Warning | 0 |");
    });
  });

  test("単一ルール選択（--rule 指定相当）: advisory 列挙・集計 0・終了コード判断入力 0", async () => {
    await inFixtureRoot("e2e-adv-rule-", async (root) => {
      writeFixture(root, ADVISORY_SKILL_REL, overLimitSkill());
      const ctx = buildContext(root, []);
      const selection = selectRules([advisoryFixtureRule], [], ADVISORY_RULE_ID);
      expect(selection.selected).toHaveLength(1);
      expect(selection.skipped).toHaveLength(0);
      const results = await runRules(selection.selected, ctx);
      expect(results).toHaveLength(1);
      expect(results[0]!.violations).toHaveLength(1);
      expect(results[0]!.violations[0]!.severity).toBe("advisory");
      const summary = computeSummary(results);
      expect(summary).toEqual({ ok: 1, violations: 0, warnings: 0, errors: 0 });
      expectExitInputZero(summary);
    });
  });

  test("targeted docs guard --files 相当（engine の gate 関数を直接呼び出し）: advisory は failures に含まれず Exit 0・warnings チャネルへ [ADVISORY] 列挙", async () => {
    await inFixtureRoot("e2e-adv-files-", async (root) => {
      writeFixture(root, ADVISORY_SKILL_REL, overLimitSkill());
      const { report, exitCode } = await runTargetedDocsGate(
        {
          repoRoot: root,
          workflow: "case-close",
          files: [ADVISORY_SKILL_REL],
          baseRef: null,
          declaredFiles: [],
          failLevel: "strict",
        },
        createNodeTargetedDeps(root),
        [advisoryFixtureRule],
      );
      expect(exitCode).toBe(0);
      expect(report.workflow).toBe("case-close");
      expect(report.files_checked).toEqual([ADVISORY_SKILL_REL]);
      expect(report.unchecked_reasons).toHaveLength(0);
      expect(report.failures).toHaveLength(0);
      expect(report.warnings.some((w) => w.startsWith("[ADVISORY] IR-E2E-ADV:"))).toBe(true);
    });
  });

  test("targeted docs guard --base-ref 相当（engine の gate 関数を直接呼び出し）: コミット済み差分の advisory は failures に含まれず Exit 0", async () => {
    await inFixtureRoot("e2e-adv-diff-", async (root) => {
      writeFixture(root, "README.md", "# fixture\n");
      gitOrThrow(root, ["init", "-b", "main"]);
      gitOrThrow(root, ["add", "README.md"]);
      gitOrThrow(root, [
        "-c",
        "user.name=e2e",
        "-c",
        "user.email=e2e@example.invalid",
        "commit",
        "-m",
        "baseline",
      ]);
      writeFixture(root, ADVISORY_SKILL_REL, overLimitSkill());
      gitOrThrow(root, ["add", ADVISORY_SKILL_REL]);
      gitOrThrow(root, [
        "-c",
        "user.name=e2e",
        "-c",
        "user.email=e2e@example.invalid",
        "commit",
        "-m",
        "oversize skill",
      ]);
      const { report, exitCode } = await runTargetedDocsGate(
        {
          repoRoot: root,
          workflow: "case-close",
          files: [],
          baseRef: "HEAD~1",
          declaredFiles: [],
          failLevel: "strict",
        },
        createNodeTargetedDeps(root),
        [advisoryFixtureRule],
      );
      expect(exitCode).toBe(0);
      expect(report.files_checked).toEqual([ADVISORY_SKILL_REL]);
      expect(report.failures).toHaveLength(0);
      expect(report.warnings.some((w) => w.startsWith("[ADVISORY] IR-E2E-ADV:"))).toBe(true);
    });
  });

  test("混在: error は NG 集計 1 の失敗判定、advisory 列挙は維持", async () => {
    await inFixtureRoot("e2e-adv-mixed-", async (root) => {
      writeFixture(root, ADVISORY_SKILL_REL, overLimitSkill());
      const ctx = buildContext(root, []);
      const results = await runRules([advisoryFixtureRule, errorFixtureRule], ctx);
      const summary = computeSummary(results);
      expect(summary.violations).toBeGreaterThanOrEqual(1);
      expect(summary.warnings).toBe(0);
      expect(summary.errors).toBe(0);
      const advisoryResult = results.find((r) => r.ruleId === ADVISORY_RULE_ID);
      expect(advisoryResult).toBeDefined();
      expect(advisoryResult!.violations).toHaveLength(1);
      expect(advisoryResult!.violations[0]!.severity).toBe("advisory");
      const errorResult = results.find((r) => r.ruleId === ERROR_RULE_ID);
      expect(errorResult).toBeDefined();
      expect(errorResult!.violations).toHaveLength(1);
      expect(errorResult!.violations[0]!.severity).toBe("error");
    });
  });

  test("--emit-intake 相当: advisory のみでは起票せず inbox にファイルを書かない", async () => {
    await inFixtureRoot("e2e-adv-intake-", async (root) => {
      writeFixture(root, ADVISORY_SKILL_REL, overLimitSkill());
      const ctx = buildContext(root, []);
      const results = await runRules([advisoryFixtureRule], ctx);
      const violations = results.flatMap((r) => r.violations);
      expect(violations).toHaveLength(1);
      expect(violations[0]!.severity).toBe("advisory");
      const intake = emitIntake(root, violations);
      expect(intake.written).toHaveLength(0);
      expect(intake.skipped).toHaveLength(0);
      const inboxDir = join(root, ".agentdev", "intake", "inbox");
      const inboxFiles = existsSync(inboxDir)
        ? readdirSync(inboxDir).filter((n) => n.endsWith(".md"))
        : [];
      expect(inboxFiles).toHaveLength(0);
    });
  });
});
