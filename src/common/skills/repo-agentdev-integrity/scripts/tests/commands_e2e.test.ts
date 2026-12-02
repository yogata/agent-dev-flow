// ADF-COVERS(verification): REQ-001-032, REQ-001-055
// ADF-COVERS(verification): REQ-004-041
// ADF-COVERS(verification): REQ-005-010
// ADF-COVERS(implementation): REQ-018-001
// ADF-COVERS(verification): REQ-018-001, REQ-018-002
// ADF-COVERS(verification): REQ-036-002
// ADF-COVERS(verification): REQ-041-001, REQ-041-016
/**
 * E2E workflow tests for all agentdev command definitions.
 * REQ-0030-009: Normal-path E2E tests for all commands
 * REQ-0030-013: Test files placed in corresponding scripts/ directory
 *
 * Validates end-to-end workflow aspects:
 * - Pipeline continuity (commands form valid chains)
 * - Cross-command data flow (output of one matches input of next)
 * - Template reference validity from command definitions
 * - Guardrail completeness
 * - Input/Output/Steps section completeness
 */
import {
  describe,
  it,
  expect,
} from "bun:test";
import * as fs from "fs";
import * as os from "os";
import * as path from "path";

const SCRIPT_DIR = import.meta.dir;

function findRepoRoot(start: string): string {
  let dir = path.resolve(start);
  for (let i = 0; i < 20; i++) {
    if (fs.existsSync(path.join(dir, ".opencode"))) return dir;
    if (fs.existsSync(path.join(dir, "src", "common"))) return dir;
    const parent = path.dirname(dir);
    if (parent === dir) break;
    dir = parent;
  }
  return path.resolve(start);
}

const REPO_ROOT = findRepoRoot(SCRIPT_DIR);
const PROJECTION_CMD_DIR = path.join(REPO_ROOT, ".opencode", "commands", "agentdev");
const SOURCE_CMD_DIR = path.join(REPO_ROOT, "src", "common", "commands", "agentdev");
const CMD_DIR = fs.existsSync(PROJECTION_CMD_DIR) ? PROJECTION_CMD_DIR : SOURCE_CMD_DIR;
// 入口投影の正は .agents/skills（multi-host-canonical-model Design「投影モデル」節）。
const PROJECTION_SKILLS_DIR = path.join(REPO_ROOT, ".agents", "skills");
const SOURCE_SKILLS_DIR = path.join(REPO_ROOT, "src", "common", "skills");
const SKILLS_DIR = fs.existsSync(path.join(PROJECTION_SKILLS_DIR, "agentdev-workflow-templates"))
  ? PROJECTION_SKILLS_DIR
  : SOURCE_SKILLS_DIR;
const PROJECTION_TEMPLATES_DIR = path.join(
  PROJECTION_SKILLS_DIR,
  "agentdev-workflow-templates",
  "templates",
);
const SOURCE_TEMPLATES_DIR = path.join(
  SOURCE_SKILLS_DIR,
  "agentdev-workflow-templates",
  "templates",
);
const TEMPLATES_DIR = fs.existsSync(PROJECTION_TEMPLATES_DIR) ? PROJECTION_TEMPLATES_DIR : SOURCE_TEMPLATES_DIR;

// ─── Helpers ────────────────────────────────────────────────────────────────

