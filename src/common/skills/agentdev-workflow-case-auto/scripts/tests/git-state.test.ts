import { expect, test } from "bun:test";
import { spawnSync } from "node:child_process";
import * as fs from "node:fs";
import * as path from "node:path";
import { observeGitState } from "../src/git-state.ts";
import { detectSiblingIntersections } from "../src/sibling-changes.ts";
import { classifyResumePoint } from "../src/real-state.ts";
import { planSlotAdmissions } from "../src/slot_queue.ts";

const root = path.resolve(import.meta.dir, "../../../../../..");

test("production Git observation includes staged rename sides, unstaged deletion and Unicode untracked files", () => {
  const parent = path.join(root, ".agentdev/tmp");
  fs.mkdirSync(parent, { recursive: true });
  const fixture = fs.mkdtempSync(path.join(parent, "git-state-"));
  const git = (...args: string[]) => {
    const result = spawnSync("git", ["-c", "core.autocrlf=false", ...args], { cwd: fixture, encoding: "utf8",
      env: { ...process.env, GIT_AUTHOR_NAME: "fixture", GIT_AUTHOR_EMAIL: "fixture@example.com",
        GIT_COMMITTER_NAME: "fixture", GIT_COMMITTER_EMAIL: "fixture@example.com" } });
    if (result.status !== 0) throw new Error(result.stderr);
    return result.stdout.trim();
  };
  try {
    git("init");
    fs.writeFileSync(path.join(fixture, "old.txt"), "rename\n");
    fs.writeFileSync(path.join(fixture, "deleted.txt"), "delete\n");
    fs.writeFileSync(path.join(fixture, "edited.txt"), "base\n");
    git("add", "old.txt", "deleted.txt", "edited.txt");
    git("commit", "-m", "base");
    const base = git("rev-parse", "HEAD");
    git("mv", "old.txt", "new.txt");
    fs.unlinkSync(path.join(fixture, "deleted.txt"));
    fs.writeFileSync(path.join(fixture, "edited.txt"), "unstaged\n");
    fs.writeFileSync(path.join(fixture, " 日本語.txt"), "untracked\n");
    const state = observeGitState(fixture, base);
    expect(state.obtainable).toBe(true);
    if (!state.obtainable) throw new Error(state.reason);
    expect(state.changedPaths).toEqual([" 日本語.txt", "deleted.txt", "edited.txt", "new.txt", "old.txt"]);
    expect(detectSiblingIntersections([
      { issue: "1", ...state },
      { issue: "2", obtainable: true, changedPaths: ["old.txt", "deleted.txt"] },
    ]).intersections).toEqual([{ issues: ["1", "2"], paths: ["deleted.txt", "old.txt"] }]);
    const decision = classifyResumePoint({
      issue: "1", taskState: "stopped", delegationResponse: "cancelled", ownershipConfirmed: true,
      pullRequest: "absent", recordedOutcome: "none", issueClosed: false,
      worktree: { obtainable: true, hasCommittedChanges: state.committed.length > 0,
        hasUncommittedChanges: state.uncommitted.length > 0 },
    });
    expect(decision.action).toBe("recover-uncommitted");
    expect(planSlotAdmissions({ candidates: [{ issue: "1", dependsOn: [] }],
      records: new Map([["1", decision.record]]), activeIssues: [] }).admissions).toEqual([]);
    expect(observeGitState(fixture, "nonexistent-reference").obtainable).toBe(false);
  } finally {
    fs.rmSync(fixture, { recursive: true, force: true });
  }
});

test("Git path whitespace is preserved and unknown siblings cannot establish no intersection", () => {
  expect(detectSiblingIntersections([
    { issue: "1", obtainable: true, changedPaths: [" leading", "line\nbreak", "trailing "] },
    { issue: "2", obtainable: true, changedPaths: ["leading", "line\nbreak", "trailing"] },
    { issue: "3", obtainable: false },
  ])).toEqual({ intersections: [{ issues: ["1", "2"], paths: ["line\nbreak"] }], unobtainable: ["3"] });
});
