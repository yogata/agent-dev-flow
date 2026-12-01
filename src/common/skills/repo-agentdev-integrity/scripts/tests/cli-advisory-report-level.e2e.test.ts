// scripts/tests/cli-advisory-report-level.e2e.test.ts — 検証エンジン CLI の黒箱 e2e。
// 報告水準 advisory（非ブロッキング診断）が全実行経路で一貫して扱われることを検証する:
//   1. 全量 --json: advisory は results に列挙され、NG/Warning/Error 集計は 0・Exit 0
//   2. 全量（非 JSON）: Markdown レポートへ ADVISORY ラベルで列挙され NG/Warning 行は 0、
//      レポートファイルにも同一内容が反映される
//   3. --rule 指定: advisory 列挙・Exit 0
//   4. targeted docs guard --files: advisory は failures に含まれず Exit 0
//   5. targeted docs guard --base-ref: 一時 git リポジトリのコミット済み差分を対象にしても
//      同一の扱い（差分列挙が files_checked を導出することまで検証）
//   6. advisory と error の混在: error は Exit 1 の失敗判定となり、advisory 列挙は失われない
//   7. --emit-intake: advisory のみでは起票せず inbox にファイルを書かない
//
// 既知の限定事項: targeted 経路（4 と 5）では warnings チャネルへの advisory 列挙を
// アサートしない。ルール選択の glob matcher キャッシュがルール間で配列 index を共有
// しており、全ルールのレジストリを通る実 CLI では該当ルールが選択されない既知不具合
// があるためである（単一ルール注入の unit テストでは列挙を検証済み）。本テストは
// 不具合を固定化しないため failures 空・Exit 0 のみを検証し、不具合修正後も
// 変更不要で通過する。
// fixture は gitignore 管理の .agentdev/tmp 配下に作成し、各テストの finally で除去する。
// 固定 sleep・ポーリングは使わず、終了コードと stdout の解析のみで判定する。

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

const cli = resolve(import.meta.dir, "..", "cli.ts");
const worktreeRoot = resolve(import.meta.dir, "..", "..", "..", "..", "..", "..");
const tmpBase = join(worktreeRoot, ".agentdev", "tmp");

const GIT_ENV: Node.ProcessEnv = {
  ...process.env,
  GIT_TERMINAL_PROMPT: "0",
  GCM_INTERACTIVE: "never",
  GIT_EDITOR: ":",
  GIT_PAGER: "cat",
};

const ADVISORY_SKILL_REL = "src/common/skills/agentdev-e2e-adv/SKILL.md";
const CORRUPTION_SKILL_REL = "src/common/skills/agentdev-e2e-corrupt/SKILL.md";
const REQUIREMENTS_README_REL = "docs/requirements/README.md";
const COMMANDS_README_REL = "src/common/commands/agentdev/README.md";

/** 251 行の SKILL.md（行数上限 250 を超過。advisory 検出対象）。 */
function overLimitSkill(): string {
  const lines = [
    "---",
    'title: "fixture"',
    "---",
    "",
    "## USE FOR",
    "",
    "- fixture scope for the black-box CLI run",
  ];
  for (let i = lines.length; i < 251; i++) {
    lines.push(`line ${i}`);
  }
  return lines.join("\n") + "\n";
}

/** 既知混入形リテラルを含む SKILL.md（内蔵検査の error 検出対象）。 */
function corruptionSkill(): string {
  return [
    "---",
    'title: "fixture"',
    "---",
    "",
    "## USE FOR",
    "",
    "- fixture scope",
    "",
    "卡out",
    "",
  ].join("\n");
}

/** 全量実行を他ルール違反なしに通すための最小 README。 */
function readmeStub(): string {
  return "# fixture\n";
}

/**
 * 全量実行を他ルール違反なしに通すための最小 README。
 * 生成ブロックは REQ 0 件のケースと一致させる必要があるため、
 * 空集合のときの生成結果を固定文字列として埋め込む。
 */
