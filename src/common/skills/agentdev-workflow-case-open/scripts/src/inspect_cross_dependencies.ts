//
// Case 投入時の横断依存検査の CLI 入口。
// case-open（STEP-5 冪等確認）と case-ready（トレーサビリティ完全性ゲート）の両 workflow skill から
// 共有される単一実装（比較ロジックは lib/cross_dependency_engine.ts）。
//
// 入力: `--input` に検査入力 JSON ファイル、`--root` に共有領域ファイル相対パスの
// 解決基準ディレクトリ（省略時は cwd）。入力 JSON の構成は lib/cross_dependency_types.ts
// （検出源、未クローズ Case 群の宣言、共有領域定義を呼出側が収集した値）。
// 出力: stdout に報告 JSON。警告の有無にかかわらず検査成立時は終了コード 0
// （警告はエラーではなくゲート遷移判定に影響しない）。引数・入力の形式エラーは 1。

import * as fs from "node:fs";
import * as path from "node:path";
import type {
  CrossDependencyInspectionInput,
  CrossDependencyInspectionReport,
  DirectoryEntry,
  DirectoryLister,
  SharedAreaKind,
} from "../lib/cross_dependency_types.ts";
import {
  expandDirectoryElement,
  normalizeDirectoryElement,
  resolvePathArgument,
} from "../lib/cross_dependency_types.ts";
import { inspectCrossDependencies } from "../lib/cross_dependency_engine.ts";

const SHARED_AREA_KINDS: readonly SharedAreaKind[] = [
  "req-row-list",
  "adf-covers-declarations",
  "req-row-mentions",
];

const USAGE = `usage: bun .agents/skills/agentdev-workflow-case-open/scripts/src/inspect_cross_dependencies.ts --input <input.json> [--root <dir>]
  --input  検査入力 JSON（検出源、未クローズ Case 群の宣言、共有領域定義）
  --root   共有領域ファイル相対パスの解決基準ディレクトリ（省略時 cwd）`;

function fail(message: string): never {
  process.stderr.write(`error: ${message}\n`);
  process.exit(1);
}

function parseArgs(argv: readonly string[]): { input: string; root: string } {
  let input: string | null = null;
  let root = process.cwd();
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === "--input" && argv[i + 1] !== undefined) {
      input = argv[++i] ?? null;
    } else if (arg === "--root" && argv[i + 1] !== undefined) {
      root = argv[++i] as string;
    } else if (arg === "--help" || arg === "-h") {
      process.stdout.write(`${USAGE}\n`);
      process.exit(0);
    } else {
      fail(`unknown argument: ${arg}\n${USAGE}`);
    }
  }
  if (input === null) fail(`--input is required\n${USAGE}`);
  return { input, root };
}

function validateInput(value: unknown): CrossDependencyInspectionInput {
  if (typeof value !== "object" || value === null) fail("input must be a JSON object");
  const v = value as Record<string, unknown>;
  if (v.mode !== "case-open" && v.mode !== "case-ready") {
    fail('mode must be "case-open" or "case-ready"');
  }
  if (typeof v.current_case !== "object" || v.current_case === null) {
    fail("current_case is required");
  }
  if (!Array.isArray(v.unclosed_cases)) fail("unclosed_cases must be an array");
  // shared_areas 自体の欠落は case-open モードでは正当な省略であり、
  // 存在する場合のみ要素ごとの形式検証を行う（「共有領域なし」は空配列で正当）。
  if (v.shared_areas !== undefined) {
    if (!Array.isArray(v.shared_areas)) fail("shared_areas must be an array");
    v.shared_areas.forEach((area, index) => {
      if (typeof area !== "object" || area === null) {
        fail(`shared_areas[${index}] must be an object`);
      }
      const a = area as Record<string, unknown>;
      if (typeof a.area_id !== "string" || a.area_id === "") {
        fail(`shared_areas[${index}] area_id is required (string)`);
      }
      if (typeof a.kind !== "string" || !SHARED_AREA_KINDS.includes(a.kind as SharedAreaKind)) {
        fail(
          `shared_areas[${index}] kind must be one of: ${SHARED_AREA_KINDS.join(", ")}`,
        );
      }
      if (!Array.isArray(a.file_paths)) {
        fail(`shared_areas[${index}] file_paths is required (array of strings)`);
      }
      if (a.file_paths.length === 0) {
        fail(`shared_areas[${index}] file_paths must not be empty`);
      }
      if (a.file_paths.some((p) => typeof p !== "string")) {
        fail(`shared_areas[${index}] file_paths must contain strings only`);
      }
    });
  }
  return value as CrossDependencyInspectionInput;
}

