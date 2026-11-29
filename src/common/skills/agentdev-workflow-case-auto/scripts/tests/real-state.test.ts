
import { describe, expect, test } from "bun:test";

import {
  classifyResumePoint,
  type ResumeObservation,
} from "../src/real-state.ts";
import {
  detectSiblingIntersections,
  type SiblingChangedSet,
} from "../src/sibling-changes.ts";
import { planSlotAdmissions } from "../src/slot_queue.ts";
import { canCompleteChild, isWaveConverged } from "../src/wave-gate.ts";

/** 実行未試行以外の安全側区分は常に再実行抑止であることの共通検証。 */
function expectRerunForbidden(observation: ResumeObservation): void {
  const decision = classifyResumePoint(observation);
  expect(decision.rerunForbidden).toBe(true);
  return;
}

function observationOf(
  overrides: Partial<ResumeObservation>,
): ResumeObservation {
  return {
    issue: overrides.issue ?? "#4000",
    taskState: "stopped",
    delegationResponse: "none",
    worktree: { obtainable: true, hasCommittedChanges: false, hasUncommittedChanges: false },
    pullRequest: "absent",
    recordedOutcome: "none",
    issueClosed: false,
    ownershipConfirmed: true,
    ...overrides,
  };
}

// ---------------------------------------------------------------------------
// 実状態からの再開点決定（通知・clean のみの完了判定の排除）
// ---------------------------------------------------------------------------

