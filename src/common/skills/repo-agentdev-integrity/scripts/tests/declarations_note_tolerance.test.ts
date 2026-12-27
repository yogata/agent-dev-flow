// 注記付き ADF-COVERS 宣言の読み取り回帰テスト。
// 宣言解析ライブラリ（agentdev-traceability scripts lib declarations の parseDeclarations、
// check と同一の解析契約）の既存挙動を in-memory fixture で固定化する:
// ID 列挙のみが対応として解決され、注記内の要件行 ID 形式の文字列は対応に計上されない。
// 実リポジトリ状態・実行時間に依存しない。
//
// fixture は .md 形式（HTML コメント）の宣言行のみを使用する。本テストファイル自身も
// 検証エンジンのコーパス走査対象であるため、行頭コメント記法（.ts 形式）の宣言形状は
// 本ファイル内に記述しない（fixture がコーパス解析へ誤計上されるのを防ぐ）。

import { describe, expect, it } from "bun:test";
import { parseDeclarations } from "../../../../skills/agentdev-traceability/scripts/lib/declarations.ts";

const ANNOTATED_SINGLE = [
  "# サンプル成果物",
  "<!-- ADF-COVERS(implementation): REQ-101-001 （到達状態 REQ の要件文書自己対応宣言） -->",
  "本文行",
].join("\n");

const ANNOTATED_MULTI = [
  "<!-- ADF-COVERS(verification): REQ-101-002, REQ-101-003 （検証対応の例示用注記） -->",
].join("\n");

const NOTE_WITH_ID_LIKE = [
  "<!-- ADF-COVERS(implementation): REQ-101-001 （REQ-999-999 は注記内の例） -->",
].join("\n");

const NO_NOTE = [
  "<!-- ADF-COVERS(implementation): REQ-101-001 -->",
].join("\n");

const UNCLOSED_NOTE = [
  "<!-- ADF-COVERS(implementation): REQ-101-001 （注記が閉じない -->",
  "本文行",
].join("\n");

function parseAsMarkdown(content: string) {
  return parseDeclarations("producer/sample.md", content);
}

describe("注記付き ADF-COVERS 宣言の読み取り（ID 列挙必須・注記容認）", () => {
  it("注記付き宣言（単一 ID）から ID 列挙のみが対応として解決される", () => {
    const { declarations, issues } = parseAsMarkdown(ANNOTATED_SINGLE);
    expect(issues).toEqual([]);
    expect(declarations).toHaveLength(1);
    expect(declarations[0]!.role).toBe("implementation");
    expect(declarations[0]!.reqIds).toEqual(["REQ-101-001"]);
  });

  it("注記付き宣言（複数 ID）から ID 列挙のみが対応として解決される", () => {
    const { declarations, issues } = parseAsMarkdown(ANNOTATED_MULTI);
    expect(issues).toEqual([]);
    expect(declarations).toHaveLength(1);
    expect(declarations[0]!.reqIds).toEqual(["REQ-101-002", "REQ-101-003"]);
  });

  it("注記内の要件行 ID 形式の文字列は対応に計上されない", () => {
    const { declarations, issues } = parseAsMarkdown(NOTE_WITH_ID_LIKE);
    expect(issues).toEqual([]);
    expect(declarations).toHaveLength(1);
    expect(declarations[0]!.reqIds).toEqual(["REQ-101-001"]);
  });

  it("注記のない宣言も解析に失敗しない", () => {
    const { declarations, issues } = parseAsMarkdown(NO_NOTE);
    expect(issues).toEqual([]);
    expect(declarations).toHaveLength(1);
    expect(declarations[0]!.reqIds).toEqual(["REQ-101-001"]);
  });

  it("閉じていない注記は既存解析の前置一致で宣言として解決される（issue なし）", () => {
    const { declarations, issues } = parseAsMarkdown(UNCLOSED_NOTE);
    expect(issues).toEqual([]);
    expect(declarations).toHaveLength(1);
    expect(declarations[0]!.reqIds).toEqual(["REQ-101-001"]);
  });
});
