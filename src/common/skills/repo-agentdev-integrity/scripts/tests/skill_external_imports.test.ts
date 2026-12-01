// repo-agentdev-integrity スキルの import 境界契約検証。
// copy 投影（.opencode/skills/repo-agentdev-integrity/）は agentdev-* スキルを
// 配下に配置できないため、スキルルート外へ解決する相対 import は投影側の実行時に
// 解決不能になる。本試験はスキルルート直下の全 production .ts を対象に、相対
// import/export 指定子が (1) 実在ファイルへ解決し (2) スキルルート内に留まることを
// 検査する。エントリポイントからの読み込み範囲への到達可能歩道ではなく superset
// 検査を採用する。投影は production 全ファイルのバイト一致を強制するため、現在の
// 読み込み範囲外のファイルも import 追加時に投影実行を破壊し得る。
// テスト実行 cwd はリポジトリルートを前提とする。

import { test, expect } from "bun:test";
import * as fs from "node:fs";
import * as path from "node:path";
import { globWalkRel } from "../../lib/glob_walk.ts";

const SKILL_ROOT = path.resolve(
  process.cwd(),
  "src",
  "common",
  "skills",
  "repo-agentdev-integrity",
);

// 静的 import / re-export（from）と動的 import()・副作用 import の相対指定子を抽出する。
// bun: / node: / パッケージ名など非相対指定子は対象外。
const RELATIVE_SPECIFIER_RE = /(?:\bfrom\s+|\bimport\s*\(?\s*)["'](\.\.?\/[^"']+)["']/g;

function isProductionTs(relFile: string): boolean {
  if (relFile.endsWith(".test.ts")) return false;
  const segments = relFile.split("/");
  return !segments.includes("tests") && !segments.includes("node_modules");
}

/** 存在しない・読めないパスは通常ファイルでないとして扱う（glob_walk と同一の判定）。 */
function isFileSync(candidate: string): boolean {
  try {
    return fs.statSync(candidate).isFile();
  } catch {
    return false;
  }
}

/** 指定子を importing ファイル基準で解決する。拡張子省略は .ts 補完を 1 段階のみ許す。 */
function resolveSpecifier(fromFileAbs: string, specifier: string): string | null {
  const direct = path.resolve(path.dirname(fromFileAbs), specifier);
  const candidates = direct.endsWith(".ts") ? [direct] : [direct, `${direct}.ts`];
  for (const candidate of candidates) {
    if (isFileSync(candidate)) return candidate;
  }
  return null;
}

test(": production .ts の相対 import/export 指定子はスキルルート内の実在ファイルに解決する", () => {
  const productionFiles = globWalkRel(SKILL_ROOT, {
    extensions: [".ts"],
    filesOnly: true,
    skipDirNames: ["node_modules"],
  }).filter(isProductionTs);
  expect(productionFiles.length).toBeGreaterThan(0);

  const offenders: string[] = [];
  for (const relFile of productionFiles) {
    const absFile = path.join(SKILL_ROOT, relFile);
    const content = fs.readFileSync(absFile, "utf-8");
    for (const match of content.matchAll(RELATIVE_SPECIFIER_RE)) {
      const specifier = match[1];
      if (specifier === undefined) continue;
      const resolved = resolveSpecifier(absFile, specifier);
      if (resolved === null) {
        offenders.push(`${relFile}: 相対指定子 "${specifier}" が実在ファイルに解決しない`);
        continue;
      }
      const relToRoot = path.relative(SKILL_ROOT, resolved);
      if (relToRoot.startsWith("..") || path.isAbsolute(relToRoot)) {
        offenders.push(`${relFile}: 相対指定子 "${specifier}" がスキルルート外 ("${relToRoot}") へ解決する`);
      }
    }
  }

  expect(offenders.join("\n")).toBe("");
});
