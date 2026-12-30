/**
 * case-ready 構成検証の Wave 割当決定的導出と最小性検査（純関数 + CLI 入口）。
 *
 * Epic 内の Wave 割当は、子 Issue 間の必須依存のみを辺とする意味的依存 DAG からの
 * 決定的導出とする。手順は正規のアルゴリズム手順をそのまま実装したものであり、
 * 新しい規則を作らない:
 *
 * 1. 各子 Issue の Wave 番号を、前提列 DAG における最長経路深さ（自身を始点とし
 *    前提辺を遡る経路の最大辺数）+ 1 として計算する。必須依存エッジを持たない
 *    子 Issue の深さは 0 であり Wave 1 に割り当てられる
 * 2. 同一深さの子 Issue を同一 Wave に割り当てる。依存エッジが存在しない子 Issue
 *    集合はすべて Wave 1 に割り当てられる（依存 0 件なら Wave 数 1）
 * 3. 依存サイクルを検出した場合は構成不備として停止する（Wave 割当を行わない）
 *
 * 最小性検査: 提案 Wave 割当が入力された場合、同一最長経路深さの子 Issue を別 Wave
 * へ割り当てる構成、および依存エッジ 0 件の集合を複数 Wave に割り当てる構成は、
 * 過剰な Wave 分割（最小性違反）として fail-closed で拒否する。
 *
 * 本モジュールは I/O を行わない（純関数）。CLI 入口は --input で入力 JSON ファイルを
 * 受け、報告 JSON を stdout へ出力する。成功 0 / fail-closed 1。副作用なし。
 */
import fs from "node:fs";
import path from "node:path";

const USAGE = `usage: bun .agents/skills/agentdev-workflow-case-ready/scripts/src/wave-minimality.ts --input <input.json>
  --input  入力 JSON（children〔子 Issue の識別子と必須依存（前提）の列挙〕、waves〔検査対象の提案 Wave 割当。省略時は導出のみ〕）`;

class WaveMinimalityInputError extends Error {}

/** 子 Issue 1件の入力（識別子と必須依存〔前提〕の列挙）。 */
export interface WaveMinimalityChildInput {
  /** 子 Issue の識別子（子 Issue 集合内で一意）。 */
  issue: string;
  /** 必須依存（前提）の子 Issue 識別子の列挙。必須依存のみが Wave 構成の辺になる。 */
  dependencies: readonly string[];
}

/** 検査対象の提案 Wave 割当 1件。 */
export interface WaveMinimalityProposalInput {
  /** 子 Issue の識別子。 */
  issue: string;
  /** 提案 Wave 番号（1 起点の整数）。 */
  wave: number;
}

/** script 入力（children 必須、waves 省略時は導出のみ）。 */
export interface WaveMinimalityInput {
  children: readonly WaveMinimalityChildInput[];
  /** 検査対象の提案 Wave 割当。省略時は導出のみを行う。 */
  waves?: readonly WaveMinimalityProposalInput[];
}

/** 導出 Wave 割当 1件（同一深さの集合）。 */
export interface DerivedWaveAssignment {
  /** Wave 番号（1 起点の連続整数）。 */
  wave: number;
  /** 割当対象の子 Issue 識別子（入力順）。 */
  issues: string[];
}

export type MinimalityViolationKind =
  /** 依存エッジ 0 件の集合が Wave 1 以外に割り当てられている（複数 Wave 化）。 */
  | "dependency-free-multi-wave"
  /** 同一最長経路深さの子 Issue が別 Wave に割り当てられている。 */
  | "same-depth-different-wave";

/** 最小性違反 1件。 */
export interface MinimalityViolation {
  kind: MinimalityViolationKind;
  /** 違反対象の子 Issue 識別子。 */
  issue: string;
  /** 導出された Wave 番号。 */
  derivedWave: number;
  /** 提案された Wave 番号。 */
  proposedWave: number;
}

