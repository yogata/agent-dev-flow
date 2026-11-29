import { test, expect, describe } from "bun:test";
import { mkdtempSync, rmSync, writeFileSync, mkdirSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { spawnSync } from "node:child_process";
import {
  nextDecisionNumber,
  formatDecisionId,
  collectIssuedDecisionNumbers,
  AllocationBlockedError,
} from "../src/alloc-decision-number.ts";

/** 実 Git フィクスチャ（各テストで独立リポジトリを作る）。 */
function makeGitRepo(): string {
  const root = mkdtempSync(join(tmpdir(), "alloc-dec-git-"));
  git(root, "init", "-b", "main");
  git(root, "config", "user.email", "test@example.invalid");
  git(root, "config", "user.name", "test");
  return root;
}

function git(cwd: string, ...args: string[]): void {
  spawnSync("git", args, { cwd, encoding: "utf-8" });
}

function commitAll(root: string, message: string): void {
  git(root, "add", "-A");
  git(root, "commit", "-m", message);
}

function alloc(root: string, dir: string): { exitCode: number; stdout: string; stderr: string } {
  const script = join(import.meta.dir, "..", "src", "alloc-decision-number.ts");
  const r = spawnSync("bun", [script, dir], { cwd: root, encoding: "utf-8" });
  return { exitCode: r.status ?? -1, stdout: r.stdout ?? "", stderr: r.stderr ?? "" };
}

function shallowClone(src: string): string {
  const dest = mkdtempSync(join(tmpdir(), "alloc-dec-shallow-"));
  rmSync(dest, { recursive: true, force: true });
  const r = spawnSync("git", ["clone", "--depth", "1", `file://${src.replace(/\\/g, "/")}`, dest], {
    encoding: "utf-8",
  });
  if (r.status !== 0) throw new Error(`shallow clone 失敗: ${r.stderr}`);
  return dest;
}

describe("nextDecisionNumber", () => {
  test("returns 1n for empty list", () => {
    expect(nextDecisionNumber([])).toBe(1n);
  });

  test("returns max+1 ignoring gaps (欠番埋め禁止)", () => {
    expect(nextDecisionNumber([101n, 105n])).toBe(106n);
  });

  test("handles numbers beyond the safe integer exactly", () => {
    expect(nextDecisionNumber([9007199254740993n])).toBe(9007199254740994n);
  });
});

describe("formatDecisionId", () => {
  test("zero-pads to minimum width 3 without truncation", () => {
    expect(formatDecisionId(1n)).toBe("DEC-001");
    expect(formatDecisionId(131n)).toBe("DEC-131");
    expect(formatDecisionId(10000n)).toBe("DEC-10000");
  });
});

describe("collectIssuedDecisionNumbers", () => {
  test("collects from filenames and frontmatter fallback", () => {
    const root = makeGitRepo();
    try {
      commitAll(root, "init");
      writeFileSync(join(root, "DEC-068.md"), "---\nid: DEC-068\n---\n本文\n");
      writeFileSync(join(root, "notes.md"), "---\nid: DEC-070\n---\n本文\n");
      expect(collectIssuedDecisionNumbers(root).sort()).toEqual([68n, 70n]);
    } finally {
      rmSync(root, { recursive: true, force: true });
    }
  });

  test("blocks on filename / frontmatter id mismatch", () => {
    const root = mkdtempSync(join(tmpdir(), "alloc-dec-mismatch-"));
    try {
      writeFileSync(join(root, "DEC-068.md"), "---\nid: DEC-999\n---\n本文\n");
      expect(() => collectIssuedDecisionNumbers(root)).toThrow(AllocationBlockedError);
    } finally {
      rmSync(root, { recursive: true, force: true });
    }
  });

  test("blocks when the same number exists in two files", () => {
    const root = mkdtempSync(join(tmpdir(), "alloc-dec-conflict-"));
    try {
      writeFileSync(join(root, "DEC-068.md"), "---\nid: DEC-068\n---\n本文\n");
      writeFileSync(join(root, "DEC-0068.md"), "---\nid: DEC-0068\n---\n本文\n");
      expect(() => collectIssuedDecisionNumbers(root)).toThrow(AllocationBlockedError);
    } finally {
      rmSync(root, { recursive: true, force: true });
    }
  });
});

describe("実Git: 削除済み番号の非再利用（TS-007-a）", () => {
  test("最高番号の発行・commit・削除後も削除番号を再発行しない", () => {
    const root = makeGitRepo();
    try {
      const dir = join(root, "docs", "decisions");
      mkdirSync(dir, { recursive: true });
      writeFileSync(join(dir, "DEC-068.md"), "---\nid: DEC-068\n---\n本文\n");
      writeFileSync(join(dir, "DEC-069.md"), "---\nid: DEC-069\n---\n本文\n");
      commitAll(root, "add");
      rmSync(join(dir, "DEC-069.md"));
      commitAll(root, "delete DEC-069");

      const r = alloc(root, join("docs", "decisions"));
      expect(r.exitCode).toBe(0);
      expect(JSON.parse(r.stdout).allocated).toBe("DEC-070");
    } finally {
      rmSync(root, { recursive: true, force: true });
    }
  });

  test("別 branch で発行・削除された番号も再発行しない", () => {
    const root = makeGitRepo();
    try {
      const dir = join(root, "docs", "decisions");
      mkdirSync(dir, { recursive: true });
      writeFileSync(join(dir, "DEC-068.md"), "---\nid: DEC-068\n---\n本文\n");
      commitAll(root, "add");
      git(root, "checkout", "-b", "side");
      writeFileSync(join(dir, "DEC-200.md"), "---\nid: DEC-200\n---\n本文\n");
      commitAll(root, "add DEC-200 on side");
      rmSync(join(dir, "DEC-200.md"));
      commitAll(root, "delete DEC-200 on side");
      git(root, "checkout", "main");

      const r = alloc(root, join("docs", "decisions"));
      expect(r.exitCode).toBe(0);
      expect(JSON.parse(r.stdout).allocated).toBe("DEC-201");
    } finally {
      rmSync(root, { recursive: true, force: true });
    }
  });

  test("5桁の既存番号も既発行として数える（桁数上限なし）", () => {
    const root = makeGitRepo();
    try {
      const dir = join(root, "docs", "decisions");
      mkdirSync(dir, { recursive: true });
      writeFileSync(join(dir, "DEC-069.md"), "---\nid: DEC-069\n---\n本文\n");
      writeFileSync(join(dir, "DEC-10000.md"), "---\nid: DEC-10000\n---\n本文\n");
      commitAll(root, "add");

      const r = alloc(root, join("docs", "decisions"));
      expect(r.exitCode).toBe(0);
      expect(JSON.parse(r.stdout).allocated).toBe("DEC-10001");
    } finally {
      rmSync(root, { recursive: true, force: true });
    }
  });

  test("同一の repository 状態からは同一の採番結果を得る", () => {
    const root = makeGitRepo();
    try {
      const dir = join(root, "docs", "decisions");
      mkdirSync(dir, { recursive: true });
      writeFileSync(join(dir, "DEC-068.md"), "---\nid: DEC-068\n---\n本文\n");
      writeFileSync(join(dir, "DEC-069.md"), "---\nid: DEC-069\n---\n本文\n");
      commitAll(root, "add");
      rmSync(join(dir, "DEC-069.md"));
      commitAll(root, "delete DEC-069");

      const r1 = alloc(root, join("docs", "decisions"));
      const r2 = alloc(root, join("docs", "decisions"));
      expect(r1.exitCode).toBe(0);
      expect(r2.exitCode).toBe(0);
      expect(r1.stdout).toBe(r2.stdout);
    } finally {
      rmSync(root, { recursive: true, force: true });
    }
  });
});

describe("実Git: 履歴不足の停止と空の区別（TS-007-c）", () => {
  test("shallow clone では停止する", () => {
    const src = makeGitRepo();
    try {
      const dir = join(src, "docs", "decisions");
      mkdirSync(dir, { recursive: true });
      writeFileSync(join(dir, "DEC-069.md"), "---\nid: DEC-069\n---\n本文\n");
      commitAll(src, "add");
      const shallow = shallowClone(src);
      try {
        const r = alloc(shallow, join("docs", "decisions"));
        expect(r.exitCode).not.toBe(0);
        expect(r.stderr).toContain("shallow");
      } finally {
        rmSync(shallow, { recursive: true, force: true });
      }
    } finally {
      rmSync(src, { recursive: true, force: true });
    }
  });

  test("Git リポジトリ外では停止する（従来の DEC-001 を出さない）", () => {
    const root = mkdtempSync(join(tmpdir(), "alloc-dec-nogit-"));
    try {
      writeFileSync(join(root, "DEC-069.md"), "---\nid: DEC-069\n---\n本文\n");
      const r = alloc(root, root);
      expect(r.exitCode).not.toBe(0);
    } finally {
      rmSync(root, { recursive: true, force: true });
    }
  });

  test("確認済みの新規の空の番号空間は DEC-001 から採番する", () => {
    const root = makeGitRepo();
    try {
      mkdirSync(join(root, "docs"), { recursive: true });
      writeFileSync(join(root, "docs", "README.md"), "# docs\n");
      commitAll(root, "init docs");
      const r = alloc(root, join("docs", "decisions"));
      expect(r.exitCode).toBe(0);
      expect(JSON.parse(r.stdout).allocated).toBe("DEC-001");
    } finally {
      rmSync(root, { recursive: true, force: true });
    }
  });

  test("対象がディレクトリとして読み取れない場合は空の番号空間として採番しない", () => {
    const root = makeGitRepo();
    try {
      mkdirSync(join(root, "docs"), { recursive: true });
      writeFileSync(join(root, "docs", "README.md"), "# docs\n");
      commitAll(root, "init docs");
      const r = alloc(root, join("docs", "README.md"));
      expect(r.exitCode).not.toBe(0);
      expect(r.stderr).toContain("読み取れない");
    } finally {
      rmSync(root, { recursive: true, force: true });
    }
  });
});

describe("実Git: 未コミット候補の既発行扱い", () => {
  test("未コミットの発行候補を既発行として扱い同一IDを確定させない", () => {
    const root = makeGitRepo();
    try {
      const dir = join(root, "docs", "decisions");
      mkdirSync(dir, { recursive: true });
      writeFileSync(join(dir, "DEC-069.md"), "---\nid: DEC-069\n---\n本文\n");
      commitAll(root, "add");

      const r1 = alloc(root, join("docs", "decisions"));
      expect(JSON.parse(r1.stdout).allocated).toBe("DEC-070");
      writeFileSync(join(dir, "DEC-070.md"), "---\nid: DEC-070\n---\n本文\n");

      const r2 = alloc(root, join("docs", "decisions"));
      expect(JSON.parse(r2.stdout).allocated).toBe("DEC-071");
    } finally {
      rmSync(root, { recursive: true, force: true });
    }
  });
});