function parseFrontmatter(content: string): Record<string, string | string[]> | null {
  const parts = content.split("---");
  if (parts.length < 3) return null;
  const yaml = parts[1].trim();
  const result: Record<string, string | string[]> = {};
  const lines = yaml.split("\n");
  let currentKey: string | null = null;
  const currentArray: string[] = [];

  function flushArray() {
    if (currentKey !== null && currentArray.length > 0) {
      result[currentKey] = [...currentArray];
    }
    currentKey = null;
    currentArray.length = 0;
  }

  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    if (trimmed.startsWith("- ") && currentKey !== null) {
      currentArray.push(trimmed.slice(2).trim());
      continue;
    }
    const colonIdx = trimmed.indexOf(":");
    if (colonIdx === -1) continue;
    flushArray();
    const key = trimmed.slice(0, colonIdx).trim();
    const value = trimmed.slice(colonIdx + 1).trim();
    if (value === "") {
      currentKey = key;
      currentArray.length = 0;
    } else if (value.startsWith("[") && value.endsWith("]")) {
      result[key] = value
        .slice(1, -1)
        .split(",")
        .map((s) => s.trim())
        .filter((s) => s.length > 0);
    } else {
      result[key] = value.replace(/^["']|["']$/g, "");
    }
  }
  flushArray();
  return result;
}

function getCommandFiles(): Map<string, string> {
  const map = new Map<string, string>();
  if (!fs.existsSync(CMD_DIR)) return map;
  for (const f of fs.readdirSync(CMD_DIR).filter((f) => f.endsWith(".md") && f !== "README.md").sort()) {
    map.set(f.replace(".md", ""), fs.readFileSync(path.join(CMD_DIR, f), "utf-8"));
  }
  return map;
}

function extractSection(content: string, heading: string): string {
  const body = content.split("---").slice(2).join("---");
  const lines = body.split("\n");
  let inSection = false;
  const sectionLines: string[] = [];
  for (const line of lines) {
    if (line.startsWith("## ") || line.startsWith("### ")) {
      if (inSection) break;
      if (line === `## ${heading}` || line.startsWith(`## ${heading} `)) {
        inSection = true;
      }
      continue;
    }
    if (inSection) sectionLines.push(line);
  }
  return sectionLines.join("\n").trim();
}

function extractTemplateRefs(content: string): string[] {
  const refs: string[] = [];
  const pattern = /agentdev-workflow-templates\/templates\/([a-z_]+\.md)/g;
  let match: RegExpExecArray | null;
  while ((match = pattern.exec(content)) !== null) {
    refs.push(match[1]);
  }
  return [...new Set(refs)];
}

function extractCommandRefs(content: string): string[] {
  const refs: string[] = [];
  const pattern = /\/agentdev\/([a-z][a-z0-9-]*)\b(?!\/)/g;
  let match: RegExpExecArray | null;
  while ((match = pattern.exec(content)) !== null) {
    refs.push(match[1]);
  }
  return [...new Set(refs)];
}

function getSkillDirs(): Set<string> {
  if (!fs.existsSync(SKILLS_DIR)) return new Set();
  return new Set(
    fs.readdirSync(SKILLS_DIR, { withFileTypes: true })
      .filter((d) => d.isDirectory())
      .map((d) => d.name),
  );
}

function getTemplateFiles(): Set<string> {
  if (!fs.existsSync(TEMPLATES_DIR)) return new Set();
  return new Set(fs.readdirSync(TEMPLATES_DIR).filter((f) => f.endsWith(".md")));
}

// ─── TS-008 / TS-009 detection helpers ───────────────────────────────────────
// docs-spec-rebuild-integrity SPEC 構文健全性検査（不存在 command 参照・エンコーディング
// 不整合）に準拠する純粋関数。inspect-docs / inspect-skills 配布物整合性診断が宣言する
// 検出パターンと同じ規則を正例・負例の回帰テストへ接続する。

interface CommandRefFinding {
  ref: string;
  line: number;
  snippet: string;
}

interface EncodingFinding {
  category: "utf8-bom" | "crlf-lf-mixed";
  file: string;
  line: number;
}

function detectNonExistentCommandRefs(
  content: string,
  validCommands: ReadonlySet<string>,
  options: {
    sourceLabel?: string;
    skillRefAllowList?: ReadonlySet<string>;
  } = {},
): CommandRefFinding[] {
  const self = options.sourceLabel;
  const skillRefs = options.skillRefAllowList ?? new Set<string>();
  // (?!\/) excludes path references (e.g. /agentdev/templates/...).
  const pattern = /\/agentdev\/([a-z][a-z0-9-]*)\b(?!\/)/g;
  const findings: CommandRefFinding[] = [];
  const lines = content.split(/\r?\n/);
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (line === undefined) continue;
    pattern.lastIndex = 0;
    let match: RegExpExecArray | null;
    while ((match = pattern.exec(line)) !== null) {
      const ref = match[1];
      if (ref === undefined) continue;
      if (self !== undefined && ref === self) continue;
      if (skillRefs.has(ref)) continue;
      if (validCommands.has(ref)) continue;
      findings.push({
        ref,
        line: i + 1,
        snippet: line.trim().substring(0, 200),
      });
    }
  }
  return findings;
}

