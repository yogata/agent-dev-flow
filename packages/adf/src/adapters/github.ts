import type { GithubMode } from "../core/types.ts";

export interface CommandResult {
  exitCode: number;
  stdout: string;
  stderr: string;
}

export interface CommandRunner {
  run(command: string, args: string[], cwd?: string): CommandResult;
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

export class GithubAdapter {
  readonly mode: GithubMode;
  readonly repo?: string;
  readonly runner?: CommandRunner;

  constructor(mode: GithubMode, options: GithubAdapterOptions = {}) {
    this.mode = mode;
    this.repo = options.repo;
    this.runner = options.runner;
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
}

export function createGithubAdapter(
  mode: GithubMode,
  options: GithubAdapterOptions = {},
): GithubAdapter {
  return new GithubAdapter(mode, options);
}
