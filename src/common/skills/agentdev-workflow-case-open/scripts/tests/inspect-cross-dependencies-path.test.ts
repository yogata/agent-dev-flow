import { describe, expect, test } from "bun:test";

import { expandDirectoryElement, normalizeDirectoryElement, resolvePathArgument } from "../lib/cross_dependency_types";
import type { DirectoryLister } from "../lib/cross_dependency_types";

describe("パス引数の環境形式の検出と正規化", () => {
  test("Windows 形式の絶対パスはそのまま受理する", () => {
    expect(resolvePathArgument("C:/repo", "win32")).toEqual({ ok: true, value: "C:/repo", detectedFormat: "windows" });
    expect(resolvePathArgument("C:\\repo", "win32")).toEqual({ ok: true, value: "C:\\repo", detectedFormat: "windows" });
    expect(resolvePathArgument("d:\\work\\repo", "linux")).toEqual({ ok: true, value: "d:\\work\\repo", detectedFormat: "windows" });
  });

  test("Git Bash 形式の /c/... は Windows 環境でドライブ形式へ正規化する", () => {
    expect(resolvePathArgument("/c/work/agent-dev-flow", "win32")).toEqual({
      ok: true,
      value: "C:/work/agent-dev-flow",
      detectedFormat: "git-bash",
    });
    expect(resolvePathArgument("/C/repo", "win32")).toEqual({ ok: true, value: "C:/repo", detectedFormat: "git-bash" });
    expect(resolvePathArgument("/c", "win32")).toEqual({ ok: true, value: "C:/", detectedFormat: "git-bash" });
  });

  test("POSIX 絶対パスは非 Windows 環境でそのまま受理する", () => {
    expect(resolvePathArgument("/home/user/repo", "linux")).toEqual({
      ok: true,
      value: "/home/user/repo",
      detectedFormat: "posix",
    });
    expect(resolvePathArgument("/home/user/repo", "darwin")).toEqual({
      ok: true,
      value: "/home/user/repo",
      detectedFormat: "posix",
    });
  });

  test("相対パスは実行環境によらずそのまま受理する", () => {
    expect(resolvePathArgument("./worktrees/x", "win32")).toEqual({
      ok: true,
      value: "./worktrees/x",
      detectedFormat: "relative",
    });
    expect(resolvePathArgument("worktrees/x", "linux")).toEqual({
      ok: true,
      value: "worktrees/x",
      detectedFormat: "relative",
    });
  });

  test("Windows 環境で正規化不能な絶対パス形式は形式エラーとして報告する", () => {
    const result = resolvePathArgument("/home/user/repo", "win32");
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.reason).toContain("unrecognized absolute path format");
    }
    // Git Bash 形式のシグネチャに合わない /a/b 形式も正規化せず形式エラーとする
    const lowerDriveLike = resolvePathArgument("/averylongdirname/repo", "win32");
    expect(lowerDriveLike.ok).toBe(false);
  });

  test("空のパス引数は形式エラーとして報告する", () => {
    expect(resolvePathArgument("", "win32").ok).toBe(false);
    expect(resolvePathArgument("  ", "linux").ok).toBe(false);
  });

  test("前後の空白を除去した値を返す", () => {
    expect(resolvePathArgument("  C:/repo  ", "win32")).toEqual({ ok: true, value: "C:/repo", detectedFormat: "windows" });
    expect(resolvePathArgument(" /c/repo ", "win32")).toEqual({ ok: true, value: "C:/repo", detectedFormat: "git-bash" });
  });
});

describe("ディレクトリ要素の展開（一覧を注入した純粋なパス変換）", () => {
  // symlink の除外は一覧注入により、実ファイルシステムに symlink を作らずに検証する。
  // fixture のパス文字列は一般の名前で構成する（配布物の追加行への実パス混入の回避）。
  const lister: DirectoryLister = (dirRel) => {
    switch (dirRel) {
      case "catalog/items":
        return [
          { name: "sub", type: "directory" },
          { name: "b.md", type: "file" },
          { name: "link.md", type: "symlink" },
        ];
      case "catalog/items/sub":
        return [
          { name: "c.md", type: "file" },
          { name: "linked-dir", type: "symlink" },
        ];
      default:
        return [];
    }
  };

  const expectedChildren = ["catalog/items/b.md", "catalog/items/sub/c.md"];

  test("末尾スラッシュ付き・バックスラッシュ区切りの要素から同じ posix 形式の子パスを生成する", () => {
    expect(expandDirectoryElement("catalog/items/", lister)).toEqual(expectedChildren);
    expect(expandDirectoryElement("catalog\\items", lister)).toEqual(expectedChildren);
    expect(expandDirectoryElement("catalog\\items\\", lister)).toEqual(expectedChildren);
    expect(expandDirectoryElement("catalog/items", lister)).toEqual(expectedChildren);
  });

  test("symlink（ファイル・ディレクトリ）は展開から除外する", () => {
    expect(expandDirectoryElement("catalog/items", lister)).toEqual(expectedChildren);
    expect(expectedChildren.some((p) => p.includes("link"))).toBe(false);
  });

  test("昇順に整列し二重スラッシュを含まない", () => {
    const result = expandDirectoryElement("catalog/items///", lister);
    expect(result).toEqual(expectedChildren);
    for (const p of result) {
      expect(p.includes("//")).toBe(false);
      expect(p.startsWith("catalog/items/")).toBe(true);
    }
  });

  test("normalizeDirectoryElement は末尾スラッシュとバックスラッシュと先頭 ./ を正規化する", () => {
    expect(normalizeDirectoryElement("catalog/items/")).toBe("catalog/items");
    expect(normalizeDirectoryElement("catalog\\items\\")).toBe("catalog/items");
    expect(normalizeDirectoryElement("./catalog/items")).toBe("catalog/items");
    expect(normalizeDirectoryElement("catalog/items///")).toBe("catalog/items");
  });
});
