import { test, expect, describe } from "bun:test";
import { mkdtempSync, rmSync, writeFileSync, mkdirSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { spawnSync } from "node:child_process";
import {
  nextIrNumber,
  formatIrId,
  collectIssuedIrNumbers,
  AllocationBlockedError,
} from "../alloc-ir-number.ts";

/** 実 Git フィクスチャ（各テストで独立リポジトリを作る）。 */
function makeGitRepo(): string {
  const root = mkdtempSync(join(tmpdir(), "alloc-ir-git-"));
  git(root, "init", "-b", "main");
  git(root, "config", "user.email", "test@example.invalid");
  git(root, "config", "user.name", "test");
  git(root, "config", "core.autocrlf", "false");
  return root;
}

function git(cwd: string, ...args: string[]): void {
  spawnSync("git", args, { cwd, encoding: "utf-8" });
}

function commitAll(root: string, message: string): void {
  git(root, "add", "-A");
  spawnSync("git", ["commit", "-m", message], {
    cwd: root,
    encoding: "utf-8",
    env: {
      ...process.env,
      GIT_AUTHOR_NAME: "test",
      GIT_AUTHOR_EMAIL: "test@example.invalid",
      GIT_COMMITTER_NAME: "test",
      GIT_COMMITTER_EMAIL: "test@example.invalid",
    },
  });
}

function alloc(root: string, dir: string): { exitCode: number; stdout: string; stderr: string } {
  const script = join(import.meta.dir, "..", "alloc-ir-number.ts");
  const r = spawnSync("bun", [script, dir], { cwd: root, encoding: "utf-8" });
  return { exitCode: r.status ?? -1, stdout: r.stdout ?? "", stderr: r.stderr ?? "" };
}

function shallowClone(src: string): string {
  const dest = mkdtempSync(join(tmpdir(), "alloc-ir-shallow-"));
  rmSync(dest, { recursive: true, force: true });
  const r = spawnSync("git", ["clone", "--depth", "1", `file://${src.replace(/\\/g, "/")}`, dest], {
    encoding: "utf-8",
  });
  if (r.status !== 0) throw new Error(`shallow clone 失敗: ${r.stderr}`);
  return dest;
}

describe("nextIrNumber", () => {
  test("returns 1n for empty list", () => {
    expect(nextIrNumber([])).toBe(1n);
  });

  test("returns max+1 ignoring gaps (欠番埋め禁止)", () => {
    expect(nextIrNumber([72n, 78n])).toBe(79n);
  });

  test("handles numbers beyond the safe integer exactly", () => {
    expect(nextIrNumber([9007199254740993n])).toBe(9007199254740994n);
  });
});

describe("formatIrId", () => {
  test("zero-pads to minimum width 3 without truncation", () => {
    expect(formatIrId(1n)).toBe("IR-001");
    expect(formatIrId(79n)).toBe("IR-079");
    expect(formatIrId(131n)).toBe("IR-131");
    expect(formatIrId(10000n)).toBe("IR-10000");
  });
});

describe("collectIssuedIrNumbers", () => {
  test("collects from file names only and ignores non-IR markdown files", () => {
    const root = makeGitRepo();
    try {
      writeFileSync(join(root, "IR-016-source-projection-integrity.md"), "本文\n");
      writeFileSync(join(root, "IR-078-named-reference-resolution.md"), "本文\n");
      writeFileSync(join(root, "notes.md"), "IR 採番対象外\n");
      commitAll(root, "add");
      expect(collectIssuedIrNumbers(root).sort()).toEqual([16n, 78n]);
    } finally {
      rmSync(root, { recursive: true, force: true });
    }
  });

  test("blocks when the same number exists in two files", () => {
    const root = mkdtempSync(join(tmpdir(), "alloc-ir-conflict-"));
    try {
      writeFileSync(join(root, "IR-068-example.md"), "本文\n");
      writeFileSync(join(root, "IR-0068-example.md"), "本文\n");
      expect(() => collectIssuedIrNumbers(root)).toThrow(AllocationBlockedError);
    } finally {
      rmSync(root, { recursive: true, force: true });
    }
  });
});

describe("実Git: 現行実体と履歴の和集合の最大値+1", () => {
  test("現行最大 078 相当の IR ファイル群から IR-079 を採番する", () => {
    const root = makeGitRepo();
    try {
      const dir = join(root, "docs", "designs", "integrity", "rules");
      mkdirSync(dir, { recursive: true });
      for (const n of [70, 71, 72, 73, 74, 75, 76, 77, 78]) {
        writeFileSync(join(dir, `IR-${String(n).padStart(3, "0")}-example-rule.md`), "本文\n");
      }
      commitAll(root, "add rules");

      const r = alloc(root, join("docs", "designs", "integrity", "rules"));
      expect(r.exitCode).toBe(0);
      expect(JSON.parse(r.stdout).allocated).toBe("IR-079");
      expect(JSON.parse(r.stdout).max).toBe("78");
    } finally {
      rmSync(root, { recursive: true, force: true });
    }
  });

  test("履歴で削除された 072〜074 相当の番号を再発行しない", () => {
    const root = makeGitRepo();
    try {
      const dir = join(root, "docs", "designs", "integrity", "rules");
      mkdirSync(dir, { recursive: true });
      for (const n of [70, 71, 72, 73, 74, 75, 76, 77, 78]) {
        writeFileSync(join(dir, `IR-${String(n).padStart(3, "0")}-example-rule.md`), "本文\n");
      }
      commitAll(root, "add rules");
      for (const n of [72, 73, 74]) {
        rmSync(join(dir, `IR-${String(n).padStart(3, "0")}-example-rule.md`));
      }
      commitAll(root, "delete 072-074");

      const r = alloc(root, join("docs", "designs", "integrity", "rules"));
      expect(r.exitCode).toBe(0);
      const allocated = JSON.parse(r.stdout).allocated as string;
      expect(allocated).toBe("IR-079");
      expect(["IR-072", "IR-073", "IR-074"]).not.toContain(allocated);
    } finally {
      rmSync(root, { recursive: true, force: true });
    }
  });

  test("履歴の削除済み最高番号 080（現行最大 078）を超えて IR-081 を採番する", () => {
    const root = makeGitRepo();
    try {
      const dir = join(root, "docs", "designs", "integrity", "rules");
      mkdirSync(dir, { recursive: true });
      writeFileSync(join(dir, "IR-077-example-a.md"), "本文\n");
      writeFileSync(join(dir, "IR-078-example-b.md"), "本文\n");
      writeFileSync(join(dir, "IR-080-example-c.md"), "本文\n");
      commitAll(root, "add rules");
      rmSync(join(dir, "IR-080-example-c.md"));
      commitAll(root, "delete 080");

      const r = alloc(root, join("docs", "designs", "integrity", "rules"));
      expect(r.exitCode).toBe(0);
      expect(JSON.parse(r.stdout).allocated).toBe("IR-081");
      expect(JSON.parse(r.stdout).max).toBe("80");
    } finally {
      rmSync(root, { recursive: true, force: true });
    }
  });

  test("別 branch で発行・削除された番号も再発行しない", () => {
    const root = makeGitRepo();
    try {
      const dir = join(root, "docs", "designs", "integrity", "rules");
      mkdirSync(dir, { recursive: true });
      writeFileSync(join(dir, "IR-078-example-rule.md"), "本文\n");
      commitAll(root, "add");
      git(root, "checkout", "-b", "side");
      writeFileSync(join(dir, "IR-200-side-rule.md"), "本文\n");
      commitAll(root, "add on side");
      rmSync(join(dir, "IR-200-side-rule.md"));
      commitAll(root, "delete on side");
      git(root, "checkout", "main");

      const r = alloc(root, join("docs", "designs", "integrity", "rules"));
      expect(r.exitCode).toBe(0);
      expect(JSON.parse(r.stdout).allocated).toBe("IR-201");
    } finally {
      rmSync(root, { recursive: true, force: true });
    }
  });

  test("同一の repository 状態からは同一の採番結果を得る", () => {
    const root = makeGitRepo();
    try {
      const dir = join(root, "docs", "designs", "integrity", "rules");
      mkdirSync(dir, { recursive: true });
      writeFileSync(join(dir, "IR-077-example-a.md"), "本文\n");
      writeFileSync(join(dir, "IR-078-example-b.md"), "本文\n");
      commitAll(root, "add");

      const r1 = alloc(root, join("docs", "designs", "integrity", "rules"));
      const r2 = alloc(root, join("docs", "designs", "integrity", "rules"));
      expect(r1.exitCode).toBe(0);
      expect(r2.exitCode).toBe(0);
      expect(r1.stdout).toBe(r2.stdout);
    } finally {
      rmSync(root, { recursive: true, force: true });
    }
  });
});

describe("実Git: 履歴不足の停止と空の区別", () => {
  test("shallow clone では採番を確定せず停止し番号を出力しない", () => {
    const src = makeGitRepo();
    try {
      const dir = join(src, "docs", "designs", "integrity", "rules");
      mkdirSync(dir, { recursive: true });
      writeFileSync(join(dir, "IR-078-example-rule.md"), "本文\n");
      commitAll(src, "add");
      const shallow = shallowClone(src);
      try {
        const r = alloc(shallow, join("docs", "designs", "integrity", "rules"));
        expect(r.exitCode).not.toBe(0);
        expect(r.stderr).toContain("shallow");
        expect(r.stdout).not.toContain("IR-");
      } finally {
        rmSync(shallow, { recursive: true, force: true });
      }
    } finally {
      rmSync(src, { recursive: true, force: true });
    }
  });

  test("Git リポジトリ外では停止する（従来の IR-001 を出さない）", () => {
    const root = mkdtempSync(join(tmpdir(), "alloc-ir-nogit-"));
    try {
      writeFileSync(join(root, "IR-078-example-rule.md"), "本文\n");
      const r = alloc(root, root);
      expect(r.exitCode).not.toBe(0);
      expect(r.stdout).not.toContain("IR-");
    } finally {
      rmSync(root, { recursive: true, force: true });
    }
  });

  test("確認済みの新規の空の番号空間は IR-001 から採番する", () => {
    const root = makeGitRepo();
    try {
      mkdirSync(join(root, "docs", "designs", "integrity"), { recursive: true });
      writeFileSync(join(root, "docs", "designs", "integrity", "README.md"), "# integrity\n");
      commitAll(root, "init docs");
      const r = alloc(root, join("docs", "designs", "integrity", "rules"));
      expect(r.exitCode).toBe(0);
      expect(JSON.parse(r.stdout).allocated).toBe("IR-001");
    } finally {
      rmSync(root, { recursive: true, force: true });
    }
  });

  test("対象がディレクトリとして読み取れない場合は空の番号空間として採番しない", () => {
    const root = makeGitRepo();
    try {
      mkdirSync(join(root, "docs", "designs", "integrity"), { recursive: true });
      writeFileSync(join(root, "docs", "designs", "integrity", "README.md"), "# integrity\n");
      commitAll(root, "init docs");
      const r = alloc(root, join("docs", "designs", "integrity", "README.md"));
      expect(r.exitCode).not.toBe(0);
      expect(r.stderr).toContain("読み取れない");
    } finally {
      rmSync(root, { recursive: true, force: true });
    }
  });
});
