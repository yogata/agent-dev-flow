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

// 行頭から始まる静的 import 文（import/export ... from "..."）の指定子を抽出する。
// 文字列リテラル内の import 形の文字列（投影素材等）は import ではないため対象外とする。
function importSpecifiers(content: string): string[] {
  return [...content.matchAll(/^\s*(?:import|export)[^\n;]*?from\s+["']([^"']+)["']/gm)].map(
    (m) => m[1] ?? "",
  );
}

// import 指定子を fromFile の位置から解決した結果の配置領域の分類。
// 許容する分類は common（src/common へ解決）、self（自領域へ解決）、
// builtin（node: 組込みモジュール）、bun:test。それ以外は違反である。
export type ImportClass =
  | "common"
  | "self"
  | "other-host"
  | "outside"
  | "builtin"
  | "bun:test"
  | "bare";

// 指定子を fromFile の位置から解決し、root を基準とした配置領域で分類する。
// 指定子の文字列の一致ではなく、解決先の位置で判定する。root の外へ抜ける
// 相対指定子は outside とし、root 内の src/common/ 配下のみを common と分類する。
export function classifyImport(
  root: string,
  fromFile: string,
  spec: string,
  selfArea: string,
): ImportClass {
  if (spec === "bun:test") return "bun:test";
  if (spec.startsWith("node:")) return "builtin";
  if (!spec.startsWith(".")) return "bare";
  const normalizedRoot = root.replaceAll("\\", "/").replace(/\/$/, "");
  const resolved = path.resolve(path.dirname(fromFile), spec).replaceAll("\\", "/");
  if (!resolved.startsWith(`${normalizedRoot}/`)) return "outside";
  const rel = resolved.slice(normalizedRoot.length + 1);
  if (rel === "src/common" || rel.startsWith("src/common/")) return "common";
  for (const area of HOST_CONNECTION_AREAS) {
    if (rel === area || rel.startsWith(`${area}/`)) {
      return area === selfArea ? "self" : "other-host";
    }
  }
  return "outside";
}

describe("原本参照境界", () => {
  // area 配下の .ts を走査し、classes に該当する違反分類の import 一覧を返す。
  function collectClassifiedImports(root: string, area: string, classes: ImportClass[]): string[] {
    const offenders: string[] = [];
    const areaRoot = path.join(root, ...area.split("/"));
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
            const cls = classifyImport(root, full, spec, area);
            if (classes.includes(cls)) {
              offenders.push(`${path.relative(root, full)} -> ${spec} (${cls})`);
            }
          }
        }
      }
    };
    walk(areaRoot);
    return offenders;
  }

  test("src/senpi/ 配下の .ts は他のホスト接続領域（src/opencode/、src/codex/、src/antigravity/）を参照しない", () => {
    const root = path.resolve(import.meta.dir, "..", "..", "..", "..");
    expect(collectClassifiedImports(root, "src/senpi", ["other-host"])).toEqual([]);
  });

  test("src/senpi/ 配下の .ts は src/common、自領域、node: 組込みモジュール、bun:test のみを参照する", () => {
    const root = path.resolve(import.meta.dir, "..", "..", "..", "..");
    expect(collectClassifiedImports(root, "src/senpi", ["other-host", "outside", "bare"])).toEqual([]);
  });

  test("解決した配置領域で違反と許容を分類する（fixture）", () => {
    const root = path.resolve(import.meta.dir, "..", "..", "..", "..");
    const fixtureInSenpi = path.join(root, "src", "senpi", "fixture.ts");
    const fixtureInSenpiToolsTests = path.join(root, "src", "senpi", "tools", "tests", "fixture.ts");
    for (const forbiddenArea of ["src/opencode", "src/codex", "src/antigravity"] as const) {
      // fixture 文字列は実行時に組み立て、本ファイルの静的走査に import として混入させない。
      const fixtureSpec = `../../${forbiddenArea}/tools/registration.ts`;
      const fixtureSource = `import { x } from ${JSON.stringify(fixtureSpec)};\n`;
      const violating = importSpecifiers(fixtureSource);
      expect(violating.length).toBe(1);
      expect(
        classifyImport(root, fixtureInSenpi, violating[0] ?? "", "src/senpi"),
      ).toBe("other-host");
    }
    expect(
      classifyImport(root, fixtureInSenpiToolsTests, "../../../scripts/guide.ts", "src/senpi"),
    ).toBe("outside");
    expect(
      classifyImport(root, fixtureInSenpiToolsTests, "../../../../outside.ts", "src/senpi"),
    ).toBe("outside");
    expect(classifyImport(root, fixtureInSenpiToolsTests, "some-bare-package", "src/senpi")).toBe("bare");
    expect(
      classifyImport(root, fixtureInSenpiToolsTests, "../../../common/guards/detector.ts", "src/senpi"),
    ).toBe("common");
    expect(
      classifyImport(root, fixtureInSenpiToolsTests, "../agentdev-gh-tool/registration.ts", "src/senpi"),
    ).toBe("self");
    expect(classifyImport(root, fixtureInSenpiToolsTests, "node:fs", "src/senpi")).toBe("builtin");
    expect(classifyImport(root, fixtureInSenpiToolsTests, "bun:test", "src/senpi")).toBe("bun:test");
  });
});
