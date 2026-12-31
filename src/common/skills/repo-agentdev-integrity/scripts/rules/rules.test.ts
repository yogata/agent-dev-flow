// scripts/rules/rules.test.ts — 残存ルールの正常系・異常系をインメモリ IntegrityContext で検証する。
// 契約所有: docs/designs/integrity/integrity-engine-plugin-architecture.md「テスト構成」。
// 保持3能力の回帰テスト（REQ-010-091 sidecar 重複キー・REQ-010-084 未追跡・REQ-010-083
// known-corruption-literal）を含む。

import { describe, expect, test } from "bun:test";
import { parseParsedFile } from "../../engine/context.ts";
import type { IntegrityContext, ParsedFile } from "../../engine/types.ts";
import { checkKnownCorruptionLiterals } from "../../lib/builtin-checks.ts";
import { detectDuplicateSidecarKeys, parseSidecar } from "../../../../skills/agentdev-traceability/scripts/lib/sidecar.ts";
import { ir001 } from "../../rules/ir-001.ts";
import { ir002 } from "../../rules/ir-002.ts";
import { ir007 } from "../../rules/ir-007.ts";
import { ir008 } from "../../rules/ir-008.ts";
import { ir013 } from "../../rules/ir-013.ts";
import { ir016 } from "../../rules/ir-016.ts";
import { ir024 } from "../../rules/ir-024.ts";
import { ir044 } from "../../rules/ir-044.ts";
import { ir053 } from "../../rules/ir-053.ts";
import { ir055 } from "../../rules/ir-055.ts";
import { ir056 } from "../../rules/ir-056.ts";
import { ir058 } from "../../rules/ir-058.ts";
import { ir059 } from "../../rules/ir-059.ts";
import { ir062 } from "../../rules/ir-062.ts";
import { ir063 } from "../../rules/ir-063.ts";
import { ir064 } from "../../rules/ir-064.ts";
import { ir067 } from "../../rules/ir-067.ts";
import { ir068 } from "../../rules/ir-068.ts";
import { ir070 } from "../../rules/ir-070.ts";
import { ir071 } from "../../rules/ir-071.ts";
import { ir076 } from "../../rules/ir-076.ts";
import { ir077 } from "../../rules/ir-077.ts";
import { ir078 } from "../../rules/ir-078.ts";
import { ir079 } from "../../rules/ir-079.ts";
import { ir080 } from "../../rules/ir-080.ts";

class MemoryContext implements IntegrityContext {
  #byPath: Map<string, ParsedFile>;
  #dirs: Set<string>;
  #raw: Map<string, string>;
  #unmanagedPaths: ReadonlySet<string> | null;

