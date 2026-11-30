// Behavioral tests for the scripts/ public entry boundary (REQ-050).
// Runs the real entry scripts via pwsh against disposable environments:
//   - misexecution stop: install.ps1 on the self-hosting repo stops before
//     any change and guides to self-sync.ps1 (REQ-050-006)
//   - misexecution stop: self-sync.ps1 on a consumer repo stops before any
//     change and guides to install.ps1 (REQ-050-006)
//   - non-destructive modes: check and dry-run leave managed files
//     untouched on a real consumer layout (REQ-050-005)
//   - orphan detection: check reports an agentdev junction that is not in
//     the current source enumeration (REQ-050-004)
//   - tools/plugins projection: apply junctions the Custom Tool and
//     Plugin / Hook distribution kinds into .opencode/ (REQ-052-007)
//   - third-party skill drift detection: declared skills without a placement
//     stop install.ps1 / self-sync.ps1 with exit 7 and guide the acquisition
//     CLI; environments without a declaration file skip the check
//   - agent selection: the 4-agent selection set (OpenCode / Senpi via
//     -Hosts, Codex / Antigravity via -AgentHosts) resolves as one set,
//     fresh installs default to OpenCode + Senpi with the Senpi entry
//     projection and the .agents/agentdev/ connection, the resolved set is
//     recorded as selectedAgents, omitted selections maintain the recorded
//     state, explicit none removes the managed entries, and the
//     misexecution stop precedes placement (REQ-009-040)
//   - selection handover and switch conflicts: a fresh install given only
//     one of -Hosts / -AgentHosts guides how to specify the other, a legacy
//     record holding only agentHosts keeps the OpenCode/Senpi selection that
//     placements confirm, and a switch that leaves an unidentifiable
//     junction on a removed placement target's managed path keeps it,
//     reports the conflict and leaves the record unchanged (REQ-099-040)
//
// The consumer layout is exercised in the git clone checkout form (.git
// present inside .agentdev-plugin). Introduction and updates are unified on
// Git clone'd ADF checkouts, so a source tree without .git is guided to
// git clone and rejected (also asserted below).

// ADF-COVERS(verification): REQ-050-004, REQ-050-005, REQ-050-006
// ADF-COVERS(verification): REQ-052-007
// ADF-COVERS(verification): REQ-097-002
// ADF-COVERS(verification): REQ-009-040
// ADF-COVERS(verification): REQ-099-036, REQ-099-037, REQ-099-038, REQ-099-039
// ADF-COVERS(verification): REQ-099-040
// ADF-COVERS(verification): REQ-099-020, REQ-099-042

import { describe, expect, test } from "bun:test";
import * as crypto from "crypto";
import * as fs from "fs";
import * as os from "os";
import * as path from "path";
import { execFileSync, spawnSync } from "child_process";
import { createAgentdevGhToolDefinition } from "../../../src/opencode/plugins/agentdev-gh-tool/plugin.ts";
import { placeMechanicalStepSkillScripts } from "./mechanical-step-skills.ts";

const REPO_ROOT = path.resolve(__dirname, "..", "..", "..");
const INSTALL_PS1 = path.join(REPO_ROOT, "scripts", "install.ps1");
const SELF_SYNC_PS1 = path.join(REPO_ROOT, "scripts", "self-sync.ps1");

function readSelectedAgents(root: string): string[] {
  const record = JSON.parse(fs.readFileSync(path.join(root, ".agentdev", "install-state.json"), "utf-8")) as {
    selectedAgents?: string[];
  };
  return record.selectedAgents ?? [];
}

interface RunResult {
  readonly exitCode: number;
  readonly stdout: string;
  readonly stderr: string;
}

function runPwsh(args: readonly string[], cwd: string): RunResult {
  const r = spawnSync("pwsh", ["-NoProfile", "-NonInteractive", ...args], {
    cwd,
    encoding: "utf-8",
  });
  return { exitCode: r.status ?? -1, stdout: r.stdout ?? "", stderr: r.stderr ?? "" };
}

function runInstall(cwd: string, mode: string, extra: readonly string[] = []): RunResult {
  return runPwsh(["-File", INSTALL_PS1, "-Mode", mode, ...extra], cwd);
}

function rmrf(p: string): void {
  try {
    fs.rmSync(p, { recursive: true, force: true });
  } catch {
    /* swallow */
  }
}

function digestTree(root: string): Map<string, string> {
  const out = new Map<string, string>();
  if (!fs.existsSync(root)) return out;
  const walk = (dir: string): void => {
    for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, ent.name);
      if (ent.isDirectory()) {
        walk(full);
      } else if (ent.isFile()) {
        const rel = path.relative(root, full).replace(/\\/g, "/");
        const stat = fs.statSync(full);
        out.set(`${rel}:${stat.size}:${stat.mtimeMs}`);
      }
    }
  };
  walk(root);
  return out;
}

/**
 * Minimal consumer fixture mirroring the multi-host canonical layout:
 *   <root>/.git                                      (present unless zipCheckout)
 *   <root>/.agentdev-plugin/src/common/{VERSION,commands/agentdev,skills/...,tools/...}
 *   <root>/.agentdev-plugin/src/opencode/plugins/...  (OpenCode host connection)
 *   <root>/.agentdev-plugin/src/senpi/                (Senpi host connection: placement contract)
 *   <root>/.agentdev-plugin/src/codex/                (Codex host connection area)
 *   <root>/.agentdev-plugin/src/antigravity/          (Antigravity host connection area)
 *   <root>/.agentdev-plugin/src/common/tools/agentdev-gh/local  (localSource only)
 *   <root>/scripts/{install.ps1,consumer/common.ps1}
 */
