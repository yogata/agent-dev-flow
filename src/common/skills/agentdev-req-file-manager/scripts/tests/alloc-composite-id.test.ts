import { test, expect, describe } from "bun:test";
import { mkdtempSync, rmSync, writeFileSync, mkdirSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { spawnSync } from "node:child_process";
import {
  nextRowNumber,
  formatCompositeId,
  extractAllCompositeIds,
  parseCompositeId,
  collectIssuedRowNumbers,
} from "../src/alloc-composite-id.ts";

/** 実 Git フィクスチャ（各テストで独立リポジトリを作る）。 */
function makeGitRepo(): string {
  const root = mkdtempSync(join(tmpdir(), "alloc-composite-git-"));
  git(root, "init", "-b", "main");
  git(root, "config", "user.email", "test@example.invalid");
  git(root, "config", "user.name", "test");
  return root;
}

function git(cwd: string, ...args: string[]): { ok: boolean; stdout: string } {
  const r = spawnSync("git", args, { cwd, encoding: "utf-8" });
  return { ok: r.status === 0, stdout: r.stdout ?? "" };
}

function commitAll(root: string, message: string): void {
  git(root, "add", "-A");
  git(root, "commit", "-m", message);
}

function alloc(root: string, file: string, reqNumber?: string): { exitCode: number; stdout: string; stderr: string } {
  const script = join(import.meta.dir, "..", "src", "alloc-composite-id.ts");
  const args = ["bun", script, file];
  if (reqNumber !== undefined) args.push(reqNumber);
  const [command, ...rest] = args;
  const r = spawnSync(command ?? "bun", rest, { cwd: root, encoding: "utf-8" });
  return { exitCode: r.status ?? -1, stdout: r.stdout ?? "", stderr: r.stderr ?? "" };
}

describe("nextRowNumber", () => {
  test("returns 1n for empty list", () => {
    expect(nextRowNumber([])).toBe(1n);
  });

  test("does not backfill gaps", () => {
    expect(nextRowNumber([1n, 5n, 10n])).toBe(11n);
  });

  test("handles numbers beyond the safe integer exactly", () => {
    expect(nextRowNumber([9007199254740993n])).toBe(9007199254740994n);
  });
});

describe("formatCompositeId", () => {
  test("親の現行表記（番号部文字列）をそのまま前置し、行番号のみ最小幅3桁ゼロ埋めする", () => {
    // 3桁親を4桁へ組み直さない（pad4 再構成の是正）
    expect(formatCompositeId("101", 1n)).toBe("REQ-101-001");
    expect(formatCompositeId("1234", 56n)).toBe("REQ-1234-056");
    // 既存の4桁表記の親はその表記を維持する（勝手な統一・改番をしない）
    expect(formatCompositeId("0101", 56n)).toBe("REQ-0101-056");
  });
});

describe("extractAllCompositeIds / parseCompositeId", () => {
  test("round-trips formatCompositeId output", () => {
    for (const [req, row] of [["1", 1n], ["8", 3n], ["10", 2n], ["9999", 999n]] as Array<[string, bigint]>) {
      const id = formatCompositeId(req, row);
      expect(extractAllCompositeIds(id)).toEqual([id]);
    }
  });

  test("parseCompositeId preserves numbers beyond the safe integer", () => {
    expect(parseCompositeId("REQ-101-9007199254740993")).toEqual({
      req: "101",
      row: "9007199254740993",
    });
  });
});

describe("collectIssuedRowNumbers（実Git・履歴由来を含む）", () => {
  test("本文と Git 履歴から親に一致する行番号を収集する", () => {
    const root = makeGitRepo();
    try {
      const dir = join(root, "docs", "requirements");
      mkdirSync(dir, { recursive: true });
      const file = join(dir, "REQ-101.md");
      writeFileSync(file, "---\nid: REQ-101\n---\n\n| REQ-101-001 | a |\n| REQ-101-002 | b |\n");
      commitAll(root, "add");
      // 行002を削除してコミット（履歴には残る）
      writeFileSync(file, "---\nid: REQ-101\n---\n\n| REQ-101-001 | a |\n");
      commitAll(root, "delete row 002");

      const rows = collectIssuedRowNumbers(file, 101n);
      expect(rows.sort()).toEqual([1n, 2n]);
    } finally {
      rmSync(root, { recursive: true, force: true });
    }
  });
});

describe("実Git: 親表記・削除行・停止条件", () => {
  test("3桁親の行IDは親表記を組み直さず REQ-101-NNN を出す", () => {
    const root = makeGitRepo();
    try {
      const dir = join(root, "docs", "requirements");
      mkdirSync(dir, { recursive: true });
      const file = join(dir, "REQ-101.md");
      writeFileSync(file, "---\nid: REQ-101\n---\n\n| REQ-101-001 | a |\n");
      commitAll(root, "add");

      const r = alloc(root, join("docs", "requirements", "REQ-101.md"));
      expect(r.exitCode).toBe(0);
      const out = JSON.parse(r.stdout);
      expect(out.allocated).toBe("REQ-101-002");
      expect(out.req).toBe("101");
    } finally {
      rmSync(root, { recursive: true, force: true });
    }
  });

  test("4桁表記の親は既存表記を維持する", () => {
    const root = makeGitRepo();
    try {
      const dir = join(root, "docs", "requirements");
      mkdirSync(dir, { recursive: true });
      const file = join(dir, "REQ-0101.md");
      writeFileSync(file, "---\nid: REQ-0101\n---\n\n| REQ-0101-001 | a |\n");
      commitAll(root, "add");

      const r = alloc(root, join("docs", "requirements", "REQ-0101.md"));
      expect(r.exitCode).toBe(0);
      expect(JSON.parse(r.stdout).allocated).toBe("REQ-0101-002");
    } finally {
      rmSync(root, { recursive: true, force: true });
    }
  });

  test("削除済み行番号を再発行しない", () => {
    const root = makeGitRepo();
    try {
      const dir = join(root, "docs", "requirements");
      mkdirSync(dir, { recursive: true });
      const file = join(dir, "REQ-101.md");
      writeFileSync(file, "---\nid: REQ-101\n---\n\n| REQ-101-001 | a |\n| REQ-101-002 | b |\n");
      commitAll(root, "add");
      writeFileSync(file, "---\nid: REQ-101\n---\n\n| REQ-101-001 | a |\n");
      commitAll(root, "delete row 002");

      const r = alloc(root, join("docs", "requirements", "REQ-101.md"));
      expect(r.exitCode).toBe(0);
      expect(JSON.parse(r.stdout).allocated).toBe("REQ-101-003");
    } finally {
      rmSync(root, { recursive: true, force: true });
    }
  });

  test("安全整数超えの行番号の次を正確に採番する", () => {
    const root = makeGitRepo();
    try {
      const dir = join(root, "docs", "requirements");
      mkdirSync(dir, { recursive: true });
      const file = join(dir, "REQ-101.md");
      writeFileSync(file, "---\nid: REQ-101\n---\n\n| REQ-101-9007199254740993 | a |\n");
      commitAll(root, "add");

      const r = alloc(root, join("docs", "requirements", "REQ-101.md"));
      expect(r.exitCode).toBe(0);
      expect(JSON.parse(r.stdout).allocated).toBe("REQ-101-9007199254740994");
    } finally {
      rmSync(root, { recursive: true, force: true });
    }
  });

  test("不正な親番号指定（数字以外・親不一致）は停止する", () => {
    const root = makeGitRepo();
    try {
      const dir = join(root, "docs", "requirements");
      mkdirSync(dir, { recursive: true });
      const file = join(dir, "REQ-101.md");
      writeFileSync(file, "---\nid: REQ-101\n---\n本文\n");
      commitAll(root, "add");

      const junk = alloc(root, join("docs", "requirements", "REQ-101.md"), "102junk");
      expect(junk.exitCode).not.toBe(0);
      expect(junk.stderr).toContain("不正な親番号");

      const mismatch = alloc(root, join("docs", "requirements", "REQ-101.md"), "102");
      expect(mismatch.exitCode).not.toBe(0);
      expect(mismatch.stderr).toContain("不一致");
    } finally {
      rmSync(root, { recursive: true, force: true });
    }
  });

  test("親ファイル名が REQ-<digits>.md でない場合は停止する", () => {
    const root = makeGitRepo();
    try {
      mkdirSync(join(root, "docs"), { recursive: true });
      const file = join(root, "docs", "README.md");
      writeFileSync(file, "# docs\n");
      commitAll(root, "add");

      const r = alloc(root, join("docs", "README.md"));
      expect(r.exitCode).not.toBe(0);
    } finally {
      rmSync(root, { recursive: true, force: true });
    }
  });

  test("shallow clone では停止する", () => {
    const src = makeGitRepo();
    try {
      const dir = join(src, "docs", "requirements");
      mkdirSync(dir, { recursive: true });
      writeFileSync(join(dir, "REQ-101.md"), "---\nid: REQ-101\n---\n本文\n");
      commitAll(src, "add");
      const dest = mkdtempSync(join(tmpdir(), "alloc-composite-shallow-"));
      rmSync(dest, { recursive: true, force: true });
      spawnSync("git", ["clone", "--depth", "1", `file://${src.replace(/\\/g, "/")}`, dest], {
        encoding: "utf-8",
      });
      try {
        const r = alloc(dest, join("docs", "requirements", "REQ-101.md"));
        expect(r.exitCode).not.toBe(0);
        expect(r.stderr).toContain("shallow");
      } finally {
        rmSync(dest, { recursive: true, force: true });
      }
    } finally {
      rmSync(src, { recursive: true, force: true });
    }
  });
});
