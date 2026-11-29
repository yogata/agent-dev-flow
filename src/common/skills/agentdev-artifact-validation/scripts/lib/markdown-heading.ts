/**
 * target_area 見出し・節走査の共有 lib（純粋関数）。
 *
 * req-define の組立規則（assemble-draft-section.ts）と design-file-manager の
 * target_area 規則（search-target-area.ts）が同一内容を維持する走査規則の単一所有。
 * Design 固有のスクリプトから複製させず、本 lib の単一実装を supported lib interface
 * 経由で再利用させる（複製禁止規則）。
 *
 * 走査規則:
 *   - コード囲みの認識は行頭（字下げなし）のバッククォート 3 つのみを条件とし、
 *     言語指定の有無は受理条件としない
 *   - 閉じのバッククォート 3 つがない場合はファイル末尾までを内側とみなす
 *   - ~~~ 等の代替囲み記法は認識しない
 *   - HTML コメント（単一行・複数行）の内部の行は見出し・節境界の候補としない
 *     （コード囲みの内外を問わず、コメント内部の擬似見出しを除外する）
 *   - 見出し候補行の判定は HTML コメントを同長空白へ置換した行に対して行い、
 *     raw（元の行本文）は置換前の値を保持する
 *
 * コード囲みマスクは上記の Design 固定規則の単一実装であり、CommonMark の代替
 * フェンス（~~~）や字下げフェンスを認識しない。HTML コメントの同長空白置換は
 * markdown-structure.ts の stripHtmlComments を再利用する（同一 lib 配下）。
 */

import { stripHtmlComments } from "./markdown-structure.ts";

export type HeadingLine = {
  /** 1 起点の行番号。 */
  line: number;
  /** 見出しレベル（# の個数）。 */
  level: number;
  /** HTML コメントを除去した上での見出しテキスト（前後空白除去）。 */
  text: string;
  /** 元の行本文（コメント置換前）。 */
  raw: string;
};

export function normalizeTargetArea(targetArea: string): string {
  const match = /^#{1,6}\s+(.*)$/.exec(targetArea);
  return match?.[1] ? match[1].trim() : targetArea.trim();
}

export function headingMatchesTarget(headingText: string, targetArea: string): boolean {
  return headingText === targetArea;
}

/** 行頭（字下げなし）のバッククォート 3 つで開始する行のみをコード囲み区切りとみなす（~~~ 等は不認識）。 */
function isCodeFenceDelimiter(line: string): boolean {
  return /^```/.test(line);
}

/**
 * Design 固定のフェンス規則でコード囲み内部（区切り行自身を含む）の行をマスクする。
 * 閉じのバッククォート 3 つがない場合はファイル末尾までを内側とみなす。
 */
export function buildCodeFenceLineMask(lines: readonly string[]): boolean[] {
  const mask = new Array<boolean>(lines.length).fill(false);
  let inside = false;
  let inComment = false;
  for (let index = 0; index < lines.length; index++) {
    const line = lines[index] ?? "";
    if (!inComment && isCodeFenceDelimiter(line)) {
      inside = !inside;
      mask[index] = true;
      continue;
    }
    mask[index] = inside;
    if (inside) continue;
    // コメント中のフェンスを区切りと誤認しない。コメント本文の除去は共有 parser が担う。
    let position = 0;
    while (position < line.length) {
      const delimiter = inComment ? "-->" : "<!--";
      const next = line.indexOf(delimiter, position);
      if (next === -1) break;
      inComment = !inComment;
      position = next + delimiter.length;
    }
  }
  return mask;
}

/**
 * 1 文書から見出し候補行（コード囲み内部・HTML コメント内部を除外）を抽出する（純粋関数）。
 */
export function findHeadingLines(content: string): HeadingLine[] {
  const lines = content.split(/\r?\n/);
  const fenceMask = buildCodeFenceLineMask(lines);
  const masked = stripHtmlComments(lines, fenceMask);
  const headings: HeadingLine[] = [];
  for (let index = 0; index < lines.length; index++) {
    if (fenceMask[index]) continue;
    const match = /^(#{1,6})\s+(.*)$/.exec(masked[index] ?? "");
    if (!match?.[1] || match[2] === undefined) continue;
    headings.push({ line: index + 1, level: match[1].length, text: match[2].trim(), raw: lines[index] ?? "" });
  }
  return headings;
}

/**
 * 指定見出し行から始まる節の終端（排他的行番号、split 行基準）を返す（純粋関数）。
 * 同一レベル以上の見出し行で終了し、コード囲み内部・HTML コメント内部の行は
 * 節境界として扱わない。見出しが見つからない場合は行数を返す。
 */
export function findSectionEnd(lines: readonly string[], startIndex: number, level: number): number {
  const next = findHeadingLines(lines.join("\n"))
    .find((heading) => heading.line - 1 > startIndex && heading.level <= level);
  return next ? next.line - 1 : lines.length;
}
