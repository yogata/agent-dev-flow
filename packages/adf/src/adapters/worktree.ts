import { existsSync } from "node:fs";
import { resolve } from "node:path";
import { type CommandRunner, defaultCommandRunner } from "./github.ts";

export interface WorktreeEntry {
  path: string;
  head: string;
  branch?: string;
  bare: boolean;
}

export function parseWorktreePorcelain(output: string): WorktreeEntry[] {
  const entries: WorktreeEntry[] = [];
  let current: Partial<WorktreeEntry> | null = null;

  const flush = () => {
    if (current && typeof current.path === "string" && typeof current.head === "string") {
      entries.push({
        path: current.path,
        head: current.head,
        ...(current.branch !== undefined ? { branch: current.branch } : {}),
        bare: current.bare ?? false,
      });
    }
    current = null;
  };

  for (const rawLine of output.replace(/\r\n/g, "\n").split("\n")) {
    const line = rawLine.trim();
    if (line.length === 0) {
      flush();
      continue;
    }
    if (line.startsWith("worktree ")) {
      flush();
      current = { path: line.slice("worktree ".length), bare: false };
    } else if (current && line.startsWith("HEAD ")) {
      current.head = line.slice("HEAD ".length);
    } else if (current && line.startsWith("branch ")) {
      current.branch = line.slice("branch ".length).replace(/^refs\/heads\//, "");
    } else if (current && line === "bare") {
      current.bare = true;
    }
  }
  flush();
  return entries;
}

export function listWorktrees(
  rootDir: string,
  runner: CommandRunner = { run: defaultCommandRunner },
): WorktreeEntry[] {
  const res = runner.run("git", ["worktree", "list", "--porcelain"], resolve(rootDir));
  if (res.exitCode !== 0) {
    throw new Error(`git worktree list failed (code ${res.exitCode}): ${res.stderr.trim() || res.stdout.trim()}`);
  }
  return parseWorktreePorcelain(res.stdout);
}

export function createWorktree(
  rootDir: string,
  input: { path: string; branch: string; baseRef?: string },
  runner: CommandRunner = { run: defaultCommandRunner },
): { path: string; branch: string } {
  const root = resolve(rootDir);
  if (!input.path.trim()) {
    throw new Error("Worktree path must be a non-empty string.");
  }
  if (!input.branch.trim()) {
    throw new Error("Worktree branch must be a non-empty string.");
  }
  const absPath = resolve(root, input.path);
  if (existsSync(absPath)) {
    throw new Error(`Worktree target path already exists: ${absPath}`);
  }

  const args = ["worktree", "add", "-b", input.branch, absPath];
  if (input.baseRef !== undefined && input.baseRef.trim().length > 0) {
    args.push(input.baseRef.trim());
  }
  const res = runner.run("git", args, root);
  if (res.exitCode !== 0) {
    throw new Error(`git worktree add failed (code ${res.exitCode}): ${res.stderr.trim() || res.stdout.trim()}`);
  }
  return { path: absPath, branch: input.branch };
}

export function removeWorktree(
  rootDir: string,
  input: { path: string; force?: boolean },
  runner: CommandRunner = { run: defaultCommandRunner },
): { removedPath: string } {
  const root = resolve(rootDir);
  if (!input.path.trim()) {
    throw new Error("Worktree path must be a non-empty string.");
  }
  const absPath = resolve(root, input.path);
  if (absPath === root) {
    throw new Error(`Refusing to remove the main worktree root: ${absPath}`);
  }

  const args = ["worktree", "remove"];
  if (input.force) {
    args.push("--force");
  }
  args.push(absPath);

  const res = runner.run("git", args, root);
  if (res.exitCode !== 0) {
    throw new Error(`git worktree remove failed (code ${res.exitCode}): ${res.stderr.trim() || res.stdout.trim()}`);
  }
  return { removedPath: absPath };
}