function makeConsumerRepo(zipCheckout: boolean, localSource = false): string {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), zipCheckout ? "adf-zip-" : "adf-git-"));
  fs.mkdirSync(path.join(root, ".agentdev-plugin", "src", "common", "commands", "agentdev"), { recursive: true });
  fs.mkdirSync(path.join(root, ".agentdev-plugin", "src", "common", "skills", "agentdev-workflow-case-run"), { recursive: true });
  fs.mkdirSync(path.join(root, ".agentdev-plugin", "src", "common", "tools", "agentdev-gh"), { recursive: true });
  fs.copyFileSync(path.join(REPO_ROOT, "src", "common", "VERSION"), path.join(root, ".agentdev-plugin", "src", "common", "VERSION"));
  fs.mkdirSync(path.join(root, ".agentdev-plugin", "src", "opencode", "plugins", "agentdev-gh-write-guard"), { recursive: true });
  fs.mkdirSync(path.join(root, ".agentdev-plugin", "src", "opencode", "plugins", "agentdev-gh-tool"), { recursive: true });
  fs.mkdirSync(path.join(root, ".agentdev-plugin", "src", "senpi", "connection-demo"), { recursive: true });
  fs.mkdirSync(path.join(root, ".agentdev-plugin", "src", "codex"), { recursive: true });
  fs.mkdirSync(path.join(root, ".agentdev-plugin", "src", "antigravity"), { recursive: true });
  fs.writeFileSync(path.join(root, ".agentdev-plugin", "src", "common", "commands", "agentdev", "case-run.md"), "# case-run\n");
  fs.writeFileSync(path.join(root, ".agentdev-plugin", "src", "common", "skills", "agentdev-workflow-case-run", "SKILL.md"), "# case-run skill\n");
  placeMechanicalStepSkillScripts(
    REPO_ROOT,
    path.join(root, ".agentdev-plugin", "src", "common", "skills"),
  );
  fs.writeFileSync(path.join(root, ".agentdev-plugin", "src", "common", "tools", "agentdev-gh", "index.ts"), "// agentdev-gh tool\n");
  fs.writeFileSync(path.join(root, ".agentdev-plugin", "src", "opencode", "plugins", "agentdev-gh-write-guard", "plugin.ts"), "// agentdev-gh-write-guard plugin\n");
  fs.writeFileSync(path.join(root, ".agentdev-plugin", "src", "opencode", "plugins", "agentdev-gh-tool", "plugin.ts"), "// agentdev-gh-tool plugin\n");
  fs.writeFileSync(path.join(root, ".agentdev-plugin", "src", "senpi", "README.md"), "# src/senpi/ (Senpi host connection area)\n");
  fs.writeFileSync(path.join(root, ".agentdev-plugin", "src", "senpi", "connection-demo", "connection.ts"), "// senpi connection\n");
  fs.writeFileSync(path.join(root, ".agentdev-plugin", "src", "codex", "README.md"), "# src/codex/ (Codex host connection area)\n");
  fs.writeFileSync(path.join(root, ".agentdev-plugin", "src", "antigravity", "README.md"), "# src/antigravity/ (Antigravity host connection area)\n");
  if (localSource) {
    fs.mkdirSync(path.join(root, ".agentdev-plugin", "src", "common", "tools", "agentdev-gh", "local"), { recursive: true });
    fs.writeFileSync(path.join(root, ".agentdev-plugin", "src", "common", "tools", "agentdev-gh", "local", "runner-local.ts"), "// local runner\n");
  }

  fs.mkdirSync(path.join(root, "scripts", "consumer"), { recursive: true });
  fs.copyFileSync(INSTALL_PS1, path.join(root, "scripts", "install.ps1"));
  fs.copyFileSync(path.join(REPO_ROOT, "scripts", "consumer", "common.ps1"), path.join(root, "scripts", "consumer", "common.ps1"));
  fs.copyFileSync(path.join(REPO_ROOT, "scripts", "consumer", "install-sync-common.ps1"), path.join(root, "scripts", "consumer", "install-sync-common.ps1"));
  fs.copyFileSync(path.join(REPO_ROOT, "scripts", "consumer", "distribution-exclusion.ps1"), path.join(root, "scripts", "consumer", "distribution-exclusion.ps1"));

  // The consumer repo root is always a git repository (cwd safety requires
  // .git). The checkout form differs only inside .agentdev-plugin:
  //   git clone style -> .agentdev-plugin is itself a git repo (committed)
  //   source ZIP style -> no .git inside .agentdev-plugin (version unknown)
  execFileSync("git", ["init", "-q", "-b", "main"], { cwd: root });
  execFileSync("git", ["config", "user.email", "t@t"], { cwd: root });
  execFileSync("git", ["config", "user.name", "t"], { cwd: root });
  if (!zipCheckout) {
    const plugin = path.join(root, ".agentdev-plugin");
    fs.writeFileSync(path.join(plugin, ".gitattributes"), "* text=auto eol=lf\n", "utf-8");
    execFileSync("git", ["init", "-q", "-b", "main"], { cwd: plugin });
    execFileSync("git", ["config", "user.email", "t@t"], { cwd: plugin });
    execFileSync("git", ["config", "user.name", "t"], { cwd: plugin });
    execFileSync("git", ["add", "-A"], { cwd: plugin });
    execFileSync("git", ["commit", "-q", "-m", "plugin"], { cwd: plugin });
  }
  return root;
}

describe("scripts behavior / misexecution stop (REQ-050-006)", () => {
  test("install.ps1 on the self-hosting repo stops before any change and guides to self-sync.ps1", () => {
    // REPO_ROOT itself is the self-hosting layout (src/opencode exists).
    const before = digestTree(path.join(REPO_ROOT, ".opencode"));
    const r = runInstall(REPO_ROOT, "apply");
    expect(r.exitCode).toBe(1);
    expect(r.stdout).toContain("scripts/self-sync.ps1 を使ってください");
    expect(r.stdout).toContain("本体リポジトリ");
    const after = digestTree(path.join(REPO_ROOT, ".opencode"));
    expect(after).toEqual(before);
  });

  test("install.ps1 misexecution stop also applies to check and dry-run", () => {
    for (const mode of ["check", "dry-run"]) {
      const r = runInstall(REPO_ROOT, mode);
      expect(r.exitCode).toBe(1);
      expect(r.stdout).toContain("scripts/self-sync.ps1 を使ってください");
    }
  });

  test("self-sync.ps1 on a consumer repo stops before any change and guides to install.ps1", () => {
    const root = makeConsumerRepo(false);
    try {
      // Copy self-sync.ps1 next to the consumer scripts (as if misexecuted
      // there). Its $PSScriptRoot parent has no src/opencode.
      const misplaced = path.join(root, "scripts", "self-sync.ps1");
      fs.copyFileSync(SELF_SYNC_PS1, misplaced);
      const before = digestTree(path.join(root, ".opencode"));
      const r = runPwsh(["-File", misplaced, "-Mode", "apply"], root);
      expect(r.exitCode).toBe(1);
      expect(r.stdout).toContain("scripts/install.ps1 を使ってください");
      const after = digestTree(path.join(root, ".opencode"));
      expect(after).toEqual(before);
    } finally {
      rmrf(root);
    }
  });
});

