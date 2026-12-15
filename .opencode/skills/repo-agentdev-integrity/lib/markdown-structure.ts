// Markdown 構造解析ヘルパー（repo-agentdev-integrity 内部複製）。
// agentdev-artifact-validation/scripts/lib/markdown-structure.ts と同一内容の複製であり、
// 同ライブラリ変更時は本複製を追随させること（copy 投影配置で解決できない Skill 外相対 import の局所化）。

/**
 * Markdown 構造解析ヘルパー（純粋関数）。
 *
 * コードブロック（バッククォート・チルダ、任意長フェンス）、HTML コメント、
 * インラインコードスパン、Markdown テーブル先頭セルを共通規則で判定する。
 */

export type FenceState = {
  char: "`" | "~";
  length: number;
};

/**
 * 行がコードフェンス開始/終了行かを判定する。
 * CommonMark 準拠: 先頭 0〜3 個の空白の後、3個以上の ` または ~ が続く。
 * 開始フェンスは情報文字列を持てるが、バッククォートフェンスの情報文字列に ` を含めない。
 * 閉じフェンスは開始と同じ文字種かつ長さ以上であり、後続に空白以外の文字を持たない。
 */
export function parseCodeFenceOpen(line: string): FenceState | null {
  const m = /^[ ]{0,3}(`{3,}|~{3,})([^\r\n]*)\r?$/.exec(line);
  if (!m || !m[1]) return null;
  const fence = m[1];
  const rest = m[2] ?? "";
  const char = fence[0] as "`" | "~";
  if (char === "`" && rest.includes("`")) return null;
  return { char, length: fence.length };
}

export function isCodeFenceClose(line: string, open: FenceState): boolean {
  const m = /^[ ]{0,3}(`{3,}|~{3,})[ \t]*\r?$/.exec(line);
  if (!m || !m[1]) return false;
  const fence = m[1];
  return fence[0] === open.char && fence.length >= open.length;
}

/**
 * 各行がフェンスドコードブロック内（開始・終了フェンス行を含む）にあるかを返す。
 */
export function computeCodeBlockLineMask(lines: readonly string[]): boolean[] {
  const mask = new Array<boolean>(lines.length).fill(false);
  let open: FenceState | null = null;
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i] ?? "";
    if (open === null) {
      const candidate = parseCodeFenceOpen(line);
      if (candidate !== null) {
        open = candidate;
        mask[i] = true;
      }
    } else {
      mask[i] = true;
      if (isCodeFenceClose(line, open)) {
        open = null;
      }
    }
  }
  return mask;
}

export type StripHtmlCommentsOptions = {
  /** true を返すコメント文字列（`<!--...-->` 全体）は除去せず保持する。 */
  preserveComment?: (comment: string) => boolean;
};

/**
 * コードブロック外の HTML コメント（単一行・複数行）を同長の空白へ置換する。
 * 文字インデックス位置を保つため、置換後も元の行長・行番号は変化しない。
 */
export function stripHtmlComments(
  lines: readonly string[],
  codeMask: readonly boolean[],
  options: StripHtmlCommentsOptions = {},
): string[] {
  const out = new Array<string>(lines.length);
  let inComment = false;
  let preservedMultiline = false;

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i] ?? "";
    if (codeMask[i]) {
      out[i] = line;
      continue;
    }

    let result = "";
    let pos = 0;
    while (pos < line.length) {
      if (inComment) {
        const endIdx = line.indexOf("-->", pos);
        if (endIdx === -1) {
          result += preservedMultiline ? line.slice(pos) : " ".repeat(line.length - pos);
          pos = line.length;
        } else {
          const endPos = endIdx + 3;
          result += preservedMultiline ? line.slice(pos, endPos) : " ".repeat(endPos - pos);
          inComment = false;
          preservedMultiline = false;
          pos = endPos;
        }
      } else {
        const startIdx = line.indexOf("<!--", pos);
        if (startIdx === -1) {
          result += line.slice(pos);
          pos = line.length;
        } else {
          result += line.slice(pos, startIdx);
          const endIdx = line.indexOf("-->", startIdx + 4);
          if (endIdx === -1) {
            const fragment = line.slice(startIdx);
            const preserve = options.preserveComment?.(fragment) ?? false;
            inComment = true;
            preservedMultiline = preserve;
            result += preserve ? fragment : " ".repeat(fragment.length);
            pos = line.length;
          } else {
            const endPos = endIdx + 3;
            const comment = line.slice(startIdx, endPos);
            const preserve = options.preserveComment?.(comment) ?? false;
            result += preserve ? comment : " ".repeat(comment.length);
            pos = endPos;
          }
        }
      }
    }
    out[i] = result;
  }

  return out;
}

/**
 * CommonMark 準拠で、指定文字位置がインラインコードスパン内にあるか判定する。
 * 連続する N 個のバッククォートで開かれたコードスパンは、同じ N 個の連続バッククォートで閉じる。
 */
export function isInsideCodeSpan(line: string, charIndex: number): boolean {
  let i = 0;
  let openLen = 0;

  while (i < line.length && i <= charIndex) {
    if (line[i] === "`") {
      let runEnd = i;
      while (runEnd < line.length && line[runEnd] === "`") {
        runEnd++;
      }
      const runLen = runEnd - i;
      if (openLen === 0) {
        if (charIndex < runEnd) return false;
        // 対応する閉じバッククォートが存在する場合のみコードスパンとして開く
        if (hasClosingBacktickRun(line, runEnd, runLen)) {
          openLen = runLen;
        }
      } else if (runLen === openLen) {
        if (charIndex < runEnd) return false;
        openLen = 0;
      }
      i = runEnd;
    } else {
      if (i === charIndex) {
        return openLen > 0;
      }
      i++;
    }
  }
  return openLen > 0;
}

