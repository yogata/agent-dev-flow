// ---------------------------------------------------------------------------
// RU 採番の git 履歴検査の検証用模擬。
// integration-knowledge.md（採番規則の正）と backlog-review-persistence.md
// （採番実行箇所・進捗記録）の git 履歴検査手続が reference 本体に実装されて
// いることの確認はシナリオレビューへ移行しており、衝突判定と fail-closed は
// 検証用模擬（決定的シミュレーション）で検査する。模擬は runtime 機構では
// なく検証コードであり、手続表の改訂時は本模擬も追随更新する。
// ---------------------------------------------------------------------------

import { describe, expect, test } from "bun:test";

// ---------------------------------------------------------------------------
// 模擬: 衝突判定（現状最大+1 の候補が履歴使用済み集合と衝突する場合の不採番）
// ---------------------------------------------------------------------------

/** 現状ディレクトリの番号集合と履歴使用済み集合から、次の採番を決定する模擬。 */
function allocateNextRcuNumber(
  currentFiles: readonly string[],
  historyUsedNumbers: readonly string[],
): { ok: true; allocated: string } | { ok: false; reason: string } {
  const currentMax = currentFiles.reduce((max, name) => {
    const m = /^RU-(\d{4})\.md$/.exec(name);
    if (m === null) return max;
    return Math.max(max, Number(m[1]));
  }, 0);
  const historyUsed = new Set(historyUsedNumbers);
  let candidate = currentMax + 1;
  // 衝突する番号を採番せず、次の未使用番号へ進む（履歴使用番号は飛ばす）
  while (historyUsed.has(`RU-${String(candidate).padStart(4, "0")}`)) {
    candidate += 1;
  }
  return { ok: true, allocated: `RU-${String(candidate).padStart(4, "0")}` };
}

describe("採番履歴検査の検証用模擬（衝突不採番・次の未使用番号）", () => {
  test("現状には存在しない消費済み番号（履歴上は消費済み）との衝突で提案番号を採番しない", () => {
    // ディレクトリ現状が空でも、履歴上消費済み（v5.1.4 実行で承認・削除済み）の
    // RU-0001〜0010 は使用済み集合に含まれるため RU-0001 は提案されない
    const historyUsed = ["RU-0001", "RU-0002", "RU-0003", "RU-0004", "RU-0005", "RU-0006", "RU-0007", "RU-0008", "RU-0009", "RU-0010"];
    const result = allocateNextRcuNumber([], historyUsed);
    expect(result).toEqual({ ok: true, allocated: "RU-0011" });
    expect(result.ok && result.allocated).not.toBe("RU-0001");
  });

  test("現状最大番号+1 が履歴使用済みと衝突する場合も、次の未使用番号を採番する", () => {
    const currentFiles = ["RU-0239.md"];
    const historyUsed = ["RU-0240", "RU-0241"];
    const result = allocateNextRcuNumber(currentFiles, historyUsed);
    expect(result).toEqual({ ok: true, allocated: "RU-0242" });
  });

  test("履歴使用番号と衝突しない場合、現状最大+1 をそのまま採番する", () => {
    const result = allocateNextRcuNumber(["RU-0005.md"], ["RU-0001", "RU-0002", "RU-0003", "RU-0004", "RU-0009"]);
    expect(result).toEqual({ ok: true, allocated: "RU-0006" });
  });
});

// ---------------------------------------------------------------------------
// 模擬: 履歴検査不能時の fail-closed（採番確定しない・成功扱いにしない）
// ---------------------------------------------------------------------------

type HistoryCheckOutcome =
  | { readonly kind: "checked"; readonly usedNumbers: readonly string[] }
  | { readonly kind: "unavailable"; readonly means: string; readonly failure: string };

function collectHistoryUsedNumbers(gitLogExitCode: number | null, stdout: string): HistoryCheckOutcome {
  if (gitLogExitCode === null || gitLogExitCode !== 0) {
    return { kind: "unavailable", means: "git log --all 相当の履歴走査", failure: `exit code ${gitLogExitCode}` };
  }
  const used = [...new Set([...stdout.matchAll(/RU-\d{4}/g)].map((m) => m[0]))].sort();
  return { kind: "checked", usedNumbers: used };
}

describe("履歴検査不能時の fail-closed 検証用模擬", () => {
  test("履歴参照が失敗する環境（非 git・コマンド異常）では採番を確定せず理由を報告する", () => {
    const outcome = collectHistoryUsedNumbers(128, "fatal: not a git repository (or any of the parent directories): .git");
    expect(outcome.kind).toBe("unavailable");
    if (outcome.kind === "unavailable") {
      expect(outcome.failure).toContain("128");
      expect(outcome.means).toContain("git log --all");
    }
    // 採番の確定は行われない（履歴検査不能が成功扱いにされない）
    const canFinalize = outcome.kind === "checked";
    expect(canFinalize).toBe(false);
  });

  test("履歴検査が成功した場合のみ採番を確定できる", () => {
    const outcome = collectHistoryUsedNumbers(0, ".agentdev/backlog/req-units/RU-0001.md\n.agentdev/backlog/req-units/RU-0010.md");
    expect(outcome.kind).toBe("checked");
    if (outcome.kind === "checked") {
      expect(outcome.usedNumbers).toContain("RU-0001");
      expect(outcome.usedNumbers).toContain("RU-0010");
    }
  });
});
