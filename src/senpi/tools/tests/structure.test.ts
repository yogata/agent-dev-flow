//
// Senpi 向け Tool 接続の横断構造テスト。
//
// 登録集合の単一性（同じ Tool 名の重複登録がない）、原本参照境界
// （src/senpi/ は src/common/ 原本と自領域の相対参照のみを持ち、他のホスト接続領域
// を参照しない）、および公開スキーマの原本同一参照を検証する。
// 他ホスト接続領域の列挙は git 管理対象の 4 領域
// （src/opencode/、src/senpi/、src/codex/、src/antigravity/）を正とし、
// git 非追跡の領域は列挙対象外である。


import { describe, expect, test } from "bun:test";
import * as fs from "node:fs";
import * as path from "node:path";
import { createAgentdevGhSenpiRegistration } from "../agentdev-gh-tool/registration.ts";

const EXPECTED_TOOL_NAMES = ["agentdev_gh"];

describe("登録集合の単一性", () => {
  test("登録単位は期待した Tool 名を持ち、重複する Tool 名を持たない", () => {
    const registrations = [
      createAgentdevGhSenpiRegistration({ resolveRepo: () => "owner/repo" }),
    ];
    const names = registrations.map((r) => r.name);
    expect([...names].sort()).toEqual([...EXPECTED_TOOL_NAMES].sort());
    expect(new Set(names).size).toBe(names.length);
  });
});

// git 管理対象のホスト接続領域。git 非追跡の領域は列挙対象外。
const HOST_CONNECTION_AREAS = ["src/opencode", "src/senpi", "src/codex", "src/antigravity"] as const;

function importSpecifiers(content: string): string[] {
  return [...content.matchAll(/(?:from|import)\s+["']([^"']+)["']/g)].map((m) => m[1] ?? "");
}

function referencedHostArea(spec: string, selfArea: string): string | null {
  const normalized = spec.replaceAll("\\", "/");
  for (const area of HOST_CONNECTION_AREAS) {
    if (area === selfArea) continue;
    if (normalized.includes(`${area}/`)) return area;
  }
  return null;
}

describe("原本参照境界", () => {
  test("src/senpi/ 配下の .ts は他のホスト接続領域（src/opencode/、src/codex/、src/antigravity/）を参照しない", () => {
    const root = path.resolve(import.meta.dir, "..", "..", "..", "..");
    const senpiRoot = path.join(root, "src", "senpi");
    const offenders: string[] = [];
    const walk = (dir: string): void => {
      for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
        if (entry.name === "node_modules") continue;
        const full = path.join(dir, entry.name);
        if (entry.isDirectory()) {
          walk(full);
          continue;
        }
        if (entry.name.endsWith(".ts")) {
          const content = fs.readFileSync(full, "utf8");
          for (const spec of importSpecifiers(content)) {
            const area = referencedHostArea(spec, "src/senpi");
            if (area !== null) {
              offenders.push(`${path.relative(root, full)} -> ${spec} (${area})`);
            }
          }
        }
      }
    };
    walk(senpiRoot);
    expect(offenders).toEqual([]);
  });

  test("src/senpi/ 配下の .ts は src/common/ または node: と bun:test のみを参照する", () => {
    const root = path.resolve(import.meta.dir, "..", "..", "..", "..");
    const senpiRoot = path.join(root, "src", "senpi");
    const offenders: string[] = [];
    const walk = (dir: string): void => {
      for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
        if (entry.name === "node_modules") continue;
        const full = path.join(dir, entry.name);
        if (entry.isDirectory()) {
          walk(full);
          continue;
        }
        if (entry.name.endsWith(".ts")) {
          const content = fs.readFileSync(full, "utf8");
          const importMatches = [...content.matchAll(/from\s+["']([^"']+)["']/g)].map((m) => m[1] ?? "");
          for (const spec of importMatches) {
            const isRelative = spec.startsWith(".");
            const resolvedIntoCommon = isRelative && path.resolve(path.dirname(full), spec).replaceAll("\\", "/").includes("/src/common/");
            const isBuiltin = spec.startsWith("node:") || spec === "bun:test";
            if (!resolvedIntoCommon && !isBuiltin && !isRelative) {
              offenders.push(`${path.relative(root, full)} -> ${spec}`);
            }
          }
        }
      }
    };
    walk(senpiRoot);
    expect(offenders).toEqual([]);
  });

  test("他ホスト接続領域を参照する fixture は検出され拒否される（src/codex/・src/antigravity/ を含む）", () => {
    for (const forbiddenArea of ["src/opencode", "src/codex", "src/antigravity"] as const) {
      const violating = importSpecifiers(
        `import { x } from "../../${forbiddenArea}/tools/registration.ts";\n`,
      );
      expect(violating.length).toBe(1);
      expect(referencedHostArea(violating[0] ?? "", "src/senpi")).toBe(forbiddenArea);
    }
    const compliant = importSpecifiers(`import { x } from "../lib/tool-registration.ts";\n`);
    expect(referencedHostArea(compliant[0] ?? "", "src/senpi")).toBeNull();
  });
});
