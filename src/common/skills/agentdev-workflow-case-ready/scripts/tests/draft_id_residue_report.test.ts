import { afterEach, describe, expect, test } from "bun:test";
import * as fs from "node:fs";
import * as os from "node:os";
import * as path from "node:path";

import {
  decideExitCode,
  MechanicalInputError,
  runAcceptDefinitionChecks,
  validateInput,
  type AcceptDefinitionInput,
  type AcceptDefinitionReport,
  type MechanicalRunner,
} from "../src/accept_definition_checks";

const tempDirs: string[] = [];

afterEach(() => {
  for (const dir of tempDirs.splice(0)) {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

function tempDir(): string {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "adf-draft-id-residue-"));
  tempDirs.push(dir);
  return dir;
}

function writeBody(name: string, content: string): string {
  const filePath = path.join(tempDir(), name);
  fs.writeFileSync(filePath, content, "utf-8");
  return filePath;
}

function residueInput(issueBodyPaths: readonly string[]): AcceptDefinitionInput {
  return { phase: "draft-id-residue-report", issueBodyPaths };
}

function runner(): MechanicalRunner {
  return { exists: () => true, run: () => ({ exitCode: 0, stdout: "", stderr: "" }) };
}

function residueStep(report: AcceptDefinitionReport) {
  expect(report.result.steps).toHaveLength(1);
  return report.result.steps[0]!;
}

describe("報告専用呼び出し（draft-id-residue-report）", () => {
  test("検出時は warn と検出 ID・所在（ファイル・行）を報告する", () => {
    const rootPath = writeBody("root.md", "# Root Case\n\n概要。\n\n子テーマ TS-001 を実現する。\n");
    const childPath = writeBody("child.md", "## 子 Issue\n\nCR-042 は AG-010 に依存する。\n");
    const report = runAcceptDefinitionChecks(residueInput([rootPath, childPath]), runner());
    const step = residueStep(report);
    expect(step.name).toBe("draft-id-residue-report");
    expect(step.status).toBe("warn");
    expect(decideExitCode(report)).toBe(2);
    const detections = step.detail.detections as { id: string; file: string; line: number }[];
    expect(detections).toEqual([
      { id: "TS-001", file: rootPath, line: 5 },
      { id: "CR-042", file: childPath, line: 3 },
      { id: "AG-010", file: childPath, line: 3 },
    ]);
    expect(step.detail.detectionCount).toBe(3);
  });

  test("非検出時は pass で終了コード 0 を返す", () => {
    const bodyPath = writeBody("clean.md", "# Root Case\n\n本文に残存はない。\n");
    const report = runAcceptDefinitionChecks(residueInput([bodyPath]), runner());
    const step = residueStep(report);
    expect(step.status).toBe("pass");
    expect(decideExitCode(report)).toBe(0);
    expect(step.detail.detections).toEqual([]);
    expect(step.detail.detectionCount).toBe(0);
  });

  test("CRLF 改行でも検出漏れを出さない", () => {
    const bodyPath = writeBody("crlf.md", "一行目\r\nTS-123\r\n最終行\r\n");
    const report = runAcceptDefinitionChecks(residueInput([bodyPath]), runner());
    const step = residueStep(report);
    expect(step.status).toBe("warn");
    const detections = step.detail.detections as { id: string; file: string; line: number }[];
    expect(detections).toEqual([{ id: "TS-123", file: bodyPath, line: 2 }]);
  });

  test("正規 REQ 行本文の引用形と範囲形も抑制せず報告する", () => {
    const bodyPath = writeBody("quote.md", "REQ-061-055 に対応: 「TS-123 を報告すること」という引用文\n範囲: TS-001..TS-003\n");
    const report = runAcceptDefinitionChecks(residueInput([bodyPath]), runner());
    const step = residueStep(report);
    expect(step.status).toBe("warn");
    const detections = step.detail.detections as { id: string; file: string; line: number }[];
    expect(detections).toEqual([
      { id: "TS-123", file: bodyPath, line: 1 },
      { id: "TS-001", file: bodyPath, line: 2 },
      { id: "TS-003", file: bodyPath, line: 2 },
    ]);
  });

  test("境界のないトークンには不一致とする（検出しない）", () => {
    const bodyPath = writeBody("boundary.md", "XTS-123\nTS-1234\nTS-123x\nTS-123_\nts-001\nTS-12\n");
    const report = runAcceptDefinitionChecks(residueInput([bodyPath]), runner());
    const step = residueStep(report);
    expect(step.status).toBe("pass");
    expect(step.detail.detections).toEqual([]);
    expect(decideExitCode(report)).toBe(0);
  });

  test("Standard Case の Root Case 本文のみの入力でも動作する", () => {
    const rootPath = writeBody("root-only.md", "Root Case 本文\n\nTS-077 は未展開のテーマ番号です。\n");
    const report = runAcceptDefinitionChecks(residueInput([rootPath]), runner());
    const step = residueStep(report);
    expect(step.status).toBe("warn");
    const detections = step.detail.detections as { id: string; file: string; line: number }[];
    expect(detections).toEqual([{ id: "TS-077", file: rootPath, line: 3 }]);
  });

  test("報告 JSON の上位キーと step の status 値域は既存と不変である", () => {
    const detected = runAcceptDefinitionChecks(residueInput([writeBody("keys.md", "TS-001\n")]), runner());
    expect(Object.keys(detected).sort()).toEqual(["diff", "proposal", "result", "warnings"]);
    expect(detected.result.phase).toBe("draft-id-residue-report");
    expect(detected.result.exitCategory).toBe("needs-judgment");
    const clean = runAcceptDefinitionChecks(residueInput([writeBody("keys-clean.md", "問題なし\n")]), runner());
    expect(Object.keys(clean).sort()).toEqual(["diff", "proposal", "result", "warnings"]);
    expect(clean.result.exitCategory).toBe("success");
    expect(decideExitCode(clean)).toBe(0);
    const statuses = [...detected.result.steps, ...clean.result.steps].map((step) => step.status);
    expect(statuses.length).toBeGreaterThan(0);
    for (const status of statuses) {
      expect(["pass", "warn", "fail"]).toContain(status);
    }
  });
});

describe("入力検証拒否（検出 0 件の成功扱いにしない）", () => {
  test("本文ファイル未指定（issueBodyPaths 欠落）を拒否する", () => {
    expect(() => validateInput({ phase: "draft-id-residue-report" })).toThrow(/issueBodyPaths/);
  });

  test("空配列の issueBodyPaths を拒否する", () => {
    expect(() => validateInput({ phase: "draft-id-residue-report", issueBodyPaths: [] })).toThrow(/issueBodyPaths/);
  });

  test("不在パスを含む入力を入力検証で拒否する", () => {
    const missing = path.join(tempDir(), "absent-validate.md");
    expect(() => validateInput({ phase: "draft-id-residue-report", issueBodyPaths: [missing] })).toThrow(/not found/);
  });

  test("不在パスの読取は実行で MechanicalInputError として拒否する", () => {
    const missing = path.join(tempDir(), "absent-run.md");
    expect(() => runAcceptDefinitionChecks(residueInput([missing]), runner())).toThrow(MechanicalInputError);
    expect(() => runAcceptDefinitionChecks(residueInput([missing]), runner())).toThrow(/cannot read/);
  });

  test("直接実行で空の issueBodyPaths は検出 0 件の成功扱いにしない", () => {
    expect(() => runAcceptDefinitionChecks({ phase: "draft-id-residue-report", issueBodyPaths: [] }, runner())).toThrow(
      /issueBodyPaths/,
    );
  });
});