describe("scripts behavior / non-destructive check and dry-run (REQ-050-005)", () => {
  function nonDestructiveScenario(
    label: string,
    zipCheckout: boolean,
    localSource = false,
    extra: readonly string[] = [],
  ): void {
    test(`${label}: check and dry-run leave the projection untouched`, () => {
      const root = makeConsumerRepo(zipCheckout, localSource);
      try {
        const apply = runInstall(root, "apply", extra);
        expect(apply.exitCode).toBe(0);

        const check = runInstall(root, "check", extra);
        expect(check.exitCode).toBe(0);
        const afterCheck = digestTree(path.join(root, ".opencode"));

        const dry = runInstall(root, "dry-run", extra);
        expect(dry.exitCode).toBe(0);
        const afterDry = digestTree(path.join(root, ".opencode"));

        expect(afterDry).toEqual(afterCheck);
      } finally {
        rmrf(root);
      }
    }, 120000);
  }

  nonDestructiveScenario("git clone checkout, normal mode", false);
  nonDestructiveScenario("git clone checkout, -LocalMode", false, true, ["-LocalMode"]);

  test("source tree without .git is guided to git clone and rejected before any placement", () => {
    const root = makeConsumerRepo(true);
    try {
      const before = digestTree(path.join(root, ".opencode"));
      const beforeAgents = digestTree(path.join(root, ".agents"));

      const apply = runInstall(root, "apply");
      expect(apply.exitCode).toBe(1);
      expect(apply.stdout + apply.stderr).toContain("git clone");
      expect(apply.stdout + apply.stderr).toContain(".git が存在しません");

      const dry = runInstall(root, "dry-run");
      expect(dry.exitCode).toBe(1);
      const check = runInstall(root, "check");
      expect(check.exitCode).toBe(1);
      expect(check.stdout + check.stderr).toContain(".git が存在しません");

      expect(digestTree(path.join(root, ".opencode"))).toEqual(before);
      expect(digestTree(path.join(root, ".agents"))).toEqual(beforeAgents);
    } finally {
      rmrf(root);
    }
  }, 120000);
});

describe("scripts behavior / tools and plugins projection (REQ-052-007)", () => {
  test("apply junctions src/opencode/{tools,plugins}/agentdev-* into .opencode/ and check stays clean", () => {
    const root = makeConsumerRepo(false);
    try {
      const apply = runInstall(root, "apply");
      expect(apply.exitCode).toBe(0);

      const toolLink = path.join(root, ".opencode", "tools", "agentdev-gh");
      const pluginLink = path.join(root, ".opencode", "plugins", "agentdev-gh-write-guard");
      expect(fs.existsSync(toolLink)).toBe(true);
      expect(fs.existsSync(path.join(toolLink, "index.ts"))).toBe(true);
      expect(fs.existsSync(pluginLink)).toBe(true);
      expect(fs.existsSync(path.join(pluginLink, "plugin.ts"))).toBe(true);

      const check = runInstall(root, "check");
      expect(check.exitCode).toBe(0);
      expect(check.stdout).toMatch(/tools\\agentdev-gh/);
      expect(check.stdout).toMatch(/plugins\\agentdev-gh-write-guard/);
    } finally {
      rmrf(root);
    }
  }, 120000);

  test("apply writes depth-1 plugin loader shims and check verifies them (REQ-011-001 registration wiring)", () => {
    const root = makeConsumerRepo(false);
    try {
      const apply = runInstall(root, "apply");
      expect(apply.exitCode).toBe(0);

      const guardShim = path.join(root, ".opencode", "plugins", "agentdev-gh-write-guard.ts");
      const toolShim = path.join(root, ".opencode", "plugins", "agentdev-gh-tool.ts");
      expect(fs.existsSync(guardShim)).toBe(true);
      expect(fs.existsSync(toolShim)).toBe(true);
      const expected = (pkg: string): string =>
        `// Generated by scripts/install.ps1 / scripts/self-sync.ps1 - do not edit.\n` +
        `export { default } from "./${pkg}/plugin.ts";\n`;
      expect(fs.readFileSync(guardShim, "utf-8")).toBe(expected("agentdev-gh-write-guard"));
      expect(fs.readFileSync(toolShim, "utf-8")).toBe(expected("agentdev-gh-tool"));

      const check = runInstall(root, "check");
      expect(check.exitCode).toBe(0);
      expect(check.stdout).toMatch(/Plugin loader shim: plugins\/agentdev-gh-tool\.ts/);

      // A stale agentdev shim is reported as a divergence and removed by apply.
      const stale = path.join(root, ".opencode", "plugins", "agentdev-gone.ts");
      fs.writeFileSync(stale, "// stale\n", "utf-8");
      const checkStale = runInstall(root, "check");
      expect(checkStale.exitCode).toBe(1);
      expect(checkStale.stdout).toMatch(/agentdev-gone\.ts/);
      const reapply = runInstall(root, "apply");
      expect(reapply.exitCode).toBe(0);
      expect(fs.existsSync(stale)).toBe(false);
    } finally {
      rmrf(root);
    }
  }, 180000);

  test("-LocalMode redirects tools/agentdev-gh to the Local implementation (REQ-011-006)", () => {
    const root = makeConsumerRepo(false, true);
    try {
      const apply = runInstall(root, "apply", ["-LocalMode"]);
      expect(apply.exitCode).toBe(0);

      const toolProjection = path.join(root, ".opencode", "tools", "agentdev-gh");
      expect(fs.existsSync(path.join(toolProjection, "runner-local.ts"))).toBe(true);

      const check = runInstall(root, "check", ["-LocalMode"]);
      expect(check.exitCode).toBe(0);
      expect(check.stdout).toMatch(/Link mode: local/);

      // check without -LocalMode auto-detects local mode from the link target.
      const checkAuto = runInstall(root, "check");
      expect(checkAuto.exitCode).toBe(0);
      expect(checkAuto.stdout).toMatch(/Link mode: local/);
    } finally {
      rmrf(root);
    }
  }, 180000);
});

