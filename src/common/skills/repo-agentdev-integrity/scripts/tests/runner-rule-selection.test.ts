// runner-rule-selection.test.ts — 規則選択（selectRules）の登録順序独立性・
// 選択漏れ・対象外規則の誤選択を検出する回帰テスト。
//
// 対象契約: docs/designs/integrity/integrity-engine-plugin-architecture.md
// 「差分実行・自動起票ランナー」節（glob 変換結果のキャッシュはパターン文字列を
// キーとし、規則間で添字を共有する配列を使わない。選択結果は登録順序に依存せず、
// 選択漏れと対象外の誤選択を検出する）、REQ-010-087。
//
// Issue #4335 の回帰: matchesAnyGlob が glob→正規表現の変換結果を全規則で
// 1 つの配列として共有し、添字の意味が規則ごとにずれることで、
// (1) 自規則の glob の変換結果を取得できない選択漏れ（nonTargetOnly 誤判定による
//     実質的な silently Exit 0）、
// (2) 他規則の glob の変換結果を借り受けた対象外規則の誤選択
// が発生していた。

import { describe, expect, test } from "bun:test";
import { selectRules } from "../../engine/runner.ts";

function rule(id: string, targetGlobs: string[]) {
  return {
    id,
    slug: id.toLowerCase(),
    title: id,
    description: id,
    relatedReqs: [],
    targetGlobs,
    globalScan: false,
    severity: "strict" as const,
    check: () => [],
  };
}

function sortedIds(ids: readonly string[]): string[] {
  return [...ids].sort();
}

const DOCS_RULE = rule("TST-001", ["docs/**"]);
const INTEGRITY_RULE = rule("TST-002", ["src/common/skills/repo-agentdev-integrity/**"]);
const TRACE_RULE = rule("TST-003", ["traceability/*.yaml"]);

describe("REQ-010-087: selectRules の規則選択", () => {
  test("登録順序によらず同一の選択結果であること", () => {
    const changed = [
      "docs/guides/x.md",
      "src/common/skills/repo-agentdev-integrity/engine/runner.ts",
    ];
    const first = selectRules([DOCS_RULE, INTEGRITY_RULE, TRACE_RULE], changed, null);
    const reversed = selectRules([TRACE_RULE, INTEGRITY_RULE, DOCS_RULE], changed, null);
    // 期待集合は各規則の targetGlobs 宣言から決定論的に導出する
    // （修正後の実装の出力から逆算しない）:
    // docs/guides/x.md → TST-001、src/common/skills/repo-agentdev-integrity/ 配下 →
    // TST-002。TST-003（traceability/*.yaml）はどちらの変更ファイルにも該当しない。
    expect(sortedIds(first.selected.map((r) => r.id))).toEqual(["TST-001", "TST-002"]);
    expect(sortedIds(reversed.selected.map((r) => r.id))).toEqual(["TST-001", "TST-002"]);
    expect(sortedIds(first.skipped)).toEqual(["TST-003"]);
    expect(sortedIds(reversed.skipped)).toEqual(["TST-003"]);
    expect(first.nonTargetOnly).toBe(false);
    expect(reversed.nonTargetOnly).toBe(false);
  });

  test("他規則の変換結果の借り受けによる選択漏れ（nonTargetOnly 誤判定）を検出する", () => {
    // TST-001（docs/**）が glob 添字 0 を先に消費する構成では、添字共有の旧実装で
    // TST-003（traceability/*.yaml）が自 glob の変換結果を取得できず選択漏れとなり、
    // 変更ファイル全体が非対象と誤判定されていた。
    const changed = ["traceability/agentdev-gh.yaml"];
    const selection = selectRules([DOCS_RULE, TRACE_RULE], changed, null);
    expect(sortedIds(selection.selected.map((r) => r.id))).toEqual(["TST-003"]);
    expect(selection.nonTargetOnly).toBe(false);
  });

  test("他規則の変換結果の借り受けによる対象外規則の誤選択を検出する", () => {
    // ディレクトリ glob（prefix 照合）を持つ TST-004 の変換結果を、
    // 自 targetGlobs が一切該当しない TST-005 が借り受けて選択される状態を検出する。
    const dirRule = rule("TST-004", ["docs/engine/"]);
    const farRule = rule("TST-005", ["reports/**"]);
    const changed = ["docs/engine/runner.ts"];
    const selection = selectRules([dirRule, farRule], changed, null);
    // 期待は targetGlobs 宣言から導出: docs/engine/ 配下の変更に該当するのは TST-004 のみ。
    expect(sortedIds(selection.selected.map((r) => r.id))).toEqual(["TST-004"]);
    expect(sortedIds(selection.skipped)).toEqual(["TST-005"]);
  });

  test("複数 glob を持つ規則の後に単一 glob の規則を登録しても選択漏れがないこと", () => {
    // TST-006 が glob 添字 0・1 を消費する構成では、添字共有の旧実装で
    // TST-007（単一 glob）が添字 0 の他規則の変換結果を借り受けて選択漏れになっていた。
    const multiGlobRule = rule("TST-006", ["zzz-unrelated", "docs/**"]);
    const singleGlobRule = rule("TST-007", ["docs/**"]);
    const changed = ["docs/readme.md"];
    const selection = selectRules([multiGlobRule, singleGlobRule], changed, null);
    expect(sortedIds(selection.selected.map((r) => r.id))).toEqual(["TST-006", "TST-007"]);
    expect(selection.nonTargetOnly).toBe(false);
  });

  test("ruleFilter が非 null かつ一致 0 件で selectRules が Error を throw する", () => {
    // --rule 未知 ID 指定の fail-closed 化: 空選択を成功扱いとせず、検査を
    // 1 件も実行しない。メッセージは指定 ID と規則レジストリの登録順の
    // 選択可能 ID 一覧を含む（期待値は入力の宣言から導出）。
    const registry = [DOCS_RULE, INTEGRITY_RULE, TRACE_RULE];
    let thrown: unknown = null;
    try {
      selectRules(registry, [], "TST-999");
    } catch (e) {
      thrown = e;
    }
    expect(thrown).toBeInstanceOf(Error);
    const message = thrown instanceof Error ? thrown.message : String(thrown);
    expect(message).toContain("TST-999");
    expect(message.indexOf("TST-001")).toBeLessThan(message.indexOf("TST-002"));
    expect(message.indexOf("TST-002")).toBeLessThan(message.indexOf("TST-003"));
  });

  test("ruleFilter が null の場合は一致判定を行わず Error を throw しない（changed 経路の非退行）", () => {
    // --rule 以外の選択（差分実行・全量実行）では空選択は正規の結果であり、
    // fail-closed 化は ruleFilter が非 null の経路に限る。changedFiles が空の
    // 場合は全規則が選択される（既存契約どおり）。
    const selection = selectRules([DOCS_RULE], [], null);
    expect(selection.selected.map((r) => r.id)).toEqual(["TST-001"]);
    expect(selection.nonTargetOnly).toBe(false);
  });
});