describe("classifyResumePoint（実状態からの再開点決定）", () => {
  test("実状態に成果物・変更・確定記録がない対象は実行未試行（untried）として pending へ戻し再委譲可能", () => {
    for (const delegationResponse of ["none", "lost", "abnormal", "cancelled"] as const) {
      const decision = classifyResumePoint(
        observationOf({ delegationResponse }),
      );
      expect(decision.resumePoint).toBe("untried");
      expect(decision.rerunForbidden).toBe(false);
      expect(decision.record).toEqual({ issue: "#4000", status: "pending" });
    }
    // 応答を受領していても実状態が成果を示さなければ完了としない（通知のみの完了判定の排除）。
    const receivedButNoWork = classifyResumePoint(
      observationOf({ delegationResponse: "received" }),
    );
    expect(receivedButNoWork.resumePoint).toBe("untried");
  });

  test("実行未試行の対象は既存の投入判断へ接続される（依存充足・空き枠があれば再委譲される）", () => {
    const decision = classifyResumePoint(observationOf({ issue: "#400" }));
    const plan = planSlotAdmissions({
      candidates: [{ issue: "#400", dependsOn: [] }],
      records: new Map([[decision.record.issue, decision.record]]),
      activeIssues: [],
    });
    expect(plan.admissions).toEqual(["#400"]);
  });

  test("commit 済み PR 未作成の対象は実変更残存（partial）として回復代行経路へ分類し再委譲しない", () => {
    const decision = classifyResumePoint(
      observationOf({
        delegationResponse: "lost",
        worktree: { obtainable: true, hasCommittedChanges: true, hasUncommittedChanges: false },
      }),
    );
    expect(decision.resumePoint).toBe("partial");
    expectRerunForbidden(observationOf({
      worktree: { obtainable: true, hasCommittedChanges: true, hasUncommittedChanges: false },
    }));
    expect(decision.record).toEqual({ issue: "#4000", status: "active" });
    // 既存 active task として計上した場合は二重起動しない（既存の投入判断が消費）。
    const plan = planSlotAdmissions({
      candidates: [{ issue: "#4000", dependsOn: [] }],
      records: new Map([[decision.record.issue, decision.record]]),
      activeIssues: ["#4000"],
    });
    expect(plan.admissions).toEqual([]);
    expect(plan.notAdmitted).toEqual([{ issue: "#4000", reason: "already-active" }]);
  });

  test("未コミット変更の残留も実変更残存（partial）として分類する（staged / unstaged / untracked を含む）", () => {
    const decision = classifyResumePoint(
      observationOf({
        delegationResponse: "abnormal",
        worktree: { obtainable: true, hasCommittedChanges: false, hasUncommittedChanges: true },
      }),
    );
    expect(decision.resumePoint).toBe("partial");
    expect(decision.rerunForbidden).toBe(true);
    expect(decision.record.status).toBe("active");
  });

  test("PR が実在する対象は成果保存済み（completed-saved）として扱い、応答の欠落で再実行しない", () => {
    for (const pullRequest of ["open", "merged"] as const) {
      for (const delegationResponse of ["lost", "none", "received"] as const) {
        const decision = classifyResumePoint(
          observationOf({ delegationResponse, pullRequest }),
        );
        expect(decision.resumePoint).toBe("completed-saved");
        expect(decision.rerunForbidden).toBe(true);
        expect(decision.record.status).toBe("active");
      }
    }
    // 未収束として扱うため収束判定は通らない（実行中・未確認を収束と扱わない）。
    const decision = classifyResumePoint(
      observationOf({ delegationResponse: "lost", pullRequest: "open" }),
    );
    expect(isWaveConverged([decision.record])).toBe(false);
  });

  test("Issue closed 単独では pass を作らず再実行せずに証拠を照合する", () => {
    const decision = classifyResumePoint(observationOf({ issueClosed: true }));
    expect(decision.resumePoint).toBe("completed-saved");
    expect(decision.rerunForbidden).toBe(true);
    expect(decision.record).toEqual({ issue: "#4000", status: "state-unknown" });
    // 申告と受入の分離は既存の完了判定が維持する（分類関数は申告も受入も偽装しない）。
    const unclaimed = canCompleteChild(decision.record);
    expect(unclaimed.allowed).toBe(false);
    const claimed = canCompleteChild({
      ...decision.record,
      ownRequiredConditionsMet: true,
    });
    expect(claimed.allowed).toBe(false);
    const accepted = canCompleteChild({
      ...decision.record,
      ownRequiredConditionsMet: true,
      acceptance: { closeAllowed: true },
    });
    expect(accepted.allowed).toBe(false);
  });

  test("blocked / failed の SSoT 記録は後続不能確定（failed）として扱い、修復確認まで再委譲しない", () => {
    for (const recordedOutcome of ["blocked", "failed"] as const) {
      const decision = classifyResumePoint(observationOf({ recordedOutcome }));
      expect(decision.resumePoint).toBe("failed");
      expect(decision.rerunForbidden).toBe(true);
      expect(decision.record).toEqual({
        issue: "#4000",
        status: "outcome-determined",
        outcome: recordedOutcome,
      });
      const plan = planSlotAdmissions({
        candidates: [{ issue: "#4000", dependsOn: [] }],
        records: new Map([[decision.record.issue, decision.record]]),
        activeIssues: [],
      });
      expect(plan.notAdmitted[0]?.reason).toBe("repair-not-confirmed");
      // 修復と再開条件の確認（repairReady 付与）後は既存の投入判断が再委託を許可する。
      const repairedPlan = planSlotAdmissions({
        candidates: [{ issue: "#4000", dependsOn: [] }],
        records: new Map([
          [decision.record.issue, { ...decision.record, repairReady: true }],
        ]),
        activeIssues: [],
      });
      expect(repairedPlan.admissions).toEqual(["#4000"]);
    }
  });

  test("観測不能（取得不能）は変更なし・未試行と同視せず result-unknown として安全側へ分類する", () => {
    const unobservableWorktree = classifyResumePoint(
      observationOf({
        worktree: { obtainable: false, hasCommittedChanges: false, hasUncommittedChanges: false },
      }),
    );
    expect(unobservableWorktree.resumePoint).toBe("result-unknown");
    expect(unobservableWorktree.record).toEqual({ issue: "#4000", status: "state-unknown" });

    const unobtainablePr = classifyResumePoint(
      observationOf({ pullRequest: "unobtainable" }),
    );
    expect(unobtainablePr.resumePoint).toBe("result-unknown");

    const unobtainableOutcome = classifyResumePoint(
      observationOf({ recordedOutcome: "unobtainable" }),
    );
    expect(unobtainableOutcome.resumePoint).toBe("result-unknown");

    expectRerunForbidden(observationOf({ pullRequest: "unobtainable" }));
  });

  test("帰属が確認できない対象は安全側（result-unknown）とし再実行・強制 commit しない", () => {
    const decision = classifyResumePoint(
      observationOf({
        ownershipConfirmed: false,
        worktree: { obtainable: true, hasCommittedChanges: true, hasUncommittedChanges: true },
      }),
    );
    expect(decision.resumePoint).toBe("result-unknown");
    expect(decision.rerunForbidden).toBe(true);
    expect(decision.record.status).toBe("state-unknown");
  });

  test("成果物の実在と後続不能確定記録の証跡矛盾は安全側（result-unknown）へ分類する", () => {
    for (const recordedOutcome of ["blocked", "failed"] as const) {
      for (const pullRequest of ["open", "merged"] as const) {
        const decision = classifyResumePoint(observationOf({ pullRequest, recordedOutcome }));
        expect(decision.resumePoint).toBe("result-unknown");
        expect(decision.rerunForbidden).toBe(true);
      }
    }
  });
});