describe("scripts behavior / check capabilities (REQ-050-004)", () => {
  test("orphan junction is reported as a divergence (exit 1)", () => {
    const root = makeConsumerRepo(false);
    try {
      const apply = runInstall(root, "apply");
      expect(apply.exitCode).toBe(0);

      // Plant an orphan agentdev junction not present in the source
      // enumeration. Its link target is the canonical source path of a skill
      // that no longer exists in the source (stale managed projection,
      // REQ-058). Junctions pointing outside the canonical source are not
      // ADF-managed and are never removed (REQ-058-008).
      // .opencode/skills is no longer a placement target, but legacy managed
      // copies under it are still scanned for migration/stale detection.
      fs.mkdirSync(path.join(root, ".opencode", "skills"), { recursive: true });
      const orphanLink = path.join(root, ".opencode", "skills", "agentdev-orphan");
      const orphanSource = path.join(root, ".agentdev-plugin", "src", "opencode", "skills", "agentdev-orphan");
      const mk = spawnSync("cmd", ["/c", "mklink", "/J", orphanLink, orphanSource], { encoding: "utf-8" });
      expect(mk.status).toBe(0);

      const check = runInstall(root, "check");
      expect(check.exitCode).toBe(1);
      expect(check.stdout).toMatch(/agentdev-orphan/);
    } finally {
      rmrf(root);
    }
  }, 120000);

  test("version report: git clone checkout reports commit and branch", () => {
    const gitRoot = makeConsumerRepo(false);
    try {
      const gitApply = runInstall(gitRoot, "apply");
      expect(gitApply.exitCode).toBe(0);
      const gitCheck = runInstall(gitRoot, "check");
      expect(gitCheck.stdout).toMatch(/Checkout: \S+ \([0-9a-f]+\)/);
    } finally {
      rmrf(gitRoot);
    }
  }, 180000);
});

// --- third-party skill drift detection fixtures ---

function writeThirdPartyDeclaration(root: string, name: string): void {
  const declDir = path.join(root, "src", "third-party");
  fs.mkdirSync(declDir, { recursive: true });
  fs.writeFileSync(
    path.join(declDir, "skills.yaml"),
    [
      'schema_version: "1.0"',
      "skills:",
      `  - name: ${name}`,
      `    source: https://github.com/owner/repo/tree/0000000000000000000000000000000000000000/skills/${name}`,
      "",
    ].join("\n"),
    "utf-8",
  );
}

function placeThirdPartySkill(root: string, name: string): void {
  // drift 検知は選択対象ホストごとに skillsRoot を検査するため、
  // 既定選択（opencode + senpi）の両 skillsRoot に配置する。
  for (const skillsRootRel of [path.join(".opencode", "skills"), path.join(".senpi", "skills")]) {
    const skillDir = path.join(root, skillsRootRel, name);
    fs.mkdirSync(skillDir, { recursive: true });
    fs.writeFileSync(path.join(skillDir, "SKILL.md"), "# third-party skill\n", "utf-8");
    fs.writeFileSync(
      path.join(skillDir, ".agentdev-third-party.json"),
      `${JSON.stringify({
        tool: "agentdev_third_party",
        name,
        source: "https://github.com/owner/repo/tree/0000000000000000000000000000000000000000/skills/x",
        profile: "directory",
        acquiredAt: "2026-10-01T00:00:00.000Z",
      })}\n`,
      "utf-8",
    );
  }
}

describe("scripts behavior / third-party skill drift detection", () => {
  test("declaration absent: install.ps1 skips the drift check and completes", () => {
    const root = makeConsumerRepo(false);
    try {
      const apply = runInstall(root, "apply");
      expect(apply.exitCode).toBe(0);
      expect(apply.stdout).toContain("third-party drift check skipped");
      const check = runInstall(root, "check");
      expect(check.exitCode).toBe(0);
    } finally {
      rmrf(root);
    }
  }, 180000);

  test("declared and placed: install.ps1 reports no drift and passes", () => {
    const root = makeConsumerRepo(false);
    try {
      writeThirdPartyDeclaration(root, "drift-ok-skill");
      placeThirdPartySkill(root, "drift-ok-skill");
      const apply = runInstall(root, "apply");
      expect(apply.exitCode).toBe(0);
      const check = runInstall(root, "check");
      expect(check.exitCode).toBe(0);
      expect(check.stdout).toContain("third-party Skill placed: drift-ok-skill");
    } finally {
      rmrf(root);
    }
  }, 180000);

  test("declared but missing placement: install.ps1 check stops with exit 7 and guides the CLI", () => {
    const root = makeConsumerRepo(false);
    try {
      writeThirdPartyDeclaration(root, "drift-missing-skill");
      const check = runInstall(root, "check");
      expect(check.exitCode).toBe(7);
      expect(check.stdout).toContain("declared but not placed: drift-missing-skill");
      expect(check.stdout).toContain("bun .opencode/tools/agentdev-third-party/cli.ts");
    } finally {
      rmrf(root);
    }
  }, 120000);

  test("empty declaration (skills: []): install.ps1 reports no drift and passes", () => {
    const root = makeConsumerRepo(false);
    try {
      const declDir = path.join(root, "src", "third-party");
      fs.mkdirSync(declDir, { recursive: true });
      fs.writeFileSync(path.join(declDir, "skills.yaml"), "schema_version: \"1.0\"\nskills: []\n", "utf-8");
      const apply = runInstall(root, "apply");
      expect(apply.exitCode).toBe(0);
      const check = runInstall(root, "check");
      expect(check.exitCode).toBe(0);
    } finally {
      rmrf(root);
    }
  }, 180000);

  test("declared but missing placement: self-sync.ps1 check stops with exit 7 and guides the CLI", () => {
    const root = fs.mkdtempSync(path.join(os.tmpdir(), "adf-self-"));
    try {
      fs.mkdirSync(path.join(root, "scripts", "consumer"), { recursive: true });
      fs.copyFileSync(SELF_SYNC_PS1, path.join(root, "scripts", "self-sync.ps1"));
      fs.copyFileSync(path.join(REPO_ROOT, "scripts", "consumer", "install-sync-common.ps1"), path.join(root, "scripts", "consumer", "install-sync-common.ps1"));
      fs.copyFileSync(path.join(REPO_ROOT, "scripts", "consumer", "distribution-exclusion.ps1"), path.join(root, "scripts", "consumer", "distribution-exclusion.ps1"));
      fs.mkdirSync(path.join(root, "src", "common", "skills", "agentdev-x"), { recursive: true });
      fs.mkdirSync(path.join(root, "src", "opencode", "plugins"), { recursive: true });
      fs.writeFileSync(path.join(root, "src", "common", "skills", "agentdev-x", "SKILL.md"), "# x\n", "utf-8");
      writeThirdPartyDeclaration(root, "drift-missing-skill");
      const r = runPwsh(["-File", path.join(root, "scripts", "self-sync.ps1"), "-Mode", "check"], root);
      expect(r.exitCode).toBe(7);
      expect(r.stdout).toContain("declared but not placed: drift-missing-skill");
      expect(r.stdout).toContain("bun src/common/tools/agentdev-third-party/cli.ts");
    } finally {
      rmrf(root);
    }
  }, 120000);
});

