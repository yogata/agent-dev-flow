import { describe, expect, test } from "bun:test";
import { existsSync, readFileSync } from "node:fs";
import { dirname, resolve, sep } from "node:path";

// TS-013: 親 SKILL.md から全分割先 reference への参照到達を検証する。
// 分割先が親文書の参照網から外れていないこと（参照到達契約）を決定論的に確認する。

const REPO_ROOT = resolve(import.meta.dir, "..", "..", "..", "..", "..", "..");

type Unit = {
  skillDir: string;
  entryDocs: string[];
  splitDocs: string[];
};

const UNITS: Unit[] = [
  {
    skillDir: "src/common/skills/agentdev-adversarial-review",
    entryDocs: ["src/common/skills/agentdev-adversarial-review/SKILL.md"],
    splitDocs: [
      "src/common/skills/agentdev-adversarial-review/references/adversarial-review-conventional-flow.md",
      "src/common/skills/agentdev-adversarial-review/references/adversarial-review-protocol.md",
      "src/common/skills/agentdev-adversarial-review/references/caller-integration-procedure.md",
      "src/common/skills/agentdev-adversarial-review/references/consensus-and-output.md",
      "src/common/skills/agentdev-adversarial-review/references/deliberation-operations.md",
      "src/common/skills/agentdev-adversarial-review/references/review-strategy.md",
      "src/common/skills/agentdev-adversarial-review/references/review-strategy-detail.md",
    ],
  },
  {
    skillDir: "src/common/skills/agentdev-workflow-case-run",
    entryDocs: [
      "src/common/skills/agentdev-workflow-case-run/SKILL.md",
      "src/common/skills/agentdev-workflow-case-run/references/harness-delegation.md",
    ],
    splitDocs: [
      "src/common/skills/agentdev-workflow-case-run/references/covers-declaration-cleanup.md",
      "src/common/skills/agentdev-workflow-case-run/references/delegation-launch.md",
      "src/common/skills/agentdev-workflow-case-run/references/delegation-procedure-details.md",
      "src/common/skills/agentdev-workflow-case-run/references/distribution-boundary-final-gate.md",
      "src/common/skills/agentdev-workflow-case-run/references/result-processing.md",
      "src/common/skills/agentdev-workflow-case-run/references/sibling-cross-check.md",
      "src/common/skills/agentdev-workflow-case-run/references/step-s1-resume.md",
      "src/common/skills/agentdev-workflow-case-run/references/step-s2-issue-judgment.md",
      "src/common/skills/agentdev-workflow-case-run/references/step-s3-gates.md",
      "src/common/skills/agentdev-workflow-case-run/references/step-s3-preparation.md",
      "src/common/skills/agentdev-workflow-case-run/references/test-scope-selection.md",
      "src/common/skills/agentdev-workflow-case-run/references/traceability-usage.md",
      "src/common/skills/agentdev-workflow-case-run/references/verify-only-closure.md",
      "src/common/skills/agentdev-workflow-case-run/references/adversarial-review-insertion.md",
      "src/common/skills/agentdev-workflow-case-run/references/category-design.md",
      "src/common/skills/agentdev-workflow-case-run/references/delegation-instruction-discipline.md",
      "src/common/skills/agentdev-workflow-case-run/references/delegation-prompt-construction.md",
      "src/common/skills/agentdev-workflow-case-run/references/launch-environment.md",
      "src/common/skills/agentdev-workflow-case-run/references/launch-failure-recovery.md",
      "src/common/skills/agentdev-workflow-case-run/references/structured-context-serialization.md",
    ],
  },
  {
    skillDir: "src/common/skills/agentdev-workflow-case-auto",
    entryDocs: ["src/common/skills/agentdev-workflow-case-auto/SKILL.md"],
    splitDocs: [
      "src/common/skills/agentdev-workflow-case-auto/references/adversarial-stop-propagation.md",
      "src/common/skills/agentdev-workflow-case-auto/references/completion-report-details.md",
      "src/common/skills/agentdev-workflow-case-auto/references/completion-report-procedure.md",
      "src/common/skills/agentdev-workflow-case-auto/references/input-output-contract.md",
      "src/common/skills/agentdev-workflow-case-auto/references/input-resolution-and-branch.md",
      "src/common/skills/agentdev-workflow-case-auto/references/orchestration-stage-model.md",
      "src/common/skills/agentdev-workflow-case-auto/references/parent-decision-resolution.md",
      "src/common/skills/agentdev-workflow-case-auto/references/reporting-and-handoff.md",
      "src/common/skills/agentdev-workflow-case-auto/references/step3-orchestration-1.md",
      "src/common/skills/agentdev-workflow-case-auto/references/step3-orchestration-2.md",
      "src/common/skills/agentdev-workflow-case-auto/references/step3-orchestration-3.md",
      "src/common/skills/agentdev-workflow-case-auto/references/step3-orchestration-4.md",
    ],
  },
  {
    skillDir: "src/common/skills/agentdev-workflow-backlog-auto",
    entryDocs: ["src/common/skills/agentdev-workflow-backlog-auto/SKILL.md"],
    splitDocs: [
      "src/common/skills/agentdev-workflow-backlog-auto/references/branches-resume-and-handoff.md",
      "src/common/skills/agentdev-workflow-backlog-auto/references/execution-and-completion.md",
      "src/common/skills/agentdev-workflow-backlog-auto/references/release-stage.md",
      "src/common/skills/agentdev-workflow-backlog-auto/references/release-verification.md",
      "src/common/skills/agentdev-workflow-backlog-auto/references/set-state-initiation.md",
      "src/common/skills/agentdev-workflow-backlog-auto/references/stage2-queue-and-state.md",
    ],
  },
];

function linkedMdTargets(docAbsPath: string, skillDirAbs: string): string[] {
  const text = readFileSync(docAbsPath, "utf8");
  const targets: string[] = [];
  const re = /\]\(([^()\s]+\.md)(#[^)\s]*)?\)/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(text)) !== null) {
    const raw = m[1] ?? "";
    if (/^[a-z][a-z0-9+.-]*:\/\//i.test(raw)) continue;
    const abs = resolve(dirname(docAbsPath), raw);
    if (!abs.startsWith(skillDirAbs + sep)) continue;
    targets.push(abs);
  }
  return targets;
}

function reachableDocs(unit: Unit): Set<string> {
  const skillDirAbs = resolve(REPO_ROOT, unit.skillDir);
  const reachable = new Set<string>();
  const queue: string[] = unit.entryDocs.map((p) => resolve(REPO_ROOT, p));
  while (queue.length > 0) {
    const current = queue.pop();
    if (current === undefined) break;
    if (reachable.has(current)) continue;
    if (!existsSync(current)) continue;
    reachable.add(current);
    for (const next of linkedMdTargets(current, skillDirAbs)) {
      if (!reachable.has(next)) queue.push(next);
    }
  }
  return reachable;
}

describe("TS-013 分割先参照到達", () => {
  for (const unit of UNITS) {
    test(`${unit.skillDir} の分割先が親文書から到達可能`, () => {
      const reachable = reachableDocs(unit);
      const missing = unit.splitDocs
        .map((p) => resolve(REPO_ROOT, p))
        .filter((p) => !reachable.has(p))
        .map((p) => p.slice(resolve(REPO_ROOT, unit.skillDir).length + 1));
      expect(missing).toEqual([]);
    });
  }
});
