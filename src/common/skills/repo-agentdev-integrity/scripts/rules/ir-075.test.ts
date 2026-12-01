// scripts/rules/ir-075.test.ts — IR-075（ir-file-size）の正常系・異常系検証。
// REQ-125-015（行数・UTF-8 バイト数の二軸上限と診断能力）の検証方法に従い、
// インメモリ context と実 CLI（cli.ts --rule IR-075）を一時 fixture root 上で
// 実行して検出・通過・種別・上限・超過区分（行のみ/バイトのみ/双方）を確認する。
// 上限: SKILL.md と references/ は 250 行・12,288 バイト、commands は 200 行・10,240 バイト。
// 報告水準: 上限超過は advisory（非ブロッキング診断。NG・Warning 集計・終了コード・
// 失敗判定・自動起票に含めない。全件是正完了後の error 切替は後続単位）。

import { describe, expect, test } from "bun:test";
import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readdirSync, existsSync, rmSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { parseParsedFile } from "../../engine/context.ts";
import type { IntegrityContext, ParsedFile } from "../../engine/types.ts";
import {
  classifyIr075Target,
  countFileLines,
  ir075,
  ir075ExcessKind,
  ir075LimitFor,
} from "../../rules/ir-075.ts";

const cli = resolve(import.meta.dir, "../cli.ts");

class MemoryContext implements IntegrityContext {
  #byPath: Map<string, ParsedFile>;
  #raw: Map<string, string>;

  constructor(files: Record<string, string>) {
    this.#byPath = new Map(
      Object.entries(files).map(([p, content]) => [p, parseParsedFile(p, content)]),
    );
    this.#raw = new Map(Object.entries(files));
  }

  readonly repoRoot = "(memory)";
  readonly changedFiles: readonly string[] = [];

  get files(): readonly ParsedFile[] {
    return [...this.#byPath.values()];
  }

  readFile(relPath: string): ParsedFile | null {
    return this.#byPath.get(relPath.replace(/\\/g, "/")) ?? null;
  }

  pathExists(relPath: string): boolean {
    return this.readRaw(relPath) !== null;
  }

  readRaw(relPath: string): string | null {
    return this.#raw.get(relPath.replace(/\\/g, "/")) ?? null;
  }

  getFilesByGlob(pattern: string): ParsedFile[] {
    const escaped = pattern.replace(/[.+^${}()|[\]\\]/g, "\\$&");
    let out = "";
    for (let i = 0; i < escaped.length; i++) {
      const ch = escaped[i]!;
      if (ch === "*" && escaped[i + 1] === "*") {
        if (escaped[i + 2] === "/") {
          out += "(?:.*/)?";
          i += 2;
        } else {
          out += ".*";
          i += 1;
        }
        continue;
      }
      if (ch === "*") {
        out += "[^/]*";
        continue;
      }
      if (ch === "?") {
        out += "[^/]";
        continue;
      }
      out += ch;
    }
    const re = new RegExp(`^${out}$`);
    return this.files.filter((f) => re.test(f.path));
  }

  listDir(): string[] {
    return [];
  }
}

function markdownWithLines(lineCount: number): string {
  const lines = [
    "---",
    'title: "fixture"',
    "---",
    "",
  ];
  for (let i = lines.length; i < lineCount; i++) {
    lines.push(`line ${i}`);
  }
  return lines.join("\n") + "\n";
}

/**
 * 行数と総バイト数（末尾改行 1 バイトを含む）を両方指定どおりにする fixture。
 * マルチバイト文字（3 バイト）で行軸とバイト軸を独立に制御する。
 */
function markdownWithBudget(lineCount: number, totalBytes: number): string {
  const inner = totalBytes - lineCount;
  const perLine = Math.floor(inner / (3 * lineCount));
  const remainder = inner - 3 * perLine * lineCount;
  const lines: string[] = [];
  for (let i = 0; i < lineCount; i++) {
    lines.push("あ".repeat(perLine) + (i === 0 ? "x".repeat(remainder) : ""));
  }
  return lines.join("\n") + "\n";
}