// --- LocalMode runner selection: missing-environment cases (RA-018, Case #3369) ---
// 存在チェックと能力検証の分離（横断原則、multi-host-canonical-model Design）:
// installer の LocalMode 選択は存在チェックのみを持ち、対象欠落時は復旧手順付きで
// fail-closed 停止する。能力確認は別の実行時検査であり、GitHub 実装への暗黙
// fallback を行わない。
describe("scripts behavior / LocalMode runner selection missing-environment cases (RA-018, Case #3369)", () => {
  test("target absent: apply -LocalMode stops fail-closed before any change and check stops with the recovery hint", () => {
    const root = makeConsumerRepo(false, true);
    try {
      fs.rmSync(
        path.join(root, ".agentdev-plugin", "src", "common", "tools", "agentdev-gh", "local", "runner-local.ts"),
      );

      const before = digestTree(path.join(root, ".opencode"));
      const apply = runInstall(root, "apply", ["-LocalMode"]);
      expect(apply.exitCode).toBe(1);
      expect(apply.stderr).toContain("LocalMode redirect source not found");
      expect(apply.stderr).toContain("src/common/tools/agentdev-gh/local/");
      const after = digestTree(path.join(root, ".opencode"));
      expect(after).toEqual(before);

      const check = runInstall(root, "check", ["-LocalMode"]);
      expect(check.exitCode).toBe(1);
      expect(check.stderr).toContain("LocalMode redirect source not found");
    } finally {
      rmrf(root);
    }
  }, 120000);

  test("target present but capability-deficient: selection checks existence only and runtime capability verification fails closed without silent fallback", async () => {
    const root = makeConsumerRepo(false, true);
    try {
      fs.writeFileSync(
        path.join(root, ".agentdev-plugin", "src", "common", "tools", "agentdev-gh", "local", "runner-local.ts"),
        "export const broken = true;\n",
        "utf-8",
      );
      const apply = runInstall(root, "apply", ["-LocalMode"]);
      expect(apply.exitCode).toBe(0);
      expect(
        fs.existsSync(path.join(root, ".opencode", "tools", "agentdev-gh", "runner-local.ts")),
      ).toBe(true);

      const def = createAgentdevGhToolDefinition({ resolveRepo: () => "local/issues" });
      const result = await def.execute(
        { request: { operation: "issue_read", number: 1 } },
        { sessionID: "test", directory: root, worktree: root },
      );
      const parsed = JSON.parse(result.output) as {
        ok: boolean;
        failure: { kind: string; detail: string };
      };
      expect(parsed.ok).toBe(false);
      expect(parsed.failure.kind).toBe("config-uninterpretable");
      expect(parsed.failure.detail).toContain("must not silently fall back to the GitHub implementation");
      expect(result.metadata?.ok).toBe(false);
    } finally {
      rmrf(root);
    }
  }, 120000);
});

// --- Distribution version state (REQ-126-003) ---
describe("scripts behavior / distribution version state (REQ-126-003)", () => {
  test("legacy structure remains: apply exits 0 with a warning and guidance without a record, and check exits 1 with guidance", () => {
    const root = makeConsumerRepo(false);
    try {
      fs.mkdirSync(path.join(root, ".agentdev", "phase"), { recursive: true });

      const apply = runInstall(root, "apply");
      expect(apply.exitCode).toBe(0);
      expect(apply.stdout + apply.stderr).toContain(
        "[WARNING] Legacy structure traces detected: .agentdev\\phase; install state version record was not updated",
      );
      expect(apply.stdout + apply.stderr).toContain("/agentdev/migrate");
      expect(fs.existsSync(path.join(root, ".agentdev", "install-state.json"))).toBe(false);

      const check = runInstall(root, "check");
      expect(check.exitCode).toBe(1);
      expect(check.stdout + check.stderr).toContain("/agentdev/migrate");
    } finally {
      rmrf(root);
    }
  }, 120000);

  test("canonical structure: apply records the distribution version and check exits 0", () => {
    const root = makeConsumerRepo(false);
    try {
      const apply = runInstall(root, "apply");
      expect(apply.exitCode).toBe(0);
      const recordPath = path.join(root, ".agentdev", "install-state.json");
      const record = JSON.parse(fs.readFileSync(recordPath, "utf-8")) as { distributionVersion: string };
      expect(record.distributionVersion).toBe(
        fs.readFileSync(path.join(root, ".agentdev-plugin", "src", "common", "VERSION"), "utf-8").trim(),
      );

      const check = runInstall(root, "check");
      expect(check.exitCode).toBe(0);
    } finally {
      rmrf(root);
    }
  }, 120000);

  test("recorded version shifted: check exits 1 with the version divergence and guidance", () => {
    const root = makeConsumerRepo(false);
    try {
      const apply = runInstall(root, "apply");
      expect(apply.exitCode).toBe(0);
      const recordPath = path.join(root, ".agentdev", "install-state.json");
      const record = JSON.parse(fs.readFileSync(recordPath, "utf-8")) as { distributionVersion: string };
      record.distributionVersion = "0.0.0-shifted";
      fs.writeFileSync(recordPath, JSON.stringify(record), "utf-8");

      const check = runInstall(root, "check");
      expect(check.exitCode).toBe(1);
      expect(check.stdout + check.stderr).toContain("[DIVERGENCE] Install state version divergence");
      expect(check.stdout + check.stderr).toContain("/agentdev/migrate");
    } finally {
      rmrf(root);
    }
  }, 120000);
});

