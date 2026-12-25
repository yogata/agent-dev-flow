import { afterEach, describe, expect, test } from "bun:test";
import { spawnSync } from "node:child_process";
import * as fs from "node:fs";
import * as os from "node:os";
import * as path from "node:path";

import {
  decideExitCode,
  runAcceptDefinitionChecks,
  type AcceptDefinitionInput,
  type MechanicalRunner,
} from "../src/accept_definition_checks";

const tempDirs: string[] = [];

afterEach(() => {
  for (const dir of tempDirs.splice(0)) {
    fs.rmSync(dir, { recursive: true, force: true });
  }
}, 30000);

function createTempDir(prefix: string): string {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), prefix));
  tempDirs.push(dir);
  return dir;
}

function runGit(cwd: string, args: readonly string[]): string {
  const res = spawnSync("git", [...args], { cwd, encoding: "utf-8" });
  if (res.status !== 0) {
    throw new Error(`git ${args.join(" ")} failed (${res.status}): ${res.stderr}`);
  }
  return res.stdout ?? "";
}

function setupBareOriginAndClone(files: Record<string, string>): { originDir: string; localDir: string } {
  const rootDir = createTempDir("adf-accept-git-");
  const originDir = path.join(rootDir, "origin.git");
  const seedDir = path.join(rootDir, "seed");
  const localDir = path.join(rootDir, "local");

  fs.mkdirSync(originDir, { recursive: true });
  runGit(originDir, ["init", "--bare", "-b", "main"]);

  runGit(rootDir, ["clone", originDir, seedDir]);
  runGit(seedDir, ["checkout", "-b", "main"]);
  runGit(seedDir, ["config", "core.autocrlf", "false"]);
  runGit(seedDir, ["config", "user.name", "Test User"]);
  runGit(seedDir, ["config", "user.email", "test@example.com"]);
  for (const [rel, content] of Object.entries(files)) {
    const abs = path.join(seedDir, rel);
    fs.mkdirSync(path.dirname(abs), { recursive: true });
    fs.writeFileSync(abs, content, "utf-8");
  }
  runGit(seedDir, ["add", "--", ...Object.keys(files)]);
  runGit(seedDir, ["commit", "-m", "chore: initial seed"]);
  runGit(seedDir, ["push", "-u", "origin", "main"]);

  runGit(rootDir, ["clone", "-c", "core.autocrlf=false", originDir, localDir]);
  runGit(localDir, ["config", "core.autocrlf", "false"]);
  runGit(localDir, ["config", "user.name", "Test User"]);
  runGit(localDir, ["config", "user.email", "test@example.com"]);

  return { originDir, localDir };
}

function createRealGitRunner(): MechanicalRunner {
  return {
    exists(absolutePath) {
      return fs.existsSync(absolutePath);
    },
    run(spec) {
      const res = spawnSync(spec.command, [...spec.args], {
        cwd: spec.cwd,
        encoding: "utf-8",
        timeout: spec.timeoutMs,
      });
      return {
        exitCode: res.status ?? 1,
        stdout: res.stdout ?? "",
        stderr: res.stderr ?? "",
      };
    },
  };
}

function cleanupInput(repoRoot: string, removalPaths: readonly string[]): AcceptDefinitionInput {
  return {
    phase: "canonical-and-cleanup",
    repoRoot,
    branch: "definition/issue-4246",
    prNumber: 4246,
    removalPaths,
    commitMessage: "chore(case-ready): cleanup consumed draft and RU",
  };
}