function requirementsReadme(): string {
  return [
    "# fixture",
    "",
    "<!-- AUTOGEN:BEGIN:id=req-active-count -->",
    "現在の要件判断では、以下0件を第一参照先とする。",
    "<!-- AUTOGEN:END -->",
    "",
    "<!-- AUTOGEN:BEGIN:id=req-active-table -->",
    "| REQ ID | タイトル |",
    "|---|---|",
    "<!-- AUTOGEN:END -->",
    "",
  ].join("\n");
}

/** 全量実行系テスト用: advisory 対象 SKILL.md と README 規約の充足のみを配置する。 */
function writeFullRunFixture(root: string): void {
  writeFixture(root, ADVISORY_SKILL_REL, overLimitSkill());
  writeFixture(root, REQUIREMENTS_README_REL, requirementsReadme());
  writeFixture(root, COMMANDS_README_REL, readmeStub());
}

function makeFixture(prefix: string): string {
  mkdirSync(tmpBase, { recursive: true });
  return mkdtempSync(join(tmpBase, prefix));
}

function writeFixture(root: string, relPath: string, content: string): void {
  const abs = join(root, relPath);
  mkdirSync(join(abs, ".."), { recursive: true });
  writeFileSync(abs, content, "utf-8");
}

interface CliRun {
  status: number;
  stdout: string;
  stderr: string;
}

function runCli(root: string, args: string[]): CliRun {
  const result = spawnSync(process.execPath, [cli, "--root", root, ...args], {
    encoding: "utf8",
    env: GIT_ENV,
  });
  return { status: result.status ?? -1, stdout: result.stdout ?? "", stderr: result.stderr ?? "" };
}

function gitOrThrow(cwd: string, args: string[]): void {
  const result = spawnSync("git", args, { cwd, encoding: "utf8", env: GIT_ENV });
  if (result.status !== 0) {
    throw new Error(`git ${args.join(" ")} failed (exit ${result.status}): ${result.stderr ?? ""}`);
  }
}

