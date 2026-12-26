// Area-unit consistency test across the three area-table implementations:
//   1. the installer's placement enumeration (scripts/install.ps1)
//   2. the checker's scan enumeration (trusted-distribution-gate/
//      distribution-boundary-fs.ts, collectTargets)
//   3. the pre-release audit expectation (trusted-distribution-gate/
//      manifest.ts: source target prefixes, bootstrap paths, and the
//      placement mapping)
//
// The area rows are read from the distribution boundary Design's area
// table ("配布テキスト成果物の対象モデル" section) at test time — the rows
// are never copied into this file. If the table cannot be read, every
// test in this file fails.
//
// The three implementations are observed through the descriptions they
// declare (their enumeration records), never by enumerating their
// populations: no filesystem walk, no function execution, no derivation
// of file lists from any of the three.
//
// Each coverage rule matches the record unit of the observed enumeration
// (installer: a `$targets.Add` placement record line; checker: quoted
// string literals of its enumeration tables; manifest: elements of
// its expectation arrays). A description that merely contains the area's
// word never satisfies a row on its own — this detection strength is fixed
// by the synthetic-text test inside this file.
//
// Public-entry rows are compared against the checker's scan enumeration
// and the manifest only (the installer places nothing for that row).
//
// On failure, every message points to the Design section.

import { beforeAll, describe, expect, test } from "bun:test";
import * as fs from "fs";
import * as path from "path";

const REPO_ROOT = path.resolve(__dirname, "..", "..", "..");
const DESIGN_REL = "docs/designs/integrity/distribution-boundary.md";
const INSTALL_PS1_REL = "scripts/install.ps1";
const CHECKER_FS_REL =
  "src/common/skills/repo-agentdev-integrity/trusted-distribution-gate/distribution-boundary-fs.ts";
const MANIFEST_REL =
  "src/common/skills/repo-agentdev-integrity/trusted-distribution-gate/manifest.ts";
const PROTECTED_REL =
  "src/common/skills/repo-agentdev-integrity/trusted-distribution-gate/protected-paths.ts";
const SECTION_HEADING = "配布テキスト成果物の対象モデル";
const DESIGN_HINT = `配布依存境界 Design「${SECTION_HEADING}」節 (docs/designs/integrity/distribution-boundary.md) を確認すること`;
const EXPECTED_HEADER = ["原本の領域", "導入形態別の配置先", "検査対象"];
const INSTALL_ENUM_FUNCTIONS = [
  "Get-ConsumerJunctionTargets",
  "Get-AgentEntryJunctionTargets",
] as const;

interface PathRef {
  /** Area path core: trailing `/` and `*` stripped, no placeholders left. */
  core: string;
  /** True when the raw row path carried a trailing `*` (accepted-entry area). */
  wildcardLeaf: boolean;
}

interface AreaRow {
  label: string;
  originals: PathRef[];
  placements: PathRef[];
  isPublicEntry: boolean;
  isTarget: boolean;
}

function read(rel: string): string {
  return fs.readFileSync(path.join(REPO_ROOT, rel), "utf-8");
}

function normalizeSlashes(text: string): string {
  return text.replace(/\\/g, "/");
}

