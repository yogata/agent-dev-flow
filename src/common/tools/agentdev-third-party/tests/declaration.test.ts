// 宣言ファイル読込（declaration.ts）のテスト。
//
// 本モジュールは 2 候補解決とファイル読み込みを所有し、宣言の妥当性判断は
// src/third-party/lib/skills_declaration.ts（原本）へ委譲する。妥当性の
// 各条件（不正 YAML、重複名、不正 URL 等）の試験は原本側の試験 suite と、
// 3 面で同一フィクスチャを与える比較試験（declaration-consistency.test.ts）
// が所有する。


import { describe, expect, test } from "bun:test";
import * as fs from "node:fs";
import * as os from "node:os";
import * as path from "node:path";
import { loadDeclaration, resolveDeclarationPath } from "../declaration.ts";

describe("resolveDeclarationPath（2候補解決）", () => {
  test("両候補がある場合は本体管理を優先する", () => {
    const root = fs.mkdtempSync(path.join(os.tmpdir(), "tp-decl-"));
    try {
      const first = path.join(root, "src", "third-party");
      const second = path.join(root, ".agentdev", "third-party");
      fs.mkdirSync(first, { recursive: true });
      fs.mkdirSync(second, { recursive: true });
      fs.writeFileSync(path.join(first, "skills.yaml"), "skills: []\n");
      fs.writeFileSync(path.join(second, "skills.yaml"), "skills: []\n");
      expect(resolveDeclarationPath(root)).toBe(path.join(first, "skills.yaml"));
    } finally {
      fs.rmSync(root, { recursive: true, force: true });
    }
  });

  test("本体管理が不在の場合は consumer 管理へフォールバックする", () => {
    const root = fs.mkdtempSync(path.join(os.tmpdir(), "tp-decl-"));
    try {
      const second = path.join(root, ".agentdev", "third-party");
      fs.mkdirSync(second, { recursive: true });
      fs.writeFileSync(path.join(second, "skills.yaml"), "skills: []\n");
      expect(resolveDeclarationPath(root)).toBe(path.join(second, "skills.yaml"));
    } finally {
      fs.rmSync(root, { recursive: true, force: true });
    }
  });

  test("両候補とも不在の場合は consumer 管理候補を返す（読込時に fail-closed）", () => {
    const root = fs.mkdtempSync(path.join(os.tmpdir(), "tp-decl-"));
    try {
      expect(resolveDeclarationPath(root)).toBe(
        path.join(root, ".agentdev", "third-party", "skills.yaml"),
      );
    } finally {
      fs.rmSync(root, { recursive: true, force: true });
    }
  });
});

describe("loadDeclaration（原本パーサーへの委譲とファイル読み込み）", () => {
  test("宣言ファイル不在は detail に不存在を示して失敗する", async () => {
    const root = fs.mkdtempSync(path.join(os.tmpdir(), "tp-decl-"));
    try {
      const missing = path.join(root, ".agentdev", "third-party", "skills.yaml");
      const result = await loadDeclaration(missing);
      expect(result.ok).toBe(false);
      if (!result.ok) {
        expect(result.detail).toContain("does not exist");
        expect(result.detail).toContain(missing);
      }
    } finally {
      fs.rmSync(root, { recursive: true, force: true });
    }
  });

  test("空配列（flow 形式）は正常 0 件として読み込む", async () => {
    const root = fs.mkdtempSync(path.join(os.tmpdir(), "tp-decl-"));
    try {
      const flow = path.join(root, "flow.yaml");
      fs.writeFileSync(flow, 'schema_version: "1.0"\nskills: []\n', "utf8");
      const flowResult = await loadDeclaration(flow);
      expect(flowResult.ok).toBe(true);
      if (flowResult.ok) expect(flowResult.skills).toEqual([]);
    } finally {
      fs.rmSync(root, { recursive: true, force: true });
    }
  });

  test("skills の値なし（YAML では null）は原本と同一の配列違反で拒否する", async () => {
    const root = fs.mkdtempSync(path.join(os.tmpdir(), "tp-decl-"));
    try {
      const bare = path.join(root, "bare.yaml");
      fs.writeFileSync(bare, "skills:\n", "utf8");
      const result = await loadDeclaration(bare);
      expect(result.ok).toBe(false);
      if (!result.ok) {
        expect(result.detail).toContain("array");
      }
    } finally {
      fs.rmSync(root, { recursive: true, force: true });
    }
  });

  test("違反宣言は原本の違反メッセージを detail に連結して失敗する", async () => {
    const root = fs.mkdtempSync(path.join(os.tmpdir(), "tp-decl-"));
    try {
      const violated = path.join(root, "violated.yaml");
      fs.writeFileSync(
        violated,
        "skills:\n  - name: example-skill\n    source: http://example.com/SKILL.md\n",
        "utf8",
      );
      const result = await loadDeclaration(violated);
      expect(result.ok).toBe(false);
      if (!result.ok) {
        expect(result.detail).toContain("https://");
      }
    } finally {
      fs.rmSync(root, { recursive: true, force: true });
    }
  });
});