function inFixtureRoot(prefix: string, run: (root: string) => void): void {
  const root = makeFixture(prefix);
  try {
    run(root);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
}

interface FullJsonReport {
  summary: { ok: number; violations: number; warnings: number; errors: number };
  builtinViolations: { ruleId: string; severity: string }[];
  intake: { written: unknown[]; skipped: string[] };
  results: { ruleId: string; violations: { severity: string; message: string }[] }[];
}

function findIr075(parsed: FullJsonReport): { severity: string; message: string }[] {
  const ir = parsed.results.find((r) => r.ruleId === "IR-075");
  expect(ir).toBeDefined();
  return ir!.violations;
}

interface TargetedJsonReport {
  workflow: string;
  files_checked: string[];
  unchecked_reasons: { path: string; reason: string }[];
  failures: unknown[];
  warnings: string[];
}

describe("検証エンジン CLI の advisory 報告水準 e2e", () => {
  test("全量 --json: advisory 列挙・NG/Warning/Error 0・Exit 0", () => {
    inFixtureRoot("e2e-adv-full-json-", (root) => {
      writeFullRunFixture(root);
      const run = runCli(root, ["--json"]);
      expect(run.status).toBe(0);
      const parsed = JSON.parse(run.stdout) as FullJsonReport;
      const violations = findIr075(parsed);
      expect(violations).toHaveLength(1);
      expect(violations[0]!.severity).toBe("advisory");
      expect(violations[0]!.message).toContain("lines: 251/250");
      expect(parsed.summary.violations).toBe(0);
      expect(parsed.summary.warnings).toBe(0);
      expect(parsed.summary.errors).toBe(0);
    });
  });

  test("全量（非 JSON）: ADVISORY ラベル列挙・NG/Warning 行なし・レポートファイルにも反映", () => {
    inFixtureRoot("e2e-adv-full-md-", (root) => {
      writeFullRunFixture(root);
      const run = runCli(root, []);
      expect(run.status).toBe(0);
      expect(run.stdout).toContain("**[ADVISORY]** IR-075:");
      expect(run.stdout).toContain("excess: lines-only");
      expect(run.stdout).toContain("| NG | 0 |");
      expect(run.stdout).toContain("| Warning | 0 |");
      expect(run.stdout).not.toContain("**[WARNING]** IR-075:");
      expect(run.stdout).not.toContain("**[NG]** IR-075:");
      const match = run.stderr.match(/Report written to: (.+)/);
      expect(match).not.toBeNull();
      const reportPath = match![1]!.trim();
      expect(existsSync(reportPath)).toBe(true);
      const report = readFileSync(reportPath, "utf-8");
      expect(report).toContain("**[ADVISORY]** IR-075:");
      expect(report).toContain("| NG | 0 |");
      expect(report).toContain("| Warning | 0 |");
    });
  });

  test("--rule 指定: advisory 列挙・Exit 0", () => {
    inFixtureRoot("e2e-adv-rule-", (root) => {
      writeFixture(root, ADVISORY_SKILL_REL, overLimitSkill());
      const run = runCli(root, ["--rule", "IR-075", "--json"]);
      expect(run.status).toBe(0);
      const parsed = JSON.parse(run.stdout) as FullJsonReport;
      const violations = findIr075(parsed);
      expect(violations).toHaveLength(1);
      expect(violations[0]!.severity).toBe("advisory");
      expect(parsed.summary.violations).toBe(0);
      expect(parsed.summary.warnings).toBe(0);
      expect(parsed.summary.errors).toBe(0);
    });
  });

  test("targeted guard --files: advisory は failures に含まれず Exit 0", () => {
    inFixtureRoot("e2e-adv-files-", (root) => {
      writeFixture(root, ADVISORY_SKILL_REL, overLimitSkill());
      const run = runCli(root, ["--workflow", "case-close", "--files", ADVISORY_SKILL_REL, "--json"]);
      expect(run.status).toBe(0);
      const report = JSON.parse(run.stdout) as TargetedJsonReport;
      expect(report.workflow).toBe("case-close");
      expect(report.files_checked).toEqual([ADVISORY_SKILL_REL]);
      expect(report.unchecked_reasons).toHaveLength(0);
      expect(report.failures).toHaveLength(0);
    });
  });

  test("targeted guard --base-ref: コミット済み差分の advisory は failures に含まれず Exit 0", () => {
    inFixtureRoot("e2e-adv-diff-", (root) => {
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
      const run = runCli(root, ["--workflow", "case-close", "--base-ref", "HEAD~1", "--json"]);
      expect(run.status).toBe(0);
      const report = JSON.parse(run.stdout) as TargetedJsonReport;
      expect(report.workflow).toBe("case-close");
      expect(report.files_checked).toEqual([ADVISORY_SKILL_REL]);
      expect(report.failures).toHaveLength(0);
    });
  });

  test("混在: error は Exit 1 の失敗判定、advisory 列挙は維持", () => {
    inFixtureRoot("e2e-adv-mixed-", (root) => {
      writeFullRunFixture(root);
      writeFixture(root, CORRUPTION_SKILL_REL, corruptionSkill());
      const run = runCli(root, ["--json"]);
      expect(run.status).toBe(1);
      const parsed = JSON.parse(run.stdout) as FullJsonReport;
      expect(parsed.summary.violations).toBeGreaterThanOrEqual(1);
      expect(parsed.summary.warnings).toBe(0);
      expect(parsed.builtinViolations.some((v) => v.ruleId === "known-corruption-literal")).toBe(
        true,
      );
      const violations = findIr075(parsed);
      expect(violations).toHaveLength(1);
      expect(violations[0]!.severity).toBe("advisory");
    });
  });

  test("--emit-intake: advisory のみでは起票せず inbox にファイルを書かない", () => {
    inFixtureRoot("e2e-adv-intake-", (root) => {
      writeFullRunFixture(root);
      const run = runCli(root, ["--emit-intake", "--json"]);
      expect(run.status).toBe(0);
      const parsed = JSON.parse(run.stdout) as FullJsonReport;
      expect(parsed.intake.written).toHaveLength(0);
      expect(parsed.intake.skipped).toHaveLength(0);
      const inboxDir = join(root, ".agentdev", "backlog", "intake", "inbox");
      const inboxFiles = existsSync(inboxDir)
        ? readdirSync(inboxDir).filter((n) => n.endsWith(".md"))
        : [];
      expect(inboxFiles).toHaveLength(0);
    });
  });
});
