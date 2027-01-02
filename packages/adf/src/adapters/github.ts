import { createHash } from "node:crypto";
import type { GithubMode } from "../core/types.ts";

export interface CommandResult {
  exitCode: number;
  stdout: string;
  stderr: string;
}

export interface CommandRunner {
  run(command: string, args: string[], cwd?: string): CommandResult;
}

export function defaultCommandRunner(command: string, args: string[], cwd?: string): CommandResult {
  const proc = Bun.spawnSync([command, ...args], {
    ...(cwd !== undefined ? { cwd } : {}),
  });
  return {
    exitCode: proc.exitCode,
    stdout: proc.stdout.toString("utf8"),
    stderr: proc.stderr.toString("utf8"),
  };
}

export function normalizeBodyDigest(body: string): string {
  const normalized = body.replace(/\r\n/g, "\n").replace(/\n+$/, "");
  return createHash("sha256").update(normalized, "utf8").digest("hex");
}

export interface GithubCapabilities {
  mode: GithubMode;
  canRead: boolean;
  canWrite: boolean;
}

export interface GithubAdapterOptions {
  repo?: string;
  runner?: CommandRunner;
}

export interface GithubIssueSummary {
  number: number;
  title: string;
  state: string;
  url: string;
  body: string;
  bodyDigest: string;
}

export interface GithubPrSummary {
  number: number;
  title: string;
  state: string;
  url: string;
  headRefName: string;
  mergeable: string;
}

