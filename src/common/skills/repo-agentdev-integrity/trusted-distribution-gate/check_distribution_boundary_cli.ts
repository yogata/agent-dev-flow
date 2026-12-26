// ADF-COVERS(implementation): REQ-047-009
// CLI entry for the distribution boundary adapter.
//
// Split out of check_distribution_boundary.ts so the orchestrator stays
// under the 250 pure-LOC ceiling. Preserves the documented CLI contract:
//   bun run check_distribution_boundary.ts --root <path> [--profile P] [--json]
// Exit codes per the distribution boundary Design「最終 gate の契約」節:
//   0 ok; 1 violation or invalid execution (adapter-failure:
//   out-of-area-junction / broken-junction / unreadable-directory /
//   missing-original-area / zero-targets — reported distinctly from
//   violations, callers verify root and placements and re-run);
//   2 argument-contract violations and rules startup failure only.
// baseline / exemption 運用は撤廃済みであり、検出違反は免除せず対象側の
// 直接修正で解消する。
//
// Arguments are parsed with node:util parseArgs (strict default): an unknown
// flag (--help included), a positional argument, or a missing option value
// stops before any scan with exit code 2. --root <path> is mandatory and
// must be a non-empty path (no cwd fallback); --profile must be source|link.
// The --root=<path> form and repeated options are accepted by the standard
// API but are not part of the published CLI contract.
//
// Profile values map to the collection labels the adapter can scan from
// the working tree: source / link. The release projection is inspected by
// the trusted gate from the candidate Git OID (the producer generates no
// archive), so there is no archive / archive-installed profile.

import { parseArgs } from "node:util";
import type { Projection } from "./distribution-boundary.ts";
import { checkDistributionRules } from "./distribution-boundary-rules.ts";
import { checkDistributionBoundary } from "./check_distribution_boundary.ts";

function normalizeProfileToProjection(profile: string): Projection | null {
  switch (profile) {
    case "source":
      return "source";
    case "link":
      return "link";
    default:
      return null;
  }
}

export function runCli(): void {
  const args = process.argv.slice(2);
  let root: string | undefined;
  let profile = "source";
  let json = false;
  try {
    const parsed = parseArgs({
      args,
      options: {
        root: { type: "string" },
        profile: { type: "string" },
        json: { type: "boolean" },
      },
    });
    root = parsed.values.root;
    if (parsed.values.profile !== undefined) profile = parsed.values.profile;
    if (parsed.values.json === true) json = true;
  } catch (err) {
    process.stderr.write(
      `error: ${err instanceof Error ? err.message : err}\n`,
    );
    process.exit(2);
  }
  if (root === undefined) {
    process.stderr.write("error: --root <path> is required\n");
    process.exit(2);
  }
  if (root === "") {
    process.stderr.write(
      `error: --root <path> must be a non-empty path (got '')\n`,
    );
    process.exit(2);
  }
  const repoRoot = root;
  const projection = normalizeProfileToProjection(profile);
  if (projection === null) {
    process.stderr.write(
      `error: --profile must be source|link (got '${profile}')\n`,
    );
    process.exit(2);
  }

  const report = checkDistributionBoundary(repoRoot, projection);
  const warnings = report.warnings ?? [];
  if (warnings.length > 0) {
    for (const w of warnings) {
      process.stderr.write(`warning: ${w}\n`);
    }
  }

  // IR-059/IR-047/IR-048 観点を正規実行経路へ統合（AC-04/05: detector 到達可能性）。
  // data/distribution-targets.yaml は原本定義（REQ-047-009）: 欠損・不正時は
  // fail-closed で検査を実行せず停止する（exit 2）。
  let rulesResult;
  try {
    rulesResult = checkDistributionRules(repoRoot);
  } catch (err) {
    process.stderr.write(
      `check_distribution_boundary.ts: ${err instanceof Error ? err.message : err}\n`,
    );
    process.exit(2);
  }
  const combinedOk = report.ok && rulesResult.ok;

  if (json) {
    const payload = { ...report, rules: rulesResult };
    process.stdout.write(JSON.stringify(payload, null, 2) + "\n");
  } else {
    process.stdout.write(`check_distribution_boundary.ts - distribution reference boundary\n`);
    process.stdout.write(`=============================================================\n`);
    process.stdout.write(`profile: ${profile}\n`);
    process.stdout.write(`repoRoot: ${repoRoot}\n`);
    process.stdout.write(`ok: ${report.ok}\n`);
    process.stdout.write(`stats: ${JSON.stringify(report.stats, null, 2)}\n`);
    if (warnings.length > 0) {
      process.stdout.write(`warnings (${warnings.length}):\n`);
      for (const w of warnings) {
        process.stdout.write(`  ${w}\n`);
      }
    }
    process.stdout.write(`failures (${report.failures.length}):\n`);
    for (const f of report.failures) {
      process.stdout.write(
        `  [${f.category}] ${f.file}:${f.line} matched=${f.matched}\n    snippet: ${f.snippet}\n`,
      );
    }
    process.stdout.write(
      `\nrules findings (IR-047/048, scanned=${rulesResult.stats.scanned_files}):\n`,
    );
    for (const f of rulesResult.findings) {
      process.stdout.write(
        `  [${f.rule}] ${f.file}:${f.line} matched=${f.matched}\n    ${f.description}\n`,
      );
    }
  }
  process.exit(combinedOk ? 0 : 1);
}

if (import.meta.main) {
  runCli();
}
