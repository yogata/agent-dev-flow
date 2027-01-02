import { runCaseCommand } from "./commands/case.ts";
import { runContextCommand } from "./commands/context.ts";
import { runGhCommand } from "./commands/gh.ts";
import { type CliResult, runInitCommand } from "./commands/init.ts";
import { runLearningCommand } from "./commands/learning.ts";
import { runNextCommand } from "./commands/next.ts";
import { runPhaseCommand } from "./commands/phase.ts";
import { runStatusCommand } from "./commands/status.ts";
import { runTraceCommand } from "./commands/trace.ts";
import { runVerifyCommand } from "./commands/verify.ts";
import { runWorktreeCommand } from "./commands/worktree.ts";

const HELP_TEXT = `adf - Unified document-driven workflow engine CLI

Usage:
  adf init [--root <dir>] [--github-mode <none|read-only|sync>] [--phases <a,b,c>] [--repo <owner/name>] [--trace-stage <manufacturing|v-model>] [--force] [--json]
  adf status [--root <dir>] [--json]
  adf next [--root <dir>] [--json]
  adf context (--initiative <id> | --case <id>) [--root <dir>] [--json]
  adf phase start --id <id> --title <title> --version <ver> [--phase <p>] [--root <dir>] [--json]
  adf phase tasks add --initiative <id> --id <themeId> --title <title> [--candidate] [--unresolved <a,b>] [--root <dir>] [--json]
  adf phase tasks retire --id <themeId> --action <merged|deprecated> --reason <reason> [--successors <id1,id2>] [--root <dir>] [--json]
  adf phase apply --initiative <id> --id <decId> --approved-by <approver> --summary <text> [--source direct-user|external-return] [--artifacts <a,b>] [--root <dir>] [--json]
  adf phase transition --initiative <id> --approved-by <approver> [--to <phase>] [--adopted <a,b>] [--constraints <a,b>] [--unresolved <a,b>] [--candidates <a,b>] [--root <dir>] [--json]
  adf trace node add --id <id> --kind <kind> [--path <relPath>] [--title <title>] [--root <dir>] [--json]
  adf trace node remove --id <id> [--root <dir>] [--json]
  adf trace link add --from <id> --to <id> --relation <resolves|refines|implements|verifies> [--root <dir>] [--json]
  adf trace link remove --from <id> --to <id> --relation <resolves|refines|implements|verifies> [--root <dir>] [--json]
  adf trace check [--root <dir>] [--json]
  adf trace coverage [--root <dir>] [--json]
  adf trace impact --id <nodeId> [--root <dir>] [--json]
  adf case open --id <id> --title <title> --mode <fast|define> --criteria <a,b> [--initiative <initId>] [--root <dir>] [--json]
  adf case ready --id <id> [--root <dir>] [--json]
  adf case run --id <id> [--root <dir>] [--json]
  adf case block --id <id> --reason <reason> [--root <dir>] [--json]
  adf case close --id <id> --evidence <a,b> [--root <dir>] [--json]
  adf gh issue view --number <n> [--root <dir>] [--json]
  adf gh issue create --title <title> (--body <text> | --body-file <path>) [--labels <a,b>] [--root <dir>] [--json]
  adf gh issue comment --number <n> (--body <text> | --body-file <path>) [--root <dir>] [--json]
  adf gh pr view --number <n> [--root <dir>] [--json]
  adf learning add --id <id> --category <domain|architecture|design|collaboration> --title <title> --insight <text> [--source-ref <ref>] [--root <dir>] [--json]
  adf learning list [--category <cat>] [--root <dir>] [--json]
  adf worktree list [--root <dir>] [--json]
  adf worktree create --path <path> --branch <branch> [--base <ref>] [--root <dir>] [--json]
  adf worktree remove --path <path> [--force] [--root <dir>] [--json]
  adf verify [--cmd <command>]... [--root <dir>] [--json]
  adf --help
`;

export function runCli(argv: string[]): CliResult {
  const [command, ...rest] = argv;

  if (!command || command === "--help" || command === "-h" || command === "help") {
    return { exitCode: 0, stdout: HELP_TEXT, stderr: "" };
  }

  switch (command) {
    case "init":
      return runInitCommand(rest);
    case "status":
      return runStatusCommand(rest);
    case "next":
      return runNextCommand(rest);
    case "context":
      return runContextCommand(rest);
    case "phase":
      return runPhaseCommand(rest);
    case "trace":
      return runTraceCommand(rest);
    case "case":
      return runCaseCommand(rest);
    case "gh":
      return runGhCommand(rest);
    case "learning":
      return runLearningCommand(rest);
    case "worktree":
      return runWorktreeCommand(rest);
    case "verify":
      return runVerifyCommand(rest);
    default:
      return {
        exitCode: 1,
        stdout: "",
        stderr: `Unknown command: "${command}"\n\n${HELP_TEXT}`,
      };
  }
}

if (import.meta.main) {
  const result = runCli(process.argv.slice(2));
  if (result.stdout) {
    process.stdout.write(result.stdout);
  }
  if (result.stderr) {
    process.stderr.write(result.stderr);
  }
  process.exit(result.exitCode);
}
