// Senpi 生の書込み経路の fail-closed 契約テスト（TS-007 スライス: gh WRITE 迂回検出）。
//
// 生の書込み経路で:
//   1. guard 拒否時に副作用が発生しないこと（fs 書込み API 呼出 0 件）
//   2. 正常操作が正しく許可されること（誤拒否 0 件）
//   3. 検査不能が成功扱いにならないこと（検査不能は block）
// を固定する。

import { afterEach, describe, expect, spyOn, test } from "bun:test";
import * as fs from "node:fs";
import {
  enforceSenpiRawWriteCommand,
  evaluateSenpiRawWriteCommand,
  GuardBlockError,
} from "../lib/guard-connection.ts";

describe("Senpi 生の書込み経路: gh WRITE 迂回検出（TS-007 スライス）", () => {
  test("生 gh WRITE は拒否される", () => {
    const verdict = evaluateSenpiRawWriteCommand({ command: "gh issue close 5" });
    expect(verdict.outcome).toBe("block");
    if (verdict.outcome === "block") expect(verdict.reason).toContain("gh WRITE");
  });

  test("読み取り系 gh コマンドは許可される（誤拒否 0 件）", () => {
    expect(evaluateSenpiRawWriteCommand({ command: "gh issue view 5" }).outcome).toBe("allow");
    expect(evaluateSenpiRawWriteCommand({ command: "gh pr list" }).outcome).toBe("allow");
  });

  test("gh 無関係のコマンドは許可される", () => {
    expect(evaluateSenpiRawWriteCommand({ command: "echo hello" }).outcome).toBe("allow");
  });

  test.each([
    ["command 欠落", {}],
    ["command が非 string", { command: 12345 }],
    ["command が空文字", { command: "" }],
  ])("%s は検査不能として拒否される（成功扱いにしない）", (_label, args) => {
    const verdict = evaluateSenpiRawWriteCommand(args as Record<string, unknown>);
    expect(verdict.outcome).toBe("block");
    if (verdict.outcome === "block") expect(verdict.reason).toContain("cannot verify");
  });
});

describe("拒否時の副作用なし（TS-007: fs 書込み API 呼出 0 件）", () => {
  const writeSpies: ReturnType<typeof spyOn>[] = [];

  afterEach(() => {
    for (const spy of writeSpies) spy.mockRestore();
    writeSpies.length = 0;
  });

  test("block となる gh WRITE で fs 書込み API が呼ばれない", () => {
    for (const method of ["writeFileSync", "appendFileSync", "mkdirSync", "unlinkSync"] as const) {
      writeSpies.push(spyOn(fs, method));
    }

    const verdict = evaluateSenpiRawWriteCommand({ command: "gh pr merge 7" });

    expect(verdict.outcome).toBe("block");
    for (const spy of writeSpies) expect(spy).not.toHaveBeenCalled();
  });
});

describe("enforce 契約（Senpi hook 配線が消費する強制適用）", () => {
  test("block 判定は GuardBlockError を投げて副作用前の停止を表現する", () => {
    expect(() => enforceSenpiRawWriteCommand({ command: "gh pr merge 7" })).toThrow(GuardBlockError);
  });

  test("allow 判定は投げない", () => {
    expect(() => enforceSenpiRawWriteCommand({ command: "gh issue view 5" })).not.toThrow();
  });
});