// ---------------------------------------------------------------------------
// 兄弟 worktree 間の実変更交差検出
// ---------------------------------------------------------------------------

describe("detectSiblingIntersections（兄弟間の実変更交差検出）", () => {
  test("同一パス・ディレクトリ接頭辞の実変更を交差として検出する", () => {
    const report = detectSiblingIntersections([
      {
        issue: "#a",
        obtainable: true,
        changedPaths: ["src/alpha/one.ts", "src/shared/util.ts"],
      },
      {
        issue: "#b",
        obtainable: true,
        changedPaths: ["src/alpha/two.ts", "src/shared"], // ディレクトリ接頭辞の交差
      },
    ]);
    expect(report.intersections).toEqual([
      { issues: ["#a", "#b"], paths: ["src/shared/util.ts"] },
    ]);
    expect(report.unobtainable).toEqual([]);
  });

  test("`/` 境界でない接頭辞は誤交差させない（src/a と src/ab は別対象）", () => {
    const report = detectSiblingIntersections([
      { issue: "#a", obtainable: true, changedPaths: ["src/a/one.ts"] },
      { issue: "#b", obtainable: true, changedPaths: ["src/ab/two.ts"] },
    ]);
    expect(report.intersections).toEqual([]);
  });

  test("互いに素な実変更集合は交差なしを返す", () => {
    const report = detectSiblingIntersections([
      { issue: "#a", obtainable: true, changedPaths: ["src/alpha/one.ts"] },
      { issue: "#b", obtainable: true, changedPaths: ["src/beta/one.ts"] },
    ]);
    expect(report.intersections).toEqual([]);
    expect(report.unobtainable).toEqual([]);
  });

  test("renamed の旧新両パス・deleted パスも交差判定の対象になる", () => {
    const report = detectSiblingIntersections([
      {
        issue: "#a",
        obtainable: true,
        // renamed は旧新両パスを観測集合へ含める（git diff --name-status 由来）。
        changedPaths: ["src/alpha/old-name.ts", "src/alpha/renamed.ts"],
      },
      {
        issue: "#b",
        obtainable: true,
        changedPaths: ["src/alpha/old-name.ts"],
      },
    ]);
    expect(report.intersections).toEqual([
      { issues: ["#a", "#b"], paths: ["src/alpha/old-name.ts"] },
    ]);

    const deleted = detectSiblingIntersections([
      { issue: "#a", obtainable: true, changedPaths: ["src/alpha/removed.ts"] },
      { issue: "#b", obtainable: true, changedPaths: ["src/alpha/removed.ts", "src/beta/new.ts"] },
    ]);
    expect(deleted.intersections[0]?.paths).toEqual(["src/alpha/removed.ts"]);
  });

  test("取得不能な対象は変更なしと同視せず検出不能として報告する（取得不能 ≠ 交差なし）", () => {
    const oneUnobtainable = detectSiblingIntersections([
      { issue: "#a", obtainable: true, changedPaths: ["src/alpha/one.ts"] },
      { issue: "#b", obtainable: false },
    ]);
    expect(oneUnobtainable.intersections).toEqual([]);
    expect(oneUnobtainable.unobtainable).toEqual(["#b"]);

    const bothUnobtainable = detectSiblingIntersections([
      { issue: "#a", obtainable: false },
      { issue: "#b", obtainable: false },
    ]);
    expect(bothUnobtainable.intersections).toEqual([]);
    expect(bothUnobtainable.unobtainable).toEqual(["#a", "#b"]);
  });

  test("同一入力から同一の報告を返す（決定的）", () => {
    const input: readonly SiblingChangedSet[] = [
      { issue: "#a", obtainable: true, changedPaths: ["src/x/one.ts", "src/x/two.ts"] },
      { issue: "#b", obtainable: true, changedPaths: ["src/x/two.ts"] },
      { issue: "#c", obtainable: true, changedPaths: ["src/y/one.ts"] },
      { issue: "#d", obtainable: false },
    ];
    expect(detectSiblingIntersections(input)).toEqual({
      intersections: [{ issues: ["#a", "#b"], paths: ["src/x/two.ts"] }],
      unobtainable: ["#d"],
    });
  });
});
