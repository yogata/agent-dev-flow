import { afterEach, beforeEach, describe, expect, test } from "bun:test";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import {
  type CommandRunner,
  createGithubAdapter,
  normalizeBodyDigest,
} from "../src/adapters/github.ts";
import {
  createWorktree,
  listWorktrees,
  parseWorktreePorcelain,
  removeWorktree,
} from "../src/adapters/worktree.ts";

const CLI_ENTRY = resolve(import.meta.dir, "../src/cli/main.ts");

function runGit(cwd: string, args: string[]) {
  const proc = Bun.spawnSync(["git", ...args], { cwd });
  if (proc.exitCode !== 0) {
    throw new Error(`git ${args.join(" ")} failed: ${proc.stderr.toString("utf8")}`);
  }
}

describe("Slice 6: gh read-back verify and git worktree adapter", () => {
  let tempDir: string;

  beforeEach(() => {
    tempDir = mkdtempSync(join(tmpdir(), "adf-slice6-"));
  });

  afterEach(() => {
    rmSync(tempDir, { recursive: true, force: true });
  });

  test("GithubAdapter enforces mode boundaries and verifies created issue body via read-back", () => {
    const none = createGithubAdapter("none");
    expect(() => none.readIssue(1)).toThrow(/disabled/);
    expect(() => none.createIssue({ title: "t", body: "b" })).toThrow(/disabled/);

    const readOnlyRunner: CommandRunner = {
      run: (_cmd, args) => {
        if (args[0] === "issue" && args[1] === "view") {
          return {
            exitCode: 0,
            stdout: JSON.stringify({
              number: 10,
              title: "Read test",
              state: "OPEN",
              url: "https://github.com/example/repo/issues/10",
              body: "hello\n",
            }),
            stderr: "",
          };
        }
        if (args[0] === "pr" && args[1] === "view") {
          return {
            exitCode: 0,
            stdout: JSON.stringify({
              number: 20,
              title: "PR test",
              state: "OPEN",
              url: "https://github.com/example/repo/pull/20",
              headRefName: "feat/x",
              mergeable: "MERGEABLE",
            }),
            stderr: "",
          };
        }
        return { exitCode: 1, stdout: "", stderr: "unexpected call" };
      },
    };
    const readOnly = createGithubAdapter("read-only", { repo: "example/repo", runner: readOnlyRunner });
    const issue = readOnly.readIssue(10);
    expect(issue.number).toBe(10);
    expect(issue.bodyDigest).toBe(normalizeBodyDigest("hello\r\n"));
    expect(readOnly.readPr(20).headRefName).toBe("feat/x");
    expect(() => readOnly.createIssue({ title: "t", body: "b" })).toThrow(/disabled/);
    expect(() => readOnly.addIssueComment(10, "comment")).toThrow(/disabled/);

    const syncOkRunner: CommandRunner = {
      run: (_cmd, args) => {
        if (args[0] === "issue" && args[1] === "create") {
          return { exitCode: 0, stdout: "https://github.com/example/repo/issues/42\n", stderr: "" };
        }
        if (args[0] === "issue" && args[1] === "view") {
          return {
            exitCode: 0,
            stdout: JSON.stringify({
              number: 42,
              title: "Created",
              state: "OPEN",
              url: "https://github.com/example/repo/issues/42",
              body: "line1\nline2\n",
            }),
            stderr: "",
          };
        }
        if (args[0] === "issue" && args[1] === "comment") {
          return { exitCode: 0, stdout: "", stderr: "" };
        }
        return { exitCode: 1, stdout: "", stderr: "unexpected call" };
      },
    };
    const syncOk = createGithubAdapter("sync", { runner: syncOkRunner });
    const created = syncOk.createIssue({ title: "Created", body: "line1\r\nline2" });
    expect(created.number).toBe(42);
    expect(syncOk.addIssueComment(42, "verified").bodyDigest).toBe(normalizeBodyDigest("verified"));

    const mismatchRunner: CommandRunner = {
      run: (_cmd, args) => {
        if (args[0] === "issue" && args[1] === "create") {
          return { exitCode: 0, stdout: "https://github.com/example/repo/issues/43\n", stderr: "" };
        }
        return {
          exitCode: 0,
          stdout: JSON.stringify({
            number: 43,
            title: "Mismatch",
            state: "OPEN",
            url: "https://github.com/example/repo/issues/43",
            body: "corrupted",
          }),
          stderr: "",
        };
      },
    };
    const syncMismatch = createGithubAdapter("sync", { runner: mismatchRunner });
    expect(() => syncMismatch.createIssue({ title: "Mismatch", body: "expected" })).toThrow(
      /body verification failed/,
    );
  });

  test("parseWorktreePorcelain parses entries and strips refs/heads/", () => {
    const parsed = parseWorktreePorcelain(
      [
        "worktree /repo",
        "HEAD abcdef123456",
        "branch refs/heads/main",
        "",
        "worktree /repo-wt",
        "HEAD 999999888888",
        "branch refs/heads/feat/test",
        "",
      ].join("\n"),
    );
    expect(parsed).toEqual([
      { path: "/repo", head: "abcdef123456", branch: "main", bare: false },
      { path: "/repo-wt", head: "999999888888", branch: "feat/test", bare: false },
    ]);
  });

  test("real git worktree create/list/remove and CLI list E2E", () => {
    const repoDir = join(tempDir, "repo");
    const wtDir = join(tempDir, "wt-feat");
    runGit(tempDir, ["init", repoDir]);
    writeFileSync(join(repoDir, "README.md"), "# test\n", "utf8");
    runGit(repoDir, ["add", "README.md"]);
    runGit(repoDir, ["-c", "user.name=Test", "-c", "user.email=test@example.com", "commit", "-m", "init"]);

    expect(() => removeWorktree(repoDir, { path: "." })).toThrow(/Refusing to remove the main worktree root/);

    const created = createWorktree(repoDir, { path: wtDir, branch: "feat/wt-test" });
    expect(created.branch).toBe("feat/wt-test");

    const list = listWorktrees(repoDir);
    expect(list.length).toBe(2);
    expect(list.some((w) => w.branch === "feat/wt-test")).toBe(true);

    const cliList = Bun.spawnSync(["bun", "run", CLI_ENTRY, "worktree", "list", "--root", repoDir, "--json"]);
    expect(cliList.exitCode).toBe(0);
    const parsed = JSON.parse(cliList.stdout.toString("utf8"));
    expect(parsed.worktrees.length).toBe(2);

    const removed = removeWorktree(repoDir, { path: wtDir });
    expect(removed.removedPath).toBe(resolve(wtDir));
    expect(listWorktrees(repoDir).length).toBe(1);
  });
});