// --- Codex / Antigravity agent host selection (REQ-009-040) ---
describe("scripts behavior / agent host selection (REQ-009-040)", () => {
  test("unselected new install defaults to OpenCode + Senpi and places no Codex/Antigravity entries", () => {
    const root = makeConsumerRepo(false);
    try {
      const apply = runInstall(root, "apply");
      expect(apply.exitCode).toBe(0);
      expect(apply.stdout).toContain("[INFO] Placement targets: OpenCode + Senpi");
      // The shared skill entry projection (.agents/skills) is placed for any
      // non-empty selection; the Senpi connection projection follows the
      // Senpi selection.
      expect(fs.existsSync(path.join(root, ".agents", "skills", "agentdev-workflow-case-run", "SKILL.md"))).toBe(true);
      expect(fs.existsSync(path.join(root, ".agents", "agentdev", "common"))).toBe(true);
      expect(fs.existsSync(path.join(root, ".agents", "agentdev", "senpi"))).toBe(true);
      // No Codex / Antigravity selection: no host connection projection.
      expect(fs.existsSync(path.join(root, ".agents", "agentdev", "codex"))).toBe(false);
      expect(fs.existsSync(path.join(root, ".agents", "agentdev", "antigravity"))).toBe(false);

      const recordPath = path.join(root, ".agentdev", "install-state.json");
      const record = JSON.parse(fs.readFileSync(recordPath, "utf-8")) as { selectedAgents: string[] };
      expect(record.selectedAgents).toEqual(["opencode", "senpi"]);

      const check = runInstall(root, "check");
      expect(check.exitCode).toBe(0);
    } finally {
      rmrf(root);
    }
  }, 180000);

  test("apply -AgentHosts codex junctions the shared entry projection and check verifies it", () => {
    const root = makeConsumerRepo(false);
    try {
      const apply = runInstall(root, "apply", ["-AgentHosts", "codex"]);
      expect(apply.exitCode).toBe(0);
      expect(apply.stdout).toContain("[INFO] Placement targets were set by explicit selection.");

      const entry = path.join(root, ".agents", "skills", "agentdev-workflow-case-run");
      expect(fs.existsSync(entry)).toBe(true);
      expect(fs.existsSync(path.join(entry, "SKILL.md"))).toBe(true);
      expect(fs.existsSync(path.join(root, ".agents", "agentdev", "codex"))).toBe(true);

      const recordPath = path.join(root, ".agentdev", "install-state.json");
      const record = JSON.parse(fs.readFileSync(recordPath, "utf-8")) as { selectedAgents: string[] };
      expect(record.selectedAgents).toEqual(["opencode", "senpi", "codex"]);

      const check = runInstall(root, "check");
      expect(check.exitCode).toBe(0);
      expect(check.stdout).toContain("Agent-entry junction: .agents/skills\\agentdev-workflow-case-run");
    } finally {
      rmrf(root);
    }
  }, 180000);

  test("omitted -AgentHosts maintains the recorded selection and re-apply stays idempotent", () => {
    const root = makeConsumerRepo(false);
    try {
      const first = runInstall(root, "apply", ["-AgentHosts", "both"]);
      expect(first.exitCode).toBe(0);
      const entryBefore = digestTree(path.join(root, ".agents"));

      const second = runInstall(root, "apply");
      expect(second.exitCode).toBe(0);
      expect(second.stdout).toContain(
        "Placement targets were inherited from the current selection, placement state, or record.",
      );
      expect(digestTree(path.join(root, ".agents"))).toEqual(entryBefore);

      const third = runInstall(root, "apply", ["-AgentHosts", "both"]);
      expect(third.exitCode).toBe(0);
      expect(digestTree(path.join(root, ".agents"))).toEqual(entryBefore);
    } finally {
      rmrf(root);
    }
  }, 240000);

  test("explicit deselect (-AgentHosts none) removes the managed agent connection junctions and keeps the shared entry projection", () => {
    const root = makeConsumerRepo(false);
    try {
      const first = runInstall(root, "apply", ["-AgentHosts", "codex"]);
      expect(first.exitCode).toBe(0);
      const entry = path.join(root, ".agents", "skills", "agentdev-workflow-case-run");
      const connection = path.join(root, ".agents", "agentdev", "codex");
      expect(fs.existsSync(entry)).toBe(true);
      expect(fs.existsSync(connection)).toBe(true);

      const second = runInstall(root, "apply", ["-AgentHosts", "none"]);
      expect(second.exitCode).toBe(0);
      expect(second.stdout).toContain("Removing stale managed junction");
      expect(fs.existsSync(entry)).toBe(true);
      expect(fs.existsSync(connection)).toBe(false);

      const check = runInstall(root, "check");
      expect(check.exitCode).toBe(0);
    } finally {
      rmrf(root);
    }
  }, 240000);

  test("misexecution stop precedes agent host placement on the self-hosting repo", () => {
    // REPO_ROOT may already carry the self-hosting projections (.senpi / .agents);
    // the stop must place nothing, so both trees must remain unchanged.
    const before = digestTree(path.join(REPO_ROOT, ".opencode"));
    const agentsBefore = fs.existsSync(path.join(REPO_ROOT, ".agents"))
      ? digestTree(path.join(REPO_ROOT, ".agents"))
      : null;
    const r = runInstall(REPO_ROOT, "apply", ["-AgentHosts", "codex"]);
    expect(r.exitCode).toBe(1);
    expect(r.stdout).toContain("scripts/self-sync.ps1 を使ってください");
    expect(digestTree(path.join(REPO_ROOT, ".opencode"))).toEqual(before);
    if (agentsBefore !== null) {
      expect(digestTree(path.join(REPO_ROOT, ".agents"))).toEqual(agentsBefore);
    }
  }, 120000);
});