describe("countFileLines", () => {
  test("末尾改行あり 249 行は 249", () => {
    expect(countFileLines(markdownWithLines(249))).toBe(249);
  });

  test("末尾改行なしの最終行も 1 行として数える", () => {
    expect(countFileLines(markdownWithLines(250).trimEnd())).toBe(250);
  });
});

describe("classifyIr075Target", () => {
  test("SKILL.md 本体は skill", () => {
    expect(classifyIr075Target("src/common/skills/agentdev-x/SKILL.md")).toBe("skill");
  });

  test("references/ 直下は references", () => {
    expect(classifyIr075Target("src/common/skills/agentdev-x/references/flow.md")).toBe("references");
  });

  test("ネストした references は references", () => {
    expect(classifyIr075Target("src/common/skills/agentdev-x/references/sub/references/deep.md")).toBe("references");
  });

  test("commands 配下（テンプレートを含む）は command", () => {
    expect(classifyIr075Target("src/common/commands/agentdev/req-define.md")).toBe("command");
    expect(classifyIr075Target("src/common/commands/agentdev/templates/case-open/root-case.md")).toBe("command");
  });
});

describe("ir075LimitFor / ir075ExcessKind", () => {
  test("SKILL.md と references は 250 行・12,288 バイト", () => {
    expect(ir075LimitFor("skill")).toEqual({ lines: 250, bytes: 12288 });
    expect(ir075LimitFor("references")).toEqual({ lines: 250, bytes: 12288 });
  });

  test("commands は 200 行・10,240 バイト", () => {
    expect(ir075LimitFor("command")).toEqual({ lines: 200, bytes: 10240 });
  });

  test("行のみ超過は lines-only、バイトのみ超過は bytes-only、双方は both", () => {
    expect(ir075ExcessKind(251, 12288, { lines: 250, bytes: 12288 })).toBe("lines-only");
    expect(ir075ExcessKind(250, 12289, { lines: 250, bytes: 12288 })).toBe("bytes-only");
    expect(ir075ExcessKind(251, 12289, { lines: 250, bytes: 12288 })).toBe("both");
  });
});