function parseIssueNumberFromUrl(url: string): number {
  const trimmed = url.trim();
  const match = /\/issues\/(\d+)(?:$|[/?#])/.exec(trimmed);
  if (!match) {
    throw new Error(`Failed to extract issue number from gh output: "${trimmed}"`);
  }
  return Number(match[1]);
}

export class GithubAdapter {
  readonly mode: GithubMode;
  readonly repo?: string;
  readonly runner: CommandRunner;

  constructor(mode: GithubMode, options: GithubAdapterOptions = {}) {
    this.mode = mode;
    this.repo = options.repo;
    this.runner = options.runner ?? { run: defaultCommandRunner };
  }

  canRead(): boolean {
    return this.mode === "read-only" || this.mode === "sync";
  }

  canWrite(): boolean {
    return this.mode === "sync";
  }

  capabilities(): GithubCapabilities {
    return {
      mode: this.mode,
      canRead: this.canRead(),
      canWrite: this.canWrite(),
    };
  }

  assertReadAllowed(operation: string): void {
    if (!this.canRead()) {
      throw new Error(
        `GitHub read operation "${operation}" is disabled when github.mode is "${this.mode}".`,
      );
    }
  }

  assertWriteAllowed(operation: string): void {
    if (!this.canWrite()) {
      throw new Error(
        `GitHub write operation "${operation}" is disabled when github.mode is "${this.mode}".`,
      );
    }
  }

  private repoArgs(): string[] {
    return this.repo ? ["--repo", this.repo] : [];
  }

  readIssue(issueNumber: number, cwd?: string): GithubIssueSummary {
    this.assertReadAllowed("issue_read");
    if (!Number.isInteger(issueNumber) || issueNumber <= 0) {
      throw new Error(`Invalid issue number: ${String(issueNumber)}`);
    }
    const res = this.runner.run(
      "gh",
      ["issue", "view", String(issueNumber), "--json", "number,title,state,url,body", ...this.repoArgs()],
      cwd,
    );
    if (res.exitCode !== 0) {
      throw new Error(`gh issue view failed (code ${res.exitCode}): ${res.stderr.trim() || res.stdout.trim()}`);
    }
    let parsed: Record<string, unknown>;
    try {
      parsed = JSON.parse(res.stdout) as Record<string, unknown>;
    } catch (err) {
      throw new Error(`Failed to parse gh issue view JSON: ${err instanceof Error ? err.message : String(err)}`);
    }
    if (
      typeof parsed.number !== "number" ||
      typeof parsed.title !== "string" ||
      typeof parsed.state !== "string" ||
      typeof parsed.url !== "string" ||
      typeof parsed.body !== "string"
    ) {
      throw new Error("gh issue view returned incomplete fields.");
    }
    return {
      number: parsed.number,
      title: parsed.title,
      state: parsed.state,
      url: parsed.url,
      body: parsed.body,
      bodyDigest: normalizeBodyDigest(parsed.body),
    };
  }

  readPr(prNumber: number, cwd?: string): GithubPrSummary {
    this.assertReadAllowed("pr_read");
    if (!Number.isInteger(prNumber) || prNumber <= 0) {
      throw new Error(`Invalid PR number: ${String(prNumber)}`);
    }
    const res = this.runner.run(
      "gh",
      [
        "pr",
        "view",
        String(prNumber),
        "--json",
        "number,title,state,url,headRefName,mergeable",
        ...this.repoArgs(),
      ],
      cwd,
    );
    if (res.exitCode !== 0) {
      throw new Error(`gh pr view failed (code ${res.exitCode}): ${res.stderr.trim() || res.stdout.trim()}`);
    }
    let parsed: Record<string, unknown>;
    try {
      parsed = JSON.parse(res.stdout) as Record<string, unknown>;
    } catch (err) {
      throw new Error(`Failed to parse gh pr view JSON: ${err instanceof Error ? err.message : String(err)}`);
    }
    if (
      typeof parsed.number !== "number" ||
      typeof parsed.title !== "string" ||
      typeof parsed.state !== "string" ||
      typeof parsed.url !== "string" ||
      typeof parsed.headRefName !== "string" ||
      typeof parsed.mergeable !== "string"
    ) {
      throw new Error("gh pr view returned incomplete fields.");
    }
    return {
      number: parsed.number,
      title: parsed.title,
      state: parsed.state,
      url: parsed.url,
      headRefName: parsed.headRefName,
      mergeable: parsed.mergeable,
    };
  }

  createIssue(
    input: { title: string; body: string; labels?: string[] },
    cwd?: string,
  ): GithubIssueSummary {
    this.assertWriteAllowed("issue_create");
    if (!input.title.trim()) {
      throw new Error("Issue title must be a non-empty string.");
    }
    const args = ["issue", "create", "--title", input.title, "--body", input.body];
    for (const label of input.labels ?? []) {
      args.push("--label", label);
    }
    args.push(...this.repoArgs());

    const res = this.runner.run("gh", args, cwd);
    if (res.exitCode !== 0) {
      throw new Error(`gh issue create failed (code ${res.exitCode}): ${res.stderr.trim() || res.stdout.trim()}`);
    }
    const issueNumber = parseIssueNumberFromUrl(res.stdout);
    const readBack = this.readIssue(issueNumber, cwd);
    const expectedDigest = normalizeBodyDigest(input.body);
    if (readBack.bodyDigest !== expectedDigest) {
      throw new Error(
        `Issue #${issueNumber} body verification failed: expected sha256=${expectedDigest}, got ${readBack.bodyDigest}.`,
      );
    }
    return readBack;
  }

  addIssueComment(
    issueNumber: number,
    body: string,
    cwd?: string,
  ): { issueNumber: number; bodyDigest: string } {
    this.assertWriteAllowed("comment_create");
    if (!Number.isInteger(issueNumber) || issueNumber <= 0) {
      throw new Error(`Invalid issue number: ${String(issueNumber)}`);
    }
    const res = this.runner.run(
      "gh",
      ["issue", "comment", String(issueNumber), "--body", body, ...this.repoArgs()],
      cwd,
    );
    if (res.exitCode !== 0) {
      throw new Error(
        `gh issue comment failed (code ${res.exitCode}): ${res.stderr.trim() || res.stdout.trim()}`,
      );
    }
    return {
      issueNumber,
      bodyDigest: normalizeBodyDigest(body),
    };
  }
}

export function createGithubAdapter(
  mode: GithubMode,
  options: GithubAdapterOptions = {},
): GithubAdapter {
  return new GithubAdapter(mode, options);
}
