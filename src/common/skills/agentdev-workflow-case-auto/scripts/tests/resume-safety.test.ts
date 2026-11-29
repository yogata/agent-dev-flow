import { expect, test } from "bun:test";
import { planSlotAdmissions } from "../src/slot_queue.ts";
import { planNextDispatch } from "../src/preparation.ts";
import { classifyResumePoint, type ResumeObservation } from "../src/real-state.ts";
import { canCompleteChild, isWaveConverged } from "../src/wave-gate.ts";

const clean: ResumeObservation = {
  issue: "1", taskState: "stopped", delegationResponse: "lost", ownershipConfirmed: true,
  worktree: { obtainable: true, hasCommittedChanges: false, hasUncommittedChanges: false },
  pullRequest: "absent", recordedOutcome: "none", issueClosed: false,
};

test("clean live or unknown tasks never become untried or converged", () => {
  for (const taskState of ["running", "unknown"] as const) {
    const decision = classifyResumePoint({ ...clean, taskState });
    expect(decision.action).toBe("observe");
    expect(decision.rerunForbidden).toBe(true);
    expect(isWaveConverged([decision.record])).toBe(false);
    expect(planSlotAdmissions({ candidates: [{ issue: "1", dependsOn: [] }],
      records: new Map([["1", decision.record]]), activeIssues: [] }).admissions).toEqual([]);
  }
});

test("closed or PR-created alone recovers evidence without manufacturing success", () => {
  for (const input of [{ ...clean, issueClosed: true },
    { ...clean, pullRequest: "open" as const }, { ...clean, pullRequest: "merged" as const }]) {
    const decision = classifyResumePoint(input);
    expect(decision.rerunForbidden).toBe(true);
    expect(canCompleteChild(decision.record).allowed).toBe(false);
    expect(decision.record.outcome).toBeUndefined();
  }
});

test("independently accepted results survive missing responses and retain valid children", () => {
  const acceptedRecord = { issue: "1", status: "outcome-determined" as const, outcome: "pass" as const,
    ownRequiredConditionsMet: true, acceptance: { closeAllowed: true } };
  const decision = classifyResumePoint({ ...clean, issueClosed: true, acceptedRecord });
  expect(decision.action).toBe("skip");
  expect(canCompleteChild(decision.record).allowed).toBe(true);
  expect(isWaveConverged([decision.record])).toBe(true);
});

test("stopped recovery distinguishes uncommitted edits from committed-no-PR", () => {
  expect(classifyResumePoint({ ...clean, worktree: {
    obtainable: true, hasCommittedChanges: true, hasUncommittedChanges: false,
  } }).action).toBe("recover-committed");
  expect(classifyResumePoint({ ...clean, worktree: {
    obtainable: true, hasCommittedChanges: true, hasUncommittedChanges: true,
  } }).action).toBe("recover-uncommitted");
  expect(classifyResumePoint({ ...clean, recordedOutcome: "delegation-unavailable" }).record)
    .toEqual({ issue: "1", status: "outcome-determined", outcome: "delegation-unavailable" });
});

test("dispatch refuses missing liveness reservations before preparation admission", () => {
  expect(planNextDispatch({ nowMs: 10_000, lastStartMs: null, observationComplete: true,
    baseSha: "a".repeat(40), active: [], formal: [], preparations: [], attemptedPreparations: [],
    protectedPaths: [], records: [{ issue: "1", status: "state-unknown" }],
  })).toEqual({ kind: "wait", reason: "observation-incomplete" });
});

test("recorded active tasks reserve slots even when the runtime list was lost", () => {
  const records = new Map(["1", "2", "3", "4", "5"].map((issue) =>
    [issue, { issue, status: "active" as const }]));
  const plan = planSlotAdmissions({
    candidates: [{ issue: "1", dependsOn: [] }, { issue: "6", dependsOn: [] }],
    records, activeIssues: [],
  });
  expect(plan.admissions).toEqual([]);
  expect(plan.notAdmitted).toEqual([
    { issue: "1", reason: "already-active" }, { issue: "6", reason: "no-active-slot" },
  ]);
});

test("unobserved tasks outside the candidate list reserve capacity until stopped", () => {
  const records = new Map(["1", "2", "3", "4", "5"].map((issue) =>
    [issue, { issue, status: "state-unknown" as const }]));
  expect(planSlotAdmissions({
    candidates: [{ issue: "6", dependsOn: [] }], records, activeIssues: [],
  }).admissions).toEqual([]);
});