/** 報告 JSON（ok false は構成不備〔failure〕または最小性違反〔violations〕を示す）。 */
export interface WaveMinimalityReport {
  /** 導出と検査が成立したか（fail-closed の合否）。 */
  ok: boolean;
  /** 構成不備の理由（依存サイクル・DAG 整合不成立・入力集合不整合等）。 */
  failure?: string;
  /** 導出 Wave 割当（wave 昇順・issues は入力順）。ok true のとき必須。 */
  derivedWaves?: readonly DerivedWaveAssignment[];
  /** 提案 Wave 割当に対する最小性違反。導出のみの呼出しと ok true では空配列。 */
  violations?: readonly MinimalityViolation[];
}

/**
 * 子 Issue 間の必須依存 DAG から Wave 割当を決定的に導出する。
 *
 * レベル剥し（依存先の深さが確定した子 Issue から順に深さを確定する）で最長経路
 * 深さを計算する。入力順に frontier を選ぶため結果は決定的である。
 * 構成不備（重複識別子・不明依存先・依存サイクル・空集合）では Wave 割当を行わず
 * ok false を返す。
 */
export function deriveWaveAssignment(
  children: readonly WaveMinimalityChildInput[],
): { ok: true; derivedWaves: readonly DerivedWaveAssignment[] } | { ok: false; failure: string } {
  if (children.length === 0) {
    return { ok: false, failure: "子 Issue が 1 件も指定されていない（構成検証の対象が存在しない）" };
  }
  const depsByIssue = new Map<string, readonly string[]>();
  for (const child of children) {
    if (depsByIssue.has(child.issue)) {
      return { ok: false, failure: `子 Issue の識別子が重複しているため構成不備として停止する: ${child.issue}` };
    }
    depsByIssue.set(child.issue, child.dependencies);
  }
  for (const child of children) {
    for (const dep of child.dependencies) {
      if (!depsByIssue.has(dep)) {
        return {
          ok: false,
          failure: `必須依存の相手が子 Issue 集合に存在しないため DAG 整合が成立しない（構成不備）: ${child.issue} -> ${dep}`,
        };
      }
    }
  }
  const depthByIssue = new Map<string, number>();
  const unresolved = new Set(children.map((child) => child.issue));
  while (unresolved.size > 0) {
    const frontier = children
      .filter((child) => unresolved.has(child.issue) && child.dependencies.every((dep) => depthByIssue.has(dep)))
      .map((child) => child.issue);
    if (frontier.length === 0) {
      return {
        ok: false,
        failure: `依存サイクルを検出したため構成不備として停止する（Wave 割当を行わない）: ${[...unresolved].sort().join(", ")}`,
      };
    }
    for (const issue of frontier) {
      const deps = depsByIssue.get(issue);
      if (deps === undefined) {
        return { ok: false, failure: `子 Issue の依存列挙が解決できない（内部不整合）: ${issue}` };
      }
      let maxDepDepth = -1;
      for (const dep of deps) {
        const depDepth = depthByIssue.get(dep);
        if (depDepth === undefined) {
          return { ok: false, failure: `必須依存の深さが未確定である（内部不整合）: ${issue} -> ${dep}` };
        }
        if (depDepth > maxDepDepth) maxDepDepth = depDepth;
      }
      depthByIssue.set(issue, maxDepDepth + 1);
      unresolved.delete(issue);
    }
  }
  const maxDepth = Math.max(-1, ...depthByIssue.values());
  const derivedWaves: DerivedWaveAssignment[] = [];
  for (let depth = 0; depth <= maxDepth; depth++) {
    const issues = children
      .filter((child) => depthByIssue.get(child.issue) === depth)
      .map((child) => child.issue);
    derivedWaves.push({ wave: depth + 1, issues });
  }
  return { ok: true, derivedWaves };
}

