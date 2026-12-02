// TS-009 工程適合試験（REQ-099-015、REQ-099-016 の既存契約照合）。
//
// case-run（単一 Issue 実行への収斂・委譲1件・result 4状態・前置/最終 gate）、
// case-auto（orchestration stage・stage 内並列・stage 間 fan-in・Wave 反復）、
// および実行担当サブエージェントの adapter 契約（3点ゲート・成果物未確認の
// 成功禁止）の workflow skill 定義が既存契約の必須要素を保持していることを
// 構造照合で検証する。TS-001 委譲結果返却サマリ契約（八項目・本文 1,500 文字
// 目安・超過明示・詳細参照・4状態非変更・雛形文字数測定）の pin を含む。
// TS-015 検証結果表示契約（生ログ抑止・一行サマリ書式・終了コード透過）の pin を含む。
// 本 Issue（Wave 3）では live な case 全体の再実行ではなく、
// 工程契約の適合確認を対象とする。

import { describe, expect, test } from "bun:test";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { formatSummaryLine, type RunMeta } from "../run-gate.ts";

// repoRoot 解決は import.meta.dir からの固定階層上昇を用いない。
// main root と worktree（.worktrees/{N}-{type}/ 配下）ではテストファイルから
// repoRoot までの階層数が異なるため、固定階層上昇は環境依存になり
// 片方の環境でだけ green/false fail を生む。上位方向へ repoRoot 特徴
// （AGENTS.md と src/common を伴う階層）を探索する階層数非固定の探索とする。
function resolveRepoRoot(fromDir: string): string {
  let current = fromDir;
  for (;;) {
    if (existsSync(join(current, "AGENTS.md")) && existsSync(join(current, "src", "common"))) {
      return current;
    }
    const parent = dirname(current);
    if (parent === current) {
      throw new Error(`repoRoot not found from ${fromDir} (AGENTS.md + src/common traversal exhausted)`);
    }
    current = parent;
  }
}

const repoRoot = resolveRepoRoot(import.meta.dir);

// SKILL 分割後、詳細規律文言の正は references/ 配下にあるため、SKILL.md 単独の
// 読込では分割された文言を取りこぼす。そこで important-change-notification-pins
// と同一の読込拡張（SKILL.md + references/ 配下 Markdown の決定的名前順連結）を
// 用いる。assertion は変更しない（読込対象の追加のみ）。
function readSkillWithReferences(skillDir: string): string {
  const absolute = join(repoRoot, "src", "common", "skills", skillDir, "SKILL.md");
  const base = readFileSync(absolute, "utf8");
  const refsRoot = join(dirname(absolute), "references");
  if (!existsSync(refsRoot)) return base;
  const parts: string[] = [base];
  const walk = (dir: string): void => {
    for (const entry of readdirSync(dir, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name))) {
      const child = join(dir, entry.name);
      if (entry.isDirectory()) walk(child);
      else if (entry.name.endsWith(".md")) parts.push(readFileSync(child, "utf8"));
    }
  };
  walk(refsRoot);
  return parts.join("\n");
}

const caseRunSkill = readSkillWithReferences("agentdev-workflow-case-run");
const caseAutoSkill = readSkillWithReferences("agentdev-workflow-case-auto");
const caseAutoStageModel = readFileSync(join(repoRoot, "src", "common", "skills", "agentdev-workflow-case-auto", "references", "orchestration-stage-model.md"), "utf8");
const caseAutoStep3Runtime = readFileSync(join(repoRoot, "src", "common", "skills", "agentdev-workflow-case-auto", "references", "step3-orchestration-1.md"), "utf8");
const caseCloseSkill = readSkillWithReferences("agentdev-workflow-case-close");
const backlogAutoSkill = readFileSync(join(repoRoot, "src", "common", "skills", "agentdev-workflow-backlog-auto", "SKILL.md"), "utf8");
const adapterSkill = readSkillWithReferences("agentdev-case-run-execution-adapter");
const delegationReference = readFileSync(join(repoRoot, "src", "common", "skills", "agentdev-case-run-execution-adapter", "references", "harness-delegation.md"), "utf8");
const ghToolReadme = readFileSync(join(repoRoot, "src", "common", "tools", "agentdev-gh", "README.md"), "utf8");
const runGateSource = readFileSync(join(repoRoot, "src", "common", "skills", "agentdev-workflow-case-run", "scripts", "run-gate.ts"), "utf8");