describe("ir075.check（インメモリ）", () => {
  test("SKILL.md 上限ちょうど（250 行・12,288 バイト）は非違反", () => {
    const content = markdownWithBudget(250, 12288);
    expect(countFileLines(content)).toBe(250);
    expect(Buffer.byteLength(content, "utf-8")).toBe(12288);
    const files = { "src/common/skills/agentdev-x/SKILL.md": content };
    expect(ir075.check(new MemoryContext(files))).toHaveLength(0);
  });

  test("commands 上限ちょうど（200 行・10,240 バイト）は非違反", () => {
    const content = markdownWithBudget(200, 10240);
    expect(countFileLines(content)).toBe(200);
    expect(Buffer.byteLength(content, "utf-8")).toBe(10240);
    const files = { "src/common/commands/agentdev/req-define.md": content };
    expect(ir075.check(new MemoryContext(files))).toHaveLength(0);
  });

  test("SKILL.md 251 行は advisory で検出（lines-only・行数とバイト数と上限を出力）", () => {
    const files = {
      "src/common/skills/agentdev-x/SKILL.md": markdownWithLines(251),
    };
    const violations = ir075.check(new MemoryContext(files));
    expect(violations).toHaveLength(1);
    const v = violations[0]!;
    expect(v.ruleId).toBe("IR-075");
    expect(v.severity).toBe("advisory");
    expect(v.filePath).toBe("src/common/skills/agentdev-x/SKILL.md");
    expect(v.message).toContain("kind: skill");
    expect(v.message).toContain("lines: 251/250");
    expect(v.message).toContain("excess: lines-only");
    expect(v.message).toContain(`bytes: ${Buffer.byteLength(files["src/common/skills/agentdev-x/SKILL.md"]!, "utf-8")}/12288`);
  });

  test("SKILL.md 250 行・12,289 バイトは bytes-only で検出", () => {
    const content = markdownWithBudget(250, 12289);
    expect(countFileLines(content)).toBe(250);
    const files = { "src/common/skills/agentdev-x/SKILL.md": content };
    const violations = ir075.check(new MemoryContext(files));
    expect(violations).toHaveLength(1);
    expect(violations[0]!.message).toContain("lines: 250/250");
    expect(violations[0]!.message).toContain("bytes: 12289/12288");
    expect(violations[0]!.message).toContain("excess: bytes-only");
  });

  test("SKILL.md の行とバイトの双方超過は both で検出", () => {
    const content = markdownWithBudget(251, 13000);
    const files = { "src/common/skills/agentdev-x/SKILL.md": content };
    const violations = ir075.check(new MemoryContext(files));
    expect(violations).toHaveLength(1);
    expect(violations[0]!.message).toContain("lines: 251/250");
    expect(violations[0]!.message).toContain("bytes: 13000/12288");
    expect(violations[0]!.message).toContain("excess: both");
  });

  test("references/ 直下の 251 行超過ファイルは検出する", () => {
    const files = {
      "src/common/skills/agentdev-x/references/flow.md": markdownWithLines(251),
    };
    const violations = ir075.check(new MemoryContext(files));
    expect(violations).toHaveLength(1);
    expect(violations[0]!.message).toContain("kind: references");
    expect(violations[0]!.message).toContain("lines: 251/250");
  });

  test("ネストした references（references/**/references/）の超過も検出する", () => {
    const files = {
      "src/common/skills/agentdev-x/references/sub/references/deep.md": markdownWithLines(251),
    };
    const violations = ir075.check(new MemoryContext(files));
    expect(violations).toHaveLength(1);
    expect(violations[0]!.message).toContain("kind: references");
  });

  test("commands の 201 行は command 上限（200 行）で検出", () => {
    const files = {
      "src/common/commands/agentdev/req-define.md": markdownWithLines(201),
    };
    const violations = ir075.check(new MemoryContext(files));
    expect(violations).toHaveLength(1);
    expect(violations[0]!.message).toContain("kind: command");
    expect(violations[0]!.message).toContain("lines: 201/200");
    expect(violations[0]!.message).toContain("excess: lines-only");
  });

  test("commands の 200 行・10,241 バイトは bytes-only で検出", () => {
    const content = markdownWithBudget(200, 10241);
    const files = { "src/common/commands/agentdev/heavy-bytes.md": content };
    const violations = ir075.check(new MemoryContext(files));
    expect(violations).toHaveLength(1);
    expect(violations[0]!.message).toContain("lines: 200/200");
    expect(violations[0]!.message).toContain("bytes: 10241/10240");
    expect(violations[0]!.message).toContain("excess: bytes-only");
  });

  test("SKILL 上限ちょうどと commands 201 行の混在では commands のみ検出", () => {
    const files = {
      "src/common/skills/agentdev-x/SKILL.md": markdownWithBudget(250, 12288),
      "src/common/commands/agentdev/req-define.md": markdownWithLines(201),
    };
    const violations = ir075.check(new MemoryContext(files));
    expect(violations).toHaveLength(1);
    expect(violations[0]!.filePath).toBe("src/common/commands/agentdev/req-define.md");
  });

  test("対象パス外（docs 側 Design）は検出対象にしない", () => {
    const files = {
      "docs/designs/commands/req-define.md": markdownWithLines(700),
    };
    expect(ir075.check(new MemoryContext(files))).toHaveLength(0);
  });

  test("SKILL.md でも references 配下でもない src/common/skills 配下の md は対象外", () => {
    const files = {
      "src/common/skills/agentdev-x/other.md": markdownWithLines(700),
    };
    expect(ir075.check(new MemoryContext(files))).toHaveLength(0);
  });

  test("非 Markdown（references 配下の .json）は対象外", () => {
    const files = {
      "src/common/skills/agentdev-x/references/data.json": '{"key": "value"}',
    };
    expect(ir075.check(new MemoryContext(files))).toHaveLength(0);
  });

  test("同一ファイルが複数 glob にマッチしても重複検出しない", () => {
    const files = {
      "src/common/commands/agentdev/oversize.md": markdownWithLines(251),
    };
    expect(ir075.check(new MemoryContext(files))).toHaveLength(1);
  });
});