  constructor(
    readonly repoRoot: string,
    files: Record<string, string>,
    readonly changedFiles: readonly string[] = [],
    dirs: readonly string[] = [],
    rawFiles: Record<string, string> = {},
    unmanagedPaths: ReadonlySet<string> | null = new Set<string>(),
  ) {
    this.#byPath = new Map(
      Object.entries(files).map(([p, content]) => [p, parseParsedFile(p, content)]),
    );
    this.#dirs = new Set(dirs);
    this.#raw = new Map(Object.entries(rawFiles));
    for (const [p, content] of Object.entries(files)) {
      this.#raw.set(p, content);
    }
    this.#unmanagedPaths = unmanagedPaths;
  }

  get files(): readonly ParsedFile[] {
    return [...this.#byPath.values()].sort((a, b) => (a.path < b.path ? -1 : 1));
  }

  readFile(relPath: string): ParsedFile | null {
    return this.#byPath.get(relPath.replace(/\\/g, "/")) ?? null;
  }

  pathExists(relPath: string): boolean {
    const normalized = relPath.replace(/\\/g, "/").replace(/\/$/, "");
    if (this.#raw.has(normalized) || this.#dirs.has(normalized) || this.#byPath.has(normalized)) {
      return true;
    }
    for (const p of this.#raw.keys()) {
      if (p.startsWith(`${normalized}/`)) return true;
    }
    for (const d of this.#dirs) {
      if (d.startsWith(`${normalized}/`)) return true;
    }
    return false;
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

  listDir(relPath: string): string[] {
    const normalized = relPath.replace(/\\/g, "/");
    const out = new Set<string>();
    for (const path of this.#dirs) {
      if (!path.startsWith(`${normalized}/`)) continue;
      const rest = path.slice(normalized.length + 1);
      out.add(rest.split("/")[0]!);
    }
    for (const path of this.#raw.keys()) {
      if (!path.startsWith(`${normalized}/`)) continue;
      const rest = path.slice(normalized.length + 1);
      out.add(rest.split("/")[0]!);
    }
    return [...out];
  }

  listUnmanagedPaths(): ReadonlySet<string> | null {
    return this.#unmanagedPaths;
  }
}

const REQ_MD_OK = `---
id: REQ-001
title: "sample"
created: "2026-01-01"
updated: "2026-01-02"
---

# REQ-001

| 要件ID | 要件 | 受け入れ条件 | 検証 |
|---|---|---|---|
| REQ-001-001 | サンプル要件 | 判定可能 | TS-001 |
`;

const REQ_MD_BAD_ID = REQ_MD_OK.replace("id: REQ-001", "id: REQ-002");

describe("IR-016: source/projection 整合性", () => {
  const manifestWithCopy =
    "skills:\n  - agentdev-sample\n\ncopy_projections:\n  - canonical: src/common/skills/repo-sample\n    projection: .opencode/skills/repo-sample\n";

  test("異常系: copy 投影に無い canonical ファイルは違反", () => {
    const ctx = new MemoryContext(
      "/repo",
      {
        ".opencode/skills/repo-agentdev-integrity/data/skill-projection-manifest.yaml": manifestWithCopy,
        "src/common/skills/repo-sample/engine/types.ts": "export const a = 1;\n",
        ".opencode/skills/repo-sample/engine/types.ts": "export const a = 1;\n",
        "src/common/skills/repo-sample/rules/ir-999.ts": "export const b = 2;\n",
      },
      [],
    );
    const violations = ir016.check(ctx);
    expect(violations.some((v) => v.message.includes("missing from copy projection"))).toBe(true);
  });

  test("正常系: canonical と copy 投影の内容が一致する場合は違反 0", () => {
    const ctx = new MemoryContext(
      "/repo",
      {
        ".opencode/skills/repo-agentdev-integrity/data/skill-projection-manifest.yaml": manifestWithCopy,
        "src/common/skills/repo-sample/engine/types.ts": "export const a = 1;\n",
        ".opencode/skills/repo-sample/engine/types.ts": "export const a = 1;\n",
      },
      [],
    );
    expect(ir016.check(ctx)).toEqual([]);
  });

  test("許容例: 片側のみの node_modules 配下の管理外ファイルは違反 0", () => {
    const ctx = new MemoryContext(
      "/repo",
      {
        ".opencode/skills/repo-agentdev-integrity/data/skill-projection-manifest.yaml": manifestWithCopy,
        "src/common/skills/repo-sample/engine/types.ts": "export const a = 1;\n",
        ".opencode/skills/repo-sample/engine/types.ts": "export const a = 1;\n",
        "src/common/skills/repo-sample/node_modules/lib/index.js": "m\n",
      },
      [],
      [],
      {},
      new Set(["src/common/skills/repo-sample/node_modules/lib/index.js"]),
    );
    expect(ir016.check(ctx)).toEqual([]);
  });

  test("許容例: 片側のみの ignore 対象 bun.lock (管理外) は違反 0", () => {
    const ctx = new MemoryContext(
      "/repo",
      {
        ".opencode/skills/repo-agentdev-integrity/data/skill-projection-manifest.yaml": manifestWithCopy,
        "src/common/skills/repo-sample/engine/types.ts": "export const a = 1;\n",
        ".opencode/skills/repo-sample/engine/types.ts": "export const a = 1;\n",
        ".opencode/skills/repo-sample/bun.lock": "lock\n",
      },
      [],
      [],
      {},
      new Set([".opencode/skills/repo-sample/bun.lock"]),
    );
    expect(ir016.check(ctx)).toEqual([]);
  });

  test("境界例: 追跡対象の bun.lock の内容が両側で異なる場合は違反", () => {
    const ctx = new MemoryContext(
      "/repo",
      {
        ".opencode/skills/repo-agentdev-integrity/data/skill-projection-manifest.yaml": manifestWithCopy,
        "src/common/skills/repo-sample/engine/types.ts": "export const a = 1;\n",
        ".opencode/skills/repo-sample/engine/types.ts": "export const a = 1;\n",
        "src/common/skills/repo-sample/bun.lock": "lock v1\n",
        ".opencode/skills/repo-sample/bun.lock": "lock v2\n",
      },
      [],
    );
    const violations = ir016.check(ctx);
    expect(violations.length).toBe(1);
    expect(violations[0]?.message).toContain("bun.lock differs between canonical and projection");
  });

  test("境界例: 未追跡で ignore 規則に合致しないファイルが片側のみの場合は違反", () => {
    const ctx = new MemoryContext(
      "/repo",
      {
        ".opencode/skills/repo-agentdev-integrity/data/skill-projection-manifest.yaml": manifestWithCopy,
        "src/common/skills/repo-sample/engine/types.ts": "export const a = 1;\n",
        ".opencode/skills/repo-sample/engine/types.ts": "export const a = 1;\n",
        "src/common/skills/repo-sample/rules/new-rule.ts": "export const c = 1;\n",
      },
      [],
      [],
      {},
      new Set<string>(),
    );
    const violations = ir016.check(ctx);
    expect(violations.length).toBe(1);
    expect(violations[0]?.message).toContain("new-rule.ts exists in source (canonical) but missing from copy projection");
  });

  test("判定不能の例: 管理外判定が不能な文脈では全件を比較し片側のみの node_modules も違反", () => {
    const ctx = new MemoryContext(
      "/repo",
      {
        ".opencode/skills/repo-agentdev-integrity/data/skill-projection-manifest.yaml": manifestWithCopy,
        "src/common/skills/repo-sample/engine/types.ts": "export const a = 1;\n",
        ".opencode/skills/repo-sample/engine/types.ts": "export const a = 1;\n",
        "src/common/skills/repo-sample/node_modules/lib/index.js": "m\n",
      },
      [],
      [],
      {},
      null,
    );
    const violations = ir016.check(ctx);
    expect(violations.length).toBe(1);
    expect(violations[0]?.message).toContain("node_modules/lib/index.js exists in source (canonical) but missing from copy projection");
  });
});

describe("IR-056: project-extensions-integrity", () => {
  const extYaml = (kind: string, id: string): string =>
    `version: 1\nkind: ${kind}\nid: ${id}\n\ncontext: []\nrules: []\nchecks: []\nacceptance_gates: []\nmust_not: []\n`;

  test("異常系: workflow-extension の対象が Workflow Skill でない場合は違反", () => {
    const ctx = new MemoryContext(
      "/repo",
      {
        "src/common/commands/agentdev/demo.md": "---\ndescription: c\n---\n",
        "src/common/skills/agentdev-workflow-demo/SKILL.md":
          "---\nname: agentdev-workflow-demo\ndescription: s\n---\n",
        "src/common/skills/agentdev-cap-demo/SKILL.md":
          "---\nname: agentdev-cap-demo\ndescription: s\n---\n",
        ".agentdev/extensions/skills/agentdev-cap-demo.yaml": extYaml("workflow-extension", "agentdev-cap-demo"),
      },
      [],
    );
    const violations = ir056.check(ctx);
    expect(violations.some((v) => v.message.includes("capability-workflow-classification"))).toBe(true);
  });

  test("正常系: workflow-extension が Workflow Skill を対象とする場合は違反 0", () => {
    const ctx = new MemoryContext(
      "/repo",
      {
        "src/common/commands/agentdev/demo.md": "---\ndescription: c\n---\n",
        "src/common/skills/agentdev-workflow-demo/SKILL.md":
          "---\nname: agentdev-workflow-demo\ndescription: s\n---\n",
        ".agentdev/extensions/skills/agentdev-workflow-demo.yaml": extYaml("workflow-extension", "agentdev-workflow-demo"),
      },
      [],
    );
    expect(ir056.check(ctx)).toEqual([]);
  });
});

describe("IR-059: distribution-reference-boundary（実環境実行のスモーク）", () => {
  test("check が例外なく実行できること（違反判定は cli 全量実行で確認）", () => {
    const ctx = new MemoryContext("/repo", { "docs/requirements/REQ-001.md": REQ_MD_OK });
    expect(() => ir059.check(ctx)).not.toThrow();
  });
});

describe("IR-001: 現行 REQ frontmatter id ↔ ファイル名", () => {
  test("正常系: id がファイル名と一致する場合は違反 0", () => {
    const ctx = new MemoryContext("/repo", {
      "docs/requirements/REQ-001.md": REQ_MD_OK,
    });
    expect(ir001.check(ctx)).toEqual([]);
  });

  test("異常系: id がファイル名と不一致の場合は違反 1", () => {
    const ctx = new MemoryContext("/repo", {
      "docs/requirements/REQ-001.md": REQ_MD_BAD_ID,
    });
    const violations = ir001.check(ctx);
    expect(violations.length).toBe(1);
    expect(violations[0]?.message).toContain("does not match filename");
  });
});

describe("IR-002: 現行 REQ 必須 frontmatter fields", () => {
  test("正常系: 必須フィールド揃いは違反 0", () => {
    const ctx = new MemoryContext("/repo", { "docs/requirements/REQ-001.md": REQ_MD_OK });
    expect(ir002.check(ctx)).toEqual([]);
  });

  test("異常系: updated 欠落は違反を報告する", () => {
    const content = REQ_MD_OK.replace('updated: "2026-01-02"\n', "");
    const ctx = new MemoryContext("/repo", { "docs/requirements/REQ-001.md": content });
    const violations = ir002.check(ctx);
    expect(violations.length).toBe(1);
    expect(violations[0]?.message).toContain("updated");
  });
});

describe("IR-007: Skill frontmatter name ↔ dir", () => {
  const skillMd = (name: string): string =>
    `---\nname: ${name}\ndescription: sample skill\n---\n\n# sample\n\nUSE FOR: sample\nDO NOT USE FOR: sample2\n`;

  test("正常系: name がディレクトリ名と一致", () => {
    const ctx = new MemoryContext("/repo", {
      "src/common/skills/agentdev-sample/SKILL.md": skillMd("agentdev-sample"),
    });
    expect(ir007.check(ctx)).toEqual([]);
  });

  test("異常系: name がディレクトリ名と不一致", () => {
    const ctx = new MemoryContext("/repo", {
      "src/common/skills/agentdev-sample/SKILL.md": skillMd("agentdev-other"),
    });
    const violations = ir007.check(ctx);
    expect(violations.some((v) => v.message.includes("does not match directory"))).toBe(true);
  });
});

describe("IR-008 / IR-062: パス参照実在", () => {
  test("正常系: 参照先が存在する場合は違反 0", () => {
    const ctx = new MemoryContext("/repo", {
      "src/common/skills/agentdev-sample/SKILL.md":
        "---\nname: agentdev-sample\ndescription: s\n---\n\n本 skill は `references/notes.md` を参照する（対象 skill は agentdev-sample）。\n",
      "src/common/skills/agentdev-sample/references/notes.md": "# notes\n",
    });
    expect(ir008.check(ctx)).toEqual([]);
  });

  test("異常系: 参照先が存在しない場合は違反", () => {
    const ctx = new MemoryContext("/repo", {
      "src/common/skills/agentdev-sample/SKILL.md":
        "---\nname: agentdev-sample\ndescription: s\n---\n\n本 skill は `references/absent.md` を参照する（対象 skill は agentdev-sample）。\n",
    });
    const violations = ir008.check(ctx);
    expect(violations.length).toBe(1);
    expect(violations[0]?.message).toContain("Referenced path does not exist");
  });

  test("IR-062: command 本文の未解決パス参照は違反", () => {
    const ctx = new MemoryContext("/repo", {
      "src/common/commands/agentdev/sample.md":
        "---\ndescription: c\n---\n\n# sample\n\n実行スクリプトは `scripts/sample.ts` にある。\n",
    });
    const violations = ir062.check(ctx);
    expect(violations.length).toBe(1);
    expect(violations[0]?.ruleId).toBe("IR-062");
  });

  test("違反系: reference ファイルから他 skill の references/ 配下へ解決される bare 参照は cross-skill-references（IR-008）", () => {
    const ctx = new MemoryContext("/repo", {
      "src/common/skills/agentdev-sample/references/note.md":
        "詳細は `agentdev-other` の references/coordination.md。\n",
      "src/common/skills/agentdev-other/references/coordination.md": "# c\n",
    });
    const violations = ir008.check(ctx);
    expect(violations.length).toBe(1);
    expect(violations[0]?.ruleId).toBe("IR-008");
    expect(violations[0]?.message).toContain("cross-skill-references");
  });

  test("違反系: SKILL.md から他 skill の references/ 配下へ解決される bare 参照は cross-skill-references（IR-008）", () => {
    const ctx = new MemoryContext("/repo", {
      "src/common/skills/agentdev-sample/SKILL.md":
        "---\nname: agentdev-sample\ndescription: s\n---\n\n詳細は `agentdev-other` の references/coordination.md。\n",
      "src/common/skills/agentdev-other/references/coordination.md": "# c\n",
    });
    const violations = ir008.check(ctx);
    expect(violations.length).toBe(1);
    expect(violations[0]?.ruleId).toBe("IR-008");
    expect(violations[0]?.message).toContain("cross-skill-references");
  });

  test("違反系: command 本文から他 skill の references/ 配下へ解決される bare 参照は cross-skill-references（IR-062）", () => {
    const ctx = new MemoryContext("/repo", {
      "src/common/commands/agentdev/sample.md":
        "---\ndescription: c\n---\n\n詳細は `agentdev-other` の references/coordination.md。\n",
      "src/common/skills/agentdev-other/references/coordination.md": "# c\n",
    });
    const violations = ir062.check(ctx);
    expect(violations.length).toBe(1);
    expect(violations[0]?.ruleId).toBe("IR-062");
    expect(violations[0]?.message).toContain("cross-skill-references");
  });

  test("許容系: 自 skill の references/ 配下への bare 参照は報告しない", () => {
    const ctx = new MemoryContext("/repo", {
      "src/common/skills/agentdev-sample/references/note.md":
        "詳細は `references/notes.md` を参照する。\n",
      "src/common/skills/agentdev-sample/references/notes.md": "# n\n",
    });
    expect(ir008.check(ctx)).toEqual([]);
  });

  test("許容系: 他 skill の scripts/ 配下への reference ファイルからの bare 参照は cross-skill-references として報告しない", () => {
    const ctx = new MemoryContext("/repo", {
      "src/common/skills/agentdev-sample/references/note.md":
        "整備は `agentdev-other` の scripts/setup.ts。\n",
      "src/common/skills/agentdev-other/scripts/setup.ts": "export const s = 1;\n",
    });
    expect(ir008.check(ctx)).toEqual([]);
  });
});

describe("IR-013: 完了報告種別実在", () => {
  test("異常系: 実在しない variant path 参照は違反", () => {
    const ctx = new MemoryContext("/repo", {
      "src/common/commands/agentdev/sample.md":
        "---\ndescription: c\n---\n\n完了報告は completion-reports/default/report.md を参照する。\n",
    });
    const violations = ir013.check(ctx);
    expect(violations.length).toBe(1);
    expect(violations[0]?.message).toContain("references 'completion-reports/default/report.md'");
  });

  test("正常系: 参照先が実在する場合は違反 0", () => {
    const ctx = new MemoryContext("/repo", {
      "src/common/commands/agentdev/sample.md":
        "---\ndescription: c\n---\n\n完了報告は completion-reports/default/report.md を参照する。\n",
      "docs/commands/completion-reports/default/report.md": "# report\n",
    });
    expect(ir013.check(ctx)).toEqual([]);
  });
});

describe("IR-024: Command README ↔ 実体", () => {
  test("正常系: README 表と command 実体が一致", () => {
    const ctx = new MemoryContext("/repo", {
      "src/common/commands/agentdev/sample.md": "---\ndescription: c\n---\n",
      "src/common/commands/agentdev/README.md": "| `sample` |\n|---|\n",
    });
    expect(ir024.check(ctx)).toEqual([]);
  });

  test("異常系: README 表に無い command ファイルは違反", () => {
    const ctx = new MemoryContext("/repo", {
      "src/common/commands/agentdev/sample.md": "---\ndescription: c\n---\n",
      "src/common/commands/agentdev/other.md": "---\ndescription: c2\n---\n",
      "src/common/commands/agentdev/README.md": "| `sample` |\n|---|\n",
    });
    const violations = ir024.check(ctx);
    expect(violations.length).toBe(1);
    expect(violations[0]?.message).toContain("other.md exists but not listed");
  });
});

describe("IR-044: REQ/Design 境界違反検出", () => {
  test("異常系: 要件行の Step number シグナルは warning", () => {
    const ctx = new MemoryContext("/repo", {
      "docs/requirements/REQ-001.md": REQ_MD_OK.replace(
        "| REQ-001-001 | サンプル要件 | 判定可能 | TS-001 |",
        "| REQ-001-001 | Step 3 で実行する | 判定可能 | TS-001 |",
      ),
    });
    const violations = ir044.check(ctx);
    expect(violations.length).toBe(1);
    expect(violations[0]?.severity).toBe("warning");
  });

  test("正常系: 様式外の行は対象外", () => {
    const ctx = new MemoryContext("/repo", {
      "docs/requirements/REQ-001.md": REQ_MD_OK,
    });
    expect(ir044.check(ctx)).toEqual([]);
  });
});

describe("IR-053: gh 直接記述検出", () => {
  test("異常系: gh issue create の直接記述は warning", () => {
    const ctx = new MemoryContext("/repo", {
      "src/common/skills/agentdev-sample/SKILL.md":
        "---\nname: agentdev-sample\ndescription: s\n---\n\n`gh issue create` を実行する。\n",
    });
    const violations = ir053.check(ctx);
    expect(violations.length).toBe(1);
    expect(violations[0]?.severity).toBe("warning");
  });

  test("正常系: 否定文脈は許容", () => {
    const ctx = new MemoryContext("/repo", {
      "src/common/skills/agentdev-sample/SKILL.md":
        "---\nname: agentdev-sample\ndescription: s\n---\n\n`gh issue view` は発行しない。\n",
    });
    expect(ir053.check(ctx)).toEqual([]);
  });
});

describe("IR-055: runtime-unresolved-reference", () => {
  test("異常系: 配布物内の具体 REQ 行 ID 参照は違反", () => {
    const ctx = new MemoryContext("/repo", {
      "src/common/skills/agentdev-sample/SKILL.md":
        "---\nname: agentdev-sample\ndescription: s\n---\n\n詳細は REQ-122-005 を参照する。\n",
    });
    const violations = ir055.check(ctx);
    expect(violations.some((v) => v.message.includes("REQ-NNNN-NNN"))).toBe(true);
  });

  test("正常系: v2: 歴史 ADR 参照とコードブロック内は対象外", () => {
    const ctx = new MemoryContext("/repo", {
      "src/common/skills/agentdev-sample/SKILL.md":
        "---\nname: agentdev-sample\ndescription: s\n---\n\n```md\nREQ-122-005\n```\n\nv2:ADR-0105 は歴史参照。\n",
    });
    expect(ir055.check(ctx)).toEqual([]);
  });
});

describe("IR-063: common-policy-identifier-invariant", () => {
  const registry =
    "- **POL-sample**: サンプル識別子\n- **POL-other**: 別の識別子\n";

  test("異常系: registry 未定義の POL- 参照は違反", () => {
    const ctx = new MemoryContext("/repo", {
      "src/common/skills/agentdev-authoring/references/common-policy-identifiers.md": registry,
      "src/common/skills/agentdev-sample/SKILL.md":
        "---\nname: agentdev-sample\ndescription: s\n---\n\nPOL-unknown を使用する。\n",
    });
    const violations = ir063.check(ctx);
    expect(violations.some((v) => v.message.includes("Undefined common policy identifier reference: POL-unknown"))).toBe(true);
  });

  test("正常系: 定義済み参照は違反 0", () => {
    const ctx = new MemoryContext("/repo", {
      "src/common/skills/agentdev-authoring/references/common-policy-identifiers.md": registry,
      "src/common/skills/agentdev-sample/SKILL.md":
        "---\nname: agentdev-sample\ndescription: s\n---\n\n`POL-sample` を使用する。\n",
    });
    expect(ir063.check(ctx)).toEqual([]);
  });
});

describe("IR-064: unresolved-placeholder", () => {
  test("異常系: 配布物本文の TODO マーカーは違反", () => {
    const ctx = new MemoryContext("/repo", {
      "src/common/skills/agentdev-sample/SKILL.md":
        "---\nname: agentdev-sample\ndescription: s\n---\n\nTODO 後で書く。\n",
    });
    const violations = ir064.check(ctx);
    expect(violations.length).toBe(1);
    expect(violations[0]?.message).toContain("TODO-family marker");
  });

  test("正常系: code span 内とテンプレート領域は許容", () => {
    const ctx = new MemoryContext("/repo", {
      "src/common/skills/agentdev-sample/SKILL.md":
        "---\nname: agentdev-sample\ndescription: s\n---\n\n`TODO` は語彙列挙。`REQ-{NNNN}` は括弧内（REQ-{NNNN}-{NNN}）。\n",
      "src/common/skills/agentdev-sample/templates/note.md": "TODO template\n",
    });
    expect(ir064.check(ctx)).toEqual([]);
  });
});

describe("IR-067: referenced-req-row-existence", () => {
  test("異常系: 実在しない REQ 行 ID の引用は違反", () => {
    const ctx = new MemoryContext("/repo", {
      "docs/requirements/REQ-001.md": REQ_MD_OK,
      "docs/guides/charter.md": "# 指針\n\nREQ-001-999 を参照する。\n",
    });
    const violations = ir067.check(ctx);
    expect(violations.length).toBe(1);
    expect(violations[0]?.message).toContain("Phantom REQ row citation 'REQ-001-999'");
  });

  test("正常系: 実在する行 ID の引用は違反 0", () => {
    const ctx = new MemoryContext("/repo", {
      "docs/requirements/REQ-001.md": REQ_MD_OK,
      "docs/guides/charter.md": "# 指針\n\nREQ-001-001 を参照する。\n",
    });
    expect(ir067.check(ctx)).toEqual([]);
  });

  test("異常系: 定義が空でも実引用があれば違反を検出する", () => {
    const ctx = new MemoryContext("/repo", {
      "docs/guides/charter.md": "# 指針\n\nREQ-001-001 を参照する。\n",
    });
    const violations = ir067.check(ctx);
    expect(violations.length).toBe(1);
    expect(violations[0]?.message).toContain("REQ-001-001");
  });

  test("異常系: 説明欄・コードブロック・HTMLコメント・別親の偽定義は索引に登録しない", () => {
    const ctx = new MemoryContext("/repo", {
      "docs/requirements/REQ-001.md": [
        "---",
        "id: REQ-001",
        "title: t",
        "created: 2026-01-01",
        "updated: 2026-01-01",
        "---",
        "| ID | 要件 |",
        "|---|---|",
        "| REQ-001-001 | REQ-001-999 を参照する説明文 |",
        "~~~",
        "| REQ-001-998 | code block |",
        "~~~",
        "<!-- | REQ-001-997 | comment | -->",
        "| REQ-999-001 | foreign parent |",
      ].join("\n"),
      "docs/guides/charter.md": "REQ-001-999 REQ-001-998 REQ-001-997 REQ-999-001",
    });
    const violations = ir067.check(ctx);
    const charterViolations = violations.filter((v) => v.filePath === "docs/guides/charter.md");
    expect(charterViolations.length).toBe(4);
  });
});

describe("IR-068: skill-projection-manifest", () => {
  const skillMd = (name: string): string =>
    `---\nname: ${name}\ndescription: sample skill\n---\n\nUSE FOR: sample\n`;
  const manifestYaml = (copy: string): string =>
    `skills:\n  - agentdev-sample\n${copy}`;

  test("異常系: manifest 未掲載の src skill は違反", () => {
    const ctx = new MemoryContext(
      "/repo",
      {
        ".opencode/skills/repo-agentdev-integrity/data/skill-projection-manifest.yaml": manifestYaml(""),
        "src/common/skills/agentdev-sample/SKILL.md": skillMd("agentdev-sample"),
        "src/common/skills/agentdev-other/SKILL.md": skillMd("agentdev-other"),
      },
      [],
      ["src/common/skills", ".opencode/skills"],
    );
    const violations = ir068.check(ctx);
    expect(violations.some((v) => v.message.includes("agentdev-other"))).toBe(true);
  });

  test("正常系: copy_projections 登録エントリが両側実在する場合は違反 0", () => {
    const ctx = new MemoryContext(
      "/repo",
      {
        ".opencode/skills/repo-agentdev-integrity/data/skill-projection-manifest.yaml": manifestYaml(
          "copy_projections:\n  - canonical: src/common/skills/repo-agentdev-integrity\n    projection: .opencode/skills/repo-agentdev-integrity\n",
        ),
        "src/common/skills/agentdev-sample/SKILL.md": skillMd("agentdev-sample"),
        "src/common/skills/repo-sample/engine/types.ts": "export const a = 1;\n",
        ".opencode/skills/repo-sample/engine/types.ts": "export const a = 1;\n",
        "src/common/skills/repo-agentdev-integrity/engine/types.ts": "export const a = 1;\n",
        ".opencode/skills/repo-agentdev-integrity/engine/types.ts": "export const a = 1;\n",
      },
      [],
      ["src/common/skills", ".opencode/skills"],
    );
    expect(ir068.check(ctx)).toEqual([]);
  });

  test("異常系: 入口投影 (.agents/skills) に src 側に無い非 repo-* スキルが残存する場合は違反", () => {
    const ctx = new MemoryContext(
      "/repo",
      {
        ".opencode/skills/repo-agentdev-integrity/data/skill-projection-manifest.yaml": manifestYaml(""),
        "src/common/skills/agentdev-sample/SKILL.md": skillMd("agentdev-sample"),
        ".agents/skills/agentdev-sample/SKILL.md": skillMd("agentdev-sample"),
        ".agents/skills/agentdev-stale/SKILL.md": skillMd("agentdev-stale"),
      },
      [],
      ["src/common/skills", ".agents/skills"],
    );
    const violations = ir068.check(ctx);
    expect(
      violations.some(
        (v) =>
          v.filePath === ".agents/skills/agentdev-stale" &&
          v.message.includes("not in src/common/skills"),
      ),
    ).toBe(true);
  });

  test("異常系: 入口投影に src の全スキルが存在しない場合は projection-missing の違反", () => {
    const ctx = new MemoryContext(
      "/repo",
      {
        ".opencode/skills/repo-agentdev-integrity/data/skill-projection-manifest.yaml": manifestYaml(""),
        "src/common/skills/agentdev-sample/SKILL.md": skillMd("agentdev-sample"),
        "src/common/skills/agentdev-other/SKILL.md": skillMd("agentdev-other"),
        ".agents/skills/agentdev-sample/SKILL.md": skillMd("agentdev-sample"),
      },
      [],
      ["src/common/skills", ".agents/skills"],
    );
    const violations = ir068.check(ctx);
    expect(
      violations.some(
        (v) =>
          v.filePath === ".agents/skills" &&
          v.message.includes("agentdev-other") &&
          v.message.includes("missing from .agents/skills"),
      ),
    ).toBe(true);
  });

  test("正常系: 入口投影に src の全スキルがある場合は違反 0", () => {
    const ctx = new MemoryContext(
      "/repo",
      {
        ".opencode/skills/repo-agentdev-integrity/data/skill-projection-manifest.yaml": manifestYaml(""),
        "src/common/skills/agentdev-sample/SKILL.md": skillMd("agentdev-sample"),
        ".agents/skills/agentdev-sample/SKILL.md": skillMd("agentdev-sample"),
      },
      [],
      ["src/common/skills", ".agents/skills"],
    );
    expect(ir068.check(ctx)).toEqual([]);
  });
});

describe("IR-070: design-frontmatter-required-keys", () => {
  test("異常系: updated 欠落は違反", () => {
    const ctx = new MemoryContext("/repo", {
      "docs/designs/integrity/sample.md": "---\ntitle: sample\nstatus: accepted\ncreated: 2026-01-01\n---\n\n# sample\n",
    });
    const violations = ir070.check(ctx);
    expect(violations.length).toBe(1);
    expect(violations[0]?.message).toContain("updated");
  });

  test("正常系: 必須キー揃いは違反 0", () => {
    const ctx = new MemoryContext("/repo", {
      "docs/designs/integrity/sample.md": "---\ntitle: sample\nstatus: accepted\ncreated: 2026-01-01\nupdated: 2026-01-02\n---\n\n# sample\n",
    });
    expect(ir070.check(ctx)).toEqual([]);
  });
});

describe("IR-071: integrity-rule-related-req-existence", () => {
  test("異常系: 実在しない related_req は違反", () => {
    const ctx = new MemoryContext("/repo", {
      "docs/designs/integrity/rules/IR-001-req-frontmatter-id-filename.md":
        "---\ntitle: IR-001\nstatus: accepted\ncreated: 2026-01-01\nupdated: 2026-01-01\ndetection_method_class: machine-check\n---\n\n# IR-001: sample\n\n| related_req | [REQ-010-999] |\n|---|---|\n",
    });
    const violations = ir071.check(ctx);
    expect(violations.length).toBe(1);
    expect(violations[0]?.message).toContain("Phantom related_req 'REQ-010-999'");
  });

  test("正常系: 実在する related_req は違反 0", () => {
    const ctx = new MemoryContext("/repo", {
      "docs/designs/integrity/rules/IR-001-req-frontmatter-id-filename.md":
        "---\ntitle: IR-001\nstatus: accepted\ncreated: 2026-01-01\nupdated: 2026-01-01\ndetection_method_class: machine-check\n---\n\n# IR-001: sample\n\n| related_req | [REQ-001-001] |\n|---|---|\n",
      "docs/requirements/REQ-001.md": REQ_MD_OK,
    });
    expect(ir071.check(ctx)).toEqual([]);
  });
});

describe("保持能力の回帰: known-corruption-literal（REQ-010-083）", () => {
  test("異常系: 既知混入形リテラルの確定一致を検出する", () => {
    const ctx = new MemoryContext("/repo", {
      "src/common/skills/agentdev-sample/SKILL.md":
        "---\nname: agentdev-sample\ndescription: s\n---\n\n状態を卡outする。\n",
    });
    const violations = checkKnownCorruptionLiterals(ctx);
    expect(violations.length).toBe(1);
    expect(violations[0]?.message).toContain("REQ-010-083");
  });

  test("正常系: 正規片仮名語（カード）は確定一致しない", () => {
    const ctx = new MemoryContext("/repo", {
      "src/common/skills/agentdev-sample/SKILL.md":
        "---\nname: agentdev-sample\ndescription: s\n---\n\nカードを使う。\n",
    });
    const violations = checkKnownCorruptionLiterals(ctx);
    expect(violations.length).toBe(0);
  });
});

describe("保持能力の回帰: sidecar 重複キー検出（REQ-010-091）", () => {
  const validSidecar =
    "component: test-component\nimplementation:\n  src/example/impl.ts:\n  - REQ-001-001\n";
  const duplicateSidecar =
    "component: test-component\nimplementation:\n  src/example/impl.ts:\n  - REQ-001-001\n  - REQ-001-002\nimplementation:\n  src/example/other.ts:\n  - REQ-001-003\n";

  test("重複キーを含む sidecar で detectDuplicateSidecarKeys が検出する", () => {
    const dups = detectDuplicateSidecarKeys(duplicateSidecar);
    expect(dups.length).toBe(1);
    expect(dups[0]?.key).toBe("implementation");
    expect(dups[0]?.line).toBe(6);
  });

  test("重複キーなしの sidecar は検出 0 件", () => {
    expect(detectDuplicateSidecarKeys(validSidecar).length).toBe(0);
  });

  test("parseSidecar が重複キーを issues として報告する", () => {
    const result = parseSidecar("traceability/test.yaml", duplicateSidecar);
    const dupIssues = result.issues.filter((i) => i.detail.includes("重複キー"));
    expect(dupIssues.length).toBe(1);
    expect(dupIssues[0]?.reason).toBe("invalid-schema");
  });
});

describe("IR-076: markdown-bracket-quote-pairing（REQ-010-088）", () => {
  const note = "src/common/skills/agentdev-demo/references/note.md";

  test("正常系: 対応する括弧・英字箇条書き・Issue 参照は違反 0", () => {
    const ctx = new MemoryContext("/repo", {
      [note]:
        "- 手順（詳細は別途）を実行する。\n- a) 英字箇条書き項目\n- Conventional Commits 形式 + (Refs #N) へ変更する\n",
    });
    expect(ir076.check(ctx)).toEqual([]);
  });

  test("違反系: 閉じのない開き括弧を検出する", () => {
    const ctx = new MemoryContext("/repo", {
      [note]: "未閉じ（テスト本文\n",
    });
    const violations = ir076.check(ctx);
    expect(violations.length).toBe(1);
    expect(violations[0]?.message).toContain("閉じのない開き '（'");
  });

  test("違反系: 括弧の対応不一致（全角開き × ASCII 閉じ）を検出する", () => {
    const ctx = new MemoryContext("/repo", {
      [note]: "（ASCII) 混在本文\n",
    });
    const violations = ir076.check(ctx);
    expect(violations.length).toBe(1);
    expect(violations[0]?.message).toContain("対応不一致");
  });

  test("境界系: 表セルと見出しを独立単位で検査する", () => {
    const ctx = new MemoryContext("/repo", {
      [note]: "| 未閉じ（セル | 値 |\n\n## 未閉じ（見出し\n",
    });
    const violations = ir076.check(ctx);
    expect(violations.length).toBe(2);
  });

  test("許容系: コードブロック内は検査対象外", () => {
    const ctx = new MemoryContext("/repo", {
      [note]: "本文は正常（対応済み）。\n\n```\nコード内（未閉じ\n```\n",
    });
    expect(ir076.check(ctx)).toEqual([]);
  });

  test("許容系: 表セル内の escaped な ASCII 縦棒を含む括弧は検出しない", () => {
    const ctx = new MemoryContext("/repo", {
      [note]: "| 手順 | 記法 | 備考 |\n|---|---|---|\n| 1 | [x \\| y](p.md) 形式 | セル内参照 |\n",
    });
    expect(ir076.check(ctx)).toEqual([]);
  });

  test("許容系: 表セル内の全角の縦棒を含む括弧は検出しない", () => {
    const ctx = new MemoryContext("/repo", {
      [note]: "| 手順 | 記法 | 備考 |\n|---|---|---|\n| 1 | [x｜y](p.md) 形式 | セル内参照 |\n",
    });
    expect(ir076.check(ctx)).toEqual([]);
  });

  test("対照系: escape のない ASCII 縦棒はセルを分断し不対応の括弧を検出する", () => {
    const ctx = new MemoryContext("/repo", {
      [note]: "| 手順 | 記法 | 備考 |\n|---|---|---|\n| 1 | [x | y](p.md) 形式 | セル内参照 |\n",
    });
    const violations = ir076.check(ctx);
    expect(violations.length).toBe(2);
    expect(violations.some((v) => v.message.includes("閉じのない開き '['"))).toBe(true);
    expect(violations.some((v) => v.message.includes("開きのない閉じ ']'"))).toBe(true);
  });

  test("再現系: 複合行（全角括弧 + (Refs #N) + 箇条書き）の誤検出なし", () => {
    const ctx = new MemoryContext("/repo", {
      [note]:
        "- mergeable UNKNOWN ポーリング（phase: pre-merge）で実行し、可否判定は mergeStateStatus（CLEAN）基準。\n- マージ前に PR タイトルを Conventional Commits 形式 + (Refs #N) へ変更し、確認する（意図しないクローズ回避）。\n",
    });
    expect(ir076.check(ctx)).toEqual([]);
  });
});

describe("IR-077: distributed-markdown-path-reference（REQ-010-089）", () => {
  const skill = "src/common/skills/agentdev-demo";
  const note = `${skill}/references/note.md`;

  test("正常系: 相対パスと投影対応写像（.agents/skills/）の参照は違反 0", () => {
    const ctx = new MemoryContext("/repo", {
      [note]: "詳細は `references/foo.md`、実装は `.agents/skills/agentdev-demo/scripts/a.ts`。\n",
      "src/common/skills/agentdev-demo/references/foo.md": "# foo\n",
      "src/common/skills/agentdev-demo/scripts/a.ts": "export const a = 1;\n",
    });
    expect(ir077.check(ctx)).toEqual([]);
  });

  test("正常系: .opencode/skills/repo-* 写像先原本が実在する参照は違反 0", () => {
    const ctx = new MemoryContext("/repo", {
      "src/common/skills/repo-demo/references/note.md": "投影は `.opencode/skills/repo-demo/scripts/x.ts`。\n",
      "src/common/skills/repo-demo/scripts/x.ts": "export const x = 1;\n",
    });
    expect(ir077.check(ctx)).toEqual([]);
  });

  test("違反系: .opencode/skills/repo-* 写像先原本が不在の参照は未解決", () => {
    const ctx = new MemoryContext("/repo", {
      "src/common/skills/repo-demo/references/note.md": "投影は `.opencode/skills/repo-demo/scripts/missing.ts`。\n",
    });
    const violations = ir077.check(ctx);
    expect(violations.length).toBe(1);
    expect(violations[0]?.message).toContain("Unresolved path reference: .opencode/skills/repo-demo/scripts/missing.ts");
  });

  test("違反系: 旧配置 .opencode/skills/agentdev-* は写像されず未解決", () => {
    const ctx = new MemoryContext("/repo", {
      "src/common/skills/repo-demo/references/note.md": "旧配置は `.opencode/skills/agentdev-demo/scripts/x.ts`。\n",
    });
    const violations = ir077.check(ctx);
    expect(violations.length).toBe(1);
    expect(violations[0]?.message).toContain("Unresolved path reference: .opencode/skills/agentdev-demo/scripts/x.ts");
  });

  test("違反系: 旧配置 .senpi/skills/agentdev-* は写像されず未解決", () => {
    const ctx = new MemoryContext("/repo", {
      "src/common/skills/repo-demo/references/note.md": "旧配置は `.senpi/skills/agentdev-demo/scripts/x.ts`。\n",
    });
    const violations = ir077.check(ctx);
    expect(violations.length).toBe(1);
    expect(violations[0]?.message).toContain("Unresolved path reference: .senpi/skills/agentdev-demo/scripts/x.ts");
  });

  test("違反系: 未解決の backtick パスを検出する", () => {
    const ctx = new MemoryContext("/repo", {
      [note]: "処理は `lib/missing.ts` を用いる。\n",
    });
    const violations = ir077.check(ctx);
    expect(violations.length).toBe(1);
    expect(violations[0]?.message).toContain("Unresolved path reference: lib/missing.ts");
  });

  test("違反系: 未解決の Markdown リンクを検出する（backtick 違反としては扱わない）", () => {
    const ctx = new MemoryContext("/repo", {
      [note]: "詳細は [存在しない文書](../missing.md) を参照。\n",
    });
    const violations = ir077.check(ctx);
    expect(violations.length).toBe(1);
    expect(violations[0]?.message).toContain("Unresolved path reference: ../missing.md");
  });

  test("境界系: 複数の解決先がある参照は曖昧として検出する", () => {
    const ctx = new MemoryContext("/repo", {
      "src/opencode/tools/agentdev-gh/docs/note.md": "実行は `scripts/x.ts`。\n",
      "src/opencode/tools/agentdev-gh/scripts/x.ts": "export const a = 1;\n",
      "src/opencode/tools/scripts/x.ts": "export const b = 2;\n",
    });
    const violations = ir077.check(ctx);
    expect(violations.length).toBe(1);
    expect(violations[0]?.message).toContain("Ambiguous path reference");
  });

  test("許容系: 原本位置の案内・Design 後押し・NG 見本行・プレースホルダーは候補外", () => {
    const ctx = new MemoryContext("/repo", {
      [note]:
        "原本は `src/common/skills/agentdev-demo/SKILL.md`。`case-auto` Design の節である。\n\n| 判定 | 内容 |\n|---|---|\n| ❌ | `lib/missing.ts` |\n\n`{type}/main.md` を置換する。\n",
    });
    expect(ir077.check(ctx)).toEqual([]);
  });

  test("再現系: skill 内 scripts/lib パスの相対解決", () => {
    const ctx = new MemoryContext("/repo", {
      "src/common/skills/agentdev-phase-demo/references/theme-operations.md":
        "出は `scripts/lib/reflection.ts` の決定的処理による。\n",
      "src/common/skills/agentdev-phase-demo/scripts/lib/reflection.ts": "export const r = 1;\n",
    });
    expect(ir077.check(ctx)).toEqual([]);
  });

  test("違反系: 投影パスで他 skill の references/ 配下を指す参照は cross-skill-references", () => {
    const ctx = new MemoryContext("/repo", {
      [note]: "詳細は `.agents/skills/agentdev-other/references/coordination.md`。\n",
      "src/common/skills/agentdev-other/references/coordination.md": "# c\n",
    });
    const violations = ir077.check(ctx);
    expect(violations.length).toBe(1);
    expect(violations[0]?.ruleId).toBe("IR-077");
    expect(violations[0]?.message).toContain("cross-skill-references");
  });

  test("重複防止: 同一参照に IR-008 と IR-077 が重複して付かない（投影パスは IR-077 のみ）", () => {
    const ctx = new MemoryContext("/repo", {
      [note]: "詳細は `.agents/skills/agentdev-other/references/coordination.md`。\n",
      "src/common/skills/agentdev-other/references/coordination.md": "# c\n",
    });
    const ir077Violations = ir077.check(ctx);
    expect(ir077Violations.length).toBe(1);
    expect(ir077Violations[0]?.ruleId).toBe("IR-077");
    expect(ir077Violations[0]?.message).toContain("cross-skill-references");
    expect(ir008.check(ctx)).toEqual([]);
  });

  test("許容系: 自 skill の references/ 配下への投影パス参照は報告しない", () => {
    const ctx = new MemoryContext("/repo", {
      [note]: "詳細は `.agents/skills/agentdev-demo/references/foo.md`。\n",
      "src/common/skills/agentdev-demo/references/foo.md": "# foo\n",
    });
    expect(ir077.check(ctx)).toEqual([]);
  });

  test("許容系: 他 skill の scripts/ 配下への投影パス参照は cross-skill-references として報告しない", () => {
    const ctx = new MemoryContext("/repo", {
      [note]: "整備は `.agents/skills/agentdev-other/scripts/setup.ts`。\n",
      "src/common/skills/agentdev-other/scripts/setup.ts": "export const s = 1;\n",
    });
    expect(ir077.check(ctx)).toEqual([]);
  });
});

describe("IR-078: named-reference-resolution（REQ-010-090）", () => {
  const skill = "src/common/skills/agentdev-demo";
  const skillMd = `${skill}/SKILL.md`;
  const note = `${skill}/references/note.md`;
  const gitProcedures = `${skill}/references/git-procedures.md`;

  const targetSkillMd =
    "---\nname: agentdev-demo\ndescription: d\n---\n\n## 公開知識節：実行担当委譲契約（外部実行アダプター）\n\n本文。\n";

  test("正常系: 公開知識節ラベル付き見出しへの括弧付き引用はラベル除去形で解決する", () => {
    const ctx = new MemoryContext("/repo", {
      [skillMd]: targetSkillMd,
      [note]: "`agentdev-demo` スキルの公開知識節「実行担当委譲契約（外部実行アダプター）」の契約に従う\n",
    });
    expect(ir078.check(ctx)).toEqual([]);
  });

  test("正常系: references docHint と番号・括弧除去形の節引用", () => {
    const ctx = new MemoryContext("/repo", {
      [skillMd]: targetSkillMd,
      [gitProcedures]: "## 3. 並列実行安全ステージング（concurrent-safe staging）\n\n手順。\n",
      [note]: "`agentdev-demo` references `git-procedures.md`「並列実行安全ステージング」節に従う\n",
    });
    expect(ir078.check(ctx)).toEqual([]);
  });

  test("正常系: 同一参照先への連鎖引用（「A」と「B」）と 第N節", () => {
    const ctx = new MemoryContext("/repo", {
      [skillMd]: targetSkillMd,
      [gitProcedures]:
        "## 7. PR merge 前重複ファイルチェック\n\n手順 A。\n\n## 9. git 同期リスク事前検出\n\n手順 B。\n\n## 3. 設定手順\n\n設定。\n",
      [note]:
        "- `agentdev-demo` references `git-procedures.md` の「PR merge 前重複ファイルチェック」と「git 同期リスク事前検出」を再実行する\n- 詳細は `agentdev-demo` references `git-procedures.md` 第3節「設定手順」に従う\n",
    });
    expect(ir078.check(ctx)).toEqual([]);
  });

  test("異常系: 実在しない節名への引用を検出する", () => {
    const ctx = new MemoryContext("/repo", {
      [skillMd]: targetSkillMd,
      [note]: "`agentdev-demo` SKILL.md「存在しない節」に従う\n",
    });
    const violations = ir078.check(ctx);
    expect(violations.length).toBe(1);
    expect(violations[0]?.message).toContain("「存在しない節」");
  });

  test("異常系: 複数の一致節がある参照を曖昧として検出する", () => {
    const ctx = new MemoryContext("/repo", {
      [skillMd]: "## 設定\n\nA。\n\n## 設定（詳細）\n\nB。\n",
      [note]: "`agentdev-demo` SKILL.md「設定」に従う\n",
    });
    const violations = ir078.check(ctx);
    expect(violations.length).toBe(1);
    expect(violations[0]?.message).toContain("曖昧");
  });

  test("境界系: 文末を挟んだ値の例示（「該当なし」）は引用とみなさない", () => {
    const ctx = new MemoryContext("/repo", {
      [skillMd]: targetSkillMd,
      [note]: "テンプレート選定は `agentdev-demo` に従う。転記対象がない場合は「該当なし」\n",
    });
    expect(ir078.check(ctx)).toEqual([]);
  });

  test("許容系: backtick 内の「…」は引用候補外", () => {
    const ctx = new MemoryContext("/repo", {
      [skillMd]: targetSkillMd,
      [note]: "書式例は `「not-a-citation」` と書く。\n",
    });
    expect(ir078.check(ctx)).toEqual([]);
  });

  test("再現系: 参照文書「題名」の「節名」の入れ子解決", () => {
    const ctx = new MemoryContext("/repo", {
      [skillMd]: targetSkillMd,
      "src/common/skills/agentdev-demo/references/issue-operation-recovery.md":
        "# Issue 操作の起動環境障害\n\n## 起動環境障害（全操作対象）\n\n内容。\n",
      [note]:
        "復旧手順は `agentdev-demo` skill の参照文書「Issue 操作の起動環境障害」の「起動環境障害（全操作対象）」節を参照する\n",
    });
    expect(ir078.check(ctx)).toEqual([]);
  });

  test("再現系: Design `key` の逆順 Design 所有者表現", () => {
    const ctx = new MemoryContext("/repo", {
      [skillMd]: targetSkillMd,
      "docs/designs/responsibilities/demo-contract.md":
        "---\ntitle: \"demo-contract\"\n---\n\n# demo-contract\n\n## 対象操作の境界（初期セット）\n\n内容。\n",
      [note]: "操作カタログ（Design `demo-contract.md`「対象操作の境界（初期セット）」）に従う\n",
    });
    expect(ir078.check(ctx)).toEqual([]);
  });

  test("再現系: 「、」前置の逆順 Design 所有者表現", () => {
    const ctx = new MemoryContext("/repo", {
      [skillMd]: targetSkillMd,
      "docs/designs/responsibilities/demo-contract.md":
        "---\ntitle: \"demo-contract\"\n---\n\n# demo-contract\n\n## 対象操作の境界\n\n内容。\n",
      [note]: "accepted status の Decision へ直接編集（UPDATE）を実施する場合、Design `demo-contract` の「対象操作の境界」セクションに従う\n",
    });
    expect(ir078.check(ctx)).toEqual([]);
  });

  test("再現系: 「、」前置の同 Design による兄弟節引用", () => {
    const ctx = new MemoryContext("/repo", {
      [skillMd]: targetSkillMd,
      "docs/designs/skills/agentdev-demo.md": "# agentdev-demo Design\n\n## 現在の動作\n\n内容。\n\n## 境界\n\n内容。\n",
      [note]: "共有 lib は検証操作の副作用を持ちません（agentdev-demo Design「現在の動作」節、同 Design「境界」節）。\n",
    });
    expect(ir078.check(ctx)).toEqual([]);
  });
});

describe("IR-079: docs-designs-markdown-link-resolution（REQ-010-073）", () => {
  const note = "docs/designs/demo/note.md";

  test("正常系: 相対リンクとフラグメント・クエリ付きリンクは解決先が実在すると違反 0", () => {
    const ctx = new MemoryContext("/repo", {
      [note]:
        "詳細は [仕様](./spec.md) と [親](../parent.md) と [リンク付き](./spec.md#anchor) と [クエリ付き](./spec.md?k=v) を参照。\n",
      "docs/designs/demo/spec.md": "# spec\n",
      "docs/designs/parent.md": "# parent\n",
    });
    expect(ir079.check(ctx)).toEqual([]);
  });

  test("正常系: ディレクトリへのリンクは実在するディレクトリに解決する", () => {
    const ctx = new MemoryContext("/repo", {
      [note]: "一覧は [rules](../rules/) を参照。\n",
    }, [], ["docs/designs/rules"]);
    expect(ir079.check(ctx)).toEqual([]);
  });

  test("正常系: 参照形式の定義パスが実在すると違反 0", () => {
    const ctx = new MemoryContext("/repo", {
      [note]: "詳細は [good][good] を参照。\n\n[good]: ./spec.md\n",
      "docs/designs/demo/spec.md": "# spec\n",
    });
    expect(ir079.check(ctx)).toEqual([]);
  });

  test("違反系: 未解決の相対リンクを検出する", () => {
    const ctx = new MemoryContext("/repo", {
      [note]: "詳細は [存在しない文書](../missing.md) を参照。\n",
    });
    const violations = ir079.check(ctx);
    expect(violations.length).toBe(1);
    expect(violations[0]?.severity).toBe("error");
    expect(violations[0]?.filePath).toBe(note);
    expect(violations[0]?.line).toBe(1);
    expect(violations[0]?.message).toContain("Unresolved markdown link: ../missing.md");
  });

  test("違反系: 未解決の参照形式定義パスを検出する", () => {
    const ctx = new MemoryContext("/repo", {
      [note]: "[good]: ./missing-ref.md\n",
    });
    const violations = ir079.check(ctx);
    expect(violations.length).toBe(1);
    expect(violations[0]?.severity).toBe("error");
    expect(violations[0]?.message).toContain("Unresolved link reference definition: ./missing-ref.md");
  });

  test("境界系: コードブロック内のリンクは対象外", () => {
    const ctx = new MemoryContext("/repo", {
      [note]: "例:\n\n```md\n[抜粋](../missing-in-block.md)\n```\n",
    });
    expect(ir079.check(ctx)).toEqual([]);
  });

  test("境界系: インラインコード内のリンクは対象外", () => {
    const ctx = new MemoryContext("/repo", {
      [note]: "書式例は `[抜粋](../missing-inline.md)` のように書く。\n",
    });
    expect(ir079.check(ctx)).toEqual([]);
  });

  test("境界系: docs/reports/ 配下への解決は対象外", () => {
    const ctx = new MemoryContext("/repo", {
      [note]: "履歴は [Report](../../reports/audit.md) を参照。\n",
    });
    expect(ir079.check(ctx)).toEqual([]);
  });

  test("境界系: 絶対 URL（http・mailto）は対象外", () => {
    const ctx = new MemoryContext("/repo", {
      [note]: "外部は [RFC](https://example.com/x.md) と [mail](mailto:a@b.example) を参照。\n",
    });
    expect(ir079.check(ctx)).toEqual([]);
  });

  test("許容系: アンカーのみのリンクは対象外", () => {
    const ctx = new MemoryContext("/repo", {
      [note]: "節は [設定](#anchor) を参照。\n",
    });
    expect(ir079.check(ctx)).toEqual([]);
  });

  test("許容系: テンプレート変数を含むパスはプレースホルダーとして対象外", () => {
    const ctx = new MemoryContext("/repo", {
      [note]: "書式は [一覧]({category}/x.md) と [書式](<category>/x.md) を参照。\n",
    });
    expect(ir079.check(ctx)).toEqual([]);
  });
});

describe("IR-080: design-frontmatter-id-path-match（REQ-010-063）", () => {
  const specMd = "docs/designs/demo/spec.md";
  const fmId = (id: string): string =>
    `---\ntitle: "spec"\nstatus: accepted\ncreated: "2026-01-01"\nupdated: "2026-01-02"\nid: ${id}\n---\n\n# spec\n`;

  test("正常系: id が配置パスと一致する Design は違反 0", () => {
    const ctx = new MemoryContext("/repo", {
      [specMd]: fmId("demo/spec"),
    });
    expect(ir080.check(ctx)).toEqual([]);
  });

  test("正常系: 引用符付き id は引用符除去後に一致すれば違反 0", () => {
    const ctx = new MemoryContext("/repo", {
      [specMd]: fmId('"demo/spec"'),
    });
    expect(ir080.check(ctx)).toEqual([]);
  });

  test("違反系: id が配置パスと不一致の Design を検出する", () => {
    const ctx = new MemoryContext("/repo", {
      [specMd]: fmId("demo/other"),
    });
    const violations = ir080.check(ctx);
    expect(violations.length).toBe(1);
    expect(violations[0]?.severity).toBe("error");
    expect(violations[0]?.filePath).toBe(specMd);
    expect(violations[0]?.message).toContain("demo/other");
    expect(violations[0]?.message).toContain("demo/spec");
  });

  test("違反系: id が空値の Design は不一致として検出する（fail-closed）", () => {
    const ctx = new MemoryContext("/repo", {
      [specMd]: fmId(""),
    });
    const violations = ir080.check(ctx);
    expect(violations.length).toBe(1);
    expect(violations[0]?.severity).toBe("error");
  });

  test("境界系: サブディレクトリ配下の Design の id にディレクトリ部が含まれない場合は不一致", () => {
    const ctx = new MemoryContext("/repo", {
      [specMd]: fmId("spec"),
    });
    const violations = ir080.check(ctx);
    expect(violations.length).toBe(1);
    expect(violations[0]?.message).toContain("demo/spec");
  });

  test("境界系: 拡張子付きの id は不一致", () => {
    const ctx = new MemoryContext("/repo", {
      [specMd]: fmId("demo/spec.md"),
    });
    const violations = ir080.check(ctx);
    expect(violations.length).toBe(1);
    expect(violations[0]?.message).toContain("demo/spec.md");
  });

  test("境界系: frontmatter 内に tab を含む行も抽出され id が比較される", () => {
    const ctx = new MemoryContext("/repo", {
      [specMd]: fmId("\tdemo/spec"),
    });
    expect(ir080.check(ctx)).toEqual([]);
  });

  test("境界系: tab 含みの不一致 id も対象外扱いされず検出される", () => {
    const ctx = new MemoryContext("/repo", {
      [specMd]: fmId("\tdemo/other"),
    });
    const violations = ir080.check(ctx);
    expect(violations.length).toBe(1);
    expect(violations[0]?.message).toContain("demo/other");
  });

  test("許容系: id 欠落の Design は対象外", () => {
    const ctx = new MemoryContext("/repo", {
      [specMd]:
        '---\ntitle: "spec"\nstatus: accepted\ncreated: "2026-01-01"\nupdated: "2026-01-02"\n---\n\n# spec\n',
    });
    expect(ir080.check(ctx)).toEqual([]);
  });

  test("許容系: frontmatter を抽出できない Design は対象外", () => {
    const ctx = new MemoryContext("/repo", {
      [specMd]: "# spec（frontmatter なし）\n",
    });
    expect(ir080.check(ctx)).toEqual([]);
  });

  test("許容系: 本文コードブロック内の id: 行は対象外", () => {
    const ctx = new MemoryContext("/repo", {
      [specMd]:
        fmId("demo/spec") +
        "\n例:\n\n```md\nid: demo/other\n```\n",
    });
    expect(ir080.check(ctx)).toEqual([]);
  });

  test("許容系: IR-070 の除外対象（references/ 配下）は違反とならない", () => {
    const ctx = new MemoryContext("/repo", {
      "docs/designs/demo/references/old-note.md": fmId("demo/wrong"),
    });
    expect(ir080.check(ctx)).toEqual([]);
  });

  test("再現系: docs/designs/workflows/collaboration-loop.md の id: collaboration-loop 型の不一致を検出する", () => {
    const ctx = new MemoryContext("/repo", {
      "docs/designs/workflows/collaboration-loop.md":
        '---\ntitle: "collaboration loop"\nstatus: accepted\ncreated: "2026-01-01"\nupdated: "2026-01-02"\nid: collaboration-loop\n---\n\n# collaboration loop\n',
    });
    const violations = ir080.check(ctx);
    expect(violations.length).toBe(1);
    expect(violations[0]?.severity).toBe("error");
    expect(violations[0]?.filePath).toBe("docs/designs/workflows/collaboration-loop.md");
    expect(violations[0]?.message).toContain("workflows/collaboration-loop");
  });
});

describe("IR-058 拡張: skill 名存在検査（REQ-010-090）", () => {
  const skillMd = "src/common/skills/agentdev-real/SKILL.md";

  test("異常系: 実在しない skill 名トークンを検出する", () => {
    const ctx = new MemoryContext("/repo", {
      [skillMd]: "---\nname: agentdev-real\ndescription: r\n---\n\n`agentdev-ghost-skill` を参照する。\n",
    });
    const violations = ir058.check(ctx);
    expect(violations.length).toBe(1);
    expect(violations[0]?.message).toContain("Unknown skill name token: agentdev-ghost-skill");
  });

  test("正常系: 実在する skill 名トークンは違反 0", () => {
    const ctx = new MemoryContext("/repo", {
      [skillMd]: "---\nname: agentdev-real\ndescription: r\n---\n\n`agentdev-real` を参照する。\n",
    });
    expect(ir058.check(ctx)).toEqual([]);
  });

  test("許容系: プレースホルダー語幹と末尾ハイフンは候補外", () => {
    const ctx = new MemoryContext("/repo", {
      [skillMd]:
        "---\nname: agentdev-real\ndescription: r\n---\n\n`agentdev-sample` と `agentdev-x-` は例示である。\n",
    });
    expect(ir058.check(ctx)).toEqual([]);
  });

  test("境界系: コードブロック内のトークンは候補外", () => {
    const ctx = new MemoryContext("/repo", {
      [skillMd]:
        "---\nname: agentdev-real\ndescription: r\n---\n\n```\nagentdev-ghost-skill\n```\n",
    });
    expect(ir058.check(ctx)).toEqual([]);
  });
});
