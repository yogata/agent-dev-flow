// rules/distribution-md-core.ts — IR-076 / IR-077 / IR-078 共有の配布対象 Markdown 検査コア。
// ルール詳細: docs/designs/integrity/rules/IR-076-markdown-bracket-quote-pairing.md、
//   IR-077-distributed-markdown-path-reference.md、IR-078-named-reference-resolution.md。
// 検査クラス全体の根拠: docs/designs/integrity/docs-spec-rebuild-integrity.md（REQ-010-088/089/090）。
// ルール内の I/O は IntegrityContext 経由のみ（IntegrityRule 契約）。

import { parseParsedFile } from "../engine/context.ts";
import type { IntegrityContext, ParsedFile } from "../engine/types.ts";

/** 配布対象 Markdown の走査 glob（repo ルート相対）。 */
export const DISTRIBUTION_MD_GLOBS = [
  "src/common/commands/**/*.md",
  "src/common/skills/**/*.md",
  "src/common/tools/**/*.md",
  "src/common/guards/**/*.md",
  "src/opencode/**/*.md",
  "src/senpi/**/*.md",
  "src/codex/**/*.md",
  "src/antigravity/**/*.md",
] as const;

const HOSTS = ["opencode", "senpi", "codex", "antigravity"] as const;

/**
 * 配布対象 Markdown（全ての原本領域で tests/ 配下のみを検査対象外とする。
 * 配布依存境界 Design「配布テキスト成果物の対象モデル」節の除外契約）を収集する。
 */
export function collectDistributionMdFiles(ctx: IntegrityContext): ParsedFile[] {
  const seen = new Set<string>();
  const out: ParsedFile[] = [];
  for (const glob of DISTRIBUTION_MD_GLOBS) {
    for (const file of ctx.getFilesByGlob(glob)) {
      if (seen.has(file.path)) continue;
      seen.add(file.path);
      if (file.path.includes("/tests/")) continue;
      out.push(file);
    }
  }
  return out.sort((a, b) => (a.path < b.path ? -1 : a.path > b.path ? 1 : 0));
}

/** 検出単位。ルールが RuleViolation へ写像する。 */
export interface MdDetection {
  line: number;
  kind: string;
  detail: string;
}

// ---------- 共通ユーティリティ ----------

export function codeBlockFlags(lines: string[]): boolean[] {
  const flags: boolean[] = [];
  let inBlock = false;
  for (const line of lines) {
    if (line.trimStart().startsWith("```")) {
      flags.push(inBlock);
      inBlock = !inBlock;
      continue;
    }
    flags.push(inBlock);
  }
  return flags;
}

function stripInlineCode(line: string): string {
  return line.replace(/`[^`]*`/g, (m) => " ".repeat(m.length));
}

function stripHtmlComments(line: string): string {
  return line.replace(/<!--.*?-->/g, (m) => " ".repeat(m.length));
}

function backtickSpans(line: string): [number, number][] {
  const spans: [number, number][] = [];
  const re = /`[^`]*`/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(line)) !== null) spans.push([m.index!, m.index! + m[0]!.length]);
  return spans;
}

function inSpans(pos: number, spans: [number, number][]): boolean {
  return spans.some(([a, b]) => pos >= a && pos < b);
}

// ---------- IR-076: 括弧・引用符対応 ----------

const PAIRS: Record<string, string> = {
  "（": "）",
  "(": ")",
  "[": "]",
  "{": "}",
  "「": "」",
  "『": "』",
  "“": "”",
};
const CLOSERS = new Set(Object.values(PAIRS));

/**
 * 英字の箇条書き記号（a) b) 形式）の中立化。開き括弧直後は (a) 形式なので対象外。
 * `#` 直後は Issue 参照（#N）の閉じ括弧なので中立化しない。
 */
