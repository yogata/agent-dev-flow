import { afterAll, beforeAll, describe, expect, test } from "bun:test";
import { spawnSync } from "node:child_process";
import * as fs from "node:fs";
import * as path from "node:path";
import { observeGitState } from "../src/git-state.ts";
import { classifyResumePoint } from "../src/real-state.ts";
import { detectSiblingIntersections } from "../src/sibling-changes.ts";

const root = path.resolve(import.meta.dir, "../../../../../..");
let fixtureRoot = "";
let mainCwd = "";
let siblingA = "";
let siblingB = "";
let baseSha = "";

function git(cwd: string, args: readonly string[]): string {
  const result = spawnSync("git", ["-c", "core.autocrlf=false", ...args], {
    cwd, encoding: "utf8", env: { ...process.env, GIT_AUTHOR_NAME: "fixture",
      GIT_AUTHOR_EMAIL: "fixture@example.com", GIT_COMMITTER_NAME: "fixture",
      GIT_COMMITTER_EMAIL: "fixture@example.com" },
  });
  if (result.status !== 0) throw new Error(result.stderr);
  return result.stdout.trim();
}

describe("実 Git の兄弟 worktree 観測", () => {
  beforeAll(() => {
    const parent = path.join(root, ".agentdev", "tmp");
    fs.mkdirSync(parent, { recursive: true });
    fixtureRoot = fs.mkdtempSync(path.join(parent, "real-state-"));
    mainCwd = path.join(fixtureRoot, "origin");
    fs.mkdirSync(mainCwd);
    git(mainCwd, ["init"]);
    fs.writeFileSync(path.join(mainCwd, "shared-base.txt"), "base\n");
    fs.writeFileSync(path.join(mainCwd, "shared-doomed.txt"), "doomed\n");
    fs.mkdirSync(path.join(mainCwd, "src", "alpha"), { recursive: true });
    fs.writeFileSync(path.join(mainCwd, "src", "alpha", "old-name.ts"), "old\n");
    git(mainCwd, ["add", "."]);
    git(mainCwd, ["commit", "-m", "base"]);
    baseSha = git(mainCwd, ["rev-parse", "HEAD"]);
    siblingA = path.join(fixtureRoot, "sibling-a");
    siblingB = path.join(fixtureRoot, "sibling-b");
    git(mainCwd, ["worktree", "add", siblingA, "-b", "sibling-a"]);
    git(mainCwd, ["worktree", "add", siblingB, "-b", "sibling-b"]);
    fs.writeFileSync(path.join(siblingA, "shared-base.txt"), "changed in a\n");
    fs.writeFileSync(path.join(siblingA, "src", "alpha", "one.ts"), "a\n");
    git(siblingA, ["rm", "shared-doomed.txt"]);
    git(siblingA, ["mv", "src/alpha/old-name.ts", "src/alpha/renamed.ts"]);
    git(siblingA, ["add", "."]);
    git(siblingA, ["commit", "-m", "a commits"]);
    fs.writeFileSync(path.join(siblingA, "src", "alpha", "two.ts"), "staged in a\n");
    git(siblingA, ["add", "src/alpha/two.ts"]);
    fs.writeFileSync(path.join(siblingA, "src", "alpha", "three.ts"), "untracked in a\n");
    fs.mkdirSync(path.join(siblingB, "src", "beta"));
    fs.writeFileSync(path.join(siblingB, "src", "alpha", "two.ts"), "also touched by b\n");
    fs.writeFileSync(path.join(siblingB, "src", "beta", "one.ts"), "b\n");
    git(siblingB, ["add", "."]);
    git(siblingB, ["commit", "-m", "b commits"]);
  });
  afterAll(async () => {
    if (!fixtureRoot) return;
    // Windows の共有違反（EBUSY、ENOTEMPTY）は、git の子プロセスや走査が
    // fixture 配下のハンドルを一時的に保持しているだけで再試行で解消する。
    // 上限付きの再試行を行い、上限に達した場合は失敗させる（黙って残さない）。
    const maxAttempts = 5;
    const retryDelayMs = 250;
    let lastError: unknown = null;
    for (let attempt = 1; attempt <= maxAttempts; attempt++) {
      try {
        fs.rmSync(fixtureRoot, { recursive: true, force: true });
        fixtureRoot = "";
        return;
      } catch (error) {
        const code = (error as NodeJS.ErrnoException | undefined)?.code;
        if (code !== "EBUSY" && code !== "ENOTEMPTY") throw error;
        lastError = error;
        if (attempt < maxAttempts) {
          await new Promise((resolve) => setTimeout(resolve, retryDelayMs));
        }
      }
    }
    throw new Error(
      `fixture cleanup failed after ${maxAttempts} attempts (Windows shared violation): ${fixtureRoot}`,
      { cause: lastError },
    );
  });

  test("committed deletion/rename and staged/untracked changes intersect", () => {
    const a = observeGitState(siblingA, baseSha);
    const b = observeGitState(siblingB, baseSha);
    if (!a.obtainable || !b.obtainable) throw new Error("Git observation failed");
    expect(a.changedPaths).toEqual(["shared-base.txt", "shared-doomed.txt", "src/alpha/old-name.ts",
      "src/alpha/one.ts", "src/alpha/renamed.ts", "src/alpha/three.ts", "src/alpha/two.ts"]);
    expect(b.changedPaths).toEqual(["src/alpha/two.ts", "src/beta/one.ts"]);
    expect(detectSiblingIntersections([{ issue: "#a", ...a }, { issue: "#b", ...b }]))
      .toEqual({ intersections: [{ issues: ["#a", "#b"], paths: ["src/alpha/two.ts"] }], unobtainable: [] });
  });

  test("real worktree observation resumes partial work without another delegation", () => {
    const state = observeGitState(siblingA, baseSha);
    if (!state.obtainable) throw new Error(state.reason);
    const decision = classifyResumePoint({ issue: "#a", taskState: "stopped", delegationResponse: "lost",
      worktree: { obtainable: true, hasCommittedChanges: state.committed.length > 0,
        hasUncommittedChanges: state.uncommitted.length > 0 },
      pullRequest: "absent", recordedOutcome: "none", issueClosed: false, ownershipConfirmed: true });
    expect(decision.resumePoint).toBe("partial");
    expect(decision.rerunForbidden).toBe(true);
    expect(decision.record.status).toBe("active");
  });

  test("clean stopped work with no saved outcomes returns to admission", () => {
    const state = observeGitState(mainCwd, baseSha);
    if (!state.obtainable) throw new Error(state.reason);
    expect(state.changedPaths).toEqual([]);
    const decision = classifyResumePoint({ issue: "#base", taskState: "stopped", delegationResponse: "lost",
      worktree: { obtainable: true, hasCommittedChanges: state.committed.length > 0,
        hasUncommittedChanges: state.uncommitted.length > 0 },
      pullRequest: "absent", recordedOutcome: "none", issueClosed: false, ownershipConfirmed: true });
    expect(decision.resumePoint).toBe("untried");
    expect(decision.rerunForbidden).toBe(false);
  });
});