function writeFixture(root: string, relPath: string, content: string): void {
  const abs = join(root, relPath);
  mkdirSync(join(abs, ".."), { recursive: true });
  writeFileSync(abs, content, "utf-8");
}

function runCliRule(root: string): { status: number; stdout: string } {
  const result = spawnSync(process.execPath, [cli, "--root", root, "--rule", "IR-075", "--json"], {
    encoding: "utf8",
  });
  return { status: result.status ?? -1, stdout: result.stdout };
}

function findIr075Result(stdout: string): {
  ruleId: string;
  violations: { message: string; severity: string }[];
} {
  const parsed = JSON.parse(stdout) as {
    results: { ruleId: string; violations: { message: string; severity: string }[] }[];
  };
  const result = parsed.results.find((r) => r.ruleId === "IR-075");
  expect(result).toBeDefined();
  return result!;
}

function inFixtureRoot(run: (root: string) => void): void {
  const temp = resolve(".agentdev/tmp");
  mkdirSync(temp, { recursive: true });
  const root = mkdtempSync(join(temp, "ir-075-"));
  try {
    run(root);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
}

describe("実 CLI による IR-075 検証", () => {
  test("251 行 SKILL.md は advisory 列挙・Exit 0（種別・行数・バイト数・上限・超過区分を出力）", () => {
    inFixtureRoot((root) => {
      writeFixture(root, "src/common/skills/agentdev-ir075-fixture/SKILL.md", markdownWithLines(251));
      const { status, stdout } = runCliRule(root);
      expect(status).toBe(0);
      const result = findIr075Result(stdout);
      expect(result!.violations).toHaveLength(1);
      const message = result!.violations[0]!.message;
      expect(message).toContain("kind: skill");
      expect(message).toContain("lines: 251/250");
      expect(message).toContain("excess: lines-only");
      expect(message).toContain("bytes:");
      expect(result!.violations[0]!.severity).toBe("advisory");
    });
  });

  test("references/ 直下の 251 行 fixture も違反検出（Exit 0）", () => {
    inFixtureRoot((root) => {
      writeFixture(
        root,
        "src/common/skills/agentdev-ir075-fixture/references/oversize.md",
        markdownWithLines(251),
      );
      const { status, stdout } = runCliRule(root);
      expect(status).toBe(0);
      const result = findIr075Result(stdout);
      expect(result!.violations).toHaveLength(1);
      expect(result!.violations[0]!.message).toContain("kind: references");
      expect(result!.violations[0]!.message).toContain("lines: 251/250");
    });
  });

  test("ネストした references の 251 行 fixture も違反検出（Exit 0）", () => {
    inFixtureRoot((root) => {
      writeFixture(
        root,
        "src/common/skills/agentdev-ir075-fixture/references/sub/references/deep.md",
        markdownWithLines(251),
      );
      const { status, stdout } = runCliRule(root);
      expect(status).toBe(0);
      const result = findIr075Result(stdout);
      expect(result!.violations).toHaveLength(1);
      expect(result!.violations[0]!.message).toContain("kind: references");
    });
  });

  test("commands の 201 行 fixture は 200 行上限で違反検出（Exit 0）", () => {
    inFixtureRoot((root) => {
      writeFixture(root, "src/common/commands/agentdev/ir-075-oversize.md", markdownWithLines(201));
      const { status, stdout } = runCliRule(root);
      expect(status).toBe(0);
      const result = findIr075Result(stdout);
      expect(result!.violations).toHaveLength(1);
      expect(result!.violations[0]!.message).toContain("kind: command");
      expect(result!.violations[0]!.message).toContain("lines: 201/200");
    });
  });

  test("バイト数のみ超過の 250 行 SKILL.md fixture は bytes-only で違反検出（Exit 0）", () => {
    inFixtureRoot((root) => {
      const content = markdownWithBudget(250, 12289);
      expect(Buffer.byteLength(content, "utf-8")).toBe(12289);
      writeFixture(root, "src/common/skills/agentdev-ir075-fixture/SKILL.md", content);
      const { status, stdout } = runCliRule(root);
      expect(status).toBe(0);
      const result = findIr075Result(stdout);
      expect(result!.violations).toHaveLength(1);
      expect(result!.violations[0]!.message).toContain("excess: bytes-only");
      expect(result!.violations[0]!.message).toContain("lines: 250/250");
      expect(result!.violations[0]!.message).toContain("bytes: 12289/12288");
    });
  });

  test("上限ちょうど（250 行・12,288 バイト）の fixture は非違反（Exit 0）", () => {
    inFixtureRoot((root) => {
      writeFixture(
        root,
        "src/common/skills/agentdev-ir075-fixture/SKILL.md",
        markdownWithBudget(250, 12288),
      );
      expect(runCliRule(root).status).toBe(0);
    });
  });

  test("対象パス外（docs 側 700 行）は非違反（Exit 0）", () => {
    inFixtureRoot((root) => {
      writeFixture(root, "docs/designs/commands/req-define.md", markdownWithLines(700));
      expect(runCliRule(root).status).toBe(0);
    });
  });

  test("--json の summary は advisory を NG・Warning に計上せず OK に計上する", () => {
    inFixtureRoot((root) => {
      writeFixture(root, "src/common/skills/agentdev-ir075-fixture/SKILL.md", markdownWithLines(251));
      const { status, stdout } = runCliRule(root);
      expect(status).toBe(0);
      const parsed = JSON.parse(stdout) as {
        summary: { ok: number; violations: number; warnings: number; errors: number };
        results: { ruleId: string; violations: { severity: string }[] }[];
      };
      const ir = parsed.results.find((r) => r.ruleId === "IR-075");
      expect(ir).toBeDefined();
      expect(ir!.violations).toHaveLength(1);
      expect(ir!.violations[0]!.severity).toBe("advisory");
      expect(parsed.summary).toEqual({ ok: 2, violations: 0, warnings: 0, errors: 0 });
    });
  });

  test("Markdown レポートは advisory を ADVISORY ラベルで列挙しサマリは NG・Warning 0", () => {
    inFixtureRoot((root) => {
      writeFixture(root, "src/common/skills/agentdev-ir075-fixture/SKILL.md", markdownWithLines(251));
      const result = spawnSync(process.execPath, [cli, "--root", root, "--rule", "IR-075"], {
        encoding: "utf8",
      });
      expect(result.status).toBe(0);
      const stdout = result.stdout;
      expect(stdout).toContain("**[ADVISORY]** IR-075:");
      expect(stdout).toContain("excess: lines-only");
      expect(stdout).toContain("| NG | 0 |");
      expect(stdout).toContain("| Warning | 0 |");
      expect(stdout).not.toContain("**[WARNING]** IR-075:");
    });
  });

  test("--emit-intake は advisory を起票せず inbox にファイルを書かない", () => {
    inFixtureRoot((root) => {
      writeFixture(root, "src/common/skills/agentdev-ir075-fixture/SKILL.md", markdownWithLines(251));
      const result = spawnSync(
        process.execPath,
        [cli, "--root", root, "--rule", "IR-075", "--emit-intake", "--json"],
        { encoding: "utf8" },
      );
      expect(result.status).toBe(0);
      const parsed = JSON.parse(result.stdout) as {
        intake: { written: { ruleId: string }[]; skipped: string[] };
      };
      expect(parsed.intake.written).toHaveLength(0);
      expect(parsed.intake.skipped).toHaveLength(0);
      const inboxDir = join(root, ".agentdev", "backlog", "intake", "inbox");
      const inboxFiles = existsSync(inboxDir)
        ? readdirSync(inboxDir).filter((n) => n.endsWith(".md"))
        : [];
      expect(inboxFiles).toHaveLength(0);
    });
  });
});