/**
 * 提案 Wave 割当を検査する。
 *
 * 提案が子 Issue 集合を一意に網羅していなければ構成不備（Wave 割当完了・DAG 整合
 * の維持検査に不合格）として ok false。網羅する場合、依存エッジ 0 件の子 Issue が
 * Wave 1 以外に割り当てられている構成と、導出 Wave と提案 Wave が不一致の構成を
 * 最小性違反として列挙する（1 子 Issue あたり 1 違反。依存 0 件は
 * dependency-free-multi-wave を優先し重複計上しない）。違反列挙は入力順で決定的。
 */
function checkProposals(
  children: readonly WaveMinimalityChildInput[],
  derivedWaves: readonly DerivedWaveAssignment[],
  proposals: readonly WaveMinimalityProposalInput[],
): { ok: true; violations: readonly MinimalityViolation[] } | { ok: false; failure: string } {
  const childrenByIssue = new Map(children.map((child): [string, WaveMinimalityChildInput] => [child.issue, child]));
  const derivedWaveByIssue = new Map<string, number>();
  for (const assignment of derivedWaves) {
    for (const issue of assignment.issues) {
      derivedWaveByIssue.set(issue, assignment.wave);
    }
  }
  const proposalWaveByIssue = new Map<string, number>();
  for (const proposal of proposals) {
    if (proposalWaveByIssue.has(proposal.issue)) {
      return { ok: false, failure: `提案 Wave 割当に同じ子 Issue が複数回現れているため構成不備として停止する: ${proposal.issue}` };
    }
    if (!childrenByIssue.has(proposal.issue)) {
      return { ok: false, failure: `提案 Wave 割当に子 Issue 集合に存在しない識別子が含まれているため構成不備として停止する: ${proposal.issue}` };
    }
    proposalWaveByIssue.set(proposal.issue, proposal.wave);
  }
  for (const child of children) {
    if (!proposalWaveByIssue.has(child.issue)) {
      return { ok: false, failure: `提案 Wave 割当が子 Issue 集合を網羅していないため構成不備として停止する（全 operation_unit の Wave 割当完了の検査に不合格）: ${child.issue}` };
    }
  }
  const violations: MinimalityViolation[] = [];
  for (const child of children) {
    const proposedWave = proposalWaveByIssue.get(child.issue);
    const derivedWave = derivedWaveByIssue.get(child.issue);
    if (proposedWave === undefined || derivedWave === undefined) {
      return { ok: false, failure: `Wave 割当の比較対象が欠落している（内部不整合）: ${child.issue}` };
    }
    if (child.dependencies.length === 0 && proposedWave !== 1) {
      violations.push({ kind: "dependency-free-multi-wave", issue: child.issue, derivedWave, proposedWave });
      continue;
    }
    if (proposedWave !== derivedWave) {
      violations.push({ kind: "same-depth-different-wave", issue: child.issue, derivedWave, proposedWave });
    }
  }
  return { ok: true, violations };
}

/**
 * 導出と（提案 Wave 割当が入力された場合は）最小性検査を実行する。
 *
 * ok false は構成不備（failure 設定）または最小性違反（violations 非空）を示す。
 * 最小性違反時は Wave 割当の採用を fail-closed で拒否する（derivedWaves を出力しない）。
 */
export function runWaveMinimality(input: WaveMinimalityInput): WaveMinimalityReport {
  const derived = deriveWaveAssignment(input.children);
  if (!derived.ok) {
    return { ok: false, failure: derived.failure };
  }
  if (input.waves === undefined) {
    return { ok: true, derivedWaves: derived.derivedWaves, violations: [] };
  }
  const proposals = checkProposals(input.children, derived.derivedWaves, input.waves);
  if (!proposals.ok) {
    return { ok: false, failure: proposals.failure };
  }
  if (proposals.violations.length > 0) {
    return { ok: false, violations: proposals.violations };
  }
  return { ok: true, derivedWaves: derived.derivedWaves, violations: proposals.violations };
}