describe("TS-015 検証結果表示契約（生ログ抑止・一行サマリ・終了コード透過）", () => {
  const baseMeta: RunMeta = {
    label: "verify-sample",
    command: ["bun", "test", "./src/"],
    exitCode: 0,
    signal: null,
    targetRevision: null,
    scope: null,
    scratchDir: join(".agentdev", "tmp", "run-gate", "verify-sample"),
    stdoutPath: join(".agentdev", "tmp", "run-gate", "verify-sample", "stdout.log"),
    stderrPath: join(".agentdev", "tmp", "run-gate", "verify-sample", "stderr.log"),
    startedAt: "2026-01-01T00:00:00.000Z",
    finishedAt: "2026-01-01T00:00:01.000Z",
    durationMs: 1000,
    reclaimed: false,
  };

  test("run-gate の一行サマリは規定書式どおりであり失敗とシグナル終了を昇格しない", () => {
    const line = formatSummaryLine(baseMeta, join(".agentdev", "tmp", "run-gate", "verify-sample", "meta.json"));
    expect(line).toMatch(/^\[run-gate\] label=verify-sample exit=0 result=pass stdout=\d+B stderr=\d+B meta=.+meta\.json$/);
    const failed = formatSummaryLine({ ...baseMeta, exitCode: 3 }, "meta.json");
    expect(failed).toContain("exit=3 result=fail");
    const signaled = formatSummaryLine({ ...baseMeta, exitCode: null }, "meta.json");
    expect(signaled).toContain("exit=1 result=fail");
  });

  test("run-gate 実装は生ログを退避先ファイルへ書き、stdout へサマリ行のみ出力する", () => {
    expect(runGateSource).toContain("writeFileSync(stdoutPath, stdoutText)");
    expect(runGateSource).toContain("writeFileSync(stderrPath, stderrText)");
    expect(runGateSource).toContain("console.log(formatSummaryLine(meta, metaPath))");
    expect(runGateSource).not.toContain("console.log(stdoutText)");
    expect(runGateSource).not.toContain("console.log(stderrText)");
  });

  test("終了コードは子プロセス値を透過し、timeout は 1、起動失敗・用法エラーは 2 とする", () => {
    expect(runGateSource).toContain("process.exit(meta.exitCode ?? 1)");
    expect(runGateSource).toContain("meta.exitCode = timedOut ? null : proc.exitCode");
    expect(runGateSource).toContain("meta.exitCode = 2;");
    expect(runGateSource).toContain("return process.exit(2);");
  });

  test("case-run / case-auto の workflow 定義に生ログ抑止と run-gate サマリ受領を保持する", () => {
    expect(caseRunSkill).toContain("## 検証結果の表示（生ログ抑止）");
    expect(caseRunSkill).toContain("scripts/run-gate.ts");
    expect(caseRunSkill).toContain("生ログを流さない");
    expect(caseRunSkill).toContain("成功に変換しない");
    expect(caseRunSkill).toContain("reclaim --meta");
    expect(caseAutoSkill).toContain("[run-gate]");
    expect(caseAutoSkill).toContain("生ログを読み戻さない");
  });
});

describe("TS-009 case-run 工程契約（委譲1件・result 4状態・成果物検証つき成功）", () => {
  test("result 契約の 4 状態と委譲 1 件の収斂を保持する", () => {
    for (const state of ["completed-pr", "blocked", "failed", "delegation-unavailable"]) {
      expect(caseRunSkill).toContain(state);
    }
    expect(caseRunSkill).toContain("STEP-S6");
    expect(caseRunSkill).toContain("最終 gate");
  });

  test("成果物未確認の成功を禁止する（completed の SSoT は PR 本文、verify-only closure の例外契約を明示）", () => {
    expect(caseRunSkill).toContain("completed の SSoT は PR 本文");
    expect(caseRunSkill).toContain("verify-only closure");
  });

  test("実装実行は委譲内（実行担当サブエージェント）であり case-run 本体は実行しない", () => {
    expect(caseRunSkill).toContain("実装実行そのもの");
  });
});

describe("TS-009 case-auto 工程契約（stage 内並列・stage 間 fan-in・同期逐次 fallback 禁止）", () => {
  test("orchestration stage モデルと stage 間 fan-in 契約を保持する", () => {
    expect(caseAutoSkill).toContain("stage 3");
    expect(caseAutoStageModel).toContain("fan-in");
    expect(caseAutoStep3Runtime).toContain("収束済みとしない");
  });

  test("同期逐次実行への切替を禁止し、並列起動不能時は直列化で完了を装わず停止する", () => {
    expect(caseAutoStep3Runtime).toContain("同期逐次実行");
    expect(caseAutoStep3Runtime).toContain("直列化で完了を装わず停止");
  });
});