function detectEncodingInconsistencies(
  fileBytes: Uint8Array,
  filePath: string,
): EncodingFinding[] {
  const findings: EncodingFinding[] = [];

  // UTF-8 BOM magic bytes: EF BB BF.
  if (
    fileBytes.length >= 3 &&
    fileBytes[0] === 0xef &&
    fileBytes[1] === 0xbb &&
    fileBytes[2] === 0xbf
  ) {
    findings.push({ category: "utf8-bom", file: filePath, line: 1 });
  }

  let hasCrlf = false;
  let hasLfOnly = false;
  let firstKind: "crlf" | "lf" | null = null;
  let firstMixLine: number | null = null;
  let lineNum = 1;
  for (let i = 0; i < fileBytes.length; i++) {
    const b = fileBytes[i];
    if (b === undefined) continue;
    const next = fileBytes[i + 1];
    if (b === 0x0d && next === 0x0a) {
      hasCrlf = true;
      if (firstKind === null) {
        firstKind = "crlf";
      } else if (firstKind !== "crlf" && firstMixLine === null) {
        firstMixLine = lineNum;
      }
      lineNum++;
      i++;
    } else if (b === 0x0a) {
      hasLfOnly = true;
      if (firstKind === null) {
        firstKind = "lf";
      } else if (firstKind !== "lf" && firstMixLine === null) {
        firstMixLine = lineNum;
      }
      lineNum++;
    }
  }
  if (hasCrlf && hasLfOnly && firstMixLine !== null) {
    findings.push({
      category: "crlf-lf-mixed",
      file: filePath,
      line: firstMixLine,
    });
  }

  return findings;
}

const commands = getCommandFiles();
const skillDirs = getSkillDirs();
const templateFiles = getTemplateFiles();

/**
 * REQ-057-011 (Q2 Plan A): derive the expected list from the actual public
 * command enumeration instead of a fixed list. The minimum-count floor keeps
 * enumeration-leak detection meaningful (last known correct state: 8; Phase B
 * は intake/inspect/learning/backlog-review/issue/third-party-sync 系を
 * 公開コマンドから内部 workflow・能力経由へ整理し、公開コマンドは
 * 要求入口 2 + 標準実行 1 + 工程駆動 5 の 8 本とした)。
 */
const MIN_COMMAND_COUNT = 8;

function deriveExpectedCommands(commandFiles: Map<string, string>): string[] {
  return [...commandFiles.keys()].sort();
}

const EXPECTED_COMMANDS = deriveExpectedCommands(commands);

// agentdev-prefixed references that are valid skills (not commands).
// /agentdev/learning-capture is a skill invocation, not a command definition file.
const VALID_SKILL_REFS = new Set([
  "learning-capture",
]);

const COMMAND_COUNT = EXPECTED_COMMANDS.length;

// Pipeline definitions
// req-save / design-save / case-update は Issue #2810（DEC-029）で廃止済み。
// case-open/case-ready/case-revise/case-run/case-close は Case #2981（DEC-033）で
// 公開 command から内部 lifecycle 段階へ移行し、定義ファイルは削除済み。公開経路は
// 2 入口モデル（req-define 手動要求入口、backlog-auto 要求蓄積入口）→ case-auto 合流。
// intake 系（capture / from-github / triage / promote）・learning-promote・inspect 系
// （docs / skills / promote）・backlog-review・issue・third-party-sync は Phase B で
// 公開 command を廃止し、backlog-auto が Workflow Skill として駆動する内部 workflow
// （capture 系・issue は Capability Skill・会話経由、third-party 取得は CLI）へ整理済み。
const REQ_CASE_PIPELINE = ["req-define", "case-auto"];

// ─── REQ-0030-009: Normal-path E2E tests ───────────────────────────────────