function neutralizeListMarkers(line: string): string {
  return line.replace(/(^|[^\w#(（\[])([A-Za-z])[).](?=\s)/g, "$1$2 ");
}

function checkBalanceUnit(
  text: string,
  line: number,
  unit: string,
  out: MdDetection[],
): void {
  const stack: { ch: string; pos: number }[] = [];
  for (let i = 0; i < text.length; i++) {
    const ch = text[i]!;
    if (PAIRS[ch] !== undefined) {
      stack.push({ ch, pos: i });
    } else if (CLOSERS.has(ch)) {
      const top = stack[stack.length - 1];
      if (top === undefined) {
        out.push({
          line,
          kind: `unmatched-close:${ch}`,
          detail: `${unit}: 開きのない閉じ '${ch}' 付近: ...${text.slice(Math.max(0, i - 18), i + 6)}...`,
        });
      } else if (PAIRS[top.ch] !== ch) {
        out.push({
          line,
          kind: `mismatch:${top.ch}${ch}`,
          detail: `${unit}: 対応不一致 '${top.ch}' vs '${ch}' 付近: ...${text.slice(Math.max(0, i - 18), i + 6)}...`,
        });
        stack.pop();
      } else {
        stack.pop();
      }
    }
  }
  for (const s of stack) {
    out.push({
      line,
      kind: `unclosed:${s.ch}`,
      detail: `${unit}: 閉じのない開き '${s.ch}' 付近: ...${text.slice(Math.max(0, s.pos - 12), s.pos + 18)}...`,
    });
  }
}

/** IR-076 本体: 1 ファイルの括弧・引用符対応を検査する。 */
export function checkBracketPairing(file: ParsedFile): MdDetection[] {
  const out: MdDetection[] = [];
  const cb = codeBlockFlags(file.lines);
  const paraLines: { idx: number; text: string }[] = [];
  const flushPara = () => {
    if (paraLines.length === 0) return;
    const joined = paraLines.map((l) => l.text).join("\n");
    checkBalanceUnit(joined, paraLines[0]!.idx + 1, "paragraph", out);
    paraLines.length = 0;
  };
  for (let i = 0; i < file.lines.length; i++) {
    if (cb[i]) continue;
    const raw = file.lines[i] ?? "";
    if (i === 0 && raw.trimEnd() === "---") {
      let j = i + 1;
      for (; j < file.lines.length; j++) if ((file.lines[j] ?? "").trimEnd() === "---") break;
      i = j;
      continue;
    }
    const line = stripHtmlComments(raw);
    const trimmed = line.trimStart();
    if (trimmed === "") {
      flushPara();
      continue;
    }
    if (trimmed.startsWith("|")) {
      flushPara();
      const cells = trimmed.replace(/^\|/, "").replace(/\|\s*$/, "").split(/(?<!\\)\|/);
      for (let c = 0; c < cells.length; c++) {
        checkBalanceUnit(stripInlineCode(cells[c]!), i + 1, `table-cell#${c + 1}`, out);
      }
      continue;
    }
    if (/^#{1,6}\s/.test(trimmed)) {
      flushPara();
      checkBalanceUnit(stripInlineCode(trimmed.replace(/^#{1,6}\s/, "")), i + 1, "heading", out);
      continue;
    }
    paraLines.push({ idx: i, text: stripInlineCode(neutralizeListMarkers(line)) });
  }
  flushPara();
  return out;
}

// ---------- IR-077: backtick パス / Markdown リンク実在 ----------

const PROJ_MAPPINGS: { prefix: string; map: (rest: string) => string | null }[] = [
  { prefix: ".opencode/skills/repo-", map: (rest) => `src/common/skills/repo-${rest}` },
  { prefix: ".agents/skills/", map: (rest) => `src/common/skills/${rest}` },
  {
    prefix: ".agents/agentdev/",
    map: (rest) => {
      const seg = rest.split("/");
      return seg.length >= 1 && seg[0] !== "" ? `src/${seg[0]}/${seg.slice(1).join("/")}` : null;
    },
  },
  { prefix: ".opencode/commands/agentdev/", map: (rest) => `src/common/commands/agentdev/${rest}` },
  { prefix: ".opencode/tools/agentdev-", map: (rest) => `src/common/tools/agentdev-${rest}` },
  { prefix: ".opencode/plugins/", map: (rest) => `src/opencode/plugins/${rest}` },
];

function normRel(p: string): string {
  const segs: string[] = [];
  for (const s of p.split("/")) {
    if (s === "" || s === ".") continue;
    if (s === "..") segs.pop();
    else segs.push(s);
  }
  return segs.join("/");
}

function distUnitRoot(dir: string): string | null {
  let m = dir.match(/^(src\/(?:common|opencode|senpi|codex|antigravity)\/skills\/[^/]+)$/);
  if (m) return m[1]!;
  m = dir.match(/^(src\/common\/commands\/agentdev)$/);
  if (m) return m[1]!;
  m = dir.match(/^(src\/common\/tools\/[^/]+)$/);
  if (m) return m[1]!;
  m = dir.match(/^(src\/common\/guards)$/);
  if (m) return m[1]!;
  m = dir.match(/^(src\/(?:opencode|senpi|codex|antigravity)\/(?:commands|plugins|tools)(?:\/[^/]+)?)$/);
  if (m) return m[1]!;
  return null;
}

function distRoots(dir: string): string[] {
  const segs = dir.split("/");
  const out: string[] = [];
  for (let i = 1; i <= segs.length; i++) {
    const cand = segs.slice(0, i).join("/");
    const r = distUnitRoot(cand);
    if (r) out.push(r);
  }
  return out;
}

/** パス参照候補の除外規則（REQ-010-089 の検査対象判定）。 */
export function isPathCandidate(s: string): boolean {
  if (!s.includes("/")) return false;
  if (/\s/.test(s)) return false;
  if (!/^[A-Za-z0-9._\-/]+$/.test(s)) return false;
  if (/[{}<>*]/.test(s)) return false;
  if (s.includes("NNN")) return false; // プレースホルダー
  if (s.endsWith("/")) return false;
  if (s.includes("...")) return false;
  if (/^[A-Za-z]:[\\/]/.test(s)) return false;
  if (s.startsWith("/")) return false;
  if (/^https?:\/\//.test(s)) return false;
  if (s.startsWith("src/") || s.startsWith("docs/")) return false; // 原本位置の案内
  if (s.startsWith(".agentdev/") || s.startsWith("traceability/")) return false; // 利用プロジェクト側実行時パス
  if (s.startsWith(".git/") || s.startsWith("node_modules/")) return false;
  if (s.startsWith("@")) return false;
  const first = s.split("/")[0]!;
  if (["origin", "upstream", "HEAD"].includes(first)) return false;
  const segs = s.split("/");
  if (segs.length >= 2 && segs.every((x) => /^[a-z][a-z0-9]*$/.test(x))) return false;
  return true;
}

/** 参照元の配置位置からの相対解決を第一とし、配布単位ルートと投影対応写像を順に試す。 */
export function resolvePathCandidates(
  cand: string,
  sourceDir: string,
  ctx: IntegrityContext,
): string[] {
  const targets = new Set<string>();
  const tryAdd = (rel: string) => {
    if (rel !== "" && rel !== "src" && ctx.pathExists(rel)) targets.add(rel);
  };
  tryAdd(normRel(`${sourceDir}/${cand}`));
  for (const r of distRoots(sourceDir)) tryAdd(normRel(`${r}/${cand}`));
  for (const pm of PROJ_MAPPINGS) {
    const bare = pm.prefix.replace(/\/$/, "");
    if (cand === bare || cand === pm.prefix) {
      const mapped = pm.map("");
      if (mapped !== null && !mapped.endsWith("/src/")) tryAdd(mapped);
      continue;
    }
    if (cand.startsWith(pm.prefix)) {
      const mapped = pm.map(cand.slice(pm.prefix.length));
      if (mapped !== null) tryAdd(mapped);
    }
  }
  return [...targets];
}

/** 解決先が参照元と異なる skill の `references/` 配下である場合に true（cross-skill-references）。 */
function isCrossSkillReferenceTarget(sourcePath: string, target: string): boolean {
  const sourceSkill = skillOfDoc(sourcePath);
  const m = target.match(/^(src\/(?:common|opencode|senpi|codex|antigravity)\/skills\/[^/]+)\/references\//);
  return m !== null && m[1] !== sourceSkill;
}

/** IR-077 本体: 1 ファイルの backtick パスと Markdown リンクを実在検査する。 */
export function checkPathReferences(
  file: ParsedFile,
  ctx: IntegrityContext,
): MdDetection[] {
  const out: MdDetection[] = [];
  const cb = codeBlockFlags(file.lines);
  const dir = posixDirname(file.path);
  for (let i = 0; i < file.lines.length; i++) {
    if (cb[i]) continue;
    const raw = file.lines[i] ?? "";
    if (i === 0 && raw.trimEnd() === "---") continue;
    const line = stripHtmlComments(raw);
    const trimmed = line.trimStart();
    if (trimmed.startsWith("|")) {
      const firstCell = trimmed.replace(/^\|/, "").split(/(?<!\\)\|/)[0] ?? "";
      if (/❌|\bNG\b/.test(firstCell)) continue; // NG 見本行は候補外
    }
    for (const m of line.matchAll(/`([^`\n]+)`/g)) {
      const cand = m[1]!;
      if (!isPathCandidate(cand)) continue;
      const after = line.slice((m.index ?? 0) + m[0].length).trimStart();
      if (/^`?\s*Design\b/.test(after)) continue; // Design 名引用の後押し表記は候補外
      const targets = resolvePathCandidates(cand, dir, ctx);
      if (targets.length === 0) {
        out.push({ line: i + 1, kind: "unresolved-backtick-path", detail: cand });
      } else if (targets.length > 1) {
        out.push({
          line: i + 1,
          kind: "ambiguous-backtick-path",
          detail: `${cand} -> ${targets.join(" , ")}`,
        });
      } else if (isCrossSkillReferenceTarget(file.path, targets[0]!)) {
        out.push({ line: i + 1, kind: "cross-skill-references", detail: `${cand} -> ${targets[0]!}` });
      }
    }
    for (const m of line.matchAll(/\[([^\]]*)\]\(([^)\s]+)\)/g)) {
      const href = m[2]!.trim();
      if (href === "" || /^(https?:|mailto:|#)/.test(href)) continue;
      const filePart = href.split("#")[0]!;
      if (filePart === "" || /[{}<>*]/.test(filePart) || filePart.startsWith("/") || /\s/.test(filePart)) {
        continue;
      }
      const targets = resolvePathCandidates(filePart, dir, ctx);
      if (targets.length === 0) {
        out.push({ line: i + 1, kind: "unresolved-md-link", detail: href });
      } else if (targets.length > 1) {
        out.push({
          line: i + 1,
          kind: "ambiguous-md-link",
          detail: `${href} -> ${targets.join(" , ")}`,
        });
      } else if (isCrossSkillReferenceTarget(file.path, targets[0]!)) {
        out.push({ line: i + 1, kind: "cross-skill-references", detail: `${href} -> ${targets[0]!}` });
      }
    }
  }
  return out;
}

function posixDirname(p: string): string {
  const idx = p.lastIndexOf("/");
  return idx === -1 ? "" : p.slice(0, idx);
}

// ---------- IR-078: 名前解決参照 ----------

export function stripEmphasis(s: string): string {
  return s.replace(/\*\*([^*]*)\*\*/g, "$1").replace(/`/g, "").trim();
}

function stripLabelPrefix(s: string): string {
  if (s.startsWith("公開知識節：")) return s.slice("公開知識節：".length);
  return s;
}

function stripNumberPrefix(s: string): string {
  const nm = s.match(/^(\d+)[.、]\s*/);
  return nm ? s.slice(nm[0]!.length) : s;
}

function stripTrailingParens(s: string): string {
  let out = s;
  for (;;) {
    const m = out.match(/[（(][^（）()]*[）)]$/);
    if (!m) break;
    out = out.slice(0, out.length - m[0]!.length).trimEnd();
  }
  return out.trim();
}

/** 節名の導出形（ラベル除去・番号除去・末尾括弧除去）。 */
export function stripSectionName(raw: string): string {
  return stripTrailingParens(stripNumberPrefix(stripLabelPrefix(stripEmphasis(raw))));
}

export interface Heading {
  line: number;
  level: number;
  raw: string;
  stripped: string;
  num: number | null;
}

export function headingsOf(file: ParsedFile): Heading[] {
  const cb = codeBlockFlags(file.lines);
  const out: Heading[] = [];
  for (let i = 0; i < file.lines.length; i++) {
    if (cb[i]) continue;
    const m = (file.lines[i] ?? "").match(/^(#{1,6})\s+(.*)$/);
    if (!m) continue;
    const raw = m[2]!.trim();
    const nm = stripEmphasis(raw).match(/^(\d+)[.、]/);
    out.push({
      line: i + 1,
      level: m[1]!.length,
      raw,
      stripped: stripSectionName(raw),
      num: nm ? Number(nm[1]) : null,
    });
  }
  return out;
}

/** 引用側の一致形: 引用文そのものと強調除去形。 */
function quoteForms(q: string): string[] {
  return [q, stripEmphasis(q)];
}

/** 見出し側の一致形: 生・強調除去・ラベル除去・番号除去・括弧除去の集合。 */
function headingForms(h: Heading): string[] {
  const f0 = h.raw;
  const f1 = stripEmphasis(h.raw);
  const f2 = stripLabelPrefix(f1);
  const f3 = stripNumberPrefix(f2);
  const f4 = stripTrailingParens(f3);
  const forms = [f0, f1, f2, f3, f4, h.stripped];
  return [...new Set(forms)];
}

function quoteMatchesStep(q: string, h: Heading): boolean {
  const qf = quoteForms(q);
  return headingForms(h).some((form) => qf.includes(form));
}

interface DesignDocEntry {
  rel: string;
  keys: string[];
  h1: string | null;
}

export interface NameIndex {
  designDocs: DesignDocEntry[];
  identityKeys: { key: string; rels: string[] }[];
}

function skillOfDoc(rel: string): string | null {
  const m = rel.match(/^(src\/(?:common|opencode|senpi|codex|antigravity)\/skills\/[^/]+)\//);
  return m ? m[1]! : null;
}

/** Design 文書の identity index（docs/designs 配下の .md の stem・frontmatter title・H1 由来の key）。 */
export function buildNameIndex(ctx: IntegrityContext): NameIndex {
  const designDocs: DesignDocEntry[] = [];
  for (const file of ctx.getFilesByGlob("docs/designs/**/*.md")) {
    const stem = (file.path.split("/").pop() ?? "").replace(/\.md$/, "");
    const keys = new Set<string>([stem, `${stem}.md`]);
    let h1: string | null = null;
    for (const line of file.lines) {
      const m = line.match(/^#\s+(.*)$/);
      if (m) {
        h1 = stripEmphasis(m[1]!);
        break;
      }
    }
    const fmTitle = file.frontmatter?.title;
    if (typeof fmTitle === "string" && fmTitle !== "") {
      const t = fmTitle.replace(/`/g, "").trim();
      keys.add(t);
      keys.add(`${t} Design`);
      const ts = stripSectionName(t);
      keys.add(ts);
      keys.add(`${ts} Design`);
      keys.add(`${ts}.md`);
    }
    designDocs.push({ rel: file.path, keys: [...keys].filter((k) => k !== ""), h1 });
  }
  const map = new Map<string, string[]>();
  for (const d of designDocs) {
    for (const k of d.keys) {
      const arr = map.get(k) ?? [];
      if (!arr.includes(d.rel)) arr.push(d.rel);
      map.set(k, arr);
    }
  }
  const identityKeys = [...map.entries()]
    .map(([key, rels]) => ({ key, rels }))
    .sort((a, b) => b.key.length - a.key.length);
  return { designDocs, identityKeys };
}

function docSetOfSkill(ctx: IntegrityContext, skillDir: string): string[] {
  return ctx
    .getFilesByGlob(`${skillDir}/**/*.md`)
    .map((f) => f.path)
    .sort();
}

function getDoc(ctx: IntegrityContext, rel: string): ParsedFile | null {
  const scanned = ctx.readFile(rel);
  if (scanned !== null) return scanned;
  const raw = ctx.readRaw(rel);
  return raw === null ? null : parseParsedFile(rel, raw);
}

function sectionScope(hs: Heading[], h: Heading): Heading[] {
  const startIdx = hs.indexOf(h);
  const out: Heading[] = [];
  for (let i = startIdx + 1; i < hs.length; i++) {
    if (hs[i]!.level <= h.level) break;
    out.push(hs[i]!);
  }
  return out;
}

interface Step {
  q: string;
  nested: boolean;
}
interface Chain {
  steps: Step[];
  startIdx: number;
  ordinal: number | null;
}

/**
 * 「…」（節）連鎖の抽出。後続引用までの間隔が「節」「の」（任意の空白後続）の場合は
 * 前引用の有効範囲内への入れ子、それ以外は独立引用（文書全体が有効範囲）として扱う。
 */
function parseChains(line: string): Chain[] {
  const chains: Chain[] = [];
  const re = /「([^「」]*)」(節)?/g;
  let cur: Chain | null = null;
  let m: RegExpExecArray | null;
  while ((m = re.exec(line)) !== null) {
    const q = m[1]!;
    const start = m.index!;
    if (cur !== null) {
      const lastEnd = chainEnd(line, cur);
      const g = line.slice(lastEnd, start);
      if (/^[の節]\s*$/.test(g)) {
        cur.steps.push({ q, nested: true });
        continue;
      }
    }
    if (cur) chains.push(cur);
    const pre = line.slice(0, start);
    const om = [...pre.matchAll(/第(\d+)節/g)].pop();
    cur = { steps: [{ q, nested: false }], startIdx: start, ordinal: om ? Number(om[1]) : null };
  }
  if (cur) chains.push(cur);
  return chains;
}

function chainEnd(line: string, c: Chain): number {
  let idx = c.startIdx;
  for (const s of c.steps) {
    const at = line.indexOf(`「${s.q}」`, idx);
    if (at === -1) return idx;
    idx = at + s.q.length + 2;
    if (line.slice(idx, idx + 1) === "節") idx += 1;
  }
  return idx;
}

function escapeRe(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function trimPreAtOrdinal(pre: string): { pre: string; ordinal: number | null } {
  const all = [...pre.matchAll(/第(\d+)節/g)];
  if (all.length === 0) return { pre, ordinal: null };
  const last = all[all.length - 1]!;
  return { pre: pre.slice(0, last.index!), ordinal: Number(last[1]) };
}

const SKILL_TOKEN_SOURCE = "(?<![\\w.\\-/])(agentdev-[a-z0-9][a-z0-9-]*)(?![\\w.\\-/])";

function skillTokenMatches(text: string): RegExpExecArray[] {
  return [...text.matchAll(new RegExp(SKILL_TOKEN_SOURCE, "g"))];
}

function lastSkillToken(pre: string): { name: string; end: number } | null {
  const matches = skillTokenMatches(pre);
  const last = matches[matches.length - 1];
  if (!last) return null;
  return { name: last[1]!, end: (last.index ?? 0) + last[1]!.length };
}

function lastBacktickMdHint(between: string): string | null {
  const matches = [
    ...between.matchAll(/(?:references\/|templates\/|scripts\/)?[A-Za-z0-9][\w.-]*\.md/g),
  ];
  const last = matches[matches.length - 1];
  return last ? last[0] : null;
}

interface Owner {
  kind: "design" | "skill" | "doc" | "none";
  name: string;
  docHint: string | null;
  hintQuoted: string | null;
}

/**
 * 引用直前の所有者表現の判定。 所有者手掛かりと引用の間に文末（。）がある場合は
 * 手掛かりを無効とする（値の例示「該当なし」「N/A」等を引用と誤認しないため）。
 */
function detectOwner(preRaw: string, index: NameIndex, firstChainQuote: string | null): Owner | null {
  const { pre } = trimPreAtOrdinal(preRaw);
  const qSuffix = firstChainQuote !== null ? `「${firstChainQuote}」` : "";

  const linkAtEnd = pre.match(/\[[^\]]*\]\(([^)\s]+)\)\s*(?:の)?\s*$/);

  // (1) 本スキルの → 自己 skill の SKILL.md
  if (/本スキルの\s*$/.test(pre)) {
    return { kind: "skill", name: "@self-skill", docHint: null, hintQuoted: null };
  }
  // (2) 本 Gate の 等（Design/Skill/文書以外の所有者）は候補外
  if (/(?:本|同)\s*(?:Gate|gate|コマンド|command|workflow|規約|節)\s*の?\s*$/.test(pre)) {
    return { kind: "none", name: "", docHint: null, hintQuoted: null };
  }
  // (3) 知識文書 `x`
  const km = pre.match(/(?:知識文書|知識 doc|knowledge)\s*`?([a-z0-9][a-z0-9-]*)`?\s*$/);
  if (km && km[1] !== undefined) {
    return { kind: "doc", name: `@knowledge:${km[1]}`, docHint: null, hintQuoted: null };
  }
  // (4) Design identity + Design（末尾。参照文書の後押しを含む）
  for (const idk of index.identityKeys) {
    const pattern = new RegExp("(?:^|[\\s（(「、。`])" + escapeRe(idk.key) + "`?\\s*Design\\b[^「]*$");
    if (pattern.test(pre)) {
      const keyIdx = pre.search(new RegExp("(?:^|[\\s（(「、。`])" + escapeRe(idk.key) + "`?\\s*Design\\b"));
      const afterDesign = pre.slice(keyIdx + pre.slice(keyIdx).indexOf("Design") + 6);
      const refDocMd = afterDesign.match(/((?:references\/)?[\w.-]+\.md)/);
      const refDocQuoted = `${pre}${qSuffix}`.match(/参照文書\s*「([^」]+)」\s*の?\s*$/);
      return {
        kind: "design",
        name: idk.key,
        docHint: refDocMd ? refDocMd[1]! : null,
        hintQuoted: refDocQuoted ? refDocQuoted[1]! : null,
      };
    }
  }
  // (4b) 逆順 Design 形: Design `key`（の）?
  const rev = pre.match(/(?:^|[\s（(「、。`])Design\s*`?([A-Za-z0-9][\w.-]*?)`?\s*(?:の)?\s*$/);
  if (rev && rev[1] !== undefined) {
    const key = rev[1];
    const resolved =
      index.identityKeys.find((k) => k.key === key) ??
      index.identityKeys.find((k) => k.key === key.replace(/\.md$/, ""));
    if (resolved) {
      const refDocQuoted = `${pre}${qSuffix}`.match(/参照文書\s*「([^」]+)」\s*の?\s*$/);
      return {
        kind: "design",
        name: resolved.key,
        docHint: null,
        hintQuoted: refDocQuoted ? refDocQuoted[1]! : null,
      };
    }
  }
  // (5) 本/同 … Design（自己 skill 関連 Design／直前言及 skill の Design）
  if (/(?:^|[\s（(、。])本[^「（）()\n]{0,30}Design\s*$/.test(pre)) {
    return { kind: "design", name: "@self", docHint: null, hintQuoted: null };
  }
  if (/(?:^|[\s（(、。])同[^「（）()\n]{0,30}Design\s*$/.test(pre)) {
    const tok = lastSkillToken(pre);
    if (tok !== null) return { kind: "design", name: `@skill:${tok.name}`, docHint: null, hintQuoted: null };
    return { kind: "design", name: "@self", docHint: null, hintQuoted: null };
  }
  // (6) skill token（最右）+ 文書ヒント / 参照文書「…」 / scripts|references|templates README
  const tok = lastSkillToken(pre);
  if (tok !== null) {
    const between = pre.slice(tok.end);
    if (between.includes("。")) {
      // 文末を挟んだ skill token は引用の所有者ではない。直後にリンクがあればリンク先を所有者とする。
      if (linkAtEnd && linkAtEnd[1] !== undefined) {
        return { kind: "doc", name: `@link:${linkAtEnd[1]}`, docHint: null, hintQuoted: null };
      }
      return { kind: "none", name: "", docHint: null, hintQuoted: null };
    }
    const refDocQuoted = `${between}${qSuffix}`.match(/(?:^|[^「])?参照文書\s*「([^」]+)」\s*(?:の)?\s*$/);
    if (refDocQuoted && refDocQuoted[1] !== undefined) {
      return { kind: "skill", name: tok.name, docHint: null, hintQuoted: refDocQuoted[1] };
    }
    const readmeHint = between.match(/(scripts|references|templates)\s+README\s*$/);
    const docHint = readmeHint
      ? `${readmeHint[1]}/README.md`
      : lastBacktickMdHint(between);
    return { kind: "skill", name: tok.name, docHint, hintQuoted: null };
  }
  // (7) 文書名 owner
  const docm = pre.match(
    /`?((?:references\/|templates\/|scripts\/)?(?:SKILL|skill)\.md|(?:references\/|templates\/|scripts\/)?[A-Za-z0-9][\w.-]*\.md)`?\s*(?:の)?\s*$/,
  );
  if (docm && docm[1] !== undefined) {
    return { kind: "doc", name: docm[1], docHint: null, hintQuoted: null };
  }
  if (linkAtEnd && linkAtEnd[1] !== undefined) {
    return { kind: "doc", name: `@link:${linkAtEnd[1]}`, docHint: null, hintQuoted: null };
  }
  return null;
}

function resolveQuotes(
  targetDoc: ParsedFile,
  steps: Step[],
  ordinal: number | null,
  initialScope: Heading[] | null,
): string | null {
  const hs = headingsOf(targetDoc);
  let scope: Heading[] = initialScope ?? hs;
  for (let qi = 0; qi < steps.length; qi++) {
    const step = steps[qi]!;
    if (qi === 0 && ordinal !== null) {
      const numbered = hs.filter((h) => h.num === ordinal);
      const h = numbered.length === 1 ? numbered[0]! : hs[ordinal - 1];
      if (!h) return `未解決（${targetDoc.path} の第${ordinal}節が存在しない）`;
      scope = sectionScope(hs, h);
      continue;
    }
    const searchScope = qi > 0 && step.nested ? scope : initialScope && qi === 0 ? initialScope : hs;
    const matches = searchScope.filter((h) => quoteMatchesStep(step.q, h));
    if (matches.length === 0) {
      return `未解決（${targetDoc.path} の有効範囲に「${step.q}」と一致する節なし）`;
    }
    if (matches.length > 1) {
      return `曖昧（${targetDoc.path} 内で「${step.q}」に一致する節が ${matches.length} 個: L${matches.map((m) => m.line).join(",L")}）`;
    }
    scope = sectionScope(hs, matches[0]!);
  }
  return null;
}

function resolveSkillOwnerTarget(
  ctx: IntegrityContext,
  owner: Owner,
): { targetRel: string | null; sectionScoped: boolean; error: string | null } {
  const sk = `src/common/skills/${owner.name}`;
  if (!ctx.pathExists(sk)) {
    return { targetRel: null, sectionScoped: false, error: `未解決（Skill 所有者「${owner.name}」が存在しない）` };
  }
  if (owner.hintQuoted !== null) {
    const q = owner.hintQuoted;
    const skillMd = getDoc(ctx, `${sk}/SKILL.md`);
    const bySection = skillMd ? headingsOf(skillMd).filter((h) => quoteMatchesStep(q, h)) : [];
    const byDocH1 = docSetOfSkill(ctx, sk).filter((d) => {
      const dd = getDoc(ctx, d);
      if (dd === null) return false;
      const h1 = dd.lines.map((l) => l.match(/^#\s+(.*)$/)).find(Boolean);
      return h1 !== undefined && h1 !== null && stripEmphasis(h1[1]!) === q;
    });
    if (byDocH1.length === 1) {
      return { targetRel: byDocH1[0]!, sectionScoped: false, error: null };
    }
    if (byDocH1.length === 0 && bySection.length === 1) {
      return { targetRel: `${sk}/SKILL.md`, sectionScoped: true, error: null };
    }
    if (byDocH1.length === 0 && bySection.length === 0) {
      return {
        targetRel: null,
        sectionScoped: false,
        error: `未解決（Skill「${owner.name}」内に参照文書「${q}」なし）`,
      };
    }
    return {
      targetRel: null,
      sectionScoped: false,
      error: `曖昧（Skill「${owner.name}」内で「${q}」に一致する候補が ${byDocH1.length + bySection.length} 個）`,
    };
  }
  if (owner.docHint !== null) {
    const cands = docSetOfSkill(ctx, sk).filter(
      (d) => d === `${sk}/${owner.docHint}` || d.endsWith(`/${owner.docHint}`),
    );
    if (cands.length === 0) {
      return {
        targetRel: null,
        sectionScoped: false,
        error: `未解決（Skill「${owner.name}」内に文書「${owner.docHint}」なし）`,
      };
    }
    if (cands.length > 1) {
      return {
        targetRel: null,
        sectionScoped: false,
        error: `曖昧（Skill「${owner.name}」内で文書「${owner.docHint}」が ${cands.length} 個）`,
      };
    }
    return { targetRel: cands[0]!, sectionScoped: false, error: null };
  }
  const target = `${sk}/SKILL.md`;
  if (!ctx.pathExists(target)) {
    return { targetRel: null, sectionScoped: false, error: `未解決（Skill「${owner.name}」の SKILL.md なし）` };
  }
  return { targetRel: target, sectionScoped: false, error: null };
}

function resolveChain(
  ctx: IntegrityContext,
  index: NameIndex,
  doc: ParsedFile,
  chain: Chain,
  line: string,
): string | null {
  const preRaw = line.slice(0, chain.startIdx);
  const { pre, ordinal: preOrdinal } = trimPreAtOrdinal(preRaw);
  let owner = detectOwner(pre, index, chain.steps[0]?.q ?? null);
  if (owner === null) return null;
  if (owner.kind === "none") return null;
  const ordinal = chain.ordinal ?? preOrdinal;

  // (1) 本スキルの: 自己 skill
  if (owner.kind === "skill" && owner.name === "@self-skill") {
    const sk = skillOfDoc(doc.path);
    if (sk === null) return null;
    owner = { ...owner, name: sk.split("/").pop()! };
  }

  let targetRel: string | null = null;
  let initialScope: Heading[] | null = null;
  if (owner.kind === "design") {
    let cands: string[] = [];
    if (owner.name === "@self") {
      const sk = skillOfDoc(doc.path);
      if (sk === null) {
        return "未解決（参照元が skill 内でないため「本」形式の Design 所有者を解決不能）";
      }
      const base = sk.split("/").pop()!;
      const stems = new Set([
        base,
        base.replace(/^agentdev-/, ""),
        base.replace(/^agentdev-workflow-/, ""),
      ]);
      cands = index.designDocs
        .filter((d) => stems.has((d.rel.split("/").pop() ?? "").replace(/\.md$/, "")))
        .map((d) => d.rel);
    } else if (owner.name.startsWith("@skill:")) {
      const base = owner.name.slice("@skill:".length);
      const stems = new Set([
        base,
        base.replace(/^agentdev-/, ""),
        base.replace(/^agentdev-workflow-/, ""),
      ]);
      cands = index.designDocs
        .filter((d) => stems.has((d.rel.split("/").pop() ?? "").replace(/\.md$/, "")))
        .map((d) => d.rel);
    } else {
      const idk = index.identityKeys.find((k) => k.key === owner.name);
      cands = idk ? idk.rels : [];
      if (cands.length === 0 && owner.name.includes("/")) {
        const lastSeg = owner.name.split("/").pop()!;
        const ik = index.identityKeys.find((k) => k.key === lastSeg);
        cands = ik ? ik.rels : [];
      }
    }
    if (owner.hintQuoted !== null || owner.docHint !== null) {
      let docCands: string[] = [];
      if (owner.docHint !== null) {
        const hintBase = owner.docHint.split("/").pop()!;
        docCands = index.designDocs
          .filter((d) => (d.rel.split("/").pop() ?? "") === hintBase)
          .map((d) => d.rel);
      } else {
        const q = owner.hintQuoted!;
        docCands = index.designDocs.filter((d) => d.h1 === q).map((d) => d.rel);
      }
      if (docCands.length === 1) targetRel = docCands[0]!;
      else if (docCands.length === 0) {
        return `未解決（Design 所有者「${owner.name}」の参照文書「${owner.hintQuoted ?? owner.docHint}」が docs/designs 配下に存在しない）`;
      } else {
        return `曖昧（参照文書「${owner.hintQuoted ?? owner.docHint}」に一致する docs/designs 配下の文書が ${docCands.length} 個: ${docCands.join(", ")}）`;
      }
    } else {
      if (cands.length === 0) {
        return `未解決（Design 所有者「${owner.name}」に一致する Design 文書なし）`;
      }
      if (cands.length > 1) {
        return `曖昧（Design 所有者「${owner.name}」に一致する Design が ${cands.length} 個: ${cands.join(", ")}）`;
      }
      targetRel = cands[0]!;
    }
  } else if (owner.kind === "skill") {
    const r = resolveSkillOwnerTarget(ctx, owner);
    if (r.error !== null) return r.error;
    targetRel = r.targetRel;
    if (r.sectionScoped) {
      const skillMd = getDoc(ctx, r.targetRel!);
      if (skillMd !== null) {
        const hs = headingsOf(skillMd);
        const q = owner.hintQuoted!;
        const section = hs.find((h) => quoteMatchesStep(q, h));
        if (section !== undefined) initialScope = sectionScope(hs, section);
      }
    }
  } else if (owner.kind === "doc") {
    if (owner.name.startsWith("@knowledge:")) {
      const name = owner.name.slice("@knowledge:".length);
      targetRel = `docs/knowledge/${name}.md`;
      if (!ctx.pathExists(targetRel)) {
        return `未解決（知識文書「${name}」が docs/knowledge 配下に存在しない）`;
      }
    } else if (owner.name.startsWith("@link:")) {
      const href = owner.name.slice("@link:".length).split("#")[0]!;
      const rel = normRel(`${posixDirname(doc.path)}/${href}`);
      if (!ctx.pathExists(rel)) {
        return `未解決（リンク先「${href}」が存在しない）`;
      }
      targetRel = rel;
    } else {
      const sk = skillOfDoc(doc.path);
      const cands: string[] = [];
      if (sk !== null) {
        for (const d of docSetOfSkill(ctx, sk)) {
          if (d === `${sk}/${owner.name}` || d.split("/").pop() === owner.name.split("/").pop()) {
            cands.push(d);
          }
        }
      }
      for (const rootMd of ["AGENTS.md", "README.md"]) {
        if (owner.name === rootMd && ctx.pathExists(rootMd)) cands.push(rootMd);
      }
      if (cands.length === 0) return `未解決（文書「${owner.name}」の解決先なし）`;
      if (cands.length > 1) {
        return `曖昧（文書「${owner.name}」に一致する候補が ${cands.length} 個: ${cands.join(", ")}）`;
      }
      targetRel = cands[0]!;
    }
  } else {
    return null;
  }

  const targetDoc = getDoc(ctx, targetRel!);
  if (targetDoc === null) {
    return `未解決（参照先文書「${targetRel}」を読み取れない）`;
  }
  const steps = owner.hintQuoted !== null ? chain.steps.slice(1) : chain.steps;
  if (steps.length === 0 && ordinal === null) return null;
  return resolveQuotes(targetDoc, steps, ordinal, initialScope);
}

/** IR-078 本体: 1 ファイルの名前解決参照を検査する。 */
export function checkNameReferences(
  file: ParsedFile,
  ctx: IntegrityContext,
  index: NameIndex,
): MdDetection[] {
  const out: MdDetection[] = [];
  const cb = codeBlockFlags(file.lines);
  for (let i = 0; i < file.lines.length; i++) {
    if (cb[i]) continue;
    const raw = file.lines[i] ?? "";
    if (i === 0 && raw.trimEnd() === "---") continue;
    const line = stripHtmlComments(raw);
    if (!line.includes("「")) continue;
    const spans = backtickSpans(line);
    for (const chain of parseChains(line)) {
      if (inSpans(chain.startIdx, spans)) continue;
      const err = resolveChain(ctx, index, file, chain, line);
      if (err !== null) {
        out.push({ line: i + 1, kind: "name-resolution", detail: err });
      }
    }
  }
  return out;
}

// ---------- IR-058 拡張: Skill 名存在 ----------

const SKILL_PLACEHOLDER_STEMS = /^(x{2,}|sample|example|foo|bar|baz)$/;

/** skill 名トークンの抽出（プレースホルダー・既知集合は呼び出し側で除外）。 */
export function extractSkillNameTokens(file: ParsedFile): { line: number; token: string }[] {
  const out: { line: number; token: string }[] = [];
  const cb = codeBlockFlags(file.lines);
  for (let i = 0; i < file.lines.length; i++) {
    if (cb[i]) continue;
    const raw = file.lines[i] ?? "";
    if (i === 0 && raw.trimEnd() === "---") continue;
    const line = stripHtmlComments(raw);
    for (const m of skillTokenMatches(line)) {
      const token = m[1]!;
      if (token.endsWith("-")) continue;
      const stem = token.slice("agentdev-".length);
      if (SKILL_PLACEHOLDER_STEMS.test(stem)) continue;
      out.push({ line: i + 1, token });
    }
  }
  return out;
}

/** IR-058 拡張用の既知集合（src/common/skills + tools/plugins 領域）。 */
export function collectKnownSkillNames(ctx: IntegrityContext): Set<string> {
  const known = new Set<string>();
  for (const name of ctx.listDir("src/common/skills")) known.add(name);
  for (const dir of ["src/common/tools", "src/opencode/plugins", "src/opencode/tools"]) {
    for (const name of ctx.listDir(dir)) known.add(name);
  }
  for (const h of HOSTS) {
    for (const name of ctx.listDir(`src/${h}/plugins`)) known.add(name);
    for (const name of ctx.listDir(`src/${h}/tools`)) known.add(name);
  }
  return known;
}