/** CLI の fs 読取によるディレクトリ一覧の取得（symlink と正規ファイル以外は除外対象）。 */
function fsDirectoryLister(rootDir: string): DirectoryLister {
  return (dirRel) =>
    fs.readdirSync(path.resolve(rootDir, dirRel), { withFileTypes: true }).map(
      (entry): DirectoryEntry => ({
        name: entry.name,
        type: entry.isSymbolicLink()
          ? "symlink"
          : entry.isDirectory()
            ? "directory"
            : entry.isFile()
              ? "file"
              : "symlink",
      }),
    );
}

/**
 * engine へ渡す前に shared_areas 各要素の file_paths のディレクトリ要素を
 * 配下の正規ファイル（再帰、symlink を除く、--root 基準の相対 posix 形式、昇順）
 * へ展開する。ファイル要素はそのまま保持する。ディレクトリ要素が正規ファイル
 * 0 件の場合は要素ごとの 0 件判定として形式エラー（終了コード 1）で検査を
 * 開始せず拒否する。
 */
function expandSharedAreaFilePaths(
  input: CrossDependencyInspectionInput,
  rootDir: string,
): CrossDependencyInspectionInput {
  if (input.shared_areas === undefined) return input;
  const lister = fsDirectoryLister(rootDir);
  const shared_areas = input.shared_areas.map((area) => {
    const paths: string[] = [];
    for (const element of area.file_paths) {
      const dir = normalizeDirectoryElement(element);
      let isDirectory = false;
      try {
        isDirectory = fs.statSync(path.resolve(rootDir, dir)).isDirectory();
      } catch {
        // 実在しない要素はファイル要素として保持し、engine の読取で
        // 従来どおり detection_unavailable として報告させる（形式エラーにしない）。
        isDirectory = false;
      }
      if (!isDirectory) {
        paths.push(element);
        continue;
      }
      const files = expandDirectoryElement(dir, lister);
      if (files.length === 0) {
        fail(
          `shared_areas '${area.area_id}' directory element has no regular files: ${dir}`,
        );
      }
      paths.push(...files);
    }
    return { ...area, file_paths: paths };
  });
  return { ...input, shared_areas };
}

function main(): void {
  const { input, root } = parseArgs(process.argv.slice(2));
  // 環境形式の検出・正規化。正規化不能な形式は形式エラーで報告し検査不能のまま通過させない。
  const resolvedRoot = resolvePathArgument(root, process.platform);
  if (!resolvedRoot.ok) fail(`--root ${resolvedRoot.reason}`);
  let raw: string;
  try {
    raw = fs.readFileSync(input, "utf-8");
  } catch (error) {
    fail(`cannot read input file: ${input} (${String(error)})`);
  }
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch (error) {
    fail(`input is not valid JSON: ${String(error)}`);
  }
  const inspected = inspectCrossDependencies(
    expandSharedAreaFilePaths(validateInput(parsed), resolvedRoot.value),
    (relative) => fs.readFileSync(path.resolve(resolvedRoot.value, relative), "utf-8"),
  );
  const report: CrossDependencyInspectionReport = inspected;
  process.stdout.write(`${JSON.stringify(report, null, 2)}\n`);
}

main();