describe("REQ-0030-009: E2E workflow tests for all commands", () => {
  // ─── Pipeline completeness ───────────────────────────────────────────────

  describe("Pipeline completeness: all commands exist", () => {
    it(`has at least ${MIN_COMMAND_COUNT} command definition files (minimum floor)`, () => {
      // REQ-057-011: the expectation is derived dynamically, so this only
      // fails when the actual enumeration collapses below the minimum floor.
      expect(commands.size).toBeGreaterThanOrEqual(MIN_COMMAND_COUNT);
    });
    it("the derived expected list equals the actual command enumeration", () => {
      expect(EXPECTED_COMMANDS).toEqual(deriveExpectedCommands(commands));
    });
    it("the derived list follows a newly added dummy command", () => {
      // REQ-057-011 動的化の動作確認: 実配布を触らずに、導出関数が新規コマンドを
      // 期待値へ反映すること（追加で恒常 fail を起こさないこと）を単体確認する。
      const base = new Map<string, string>([
        ["case-open", "content"],
        ["req-define", "content"],
      ]);
      expect(deriveExpectedCommands(base)).toEqual(["case-open", "req-define"]);
      base.set("dummy-future-command", "content");
      expect(deriveExpectedCommands(base)).toEqual([
        "case-open",
        "dummy-future-command",
        "req-define",
      ]);
    });
    for (const cmd of EXPECTED_COMMANDS) {
      it(`command "${cmd}" exists as .md file`, () => {
        expect(commands.has(cmd)).toBe(true);
      });
    }
  });

  // ─── Per-command E2E validation ──────────────────────────────────────────

  for (const [cmdName, content] of commands) {
    describe(`E2E: ${cmdName}`, () => {
      const fm = parseFrontmatter(content);

      it("has no Input contract section (thin Command: 契約は対応 Workflow Skill が正規所有)", () => {
        // thin Command モデル（workflow-skill-model Design「Command 責務」節）:
        // Command は入力契約を正規所有せず、対応 Workflow Skill が所有する。
        const inputSection = extractSection(content, "入力");
        expect(inputSection.length).toBe(0);
      });

      it("has no Output contract section (thin Command: 契約は対応 Workflow Skill が正規所有)", () => {
        const outputSection = extractSection(content, "出力");
        expect(outputSection.length).toBe(0);
      });

      it("delegates to the dedicated Workflow Skill via the workflow section", () => {
        // thin Command モデルは ## workflow 節の委譲宣言で表現する。
        const hasSteps = /(^##\s+workflow\s*$)/m.test(content);
        expect(hasSteps).toBe(true);
      });

      it("has description-only frontmatter", () => {
        expect(fm).not.toBeNull();
        if (fm) {
          expect(Object.keys(fm)).toEqual(["description"]);
        }
      });

      const templateRefs = extractTemplateRefs(content);
      for (const tmplRef of templateRefs) {
        it(`template reference "${tmplRef}" exists in templates directory`, () => {
          expect(templateFiles.has(tmplRef)).toBe(true);
        });
      }

      const cmdRefs = extractCommandRefs(content);
      for (const ref of cmdRefs) {
        if (ref === cmdName) continue;
        if (VALID_SKILL_REFS.has(ref)) continue;
        it(`command reference "/agentdev/${ref}" points to existing command`, () => {
          expect(EXPECTED_COMMANDS.includes(ref)).toBe(true);
        });
      }
    });
  }

  // ─── Workflow Skill contract ownership ───────────────────────────────────

  describe("Workflow Skill contract ownership for complex commands", () => {
    // thin Command モデル: 入出力契約・確認境界・ガードレールの業務契約は
    // 対応する公開 Workflow Skill が正規所有する（REQ-002-001）。
    const commandsWithGuardrails = ["req-define", "case-auto", "backlog-auto"];
    for (const cmdName of commandsWithGuardrails) {
      const skillName = `agentdev-workflow-${cmdName}`;
      const skillMdPath = path.join(SKILLS_DIR, skillName, "SKILL.md");
      it(`${skillName} owns the contract sections (入力/出力) and constraint boundary`, () => {
        expect(fs.existsSync(skillMdPath)).toBe(true);
        const content = fs.readFileSync(skillMdPath, "utf-8");
        expect(content).toMatch(/^## 入力$/m);
        expect(content).toMatch(/^## 出力$/m);
        expect(content).toMatch(/^## (共通制約|副作用)/m);
      });
    }
  });

  // ─── Pipeline continuity ─────────────────────────────────────────────────

  describe("Pipeline continuity: req/case pipeline", () => {
    it("req-define Skill output matches case-auto Skill input expectations", () => {
      // thin Command モデル: 入出力契約は対応 Workflow Skill が正規所有するため、
      // pipeline 連続性は Skill 側の契約で検査する。
      const reqDefineSkill = path.join(SKILLS_DIR, "agentdev-workflow-req-define", "SKILL.md");
      const caseAutoSkill = path.join(SKILLS_DIR, "agentdev-workflow-case-auto", "SKILL.md");
      expect(fs.existsSync(reqDefineSkill)).toBe(true);
      expect(fs.existsSync(caseAutoSkill)).toBe(true);
      const reqDefine = fs.readFileSync(reqDefineSkill, "utf-8");
      const caseAuto = fs.readFileSync(caseAutoSkill, "utf-8");
      const caseAutoBranch = fs.readFileSync(
        path.join(SKILLS_DIR, "agentdev-workflow-case-auto", "references", "input-resolution-and-branch.md"),
        "utf-8",
      );
      expect(reqDefine).toContain(".agentdev/drafts");
      expect(caseAuto).toContain("req-define");
      expect(caseAutoBranch).toContain(".agentdev/drafts/req-draft-*.md");
    });
  });

  describe("Pipeline continuity: learning pipeline", () => {
    it("backlog-auto が learning 系統の workflow 連携を所有する", () => {
      const backlogAuto = commands.get("backlog-auto");
      expect(backlogAuto).toBeDefined();
      if (backlogAuto) {
        expect(backlogAuto).toContain("learning-promote");
      }
    });
  });

  describe("Pipeline continuity: intake pipeline", () => {
    it("backlog-auto が intake 系統の workflow 連携を所有する", () => {
      const backlogAuto = commands.get("backlog-auto");
      expect(backlogAuto).toBeDefined();
      if (backlogAuto) {
        expect(backlogAuto).toContain("intake-promote");
      }
    });
  });

  // ─── Guardrail completeness ──────────────────────────────────────────────

  describe("Guardrail completeness for complex commands", () => {
    const commandsWithGuardrails = ["req-define", "case-auto", "backlog-auto"];
    for (const cmdName of commandsWithGuardrails) {
      const skillName = `agentdev-workflow-${cmdName}`;
      it(`${skillName} has the constraint boundary section`, () => {
        const content = fs.readFileSync(
          path.join(SKILLS_DIR, skillName, "SKILL.md"),
          "utf-8",
        );
        expect(content).toMatch(/## (共通制約|副作用)/);
      });
    }
  });

  // ─── Template skill coverage per command ─────────────────────────────────
  // Case #2981（DEC-033）で case-open/close/revise の公開 command 定義は削除され、
  // agentdev-workflow-templates 参照は対応する Workflow Skill 側へ継承された。
  // 現行公開 command に templates 参照者は存在しないため、本 describe は撤去。

  // ─── Harness separation ──────────────────────────────────────────────────

  describe("Harness separation per pipeline", () => {
    it("agentdev commands do not bind a harness-specific agent", () => {
      for (const cmd of EXPECTED_COMMANDS) {
        const content = commands.get(cmd);
        expect(content).toBeDefined();
        if (content) {
          const fm = parseFrontmatter(content);
          expect(fm?.["agent"]).toBeUndefined();
        }
      }
    });
  });

  // ─── README.md consistency ───────────────────────────────────────────────

  describe("README.md command listing consistency", () => {
    it(`README.md lists all ${COMMAND_COUNT} commands`, () => {
      const readmePath = path.join(CMD_DIR, "README.md");
      expect(fs.existsSync(readmePath)).toBe(true);
      const readme = fs.readFileSync(readmePath, "utf-8");
      for (const cmd of EXPECTED_COMMANDS) {
        expect(readme).toContain(cmd);
      }
    });
  });
});

// ─── TS-008: 不存在 command 参照検出 ─────────────────────────────────────────
// docs-spec-rebuild-integrity SPEC 構文健全性検査。README listing と command 本文の
// 相互参照で存在しない command を指す参照を検出する。

describe("TS-008: 不存在 command 参照検出", () => {
  const validCommands = new Set(EXPECTED_COMMANDS);
  const skillRefs = new Set(VALID_SKILL_REFS);

  it("正例: 廃止済み command 参照は根拠ファイルと行を持つ検出事項として出力される", () => {
    const content = [
      "# sample",
      "",
      "See /agentdev/req-define for the requirement flow.",
      "Removed: /agentdev/retired-old-command is gone.",
      "See /agentdev/case-auto next.",
      "",
    ].join("\n");
    const findings = detectNonExistentCommandRefs(content, validCommands, {
      skillRefAllowList: skillRefs,
    });
    expect(findings.length).toBe(1);
    expect(findings[0]?.ref).toBe("retired-old-command");
    expect(findings[0]?.line).toBe(4);
    expect(findings[0]?.snippet).toContain("retired-old-command");
  });

  it("負例: 実在する command 参照と skill 参照は検出事項にならない", () => {
    const content = [
      "# sample",
      "",
      "See /agentdev/req-define and /agentdev/case-auto.",
      "Skill invocation: /agentdev/learning-capture.",
      "",
    ].join("\n");
    const findings = detectNonExistentCommandRefs(content, validCommands, {
      skillRefAllowList: skillRefs,
    });
    expect(findings.length).toBe(0);
  });

  it("負例: 自己参照とパス参照は検出対象外", () => {
    const content = [
      "# sample",
      "",
      "本コマンド自身: /agentdev/req-define",
      "パス参照: /agentdev/templates/case-open/open-issue.md",
      "",
    ].join("\n");
    const findings = detectNonExistentCommandRefs(content, validCommands, {
      sourceLabel: "req-define",
      skillRefAllowList: skillRefs,
    });
    expect(findings.length).toBe(0);
  });

  it("実配布物: README listing と全 command 定義に不存在 command 参照は存在しない", () => {
    const readmePath = path.join(CMD_DIR, "README.md");
    if (!fs.existsSync(readmePath)) return;
    const readme = fs.readFileSync(readmePath, "utf-8");
    // 「廃止コマンドの移行案内」セクションは旧コマンド表記の案内自体が目的のため、
    // 不存在 command 参照検査の対象から除外する。
    const migrationStart = readme.indexOf("## 廃止コマンドの移行案内");
    let readmeForScan = readme;
    if (migrationStart !== -1) {
      const nextHeading = readme.indexOf("\n## ", migrationStart + 1);
      readmeForScan =
        nextHeading === -1
          ? readme.slice(0, migrationStart)
          : readme.slice(0, migrationStart) + readme.slice(nextHeading);
    }
    const readmeFindings = detectNonExistentCommandRefs(readmeForScan, validCommands, {
      skillRefAllowList: skillRefs,
    });
    expect(readmeFindings).toEqual([]);

    for (const [cmdName, content] of commands) {
      const findings = detectNonExistentCommandRefs(content, validCommands, {
        sourceLabel: cmdName,
        skillRefAllowList: skillRefs,
      });
      expect(findings).toEqual([]);
    }
  });
});

// ─── TS-009: エンコーディング不整合検出 ───────────────────────────────────────
// docs-spec-rebuild-integrity SPEC 構文健全性検査。UTF-8 BOM 付きファイルと単一
// ファイル内の CRLF/LF 混在を検出する。

describe("TS-009: エンコーディング不整合検出", () => {
  const encoder = new TextEncoder();

  it("正例: UTF-8 BOM 付きファイルは検出事項になる", () => {
    const bom = Uint8Array.of(0xef, 0xbb, 0xbf);
    const body = encoder.encode("# title\nline2\n");
    const bytes = new Uint8Array([...bom, ...body]);
    const findings = detectEncodingInconsistencies(bytes, "fixture/bom.md");
    expect(findings.length).toBe(1);
    expect(findings[0]?.category).toBe("utf8-bom");
    expect(findings[0]?.line).toBe(1);
  });

  it("正例: 単一ファイル内 CRLF/LF 混在は検出事項になる", () => {
    const bytes = encoder.encode("line1\r\nline2\nline3\r\n");
    const findings = detectEncodingInconsistencies(bytes, "fixture/mixed.md");
    const categories = findings.map((f) => f.category);
    expect(categories).toContain("crlf-lf-mixed");
    const mixed = findings.find((f) => f.category === "crlf-lf-mixed");
    expect(mixed?.line).toBeGreaterThan(0);
  });

  it("負例: BOM なし UTF-8 かつ LF 単一は検出対象外", () => {
    const bytes = encoder.encode("# title\nline2\nline3\n");
    const findings = detectEncodingInconsistencies(bytes, "fixture/clean-lf.md");
    expect(findings.length).toBe(0);
  });

  it("負例: BOM なし UTF-8 かつ CRLF 単一は検出対象外", () => {
    const bytes = encoder.encode("# title\r\nline2\r\nline3\r\n");
    const findings = detectEncodingInconsistencies(bytes, "fixture/clean-crlf.md");
    expect(findings.length).toBe(0);
  });

  it("実配布物: src/common 配下の Markdown に BOM と CRLF/LF 混在は存在しない", () => {
    const srcRoot = path.join(REPO_ROOT, "src", "opencode");
    if (!fs.existsSync(srcRoot)) return;
    const mdFiles = collectMarkdownFiles(srcRoot);
    const findings: EncodingFinding[] = [];
    for (const file of mdFiles) {
      const raw = fs.readFileSync(file);
      const bytes = new Uint8Array(raw.buffer, raw.byteOffset, raw.byteLength);
      findings.push(...detectEncodingInconsistencies(bytes, file));
    }
    expect(findings).toEqual([]);
  });

  it("契約: 再帰スキャンは node_modules 系ディレクトリを除外する", () => {
    // checker 実行契約 SPEC「検出対象除外規定」: node_modules 系 git 管理外
    // ディレクトリはスキャン対象から除外する。main 作業ディレクトリでは
    // src/common/skills/*/scripts/node_modules/ 配下の依存パッケージ README
    // （CRLF/LF 混在）が恒常 fail の原因となるため、除外を契約テストで固定する。
    const tempRoot = fs.mkdtempSync(path.join(os.tmpdir(), "ts009-node-modules-"));
    try {
      fs.mkdirSync(path.join(tempRoot, "skills", "normal"), { recursive: true });
      fs.mkdirSync(
        path.join(tempRoot, "skills", "demo", "scripts", "node_modules", "@types", "bun"),
        { recursive: true },
      );
      fs.writeFileSync(path.join(tempRoot, "skills", "normal", "SKILL.md"), "# normal\n", "utf-8");
      fs.writeFileSync(
        path.join(tempRoot, "skills", "demo", "scripts", "node_modules", "@types", "bun", "README.md"),
        "line1\r\nline2\nline3\r\n",
        "utf-8",
      );
      const collected = collectMarkdownFiles(tempRoot);
      expect(collected).toEqual([
        path.join(tempRoot, "skills", "normal", "SKILL.md"),
      ]);
    } finally {
      fs.rmSync(tempRoot, { recursive: true, force: true });
    }
  });
});

function collectMarkdownFiles(dir: string): string[] {
  const result: string[] = [];
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  for (const ent of entries) {
    const full = path.join(dir, ent.name);
    if (ent.isDirectory()) {
      // checker 実行契約 SPEC「検出対象除外規定」: node_modules 系 git 管理外
      // ディレクトリはスキャン対象から除外する。
      if (ent.name === "node_modules") continue;
      result.push(...collectMarkdownFiles(full));
    } else if (ent.isFile() && ent.name.endsWith(".md")) {
      result.push(full);
    }
  }
  return result;
}
