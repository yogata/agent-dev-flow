import { spawnSync } from "node:child_process";

/** 実 Git の読取結果。取得不能を空集合へ変換しない。 */
export type GitState =
  | { readonly obtainable: true; readonly baseSha: string; readonly headSha: string;
      readonly committed: readonly string[]; readonly uncommitted: readonly string[];
      readonly changedPaths: readonly string[] }
  | { readonly obtainable: false; readonly reason: string };

function nameStatusPaths(output: string): string[] {
  const fields = output.split("\0");
  const paths: string[] = [];
  for (let index = 0; index < fields.length - 1;) {
    const status = fields[index++];
    const first = fields[index++];
    if (status === undefined || first === undefined) break;
    paths.push(first);
    if (/^[RC]/.test(status)) {
      const second = fields[index++];
      if (second !== undefined) paths.push(second);
    }
  }
  return paths;
}

/** 比較基準は呼出元が対象 Issue の正規基点を明示する。Git だけを読み、書き込まない。 */
export function observeGitState(cwd: string, comparisonRef: string): GitState {
  const git = (args: readonly string[]) => spawnSync("git", args, {
    cwd, encoding: "utf8", timeout: 30_000, maxBuffer: 16 * 1024 * 1024,
    env: { ...process.env, GIT_OPTIONAL_LOCKS: "0", GIT_TERMINAL_PROMPT: "0" },
  });
  const base = git(["merge-base", comparisonRef, "HEAD"]);
  const head = git(["rev-parse", "HEAD"]);
  if (base.status !== 0 || head.status !== 0) {
    return { obtainable: false, reason: "Git base/HEAD observation failed" };
  }
  const baseSha = base.stdout.trim();
  const headSha = head.stdout.trim();
  const committedResult = git(["diff", "--name-status", "-z", "--find-renames", `${baseSha}..${headSha}`, "--"]);
  const staged = git(["diff", "--cached", "--name-status", "-z", "--find-renames", "--"]);
  const unstaged = git(["diff", "--name-status", "-z", "--find-renames", "--"]);
  const untracked = git(["ls-files", "--others", "--exclude-standard", "-z"]);
  const headAfter = git(["rev-parse", "HEAD"]);
  if ([committedResult, staged, unstaged, untracked, headAfter].some((result) => result.status !== 0) ||
      headAfter.stdout.trim() !== headSha) {
    return { obtainable: false, reason: "Git changed-set observation incomplete or HEAD moved" };
  }
  const committed = nameStatusPaths(committedResult.stdout);
  const uncommitted = [...nameStatusPaths(staged.stdout), ...nameStatusPaths(unstaged.stdout),
    ...untracked.stdout.split("\0").filter((entry) => entry.length > 0)];
  return { obtainable: true, baseSha, headSha, committed, uncommitted,
    changedPaths: [...new Set([...committed, ...uncommitted])].sort() };
}
