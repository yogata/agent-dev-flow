import { test, expect, describe } from "bun:test";
import { mkdtempSync, rmSync, writeFileSync, mkdirSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { spawnSync } from "node:child_process";
import { nextReqNumber, formatReqId, collectIssuedReqNumbers } from "../src/alloc-req-number.ts";
import { AllocationBlockedError } from "../lib/issued-ids.ts";

/** 実 Git フィクスチャ（各テストで独立リポジトリを作る）。 */
function makeGitRepo(): string {
  const root = mkdtempSync(join(tmpdir(), "alloc-req-git-"));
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

function alloc(root: string, dir: string): { exitCode: number; stdout: string; stderr: string } {
  const script = join(import.meta.dir, "..", "src", "alloc-req-number.ts");
  const r = spawnSync("bun", [script, dir], { cwd: root, encoding: "utf-8" });
  return { exitCode: r.status ?? -1, stdout: r.stdout ?? "", stderr: r.stderr ?? "" };
}

function shallowClone(src: string): string {
  const dest = mkdtempSync(join(tmpdir(), "alloc-req-shallow-"));
  rmSync(dest, { recursive: true, force: true });
  const r = spawnSync("git", ["clone", "--depth", "1", `file://${src.replace(/\\/g, "/")}`, dest], {
    encoding: "utf-8",
  });
  if (r.status !== 0) throw new Error(`shallow clone 失敗: ${r.stderr}`);
  return dest;
}

describe("nextReqNumber", () => {
  test("returns 1n for empty list", () => {
    expect(nextReqNumber([])).toBe(1n);
  });

  test("returns max+1 ignoring gaps (no backfill)", () => {
    expect(nextReqNumber([101n, 103n])).toBe(104n);
  });

  test("handles numbers beyond the safe integer exactly", () => {
    expect(nextReqNumber([9007199254740993n])).toBe(9007199254740994n);
  });
});

describe("formatReqId", () => {
  test("zero-pads to minimum width 3 without truncation", () => {
    expect(formatReqId(1n)).toBe("REQ-001");
    expect(formatReqId(1234n)).toBe("REQ-1234");
    expect(formatReqId(12345n)).toBe("REQ-12345");
  });
});

describe("collectIssuedReqNumbers", () => {
  test("collects from filenames and frontmatter fallback", () => {
    const root = makeGitRepo();
    try {
      commitAll(root, "init");
      writeFileSync(join(root, "REQ-005.md"), "---\nid: REQ-005\n---\n本文\n");
      writeFileSync(join(root, "notes.md"), "---\nid: REQ-007\n---\n本文\n");
      expect(collectIssuedReqNumbers(root).sort()).toEqual([5n, 7n]);
    } finally {
      rmSync(root, { recursive: true, force: true });
    }
  });

  test("blocks on filename / frontmatter id mismatch", () => {
    const root = mkdtempSync(join(tmpdir(), "alloc-req-mismatch-"));
    try {
      writeFileSync(join(root, "REQ-101.md"), "---\nid: REQ-0101\n---\n本文\n");
      expect(() => collectIssuedReqNumbers(root)).toThrow(AllocationBlockedError);
    } finally {
      rmSync(root, { recursive: true, force: true });
    }
  });
});

describe("実Git: 削除済み番号の非再利用（TS-007-a）", () => {
  test("最高番号の発行・commit・削除後も削除番号を再発行しない", () => {
    const root = makeGitRepo();
    try {
      const dir = join(root, "docs", "requirements");
      mkdirSync(dir, { recursive: true });
      writeFileSync(join(dir, "REQ-101.md"), "---\nid: REQ-101\n---\n本文\n");
      writeFileSync(join(dir, "REQ-102.md"), "---\nid: REQ-102\n---\n本文\n");
      commitAll(root, "add reqs");
      rmSync(join(dir, "REQ-102.md"));
      commitAll(root, "delete REQ-102");

      const r = alloc(root, join("docs", "requirements"));
      expect(r.exitCode).toBe(0);
      const out = JSON.parse(r.stdout);
      expect(out.allocated).toBe("REQ-103");
      expect(out.max).toBe("102");
    } finally {
      rmSync(root, { recursive: true, force: true });
    }
  });

  test("中間番号の削除（最大番号が現行最大より大きい場合）でも削除番号と現行最大を超えない", () => {
    const root = makeGitRepo();
    try {
      const dir = join(root, "docs", "requirements");
      mkdirSync(dir, { recursive: true });
      writeFileSync(join(dir, "REQ-101.md"), "---\nid: REQ-101\n---\n本文\n");
      writeFileSync(join(dir, "REQ-102.md"), "---\nid: REQ-102\n---\n本文\n");
      commitAll(root, "add reqs");
      rmSync(join(dir, "REQ-101.md"));
      commitAll(root, "delete REQ-101");

      const r = alloc(root, join("docs", "requirements"));
      expect(r.exitCode).toBe(0);
      expect(JSON.parse(r.stdout).allocated).toBe("REQ-103");
    } finally {
      rmSync(root, { recursive: true, force: true });
    }
  });

  test("中間番号の削除（最大番号が現行最大以下の場合）では現行最大+1を採番する", () => {
    const root = makeGitRepo();
    try {
      const dir = join(root, "docs", "requirements");
      mkdirSync(dir, { recursive: true });
      writeFileSync(join(dir, "REQ-101.md"), "---\nid: REQ-101\n---\n本文\n");
      writeFileSync(join(dir, "REQ-102.md"), "---\nid: REQ-102\n---\n本文\n");
      writeFileSync(join(dir, "REQ-103.md"), "---\nid: REQ-103\n---\n本文\n");
      commitAll(root, "add reqs");
      rmSync(join(dir, "REQ-101.md"));
      commitAll(root, "delete REQ-101");

      const r = alloc(root, join("docs", "requirements"));
      expect(r.exitCode).toBe(0);
      expect(JSON.parse(r.stdout).allocated).toBe("REQ-104");
    } finally {
      rmSync(root, { recursive: true, force: true });
    }
  });

  test("別 branch で発行・削除された番号も再発行しない", () => {
    const root = makeGitRepo();
    try {
      const dir = join(root, "docs", "requirements");
      mkdirSync(dir, { recursive: true });
      writeFileSync(join(dir, "REQ-101.md"), "---\nid: REQ-101\n---\n本文\n");
      commitAll(root, "add reqs");
      git(root, "checkout", "-b", "side");
      writeFileSync(join(dir, "REQ-200.md"), "---\nid: REQ-200\n---\n本文\n");
      commitAll(root, "add REQ-200 on side");
      rmSync(join(dir, "REQ-200.md"));
      commitAll(root, "delete REQ-200 on side");
      git(root, "checkout", "main");

      const r = alloc(root, join("docs", "requirements"));
      expect(r.exitCode).toBe(0);
      expect(JSON.parse(r.stdout).allocated).toBe("REQ-201");
    } finally {
      rmSync(root, { recursive: true, force: true });
    }
  });

  test("改名（git mv）前の旧番号も再発行しない", () => {
    const root = makeGitRepo();
    try {
      const dir = join(root, "docs", "requirements");
      mkdirSync(dir, { recursive: true });
      writeFileSync(join(dir, "REQ-101.md"), "---\nid: REQ-101\n---\n本文\n");
      commitAll(root, "add");
      git(root, "mv", "docs/requirements/REQ-101.md", "docs/requirements/REQ-0101.md");
      commitAll(root, "rename");

      const r = alloc(root, join("docs", "requirements"));
      expect(r.exitCode).toBe(0);
      expect(JSON.parse(r.stdout).allocated).toBe("REQ-102");
    } finally {
      rmSync(root, { recursive: true, force: true });
    }
  });

  test("本文中の引用・例示は発行と数えない", () => {
    const root = makeGitRepo();
    try {
      const dir = join(root, "docs", "requirements");
      mkdirSync(dir, { recursive: true });
      writeFileSync(join(dir, "REQ-001.md"), "---\nid: REQ-001\n---\n例: REQ-999 を参照。\n");
      commitAll(root, "add");

      const r = alloc(root, join("docs", "requirements"));
      expect(r.exitCode).toBe(0);
      expect(JSON.parse(r.stdout).allocated).toBe("REQ-002");
    } finally {
      rmSync(root, { recursive: true, force: true });
    }
  });
});

describe("実Git: 任意桁数と決定性（TS-007-b）", () => {
  test("安全整数超えの既存番号の次を正確に採番する", () => {
    const root = makeGitRepo();
    try {
      const dir = join(root, "docs", "requirements");
      mkdirSync(dir, { recursive: true });
      writeFileSync(join(dir, "REQ-9007199254740993.md"), "---\nid: REQ-9007199254740993\n---\n本文\n");
      commitAll(root, "add");

      const r = alloc(root, join("docs", "requirements"));
      expect(r.exitCode).toBe(0);
      expect(JSON.parse(r.stdout).allocated).toBe("REQ-9007199254740994");
    } finally {
      rmSync(root, { recursive: true, force: true });
    }
  });

  test("桁数が混在する番号集合でも数値比較で最大を取る", () => {
    const root = makeGitRepo();
    try {
      const dir = join(root, "docs", "requirements");
      mkdirSync(dir, { recursive: true });
      writeFileSync(join(dir, "REQ-005.md"), "---\nid: REQ-005\n---\n本文\n");
      writeFileSync(join(dir, "REQ-100.md"), "---\nid: REQ-100\n---\n本文\n");
      writeFileSync(join(dir, "REQ-1000.md"), "---\nid: REQ-1000\n---\n本文\n");
      commitAll(root, "add");

      const r = alloc(root, join("docs", "requirements"));
      expect(r.exitCode).toBe(0);
      expect(JSON.parse(r.stdout).allocated).toBe("REQ-1001");
    } finally {
      rmSync(root, { recursive: true, force: true });
    }
  });

  test("同一の repository 状態からは同一の採番結果を得る（reflog 不使用）", () => {
    const root = makeGitRepo();
    try {
      const dir = join(root, "docs", "requirements");
      mkdirSync(dir, { recursive: true });
      writeFileSync(join(dir, "REQ-101.md"), "---\nid: REQ-101\n---\n本文\n");
      writeFileSync(join(dir, "REQ-102.md"), "---\nid: REQ-102\n---\n本文\n");
      commitAll(root, "add");
      rmSync(join(dir, "REQ-102.md"));
      commitAll(root, "delete REQ-102");

      const r1 = alloc(root, join("docs", "requirements"));
      const r2 = alloc(root, join("docs", "requirements"));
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
      const dir = join(src, "docs", "requirements");
      mkdirSync(dir, { recursive: true });
      writeFileSync(join(dir, "REQ-101.md"), "---\nid: REQ-101\n---\n本文\n");
      commitAll(src, "add");
      const shallow = shallowClone(src);
      try {
        const r = alloc(shallow, join("docs", "requirements"));
        expect(r.exitCode).not.toBe(0);
        expect(r.stderr).toContain("shallow");
      } finally {
        rmSync(shallow, { recursive: true, force: true });
      }
    } finally {
      rmSync(src, { recursive: true, force: true });
    }
  });

  test("Git リポジトリ外では停止する", () => {
    const root = mkdtempSync(join(tmpdir(), "alloc-req-nogit-"));
    try {
      const r = alloc(root, root);
      expect(r.exitCode).not.toBe(0);
    } finally {
      rmSync(root, { recursive: true, force: true });
    }
  });

  test("確認済みの新規の空の番号空間は REQ-001 から採番する", () => {
    const root = makeGitRepo();
    try {
      mkdirSync(join(root, "docs"), { recursive: true });
      writeFileSync(join(root, "docs", "README.md"), "# docs\n");
      commitAll(root, "init docs");
      const r = alloc(root, join("docs", "requirements"));
      expect(r.exitCode).toBe(0);
      expect(JSON.parse(r.stdout).allocated).toBe("REQ-001");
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
      const dir = join(root, "docs", "requirements");
      mkdirSync(dir, { recursive: true });
      writeFileSync(join(dir, "REQ-101.md"), "---\nid: REQ-101\n---\n本文\n");
      commitAll(root, "add");

      const r1 = alloc(root, join("docs", "requirements"));
      expect(JSON.parse(r1.stdout).allocated).toBe("REQ-102");
      writeFileSync(join(dir, "REQ-102.md"), "---\nid: REQ-102\n---\n本文\n");

      const r2 = alloc(root, join("docs", "requirements"));
      expect(JSON.parse(r2.stdout).allocated).toBe("REQ-103");
    } finally {
      rmSync(root, { recursive: true, force: true });
    }
  });
});