describe("TS-009 adapter 委譲契約（3点ゲート・成果物検証）", () => {
  test("委譲結果受領の最終ゲート（4状態 result 必須・状態別必須欄）を保持する", () => {
    for (const element of ["4状態 result", "commit hash", "PR URL"]) {
      expect(adapterSkill).toContain(element);
    }
    expect(adapterSkill).toContain("3点ゲート");
  });

  test("3点の欠ける委譲応答を completed-pr として扱わない（成果物未確認の成功禁止）", () => {
    expect(adapterSkill).toContain("として扱わない。実装・検証の要約は3点検査の通過を代替しない");
  });

  test("副作用操作は読み戻し検証（VERIFY）を通過した場合のみ成功を返す（Tool 操作契約の維持）", () => {
    expect(ghToolReadme).toContain("副作用操作（side-effect）は読み戻し照合（VERIFY）を通過した場合のみ成功を返す");
  });
});

describe("TS-001 委譲結果返却サマリ契約（八項目・1,500 文字目安・詳細参照）", () => {
  const summaryItems = [
    "ステータス",
    "判定要約",
    "変更ファイルパス一覧",
    "コミット SHA",
    "Issue/PR 番号",
    "pass/fail 件数",
    "未達事項",
    "詳細成果物パス",
  ];

  test("adapter 返却契約に八項目・本文 1,500 文字目安・超過明示・詳細参照・4状態非変更を保持する", () => {
    for (const item of summaryItems) {
      expect(adapterSkill).toContain(item);
    }
    expect(adapterSkill).toContain("最終返却本文のサマリ上限");
    expect(adapterSkill).toContain("1,500 文字");
    expect(adapterSkill).toContain("上限を超過する場合も八項目と詳細参照先を欠落させず");
    expect(adapterSkill).toContain("返却本文にはその参照のみを含める");
    for (const state of ["completed-pr", "blocked", "failed", "delegation-unavailable"]) {
      expect(adapterSkill).toContain(state);
    }
    expect(adapterSkill).toContain("実行未試行のため実行担当のサマリ返却対象外");
    expect(adapterSkill).toContain("サマリの `completed` から PR 完了やゲート合格を導出しない");
  });

  test("4 workflow の受領側契約に返却サマリ上限と詳細参照先を保持する", () => {
    expect(caseRunSkill).toContain("委譲応答の返却サマリ上限");
    for (const skill of [caseRunSkill, caseAutoSkill, caseCloseSkill, backlogAutoSkill]) {
      for (const item of summaryItems) {
        expect(skill).toContain(item);
      }
      expect(skill).toContain("1,500 文字");
      expect(skill).toContain("詳細参照先");
    }
    expect(caseAutoSkill).toContain("必要なゲート判定は詳細参照先の原文・証拠を参照して行う");
    expect(caseCloseSkill).toContain("完了判定（QG-4）はサマリ本文を根拠とせず");
    expect(backlogAutoSkill).toContain("完遂判定は既存の突合手続（義務スナップショット・対応表）で行う");
  });

  test("case-close に実作業委譲・独立検証・保持範囲と生ログ読戻し抑止が明記されている", () => {
    expect(caseCloseSkill).toContain("## 統合・クローズ工程の実作業委譲と判断主体保持");
    expect(caseCloseSkill).toContain("PR 差分確認、コンフリクト調査、テスト再実行、`check` 実行、証拠と正規成果物との照合は、読取りと検証を担当する書き込み禁止型サブエージェント");
    expect(caseCloseSkill).toContain("実行担当と独立な検証サブエージェントが行う");
    expect(caseCloseSkill).toContain("既存の書込み許可のある工程委譲（case-auto からの工程委譲）の範囲内で case-close が行う");
    expect(caseCloseSkill).toContain("完了条件チェックボックスの評価と更新、進行判断、永続化、Issue/PR 状態遷移、commit、push、merge、ユーザー確認は case-close が保持する");
    expect(caseCloseSkill).toContain("子セッションの生ログ（詳細な実行履歴）");
    expect(caseCloseSkill).toContain("委譲結果サマリに記録された参照");
  });

  test("返却サマリ雛形の八項目構造を保持し、雛形本文の文字数が上限目安 1,500 文字以内であり超過明示契約を保持する", () => {
    expect(delegationReference).toContain("返却サマリ雛形");
    for (const item of summaryItems) {
      expect(delegationReference).toContain(item);
    }
    expect(delegationReference).toContain("雛形本文に展開しない");
    expect(delegationReference).toContain("上限を超過する場合も八項目と詳細参照先を欠落させず超過を明示する");
    const templateStart = delegationReference.indexOf("## 委譲結果サマリ");
    expect(templateStart).toBeGreaterThanOrEqual(0);
    const templateEnd = delegationReference.indexOf("```", templateStart);
    expect(templateEnd).toBeGreaterThan(templateStart);
    const templateBody = delegationReference.slice(templateStart, templateEnd);
    const chars = [...templateBody].length;
    expect(chars).toBeLessThanOrEqual(1500);
  });
});