describe("scripts behavior / selection handover and switch conflicts (REQ-099-040)", () => {
  const SHARED_ENTRY_SKILL_REL = ".agents/skills/agentdev-workflow-case-run";
  const CODEX_CONNECTION_REL = ".agents/agentdev/codex";

  function isJunction(p: string): boolean {
    try {
      return fs.lstatSync(p).isSymbolicLink();
    } catch {
      return false;
    }
  }

  function placeForeignJunction(root: string, rel: string): string {
    const junction = path.join(root, rel);
    fs.mkdirSync(path.dirname(junction), { recursive: true });
    if (isJunction(junction)) fs.unlinkSync(junction);
    const foreign = path.join(root, "foreign-target");
    fs.mkdirSync(foreign, { recursive: true });
    fs.writeFileSync(path.join(foreign, "SKILL.md"), "# foreign\n");
    fs.symlinkSync(foreign, junction, "junction");
    return junction;
  }

  function nonInfoLinesIdentifying(r: RunResult, rel: string): string[] {
    const slash = rel.replace(/^\.agents\//, "agents:").replace(/\\/g, "/");
    return (r.stdout + "\n" + r.stderr)
      .split(/\r?\n/)
      .map((l) => l.trim().replace(/\\/g, "/"))
      .filter((l) => l && !l.includes("[INFO]") && l.endsWith(` ${slash}`));
  }

  test("fresh install given only one of -Hosts / -AgentHosts guides how to specify the other", () => {
    const cases = [
      { extra: ["-AgentHosts", "antigravity"], other: "-Hosts", expected: ["opencode", "senpi", "antigravity"] },
      { extra: ["-Hosts", "opencode"], other: "-AgentHosts", expected: ["opencode"] },
    ];
    for (const c of cases) {
      const root = makeConsumerRepo(false);
      try {
        const apply = runInstall(root, "apply", c.extra);
        expect(apply.exitCode).toBe(0);
        expect(readSelectedAgents(root)).toEqual(c.expected);
        const lines = (apply.stdout + "\n" + apply.stderr).split(/\r?\n/);
        expect(lines.some((l) => l.includes(c.other))).toBe(true);
      } finally {
        rmrf(root);
      }
    }
  }, 300000);

  test("a legacy record holding only agentHosts keeps the OpenCode/Senpi selection that placements confirm", () => {
    const cases = [
      { agentHosts: ["codex"], expected: ["opencode", "senpi", "codex"], codexConnectionKept: true },
      { agentHosts: [], expected: ["opencode", "senpi"], codexConnectionKept: false },
    ];
    for (const c of cases) {
      const root = makeConsumerRepo(false);
      try {
        expect(runInstall(root, "apply", ["-AgentHosts", "codex"]).exitCode).toBe(0);
        const recordPath = path.join(root, ".agentdev", "install-state.json");
        const { selectedAgents: _selected, ...record } = JSON.parse(fs.readFileSync(recordPath, "utf-8")) as {
          selectedAgents: string[];
          [k: string]: unknown;
        };
        fs.writeFileSync(recordPath, JSON.stringify({ ...record, agentHosts: c.agentHosts }), "utf-8");

        const apply = runInstall(root, "apply");
        expect(apply.exitCode).toBe(0);
        expect(readSelectedAgents(root)).toEqual(c.expected);
        expect(fs.existsSync(path.join(root, SHARED_ENTRY_SKILL_REL, "SKILL.md"))).toBe(true);
        const codexConnection = path.join(root, ".agents", "agentdev", "codex");
        expect(fs.existsSync(codexConnection)).toBe(c.codexConnectionKept);
      } finally {
        rmrf(root);
      }
    }
  }, 400000);

  test("a switch that leaves an unidentifiable junction on a removed placement target's managed path keeps it, reports the conflict and leaves the record unchanged", () => {
    for (const withRecord of [true, false]) {
      const root = makeConsumerRepo(false);
      try {
        expect(runInstall(root, "apply", ["-Hosts", "both", "-AgentHosts", "codex"]).exitCode).toBe(0);
        const recordPath = path.join(root, ".agentdev", "install-state.json");
        const recordBefore = withRecord ? fs.readFileSync(recordPath) : null;
        if (!withRecord) fs.rmSync(recordPath, { force: true });
        const junction = placeForeignJunction(root, CODEX_CONNECTION_REL);

        const dry = runInstall(root, "dry-run", ["-AgentHosts", "none"]);
        if (withRecord) {
          expect(nonInfoLinesIdentifying(dry, CODEX_CONNECTION_REL).length).toBeGreaterThan(0);
        }

        const apply = runInstall(root, "apply", ["-AgentHosts", "none"]);
        expect(isJunction(junction)).toBe(true);
        if (withRecord) {
          expect(apply.exitCode).not.toBe(0);
          expect(nonInfoLinesIdentifying(apply, CODEX_CONNECTION_REL).length).toBeGreaterThan(0);
          expect(fs.readFileSync(recordPath).equals(recordBefore)).toBe(true);
        } else {
          expect(apply.exitCode).toBe(0);
          expect(readSelectedAgents(root)).toEqual(["opencode", "senpi"]);
        }
      } finally {
        rmrf(root);
      }
    }
  }, 600000);

  test("an unidentifiable junction on the managed path of a placement target that was never selected does not block the install", () => {
    const root = makeConsumerRepo(false);
    try {
      const junction = placeForeignJunction(root, CODEX_CONNECTION_REL);
      const apply = runInstall(root, "apply", ["-Hosts", "opencode"]);
      expect(apply.exitCode).toBe(0);
      expect(readSelectedAgents(root)).toEqual(["opencode"]);
      expect(isJunction(junction)).toBe(true);
      const check = runInstall(root, "check");
      expect(check.exitCode).toBe(0);
    } finally {
      rmrf(root);
    }
  }, 300000);

  test("a switch keeps an unidentifiable junction outside managed paths and updates the record", () => {
    const root = makeConsumerRepo(false);
    try {
      expect(runInstall(root, "apply", ["-Hosts", "both", "-AgentHosts", "codex"]).exitCode).toBe(0);
      const junction = placeForeignJunction(root, ".opencode/skills/user-foreign-skill");
      const apply = runInstall(root, "apply", ["-Hosts", "none"]);
      expect(apply.exitCode).toBe(0);
      expect(readSelectedAgents(root)).toEqual(["codex"]);
      expect(isJunction(junction)).toBe(true);
      expect(runInstall(root, "check").exitCode).toBe(0);
    } finally {
      rmrf(root);
    }
  }, 300000);
});

// --- 15 non-empty selections vs the independently derived placement set (REQ-099-036/037/039/042) ---
const ALL_AGENTS: readonly string[] = ["opencode", "senpi", "codex", "antigravity"];
const NON_EMPTY_SELECTIONS: string[][] = [];
for (let mask = 1; mask < 1 << ALL_AGENTS.length; mask++) {
  NON_EMPTY_SELECTIONS.push(ALL_AGENTS.filter((_, i) => (mask & (1 << i)) !== 0));
}

function selectionToArgs(selection: readonly string[]): string[] {
  const open = selection.filter((a) => a === "opencode" || a === "senpi");
  const agents = selection.filter((a) => a === "codex" || a === "antigravity");
  const value = (names: readonly string[], both: string): string =>
    names.length === 2 ? both : (names[0] ?? "none");
  return ["-Hosts", value(open, "both"), "-AgentHosts", value(agents, "both")];
}

function expectedPlacementRels(root: string, selection: readonly string[]): string[] {
  const rels = new Set<string>();
  const skillsSource = path.join(root, ".agentdev-plugin", "src", "common", "skills");
  for (const name of fs.readdirSync(skillsSource, { withFileTypes: true })) {
    if (name.isDirectory() && name.name.startsWith("agentdev-")) {
      rels.add(`.agents/skills/${name.name}`);
    }
  }
  if (selection.includes("opencode")) {
    rels.add(".opencode/commands/agentdev");
    rels.add(".opencode/tools/agentdev-gh");
    rels.add(".opencode/plugins/agentdev-gh-write-guard");
    rels.add(".opencode/plugins/agentdev-gh-tool");
    rels.add(".opencode/plugins/agentdev-gh-write-guard.ts");
    rels.add(".opencode/plugins/agentdev-gh-tool.ts");
  }
  if (selection.some((a) => a !== "opencode")) {
    rels.add(".agents/agentdev/common");
  }
  if (selection.includes("senpi")) rels.add(".agents/agentdev/senpi");
  if (selection.includes("codex")) rels.add(".agents/agentdev/codex");
  if (selection.includes("antigravity")) rels.add(".agents/agentdev/antigravity");
  return [...rels].sort();
}

function placedProjectionRels(root: string): string[] {
  const rels: string[] = [];
  const scanDir = (dir: string, rel: string): void => {
    for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
      const childRel = `${rel}/${ent.name}`;
      if ((ent as unknown as { isSymbolicLink(): boolean }).isSymbolicLink()) {
        rels.push(childRel);
      } else if (ent.isDirectory()) {
        scanDir(path.join(dir, ent.name), childRel);
      } else if (/^agentdev-.*\.ts$/.test(ent.name)) {
        rels.push(childRel);
      }
    }
  };
  for (const scanRoot of [".opencode", ".agents"]) {
    const full = path.join(root, scanRoot);
    if (fs.existsSync(full)) scanDir(full, scanRoot);
  }
  return rels.filter((rel) => !rel.startsWith(".opencode/skills/") || rel.includes("agentdev-")).sort();
}