function hasClosingBacktickRun(line: string, start: number, targetLen: number): boolean {
  let i = start;
  while (i < line.length) {
    if (line[i] === "`") {
      let runEnd = i;
      while (runEnd < line.length && line[runEnd] === "`") {
        runEnd++;
      }
      if (runEnd - i === targetLen) return true;
      i = runEnd;
    } else {
      i++;
    }
  }
  return false;
}

/**
 * Markdown テーブル行（セパレータ行を除く）から先頭セル（1列目）の値を抽出する。
 * テーブル行でない場合またはセパレータ行の場合は null を返す。
 * セル前後の空白および単独のバッククォート囲みは除去する。
 */
export function extractTableFirstCell(line: string): string | null {
  const trimmed = line.trim();
  if (!trimmed.startsWith("|")) return null;
  // セパレータ行（`|---|---|` や `|:---|---:|` 等）を除外
  if (/^\|[\s:|-]+(?:\|[\s:|-]*)*\|?\s*$/.test(trimmed) && trimmed.includes("-")) {
    return null;
  }
  const secondPipe = trimmed.indexOf("|", 1);
  if (secondPipe === -1) return null;
  let cell = trimmed.slice(1, secondPipe).trim();
  if (cell.length >= 2 && cell.startsWith("`") && cell.endsWith("`")) {
    cell = cell.slice(1, -1).trim();
  }
  return cell;
}

/**
 * 本文の Field/Value Markdown 表から指定 field の list 値を抽出する。
 * 形式: `| related_req | [REQ-0108-001, REQ-0101] |` → ["REQ-0108-001", "REQ-0101"]
 */
export function parseBodyTableArray(content: string, field: string): string[] {
  const lines = content.split("\n");
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed.startsWith("|")) continue;
    // | field | value | 形式
    const match = trimmed.match(
      new RegExp(`^\\|\\s*${field}\\s*\\|\\s*(.+?)\\s*\\|$`, "i"),
    );
    if (!match) continue;
    let value = match[1]!.trim();
    if (value.startsWith("[") && value.endsWith("]")) {
      value = value.slice(1, -1);
    }
    return value
      .split(",")
      .map((s) => s.trim().replace(/^["']|["']$/g, ""))
      .filter((s) => s.length > 0);
  }
  return [];
}