/** 入力 JSON の型構造を検証する（構成的な問題は導出・検査の結果として報告する）。 */
export function validateInput(value: unknown): WaveMinimalityInput {
  if (typeof value !== "object" || value === null) {
    throw new WaveMinimalityInputError("input must be a JSON object");
  }
  const v = value as Record<string, unknown>;
  if (!Array.isArray(v.children)) {
    throw new WaveMinimalityInputError("input.children is required (array of { issue, dependencies })");
  }
  const children: WaveMinimalityChildInput[] = [];
  for (const [index, item] of (v.children as unknown[]).entries()) {
    if (typeof item !== "object" || item === null) {
      throw new WaveMinimalityInputError(`input.children[${index}] must be an object`);
    }
    const child = item as Record<string, unknown>;
    if (typeof child.issue !== "string" || child.issue.length === 0) {
      throw new WaveMinimalityInputError(`input.children[${index}].issue must be a non-empty string`);
    }
    if (child.dependencies !== undefined && !Array.isArray(child.dependencies)) {
      throw new WaveMinimalityInputError(`input.children[${index}].dependencies must be an array of issue identifiers`);
    }
    if (
      child.dependencies !== undefined &&
      !(child.dependencies as unknown[]).every((dep) => typeof dep === "string" && dep.length > 0)
    ) {
      throw new WaveMinimalityInputError(`input.children[${index}].dependencies must be an array of non-empty strings`);
    }
    children.push({
      issue: child.issue,
      dependencies: child.dependencies === undefined ? [] : [...(child.dependencies as string[])],
    });
  }
  let waves: WaveMinimalityProposalInput[] | undefined;
  if (v.waves !== undefined) {
    if (!Array.isArray(v.waves)) {
      throw new WaveMinimalityInputError("input.waves must be an array of { issue, wave }");
    }
    waves = [];
    for (const [index, item] of (v.waves as unknown[]).entries()) {
      if (typeof item !== "object" || item === null) {
        throw new WaveMinimalityInputError(`input.waves[${index}] must be an object`);
      }
      const proposal = item as Record<string, unknown>;
      if (typeof proposal.issue !== "string" || proposal.issue.length === 0) {
        throw new WaveMinimalityInputError(`input.waves[${index}].issue must be a non-empty string`);
      }
      const wave = proposal.wave;
      if (typeof wave !== "number" || !Number.isSafeInteger(wave) || wave < 1) {
        throw new WaveMinimalityInputError(`input.waves[${index}].wave must be an integer >= 1`);
      }
      waves.push({ issue: proposal.issue, wave });
    }
  }
  return waves === undefined ? { children } : { children, waves };
}

function main(): void {
  try {
    const args = process.argv.slice(2);
    let inputPath: string | undefined;
    for (let i = 0; i < args.length; i++) {
      const arg = args[i];
      if (arg === "--input") {
        const next = args[i + 1];
        if (next === undefined) throw new WaveMinimalityInputError("--input requires a path to the input JSON file");
        inputPath = next;
        i++;
        continue;
      }
      throw new WaveMinimalityInputError(`unknown argument: ${String(arg)}\n${USAGE}`);
    }
    if (inputPath === undefined) {
      throw new WaveMinimalityInputError(USAGE);
    }
    let raw: string;
    try {
      raw = fs.readFileSync(inputPath, "utf-8");
    } catch (error) {
      throw new WaveMinimalityInputError(`cannot read input file: ${inputPath} (${String(error)})`);
    }
    let parsed: unknown;
    try {
      parsed = JSON.parse(raw);
    } catch (error) {
      throw new WaveMinimalityInputError(`input is not valid JSON: ${String(error)}`);
    }
    const report = runWaveMinimality(validateInput(parsed));
    process.stdout.write(`${JSON.stringify(report, null, 2)}\n`);
    process.exit(report.ok ? 0 : 1);
  } catch (error) {
    if (error instanceof WaveMinimalityInputError) {
      process.stderr.write(`error: ${error.message}\n`);
      process.exit(1);
    }
    throw error;
  }
}

const isDirectExecution = process.argv[1] !== undefined &&
  path.resolve(process.argv[1]) === path.resolve(import.meta.path);
if (isDirectExecution) {
  main();
}