describe("accept_definition_checks 実 Git 変更範囲保護", () => {
  test("末尾名一致する別パスの事前 stage を対象外として検出し、RU/draft を早期消費せず停止する", () => {
    const { localDir } = setupBareOriginAndClone({
      "a.md": "draft content\n",
      "other/a.md": "other initial\n",
    });

    // 末尾名が一致する別ディレクトリファイルを事前 stage する
    fs.writeFileSync(path.join(localDir, "other/a.md"), "staged foreign change\n", "utf-8");
    runGit(localDir, ["add", "--", "other/a.md"]);

    const headBefore = runGit(localDir, ["rev-parse", "HEAD"]).trim();
    const report = runAcceptDefinitionChecks(cleanupInput(localDir, ["a.md"]), createRealGitRunner());

    expect(report.result.exitCategory).toBe("failure");
    expect(decideExitCode(report)).toBe(1);
    const cleanupStep = report.result.steps.find((s) => s.name === "draft-ru-removal-commit");
    expect(cleanupStep?.status).toBe("fail");
    expect(cleanupStep?.detail.stage).toBe("staged-entries-check");
    expect(cleanupStep?.detail.foreignStagedPaths).toEqual(["other/a.md"]);

    // commit は作成されず、a.md は削除されていない（早期消費防止）
    expect(runGit(localDir, ["rev-parse", "HEAD"]).trim()).toBe(headBefore);
    expect(fs.existsSync(path.join(localDir, "a.md"))).toBe(true);
    expect(fs.readFileSync(path.join(localDir, "a.md"), "utf-8")).toBe("draft content\n");

    // 対象外 other/a.md の事前 stage 状態と本文は保持される
    const statusRaw = runGit(localDir, ["status", "--porcelain", "-z"]);
    expect(statusRaw.split("\0")).toContain("M  other/a.md");
    expect(fs.readFileSync(path.join(localDir, "other/a.md"), "utf-8")).toBe("staged foreign change\n");
  }, 30000);

  test("日本語・空白を含む複数削除対象を正確に削除 commit し、未 stage・未追跡ファイルを保持する", () => {
    const draftPath = ".agentdev/drafts/req-draft-日本語 テスト.md";
    const ruPath = ".agentdev/backlog/req-units/RU-0001.md";
    const { localDir } = setupBareOriginAndClone({
      [draftPath]: "draft body\n",
      [ruPath]: "ru body\n",
      "keep.md": "keep initial\n",
    });

    fs.writeFileSync(path.join(localDir, "keep.md"), "unstaged keep change\n", "utf-8");
    fs.writeFileSync(path.join(localDir, "untracked 日本語.txt"), "untracked body\n", "utf-8");

    const report = runAcceptDefinitionChecks(cleanupInput(localDir, [draftPath, ruPath]), createRealGitRunner());

    expect(report.result.exitCategory).toBe("success");
    expect(decideExitCode(report)).toBe(0);
    expect(fs.existsSync(path.join(localDir, draftPath))).toBe(false);
    expect(fs.existsSync(path.join(localDir, ruPath))).toBe(false);

    const committedFilesRaw = runGit(localDir, ["diff-tree", "--no-commit-id", "--name-only", "-z", "-r", "HEAD"]);
    const committedFiles = committedFilesRaw.split("\0").filter((p) => p.length > 0).sort();
    expect(committedFiles).toEqual([ruPath, draftPath].sort());

    const statusRaw = runGit(localDir, ["status", "--porcelain", "-z"]);
    const statusEntries = statusRaw.split("\0").filter((entry) => entry.length > 0);
    expect(statusEntries).toContain(" M keep.md");
    expect(statusEntries).toContain("?? untracked 日本語.txt");
    expect(fs.readFileSync(path.join(localDir, "keep.md"), "utf-8")).toBe("unstaged keep change\n");
    expect(fs.readFileSync(path.join(localDir, "untracked 日本語.txt"), "utf-8")).toBe("untracked body\n");
  }, 30000);

  test("削除後の再実行でも二重削除や空コミット失敗を起こさず冪等に完了する", () => {
    const draftPath = ".agentdev/drafts/req-draft-resume.md";
    const ruPath = ".agentdev/backlog/req-units/RU-0002.md";
    const { localDir } = setupBareOriginAndClone({
      [draftPath]: "draft\n",
      [ruPath]: "ru\n",
    });

    const first = runAcceptDefinitionChecks(cleanupInput(localDir, [draftPath, ruPath]), createRealGitRunner());
    expect(first.result.exitCategory).toBe("success");
    const headAfterFirst = runGit(localDir, ["rev-parse", "HEAD"]).trim();

    // 2 回目の再実行（すでに両ファイルとも削除済み）
    const second = runAcceptDefinitionChecks(cleanupInput(localDir, [draftPath, ruPath]), createRealGitRunner());
    expect(second.result.exitCategory).toBe("success");
    expect(runGit(localDir, ["rev-parse", "HEAD"]).trim()).toBe(headAfterFirst);
    const step = second.result.steps.find((s) => s.name === "draft-ru-removal-commit");
    expect(step?.detail.removedPaths).toEqual([]);
    expect(step?.detail.skippedPaths).toEqual([draftPath, ruPath]);
  }, 30000);
});
