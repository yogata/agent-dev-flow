// 宣言妥当性の 3 面比較試験（TS-004-a）。
//
// 同一の宣言フィクスチャを、宣言パーサー原本（src/third-party/lib/
// skills_declaration.ts）、宣言ファイル読込（declaration.ts loadDeclaration、
// engine.ts の入力経路）、engine dry-run（計画面）、cli.ts dry-run（一括実行面）
// の各判断に与え、空配列は正常 0 件、違反宣言は取得を実行しない（fail-closed）
// という判断が表面間で同一であることを固定する。
// 導入検査（Invoke-ThirdPartyDriftCheck）面の同一フィクスチャ比較は
// scripts/self/release/third-party-drift-check.Tests.ps1 が所有する。


import { describe, expect, test } from "bun:test";
import * as fsp from "node:fs/promises";
import * as fs from "node:fs";
import * as os from "node:os";
import * as path from "node:path";
import { spawnSync } from "node:child_process";
import { loadSkillsDeclaration } from "../../../../third-party/lib/skills_declaration.ts";
import { loadDeclaration } from "../declaration.ts";
import { buildTpToolEnv, executeAcquire, type TpToolEnv } from "../engine.ts";

const CLI_PATH = path.resolve(import.meta.dir, "..", "cli.ts");

const INVALID_ENCODING_BYTES = new Uint8Array([
  0xff, 0xfe, 0x00, 0x53, 0x4b, 0x49, 0x4c, 0x4c, 0x53, 0x0a,
]);

interface DeclarationFixture {
  readonly name: string;
  readonly text: string;
  readonly accepted: boolean;
  /** accepted の場合に計画される対象件数。 */
  readonly declared: number;
}

const FIXTURES: readonly DeclarationFixture[] = [
  { name: "空配列（flow 形式）", text: 'schema_version: "1.0"\nskills: []\n', accepted: true, declared: 0 },
  {
    name: "skills の値なし（YAML では null、配列でない）",
    text: "skills:\n",
    accepted: false,
    declared: 0,
  },
  {
    name: "block 形式の 1 件",
    text: "skills:\n  - name: example-skill\n    source: https://github.com/owner/repo/tree/main/skills/example-skill\n",
    accepted: true,
    declared: 1,
  },
  { name: "不正 YAML", text: ":\n\t- ][{ ::\n", accepted: false, declared: 0 },
  {
    name: "重複名",
    text: "skills:\n  - name: example-skill\n    source: https://example.com/a/SKILL.md\n  - name: example-skill\n    source: https://example.com/b/SKILL.md\n",
    accepted: false,
    declared: 0,
  },
  {
    name: "http source",
    text: "skills:\n  - name: example-skill\n    source: http://example.com/SKILL.md\n",
    accepted: false,
    declared: 0,
  },
  {
    name: "予約接頭辞の name",
    text: "skills:\n  - name: agentdev-impostor\n    source: https://example.com/SKILL.md\n",
    accepted: false,
    declared: 0,
  },
  {
    name: "不正型の source（数値）",
    text: "skills:\n  - name: example-skill\n    source: 12345\n",
    accepted: false,
    declared: 0,
  },
  {
    name: "不正符号化（UTF-8 違反バイト列）",
    text: new TextDecoder().decode(INVALID_ENCODING_BYTES),
    accepted: false,
    declared: 0,
  },
];

async function writeFixtureDeclaration(text: string, target: string): Promise<void> {
  await fsp.mkdir(path.dirname(target), { recursive: true });
  await fsp.writeFile(target, text, "utf8");
}

async function buildEngineEnv(declarationPath: string): Promise<TpToolEnv> {
  const root = await fsp.mkdtemp(path.join(os.tmpdir(), "tp-consistency-"));
  const skillsRoot = path.join(root, "opencode", "skills");
  const stagingRoot = path.join(root, "staging");
  await fsp.mkdir(skillsRoot, { recursive: true });
  await fsp.mkdir(stagingRoot, { recursive: true });
  const built = buildTpToolEnv(
    { declarationPath, skillsRoot },
    { skillsRoot: (candidates) => candidates[0] ?? null, stagingRoot: () => stagingRoot },
    { endpoints: { rawBaseUrl: "http://127.0.0.1:1", gistRawBaseUrl: "http://127.0.0.1:1", apiBaseUrl: "http://127.0.0.1:1" }, fetchFile: () => Promise.resolve({ ok: false, error: "unused in dry-run" }), listDirectory: () => Promise.resolve({ ok: false, error: "unused in dry-run" }) },
  );
  if (!built.ok) throw new Error("env build failed");
  return built.env;
}

describe("3 面比較: 宣言パーサー原本と loadDeclaration", () => {
  test.each(FIXTURES)("%s の判断が同一である", async (fixture) => {
    const libResult = loadSkillsDeclaration(fixture.text);
    expect(libResult.ok).toBe(fixture.accepted);
    if (libResult.ok && fixture.accepted) {
      expect(libResult.entries.length).toBe(fixture.declared);
    }

    const root = await fsp.mkdtemp(path.join(os.tmpdir(), "tp-consistency-"));
    try {
      const declarationPath = path.join(root, "skills.yaml");
      await writeFixtureDeclaration(fixture.text, declarationPath);
      const loadResult = await loadDeclaration(declarationPath);
      expect(loadResult.ok).toBe(fixture.accepted);
      if (loadResult.ok && fixture.accepted) {
        expect(loadResult.skills.length).toBe(fixture.declared);
      }
    } finally {
      await fsp.rm(root, { recursive: true, force: true });
    }
  });
});

describe("3 面比較: engine dry-run（計画面）", () => {
  test.each(FIXTURES)("%s の判断が同一である", async (fixture) => {
    const root = await fsp.mkdtemp(path.join(os.tmpdir(), "tp-consistency-"));
    try {
      const declarationPath = path.join(root, "skills.yaml");
      await writeFixtureDeclaration(fixture.text, declarationPath);
      const env = await buildEngineEnv(declarationPath);
      const result = await executeAcquire(env, { operation: "acquire", dryRun: true });
      expect(result.ok).toBe(fixture.accepted);
      if (result.ok && fixture.accepted) {
        expect(result.success.report.summary.requested).toBe(fixture.declared);
        expect(result.success.report.dryRun).toBe(true);
      } else if (!result.ok) {
        expect(result.failure.kind).toBe("config-uninterpretable");
      }
    } finally {
      await fsp.rm(root, { recursive: true, force: true });
    }
  });
});

describe("3 面比較: cli.ts dry-run（一括実行面）", () => {
  test.each(FIXTURES)("%s の判断が同一である", (fixture) => {
    const root = fs.mkdtempSync(path.join(os.tmpdir(), "tp-consistency-cli-"));
    try {
      const declarationPath = path.join(root, "src", "third-party", "skills.yaml");
      fs.mkdirSync(path.dirname(declarationPath), { recursive: true });
      fs.writeFileSync(declarationPath, fixture.text, "utf8");
      const run = spawnSync(process.execPath, [CLI_PATH, "--dry-run"], {
        cwd: root,
        encoding: "utf-8",
      });
      const expectedExit = fixture.accepted ? 0 : 1;
      expect(run.status).toBe(expectedExit);
      if (fixture.accepted) {
        expect(run.stdout).toContain(`requested=${fixture.declared}`);
        if (fixture.declared === 0) {
          expect(run.stdout).toContain("dry-run complete");
        }
      } else {
        expect(run.stderr.length).toBeGreaterThan(0);
      }
    } finally {
      fs.rmSync(root, { recursive: true, force: true });
    }
  }, 60000);
});
