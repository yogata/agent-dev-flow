/**
 * case-auto orchestration の兄弟 worktree 間実変更交差検出の決定的部分。
 *
 * 本モジュールは I/O を行わない（純関数）。git の観測（committed / staged /
 * unstaged / untracked / deleted / renamed の実変更集合の取得）は orchestration
 * 手順（references/input-resolution-and-orchestration.md「重複の実行時検出」）が
 * 実施し、本モジュールは観測結果の入力のみを消費する。
 *
 * - stage 3 の委譲前に同一 Wave 内の子 Issue 間の実変更集合の交差を決定的に検出し、
 *   一時直列化・変更対象の調整・merge 順序・衝突解消担当の判断の入力とする
 * - 変更集合が取得不能な対象は変更なしと同視せず検出不能として報告する
 *   （取得不能 ≠ 変更なし。検出不能が残存する間は交差の不存在を確定しない）
 */

import { overlap } from "./preparation.ts";

/** 取得成功は変更集合を必須とし、未取得と空集合を区別する。 */
export type SiblingChangedSet = { readonly issue: string } & (
  | { readonly obtainable: true; readonly changedPaths: readonly string[] }
  | { readonly obtainable: false }
);

/** 兄弟間の実変更交差。 */
export interface SiblingPathIntersection {
  /** 対象 Issue 番号群（安定化のためソート）。 */
  issues: readonly string[];
  /** 交差したパス（昇順・重複除去）。 */
  paths: readonly string[];
}

/** 兄弟 worktree 間の実変更交差検出の結果。 */
export interface SiblingIntersectionReport {
  /** 実変更集合が交差した対象ペアと交差パス。 */
  intersections: readonly SiblingPathIntersection[];
  /** 変更集合が取得不能だった対象（検出不能。変更なしと同視せず報告する）。 */
  unobtainable: readonly string[];
}

function intersectPaths(a: readonly string[], b: readonly string[]): readonly string[] {
  const hits = new Set<string>();
  for (const pathA of a) {
    if (b.some((pathB) => overlap(pathA, pathB))) {
      hits.add(pathA);
    }
  }
  return [...hits].sort();
}

/**
 * 兄弟 worktree 間の実変更集合の交差を決定的に検出する。
 *
 * 取得不能な対象は交差計算から除外せず検出不能として報告する
 * （検出不能 ≠ 変更なし。取得不能が残存する間は交差の不存在を確定しない）。
 */
export function detectSiblingIntersections(
  siblings: readonly SiblingChangedSet[],
): SiblingIntersectionReport {
  const unobtainable = siblings.filter((s) => !s.obtainable).map((s) => s.issue);
  const intersections: SiblingPathIntersection[] = [];
  for (const [i, a] of siblings.entries()) {
    if (!a.obtainable) continue;
    for (const b of siblings.slice(i + 1)) {
      if (!b.obtainable) continue;
      const paths = intersectPaths(a.changedPaths, b.changedPaths);
      if (paths.length > 0) {
        intersections.push({ issues: [a.issue, b.issue].sort(), paths });
      }
    }
  }
  return { intersections, unobtainable };
}
