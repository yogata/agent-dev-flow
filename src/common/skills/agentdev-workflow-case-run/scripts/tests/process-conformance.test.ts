// case-run 機械工程の検証結果表示契約（run-gate 一行サマリ）の振る舞い検証。
// 親（呼出側）が機械的に解析する出力様式を、実装のソース文字列に依存せず検証する。
// run-gate 自体の終了コード透過・生ログ退避・timeout・reclaim の振る舞いは
// tests/run-gate.test.ts が検証する。
// workflow skill 定義本文の文言照合（見出し名・文・句の pin と SKILL.md +
// references/ の連結読込）は除去済みであり、除去した契約の存在・意味の検証は
// その契約を変更する変更単位のシナリオレビューと実機検証へ移行する。

import { describe, expect, test } from "bun:test";
import { join } from "node:path";
import { formatSummaryLine, type RunMeta } from "../run-gate.ts";

describe("検証結果表示契約（一行サマリの機械消費様式）", () => {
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
});
