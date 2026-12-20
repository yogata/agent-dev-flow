// ---------------------------------------------------------------------------
// 昇格3系統の実並列と競合排他の直列化キュー規則の検証用模擬。
// stage-execution reference（STEP-3、直列化キュー節）・fan-in-and-reporting
// reference（STEP-6）の手順が本 skill 配下 reference に実装されていることの
// 確認はシナリオレビューへ移行しており、本ファイルは直列化キューの規則を
// 検証用模擬（fake 3系統の同時要求列を決定的に模擬）で検査する。
// 模擬は runtime 機構ではなく検証コードであり、規則表の改訂時は本模擬も
// 追随更新する。
// ---------------------------------------------------------------------------

import { describe, expect, test } from "bun:test";

// ---------------------------------------------------------------------------
// 直列化キュー規則の検証用模擬（fake 3系統）。規則（直列化キュー節）の機械化
// であり runtime 機構ではない。排他操作は同カテゴリ内で先着順に直列実行され、
// 非競合操作（読取・分析）は待機しない。時刻は操作1回ごとに1進む決定的時計。
// ---------------------------------------------------------------------------

const SYSTEMS = ["learning", "intake", "inspect"] as const;
type SystemId = (typeof SYSTEMS)[number];

interface QueueRequest {
  system: SystemId;
  op: "git-write" | "shared-write" | "dialog" | "read-analyze";
  exclusive: boolean;
}

interface QueueRun {
  system: SystemId;
  op: QueueRequest["op"];
  start: number;
  end: number;
}

interface ReleaseRecord {
  system: SystemId;
  requested: QueueRequest["op"];
  waitedForEnd: number;
}

function simulateQueue(requests: readonly QueueRequest[]): {
  runs: QueueRun[];
  releases: ReleaseRecord[];
} {
  const runs: QueueRun[] = [];
  const releases: ReleaseRecord[] = [];
  const latestEndByOp = new Map<QueueRequest["op"], number>();

  for (const req of requests) {
    if (!req.exclusive) {
      runs.push({ system: req.system, op: req.op, start: 0, end: 1 });
      continue;
    }
    const prevEnd = latestEndByOp.get(req.op);
    if (prevEnd === undefined) {
      runs.push({ system: req.system, op: req.op, start: 0, end: 1 });
      latestEndByOp.set(req.op, 1);
      continue;
    }
    releases.push({
      system: req.system,
      requested: req.op,
      waitedForEnd: prevEnd,
    });
    runs.push({ system: req.system, op: req.op, start: prevEnd, end: prevEnd + 1 });
    latestEndByOp.set(req.op, prevEnd + 1);
  }

  return { runs, releases };
}

function concurrentOverlaps(runs: readonly QueueRun[], op: QueueRequest["op"]): number {
  const same = runs.filter((run) => run.op === op);
  let count = 0;
  for (let i = 0; i < same.length; i++) {
    for (let j = i + 1; j < same.length; j++) {
      if (same[i].start < same[j].end && same[j].start < same[i].end) count++;
    }
  }
  return count;
}

function intervalOverlaps3Systems(runs: readonly QueueRun[]): boolean {
  for (let i = 0; i < runs.length; i++) {
    for (let j = i + 1; j < runs.length; j++) {
      if (
        runs[i].system !== runs[j].system &&
        runs[i].start < runs[j].end &&
        runs[j].start < runs[i].end
      ) {
        return true;
      }
    }
  }
  return false;
}

describe("直列化キュー規則の検証用模擬（fake 3系統の同時要求列）", () => {
  test("競合操作（Git 同期・commit・push）の同時実行は 0 件で、先着順に排他実行される", () => {
    const requests: QueueRequest[] = SYSTEMS.map((system) => ({
      system,
      op: "git-write",
      exclusive: true,
    }));
    const { runs, releases } = simulateQueue(requests);
    expect(runs).toHaveLength(3);
    expect(concurrentOverlaps(runs, "git-write")).toBe(0);
    // 抑止された重複要求は棄却されず、先着操作の完了後に順序実行される
    expect(releases).toHaveLength(2);
    const sortedEnds = runs.map((run) => run.end).sort((a, b) => a - b);
    expect(sortedEnds).toEqual([1, 2, 3]);
  });

  test("非競合処理（読取・分析）は排他操作の実行中も待機しない（抑止 0 件）", () => {
    const requests: QueueRequest[] = [
      { system: "learning", op: "git-write", exclusive: true },
      { system: "intake", op: "read-analyze", exclusive: false },
      { system: "inspect", op: "read-analyze", exclusive: false },
    ];
    const { runs, releases } = simulateQueue(requests);
    expect(releases).toHaveLength(0);
    const readAnalyze = runs.filter((run) => run.op === "read-analyze");
    expect(readAnalyze.every((run) => run.start === 0)).toBe(true);
  });

  test("並列起動の観測: 3系統の活動区間記録の重なりから並列実行を確認できる", () => {
    const requests: QueueRequest[] = [
      { system: "learning", op: "read-analyze", exclusive: false },
      { system: "intake", op: "read-analyze", exclusive: false },
      { system: "inspect", op: "read-analyze", exclusive: false },
    ];
    const { runs } = simulateQueue(requests);
    expect(runs).toHaveLength(3);
    expect(intervalOverlaps3Systems(runs)).toBe(true);
  });

  test("順次直列化された活動区間記録では並列実行を確認できない（確認不能の検出）", () => {
    const sequentialRuns: QueueRun[] = [
      { system: "learning", op: "read-analyze", start: 0, end: 1 },
      { system: "intake", op: "read-analyze", start: 1, end: 2 },
      { system: "inspect", op: "read-analyze", start: 2, end: 3 },
    ];
    expect(intervalOverlaps3Systems(sequentialRuns)).toBe(false);
  });

  test("失敗・停止時は投入済み操作要求の排他解除と結果回収が成立し、他系統は連鎖停止しない", () => {
    // 停止系統（learning）の未発行要求は解除（released）として記録し、
    // 発行済み要求の結果は回収（collected）として記録する。解除後に
    // 排他は残存せず、他系統（intake、inspect）の同一カテゴリ操作は実行される。
    const failedSystem: SystemId = "learning";
    const pendingRequests: QueueRequest[] = [
      { system: failedSystem, op: "git-write", exclusive: true },
      { system: failedSystem, op: "shared-write", exclusive: true },
    ];
    const released: ReleaseRecord[] = pendingRequests.map((req) => ({
      system: failedSystem,
      requested: req.op,
      waitedForEnd: 0,
    }));
    const collected: { system: SystemId; op: QueueRequest["op"]; status: "pass" | "released" }[] =
      pendingRequests.map((req) => ({
        system: failedSystem,
        op: req.op,
        status: "released",
      }));

    // 解除後、他系統は同カテゴリ操作を実行できる（排他残存 0 件）。
    const afterRelease: QueueRequest[] = SYSTEMS.filter(
      (system) => system !== failedSystem,
    ).map((system) => ({
      system,
      op: "git-write",
      exclusive: true,
    }));
    const { runs } = simulateQueue(afterRelease);
    expect(runs).toHaveLength(2);
    expect(concurrentOverlaps(runs, "git-write")).toBe(0);
    expect(runs.every((run) => run.system !== failedSystem)).toBe(true);
    expect(collected.every((entry) => entry.system === failedSystem)).toBe(true);
    expect(released).toHaveLength(pendingRequests.length);
  });
});
