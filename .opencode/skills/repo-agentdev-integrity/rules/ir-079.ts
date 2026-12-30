// rules/ir-079.ts — docs/designs Markdown リンクの相対解決実在。
// ルール詳細: docs/designs/integrity/rules/IR-079-docs-designs-markdown-link-resolution.md
// IR-062 / IR-077 とは抽出・解決が独立する（docs/designs 配下のみを対象とする）。

import type {
  IntegrityContext,
  IntegrityRule,
  RuleViolation,
} from "../engine/types.ts";

const DOCS_DESIGNS_GLOB = "docs/designs/**/*.md";

const INLINE_LINK_RE = /\[([^\]]*)\]\(([^)\s]+)\)/g;
const REF_DEF_RE = /^\s*\[([^\]]+)\]:\s*(\S+)\s*$/g;
const ABSOLUTE_URL_RE = /^[A-Za-z][A-Za-z0-9+.-]*:/;
const TEMPLATE_VAR_RE = /[{}<>]/;

/** コードブロック（行頭バッククォート 3 つで開く囲み）とインラインコードの外にある行を残す。 */
function visibleLines(
  lines: string[],
): { line: number; text: string }[] {
  const out: { line: number; text: string }[] = [];
  let inBlock = false;
  for (let i = 0; i < lines.length; i++) {
    const raw = lines[i] ?? "";
    if (raw.trimStart().startsWith("```")) {
      inBlock = !inBlock;
      continue;
    }
    if (inBlock) continue;
    // インラインコード（バッククォート囲み）の内側を空白へ置換する。
    const text = raw.replace(/`[^`]*`/g, (m) => " ".repeat(m.length));
    out.push({ line: i + 1, text });
  }
  return out;
}

/** href からフラグメント（#...）とクエリ（?...）を除去する。 */
function stripFragmentAndQuery(href: string): string {
  return href.split("#")[0]!.split("?")[0]!;
}

function normRel(p: string): string {
  const segs: string[] = [];
  for (const s of p.split("/")) {
    if (s === "" || s === ".") continue;
    if (s === "..") segs.pop();
    else segs.push(s);
  }
  return segs.join("/");
}

function posixDirname(p: string): string {
  const idx = p.lastIndexOf("/");
  return idx === -1 ? "" : p.slice(0, idx);
}

/**
 * href が検査対象外（絶対 URL・フラグメントのみ・テンプレート変数・docs/reports/ 解決先）なら
 * null を返す。検査対象で解決先が不在なら解決先パスを返す。アンカー内容は検査しない。
 */
function unresolvedTarget(
  href: string,
  dir: string,
  ctx: IntegrityContext,
): string | null {
  if (href === "") return null;
  if (ABSOLUTE_URL_RE.test(href)) return null; // 絶対 URL（スキーム付き）
  if (href.startsWith("#")) return null; // フラグメントのみ
  const filePart = stripFragmentAndQuery(href);
  if (filePart === "") return null; // フラグメントのみ
  if (TEMPLATE_VAR_RE.test(filePart)) return null; // テンプレート変数プレースホルダー
  const resolved = normRel(`${dir}/${filePart}`);
  if (resolved === "docs/reports" || resolved.startsWith("docs/reports/")) {
    return null; // 監査履歴 Report への解決は検査対象外
  }
  return ctx.pathExists(resolved) ? null : resolved;
}

/** IR-079 本体: 1 ファイルの docs/designs Markdown リンクを相対解決実在検査する。 */
export function checkDocsDesignsMarkdownLinks(
  file: { path: string; lines: string[] },
  ctx: IntegrityContext,
): RuleViolation[] {
  const violations: RuleViolation[] = [];
  const dir = posixDirname(file.path);
  for (const { line, text } of visibleLines(file.lines)) {
    for (const m of text.matchAll(INLINE_LINK_RE)) {
      const href = m[2]!.trim();
      const resolved = unresolvedTarget(href, dir, ctx);
      if (resolved !== null) {
        violations.push({
          ruleId: "IR-079",
          severity: "error",
          filePath: file.path,
          line,
          message: `Unresolved markdown link: ${href}`,
          remediationHint:
            "参照先のパスを実在する位置へ修正する（参照切れは参照元を現行のパスへ更新する）",
        });
      }
    }
    for (const m of text.matchAll(REF_DEF_RE)) {
      const href = m[2]!.trim();
      const resolved = unresolvedTarget(href, dir, ctx);
      if (resolved !== null) {
        violations.push({
          ruleId: "IR-079",
          severity: "error",
          filePath: file.path,
          line,
          message: `Unresolved link reference definition: ${href}`,
          remediationHint:
            "参照先のパスを実在する位置へ修正する（参照切れは参照元を現行のパスへ更新する）",
        });
      }
    }
  }
  return violations;
}

export const ir079: IntegrityRule = {
  id: "IR-079",
  slug: "docs-designs-markdown-link-resolution",
  title: "docs/designs Markdown リンク相対解決実在",
  description:
    "docs/designs 配下の全 Markdown ファイルについて、コードブロックとインラインコードの外にある Markdown リンク（インライン形式と参照形式）の相対パス解決先が実在することを検証する。",
  relatedReqs: ["REQ-010-073"],
  targetGlobs: [DOCS_DESIGNS_GLOB],
  globalScan: false,
  severity: "strict",
  check(ctx: IntegrityContext): RuleViolation[] {
    const violations: RuleViolation[] = [];
    for (const file of ctx.getFilesByGlob(DOCS_DESIGNS_GLOB)) {
      violations.push(...checkDocsDesignsMarkdownLinks(file, ctx));
    }
    return violations;
  },
};