describe("scripts behavior / 15 non-empty selections match the independently derived placement set (REQ-099-020, REQ-099-036, REQ-099-037, REQ-099-039, REQ-099-042)", () => {
  for (const selection of NON_EMPTY_SELECTIONS) {
    test(`selection ${selection.join("+")} places exactly its managed projection entries`, () => {
      const root = makeConsumerRepo(false);
      try {
        const expected = expectedPlacementRels(root, selection);
        const first = runInstall(root, "apply", selectionToArgs(selection));
        expect(first.exitCode).toBe(0);
        expect(readSelectedAgents(root)).toEqual(selection);
        expect(placedProjectionRels(root)).toEqual(expected);

        const rerun = runInstall(root, "apply");
        expect(rerun.exitCode).toBe(0);
        expect(placedProjectionRels(root)).toEqual(expected);
        expect(readSelectedAgents(root)).toEqual(selection);

        const check = runInstall(root, "check");
        expect(check.exitCode).toBe(0);
      } finally {
        rmrf(root);
      }
    }, 300000);
  }

  test("an empty selection (-Hosts none -AgentHosts none) is guided and rejected before anything is placed", () => {
    const root = makeConsumerRepo(false);
    try {
      const before = digestTree(path.join(root, ".opencode"));
      const apply = runInstall(root, "apply", ["-Hosts", "none", "-AgentHosts", "none"]);
      expect(apply.exitCode).toBe(1);
      expect(apply.stdout).toContain("配置対象の選択が空です");
      expect(fs.existsSync(path.join(root, ".opencode"))).toBe(false);
      expect(fs.existsSync(path.join(root, ".agents"))).toBe(false);
      expect(fs.existsSync(path.join(root, ".agentdev", "install-state.json"))).toBe(false);
      expect(digestTree(path.join(root, ".opencode"))).toEqual(before);
    } finally {
      rmrf(root);
    }
  }, 120000);
});

describe("scripts behavior / host switch transitions keep and remove exactly the derived entries (REQ-099-038, REQ-099-039)", () => {
  const switchCases: ReadonlyArray<{
    readonly name: string;
    readonly from: readonly string[];
    readonly to: readonly string[];
  }> = [
    { name: "codex -> opencode keeps the shared entry projection and swaps the connection projection", from: ["codex"], to: ["opencode"] },
    { name: "codex+antigravity -> codex removes the antigravity projection and keeps common", from: ["codex", "antigravity"], to: ["codex"] },
    { name: "senpi+codex+antigravity -> opencode removes common and every agent connection projection", from: ["senpi", "codex", "antigravity"], to: ["opencode"] },
  ];
  for (const c of switchCases) {
    test(c.name, () => {
      const root = makeConsumerRepo(false);
      try {
        expect(runInstall(root, "apply", selectionToArgs(c.from)).exitCode).toBe(0);
        const first = runInstall(root, "apply", selectionToArgs(c.to));
        expect(first.exitCode).toBe(0);
        expect(readSelectedAgents(root)).toEqual(c.to);
        expect(placedProjectionRels(root)).toEqual(expectedPlacementRels(root, c.to));

        const dry = runInstall(root, "dry-run", selectionToArgs(c.to));
        expect(dry.exitCode).toBe(0);
        expect(placedProjectionRels(root)).toEqual(expectedPlacementRels(root, c.to));

        const check = runInstall(root, "check");
        expect(check.exitCode).toBe(0);
        expect(placedProjectionRels(root)).toEqual(expectedPlacementRels(root, c.to));
      } finally {
        rmrf(root);
      }
    }, 300000);
  }
});