/** Strip PowerShell comments (`<# #>` blocks and `#` line comments). */
function stripPs1Comments(text: string): string {
  return text
    .replace(/<#[\s\S]*?#>/g, "")
    .split("\n")
    .map((l) => l.replace(/#.*/, ""))
    .join("\n");
}

/** Strip TypeScript comments (block and line). String literals in this
 * module carry no `//`, so a plain per-line cut is safe here. */
function stripTsComments(text: string): string {
  const noBlock = text.replace(/\/\*[\s\S]*?\*\//g, "");
  return noBlock
    .split("\n")
    .map((l) => {
      const i = l.indexOf("//");
      return i >= 0 ? l.slice(0, i) : l;
    })
    .join("\n");
}

/** Cut one top-level PowerShell function's body (up to the next `function`
 * line). Returns null when the function is absent. */
function extractPs1Function(text: string, name: string): string | null {
  const re = new RegExp(`^function ${name}\\b`, "m");
  const m = re.exec(text);
  if (m === null) return null;
  const rest = text.slice(m.index + m[0].length);
  const next = rest.search(/^function \w/m);
  return next < 0 ? rest : rest.slice(0, next);
}

function toPathRef(raw: string): PathRef {
  let p = raw.replace(/\/+$/, "");
  const wildcardLeaf = p.endsWith("*");
  if (wildcardLeaf) {
    p = p.slice(0, -1);
    if (p.includes("*")) {
      throw new Error(`領域表のパスに中間の * を含む形は未対応: ${raw}。${DESIGN_HINT}`);
    }
  }
  return { core: p, wildcardLeaf };
}

/** Backtick paths of one area-table cell. Pathlets without a slash inherit
 * the parent directory of the previous full path (the table's shorthand for
 * sibling entries). */
function extractBacktickPathStrings(cell: string): string[] {
  const raws = [...cell.matchAll(/`([^`]+)`/g)].map((m) => m[1]!);
  const full: string[] = [];
  for (const r of raws) {
    if (r.includes("/")) {
      full.push(r);
      continue;
    }
    const prev = full[full.length - 1];
    if (prev === undefined || !prev.includes("/")) {
      throw new Error(`領域表の省略記法パスを解決できない: ${r}。${DESIGN_HINT}`);
    }
    full.push(prev.slice(0, prev.lastIndexOf("/") + 1) + r);
  }
  return full;
}

/** Original-area paths of a row: only src/ and scripts/ paths count (the
 * table also cites sub-structures like local implementations, which are not
 * original areas of their own row). */
function extractOriginals(cell: string): PathRef[] {
  return extractBacktickPathStrings(cell)
    .filter((p) => p.startsWith("src/") || p.startsWith("scripts/"))
    .map(toPathRef);
}

/** Placement paths of a row: only dot-prefixed roots (.opencode, .agents)
 * count. Placeholders (`<…>`) are expanded with the row's src/<host>
 * originals. */
function extractPlacements(cell: string, originals: PathRef[]): PathRef[] {
  const out: PathRef[] = [];
  for (const raw of extractBacktickPathStrings(cell)) {
    if (!raw.startsWith(".")) continue;
    const ph = raw.match(/<[^>]+>/);
    if (ph === null) {
      out.push(toPathRef(raw));
      continue;
    }
    const hosts = originals
      .filter((o) => /^src\/[^/]+$/.test(o.core))
      .map((o) => o.core.split("/")[1]!);
    if (hosts.length === 0) {
      throw new Error(`配置先のプレースホルダ (${ph[0]}) を展開する原本が行にない。${DESIGN_HINT}`);
    }
    for (const h of hosts) out.push(toPathRef(raw.replace(/<[^>]+>/, h)));
  }
  return out;
}

/** Parse the area table of the Design section. Throws (fail-closed) when the
 * table cannot be read. */
function parseAreaTable(designText: string): AreaRow[] {
  const lines = designText.split("\n");
  const headingIdx = lines.findIndex((l) => l.trim() === `## ${SECTION_HEADING}`);
  if (headingIdx < 0) {
    throw new Error(`領域表の節見出し (## ${SECTION_HEADING}) が見つからない。${DESIGN_HINT}`);
  }
  const sectionLines: string[] = [];
  for (let i = headingIdx + 1; i < lines.length; i++) {
    if (lines[i]!.startsWith("## ")) break;
    sectionLines.push(lines[i]!);
  }
  const tableLines = sectionLines.filter((l) => l.trimStart().startsWith("|"));
  if (tableLines.length < 3) {
    throw new Error(`領域表の行が読めない (テーブル行数 ${tableLines.length})。${DESIGN_HINT}`);
  }
  const splitCells = (l: string): string[] =>
    l.trim().replace(/^\|/, "").replace(/\|$/, "").split("|").map((c) => c.trim());
  const header = splitCells(tableLines[0]!);
  if (
    header.length !== EXPECTED_HEADER.length ||
    header.some((h, i) => h !== EXPECTED_HEADER[i])
  ) {
    throw new Error(`領域表のヘッダ (${EXPECTED_HEADER.join(", ")}) と不一致: ${header.join(", ")}。${DESIGN_HINT}`);
  }
  if (!splitCells(tableLines[1]!).every((c) => /^-{3,}$/.test(c))) {
    throw new Error(`領域表のヘッダ区切り行が不正。${DESIGN_HINT}`);
  }
  const rows: AreaRow[] = [];
  for (const tl of tableLines.slice(2)) {
    const cells = splitCells(tl);
    if (cells.length !== 3) {
      throw new Error(`領域表のデータ行のセル数が 3 でない。${DESIGN_HINT}`);
    }
    const [originalCell, placementCell, targetCell] = cells;
    const isPublicEntry = originalCell.startsWith("公開入口");
    const isTarget = targetCell.startsWith("対象") && !targetCell.startsWith("対象外");
    const originals = extractOriginals(originalCell);
    if (isTarget && originals.length === 0) {
      throw new Error(`検査対象の行に原本パスが読めない: ${originalCell}。${DESIGN_HINT}`);
    }
    // The public-entry row places nothing — its placement cell cites the
    // runtime version marker, not a placement.
    const placements = isPublicEntry ? [] : extractPlacements(placementCell, originals);
    rows.push({
      label: originalCell.split("`")[0]!.trim(),
      originals,
      placements,
      isPublicEntry,
      isTarget,
    });
  }
  if (rows.length === 0) {
    throw new Error(`領域表のデータ行が 0 行。${DESIGN_HINT}`);
  }
  return rows;
}

function extractConstStringArray(text: string, constName: string): string[] | null {
  const re = new RegExp(
    `(?:export )?const ${constName}\\s*(?::\\s*readonly string\\[\\])?\\s*=\\s*\\[([\\s\\S]*?)\\n\\];`,
    "m",
  );
  const m = re.exec(text);
  if (m === null) return null;
  return [...m[1]!.matchAll(/"([^"]+)"/g)].map((x) => x[1]!);
}

function extractLinkPairs(text: string): Array<[string, string]> | null {
  const m = /const RUNTIME_LINK_PREFIXES[^\n]*\n([\s\S]*?)\n\];/.exec(text);
  if (m === null) return null;
  const pairs: Array<[string, string]> = [];
  for (const pm of m[1]!.matchAll(/\[\s*"([^"]+)"\s*,\s*"([^"]+)"\s*\]/g)) {
    pairs.push([pm[1]!, pm[2]!]);
  }
  return pairs;
}

// ---------------------------------------------------------------------------
// Observation helpers (description-level, no population derivation)
// ---------------------------------------------------------------------------

function parentOf(core: string): string {
  const segs = core.split("/");
  return segs.slice(0, -1).join("/");
}

function leafCore(core: string): string {
  return core.split("/").slice(-1)[0]!;
}

function covers(areaCore: string, declaredCore: string): boolean {
  return (
    areaCore === declaredCore ||
    areaCore.startsWith(declaredCore + "/") ||
    declaredCore.startsWith(areaCore + "/")
  );
}

function expectTrue(actual: boolean, message: string): void {
  expect(actual, message).toBe(true);
}

// ---------------------------------------------------------------------------
// Shared observations
// ---------------------------------------------------------------------------

let areaRows: AreaRow[];
let installEnumText: string;
let installRecordText: string;
let checkerCodeText: string;
let manifestRuntimePrefixes: string[];
let manifestBootstrapPaths: string[];
let manifestLinkPairs: Array<[string, string]>;
let protectedText: string;

beforeAll(() => {
  const designText = read(DESIGN_REL);
  areaRows = parseAreaTable(designText);

  const installText = read(INSTALL_PS1_REL);
  const bodies = INSTALL_ENUM_FUNCTIONS.map((name) => {
    const body = extractPs1Function(installText, name);
    if (body === null) {
      throw new Error(`installer の配置列挙関数 (${name}) が読めない。${DESIGN_HINT}`);
    }
    return body;
  });
  installEnumText = normalizeSlashes(stripPs1Comments(bodies.join("\n")));
  installRecordText = normalizeSlashes(
    stripPs1Comments(bodies.join("\n"))
      .split("\n")
      .filter((l) => l.includes("$targets.Add"))
      .join("\n"),
  );

  checkerCodeText = stripTsComments(read(CHECKER_FS_REL));

  const manifestText = read(MANIFEST_REL);
  const runtimePrefixes = extractConstStringArray(manifestText, "RUNTIME_PREFIXES");
  const bootstrapPaths = extractConstStringArray(manifestText, "BOOTSTRAP_PATHS");
  const linkPairs = extractLinkPairs(manifestText);
  if (
    runtimePrefixes === null || runtimePrefixes.length === 0 ||
    bootstrapPaths === null || bootstrapPaths.length === 0 ||
    linkPairs === null || linkPairs.length === 0
  ) {
    throw new Error(`manifest の監査期待値 (RUNTIME_PREFIXES / BOOTSTRAP_PATHS / RUNTIME_LINK_PREFIXES) が読めない。${DESIGN_HINT}`);
  }
  manifestRuntimePrefixes = runtimePrefixes;
  manifestBootstrapPaths = bootstrapPaths;
  manifestLinkPairs = linkPairs;

  protectedText = read(PROTECTED_REL);
});

// ---------------------------------------------------------------------------
// Coverage judgments
// ---------------------------------------------------------------------------

function checkerHasQuotedRecord(text: string, record: string): boolean {
  return text.includes(`"${record}"`);
}

/** The checker's enumeration records are the quoted string literals of its
 * enumeration tables (area paths, link placement paths, accepted-entry
 * parents and prefixes). A quoted-record unit keeps a bare description that
 * merely contains the same path text from satisfying a row. */
function checkerCoversAreaIn(text: string, d: PathRef): boolean {
  if (d.wildcardLeaf) {
    return (
      checkerHasQuotedRecord(text, parentOf(d.core)) &&
      checkerHasQuotedRecord(text, leafCore(d.core))
    );
  }
  return checkerHasQuotedRecord(text, d.core);
}

function checkerCoversArea(d: PathRef): boolean {
  return checkerCoversAreaIn(checkerCodeText, d);
}

function checkerCoversPlacement(p: PathRef): boolean {
  return checkerCoversAreaIn(checkerCodeText, p);
}

/** The manifest's audit expectations are already read as array-literal
 * elements; coverage is a segment-boundary prefix relation, so unrelated
 * descriptions containing the area's word cannot satisfy a row. */
function manifestCoversAreaIn(prefixes: readonly string[], d: PathRef): boolean {
  return prefixes.some((p) => covers(d.core, p.replace(/\/+$/, "")));
}

function manifestCoversArea(row: AreaRow, d: PathRef): boolean {
  if (row.isPublicEntry) return manifestBootstrapPaths.includes(d.core);
  return manifestCoversAreaIn(manifestRuntimePrefixes, d);
}

function manifestCoversPlacement(row: AreaRow, d: PathRef): boolean {
  return manifestLinkPairs.some(([src, link]) => {
    const srcCore = src.replace(/\/+$/, "");
    const linkCore = link.replace(/\/+$/, "");
    return covers(d.core, srcCore) && row.placements.some((p) => covers(p.core, linkCore));
  });
}

/** The installer records consumer-root-relative placement targets, not
 * table placements: the leading `.` segment (the consumer root) is not part
 * of the installer's record space. */
function stripConsumerRoot(core: string): string {
  return core.replace(/^\.(?:opencode|agents)\//, "");
}

/** The installer places src/common subtrees under the whole-tree connection
 * whose single enumeration record is `agents:agentdev/common`; it never
 * enumerates those subtrees individually. */
const WHOLE_TREE_CONNECTION_RECORD = "agents:agentdev/common";

/** The installer's enumeration record units, judged on the `$targets.Add`
 * record lines (records) with the full function bodies (full) for the
 * accepted-leaf filter: the whole-tree connection record, the host
 * connection records (`agents:agentdev/<host>`), static target records (the
 * full joined target path), and dynamic accepted-entry records (the
 * parent-joined target plus the accepted leaf filter pattern). Source-path
 * descriptions like `Join-Path ... 'commands\agentdev'` are not placement
 * records and never satisfy a row on their own. */
function installerCoversPlacementIn(records: string, full: string, p: PathRef): boolean {
  if (p.core.startsWith(".agents/agentdev/common/")) {
    return records.includes(WHOLE_TREE_CONNECTION_RECORD);
  }
  if (p.wildcardLeaf) {
    const parentJoined = stripConsumerRoot(parentOf(p.core)) + "/";
    return records.includes(parentJoined) && full.includes(`'${leafCore(p.core)}*'`);
  }
  const hostConnection = /^\.agents\/agentdev\/([^/]+)$/.exec(p.core);
  if (hostConnection !== null) {
    return records.includes(`agents:agentdev/${hostConnection[1]}`);
  }
  return records.includes(stripConsumerRoot(p.core));
}

function installerCoversPlacement(p: PathRef): boolean {
  return installerCoversPlacementIn(installRecordText, installEnumText, p);
}

/** The installer records placements, not original areas: a row's area is
 * covered when every placement the row declares has an enumeration record. */
function installerCoversRow(records: string, full: string, row: AreaRow): boolean {
  return row.placements.every((p) => installerCoversPlacementIn(records, full, p));
}

// ---------------------------------------------------------------------------
// Tests
// ---------------------------------------------------------------------------

describe("distribution area consistency / area table (installer / checker / manifest)", () => {
  test("領域表を読めている (検査対象行・公開入口行・対象外行)", () => {
    const targets = areaRows.filter((r) => r.isTarget);
    expect(targets.length, `検査対象の行が 0 行。${DESIGN_HINT}`).toBeGreaterThan(0);
    expect(
      targets.some((r) => r.isPublicEntry),
      `公開入口の行が検査対象として読めない。${DESIGN_HINT}`,
    ).toBe(true);
    expect(
      areaRows.some((r) => !r.isTarget),
      `対象外の行が読めない (表の対象/対象外の区別が崩れている可能性)。${DESIGN_HINT}`,
    ).toBe(true);
    for (const row of targets) {
      if (!row.isPublicEntry) {
        expect(
          row.placements.length,
          `行「${row.label}」の配置先が読めない。${DESIGN_HINT}`,
        ).toBeGreaterThan(0);
      }
    }
  });

  test("checker の走査列挙が検査対象の各行の領域を含む", () => {
    for (const row of areaRows.filter((r) => r.isTarget)) {
      for (const d of row.originals) {
        expectTrue(
          checkerCoversArea(d),
          `checker の走査列挙が行「${row.label}」の原本領域 (${d.core}) を含まない。${DESIGN_HINT}`,
        );
      }
    }
  });

  test("manifest の監査期待値が検査対象の各行の領域を含む (source の対象の prefix と公開入口)", () => {
    for (const row of areaRows.filter((r) => r.isTarget)) {
      for (const d of row.originals) {
        expectTrue(
          manifestCoversArea(row, d),
          `manifest の監査期待値が行「${row.label}」の原本領域 (${d.core}) を含まない。${DESIGN_HINT}`,
        );
      }
    }
  });

  test("installer の配置列挙が検査対象の各行の領域を含む (公開入口の行は配置しないため比較しない)", () => {
    for (const row of areaRows.filter((r) => r.isTarget && !r.isPublicEntry)) {
      const areaCores = row.originals.map((d) => d.core).join(", ");
      expectTrue(
        installerCoversRow(installRecordText, installEnumText, row),
        `installer の配置列挙が行「${row.label}」の領域 (${areaCores}) に対応する配置列挙の記録を含まない。${DESIGN_HINT}`,
      );
    }
  });

  test("checker の link 走査列挙が各行の配置先を含む", () => {
    for (const row of areaRows.filter((r) => r.isTarget && !r.isPublicEntry)) {
      for (const p of row.placements) {
        expectTrue(
          checkerCoversPlacement(p),
          `checker の link 走査列挙が行「${row.label}」の配置先 (${p.core}) を含まない。${DESIGN_HINT}`,
        );
      }
    }
  });

  test("installer の配置列挙が各行の配置先を含む", () => {
    for (const row of areaRows.filter((r) => r.isTarget && !r.isPublicEntry)) {
      for (const p of row.placements) {
        expectTrue(
          installerCoversPlacement(p),
          `installer の配置列挙が行「${row.label}」の配置先 (${p.core}) を含まない。${DESIGN_HINT}`,
        );
      }
    }
  });

  test("manifest の配置写像が各行の領域と配置先の対応を含む (配置先の選択形態ごとの集合一致は要求しない)", () => {
    for (const row of areaRows.filter((r) => r.isTarget && !r.isPublicEntry)) {
      for (const d of row.originals) {
        expectTrue(
          manifestCoversPlacement(row, d),
          `manifest の配置写像が行「${row.label}」の領域 (${d.core}) と配置先の対応を含まない。${DESIGN_HINT}`,
        );
      }
    }
  });

  test("3 つの実装は互いを import しない", () => {
    for (const imp of checkerCodeText.match(/^import[^\n]*$/gm) ?? []) {
      expectTrue(
        !imp.includes("manifest.ts") && !imp.includes("install.ps1"),
        `checker が他の実装を import している: ${imp}。${DESIGN_HINT}`,
      );
    }
    const manifestImports = read(MANIFEST_REL).match(/^import[^\n]*$/gm) ?? [];
    for (const imp of manifestImports) {
      expectTrue(
        !imp.includes("distribution-boundary-fs.ts") && !imp.includes("install.ps1"),
        `manifest が他の実装を import している: ${imp}。${DESIGN_HINT}`,
      );
    }
    expectTrue(
      !installEnumText.includes("distribution-boundary-fs.ts") &&
        !installEnumText.includes("manifest.ts"),
      `installer の配置列挙が他の実装のモジュールを参照している。${DESIGN_HINT}`,
    );
  });

  test("無関係の記述に領域の語があるだけの合成テキストでは含むと判定されない (3 実装の一致規則の検出力)", () => {
    // Synthetic area names, not real rows of the Design table: the fake area
    // is absent from every enumeration while unrelated descriptions still
    // contain the area's word.
    const fakeArea: PathRef = { core: "src/fake-host-x", wildcardLeaf: false };
    const fakePlacement: PathRef = {
      core: ".agents/agentdev/fake-host-x",
      wildcardLeaf: false,
    };

    const installFakeRecords = [
      "if ($SelectedHosts -contains 'fake-host-x') { Write-Host 'fake-host-x' }",
    ].join("\n");
    const installFakeFull = [
      "if ($SelectedHosts -contains 'fake-host-x') { Write-Host 'fake-host-x' }",
      "$cmdSource = Join-Path $CommonSourceDir 'fake-host-x'",
      "agents:agentdev/common",
    ].join("\n");
    expectTrue(
      !installerCoversPlacementIn(installFakeRecords, installFakeFull, fakePlacement),
      `installer の一致規則が、領域の語を含む無関係の記述を配置記録と誤判定した。${DESIGN_HINT}`,
    );
    expectTrue(
      installerCoversPlacementIn(
        "$targets.Add('agents:agentdev/fake-host-x')",
        "$targets.Add('agents:agentdev/fake-host-x')",
        fakePlacement,
      ),
      `installer の一致規則が、配置記録の結合記述を検出できない。${DESIGN_HINT}`,
    );

    const checkerFakeText = [
      'const UNRELATED = "src/fake-host-x-note";',
      'const AREA_ID = "fake-host-x";',
    ].join("\n");
    expectTrue(
      !checkerCoversAreaIn(checkerFakeText, fakeArea),
      `checker の一致規則が、領域の語を含む無関係の記述を走査列挙の記述と誤判定した。${DESIGN_HINT}`,
    );
    expectTrue(
      checkerCoversAreaIn('const CONNECTION_DIRS = ["src/fake-host-x"];', fakeArea),
      `checker の一致規則が、走査列挙の記述を検出できない。${DESIGN_HINT}`,
    );

    const manifestFakePrefixes = ["src/fake-host-x-note/"];
    expectTrue(
      !manifestCoversAreaIn(manifestFakePrefixes, fakeArea),
      `manifest の一致規則が、領域の語を含む無関係の要素を監査期待値と誤判定した。${DESIGN_HINT}`,
    );
    expectTrue(
      manifestCoversAreaIn(["src/fake-host-x/"], fakeArea),
      `manifest の一致規則が、監査期待値の要素を検出できない。${DESIGN_HINT}`,
    );
  });

  test("この試験は trust root の保護対象に含まれない", () => {
    const testFileName = path.basename(__filename);
    expectTrue(
      !protectedText.includes(testFileName),
      `trust root の保護対象 (protected-paths.ts) がこの試験 (${testFileName}) を含む。`,
    );
    const m = /TRUST_ROOT_DIR_REL\s*=\s*\n?\s*"([^"]+)"/.exec(protectedText);
    expectTrue(m !== null, `trust root の対象ディレクトリ定義が読めない。`);
    if (m !== null) {
      expectTrue(
        !m[1]!.includes("scripts/self/release"),
        `trust root の対象ディレクトリ (${m[1]}) がこの試験の配置領域を含む。`,
      );
    }
  });
});
