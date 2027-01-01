// agentdev-gh Custom Tool の Local 実現（GhRunner。GitHub 版と同一の操作契約をローカルIssueの読み書きへ読み替える）。
//
// 同一の操作契約（contracts.ts の16操作）を、GitHub Issue/PR の代わりに
// ローカルIssue（`.agentdev/issues/issue-{NNNN}.md`、単一採番空間）の
// 読み書きへ読み替える。Workflow は GitHub 実装（runner-cli.ts）と本実装の
// 差を認識しない。
//
// 読み替え規則（意味仕様の原本: ローカル case-file Design、操作用定義: case-schema/）:
//   - Issue 番号 = ローカルIssue番号（4 桁ゼロ埋め、欠番再利用なし、role ごとに採番を分けない）
//   - frontmatter = 共通メタデータ（id/title/role/status/created_at/updated_at/closed_at/labels/comment_seq）
//   - role: tracking は追跡Issue 6状態、role: case は Case 実行 6状態（role 条件付きスキーマ）
//   - Issue state = status の非終端 → open、終端 → closed（role ごとの終端判定）
//   - PR 系操作（pr_*）の対象は role: case のローカルIssueに限る
//   - 論理 PR 本文 = `## マージ前確認` / `## Design確定候補` / `## Findings / Capture候補`
//     の3セクションの定義順直列化。PR タイトルの正は マージ前確認 内の PR タイトル行
//   - Comment 操作（comment_*）は role により読み替え先セクションを分岐する
//     （tracking: `## 検討経過`、case: `## 作業ログ`）
//   - コメント相当エントリは `### c{NN} {ISO 8601}` 見出し（更新時 `(updated {ISO 8601})`
//     接尾辞）を持ち、commentId の物理表現は `issue-{NNNN}-c{NN}`（公開型は文字列）。
//     採番の最高水位標は frontmatter `comment_seq`（初回コメント書込時に初期化、単調増加、
//     削除による欠番は再利用しない）。採番なしの旧形式エントリ（`### {ISO 8601}` のみの
//     見出し）と role: case の無区切り作業ログは本実装では解釈・移行せず、Comment 操作は
//     operation-failed で拒否する（移行は /agentdev/migrate が単独所有する）
//   - コメント書込はファイル全体の原子的書込み（一時ファイル書込み後にリネーム）で行う
//   - 出力 URL = ローカルIssueファイルの絶対パス（GitHub 実装の URL に代わる一意識別子）
//   - 本文の内容Routing（テンプレート展開等）は本 Tool の責務外（呼出し側の責務）
//
// 物理写像（role/状態と frontmatter/ラベルの対応）の機械適用は
// Tool 本体の tracking-schema.ts が所有する写像表に従う。


import * as fs from "node:fs";
import * as path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import type {
  GhRunner,
  GhRunnerFailureClass,
  GhRunnerReply,
  GhRunnerRequest,
} from "../runner.ts";
import type { GhToolOperation } from "../contracts.ts";
import { defaultCloseAcceptanceIo, verifyCloseAcceptanceForClose, type CloseAcceptanceIo } from "../close-acceptance.ts";
import {
  LOCAL_TRACKING_STATUS_VALUES,
  REOPEN_TRACKING_STATE,
  type CloseReason,
  type IssueRole,
} from "../tracking-schema.ts";
import { loadLocalCaseSchema } from "./local-schema-loader.ts";

const ISSUE_FILE_PREFIX = "issue-";
const ISSUE_FILE_SUFFIX = ".md";
const FRONTMATTER_DELIMITER = "---";
const MAX_ISSUE_NUMBER = 9999;
const ISO_8601_RE = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d+)?(?:Z|[+-]\d{2}:\d{2})$/;

// case-schema rules yaml の実行時消費（スキーマ定義の yaml 単一所有と runtime 読込化）。
// frontmatter 必須フィールド・id パターン・role 値域・forbidden フィールド・
// comment_seq 最小値、status 値域・labels 値域・終端状態・本文見出しの実行時強制箇所は
// case-schema/rules/{frontmatter,status,labels,headings}.yaml を runtime 読込で消費する。
// yaml 欠損・スキーマ不適合時は import 時に fail-closed で停止する。
const RUNNER_DIR = path.dirname(fileURLToPath(import.meta.url));
const CASE_SCHEMA_RULES_DIR = path.join(RUNNER_DIR, "case-schema", "rules");
const SCHEMA = loadLocalCaseSchema(CASE_SCHEMA_RULES_DIR);

// tracking 値域は local case-schema（tracking_status_enum）を正として消費する。
// Tool 本体の写像表（tracking-schema.ts LOCAL_TRACKING_STATUS_VALUES）との不一致は
// 起動時に fail-closed で検出する（独立所有の同期条件の機械検証）。
if (SCHEMA.trackingStatusValues.join("|") !== LOCAL_TRACKING_STATUS_VALUES.join("|")) {
  throw new Error(
    `local case-schema status.yaml tracking_status_enum (${SCHEMA.trackingStatusValues.join(", ")}) ` +
      `does not match tracking-schema.ts LOCAL_TRACKING_STATUS_VALUES (${LOCAL_TRACKING_STATUS_VALUES.join(", ")})`,
  );
}

// role 値域は frontmatter.yaml（fields.role.enum）を正として消費する。実行時分岐の
// 型（IssueRole）と値域の不一致は起動時に fail-closed で検出する。
if (SCHEMA.frontmatter.roleValues.join("|") !== "tracking|case") {
  throw new Error(
    `local case-schema frontmatter.yaml fields.role.enum (${SCHEMA.frontmatter.roleValues.join(", ")}) ` +
      `does not match the runner role values (tracking, case)`,
  );
}

// id パターン（^issue-[0-9]{4}$）は frontmatter.yaml fields.id.pattern を正として消費する。
const ISSUE_ID_PATTERN = new RegExp(SCHEMA.frontmatter.idPattern);

const HEADING_WORKLOG = SCHEMA.caseHeadingsByNumber[8] ?? "";
const HEADING_DISCUSSION = SCHEMA.commentSections.tracking;
const HEADING_MERGE_CHECK = SCHEMA.caseHeadingsByNumber[9] ?? "";
const HEADING_MERGE_RESULT = SCHEMA.caseHeadingsByNumber[12] ?? "";
const HEADING_DESIGN_CANDIDATES = SCHEMA.caseHeadingsByNumber[10] ?? "";
const HEADING_FINDINGS = SCHEMA.caseHeadingsByNumber[11] ?? "";
const HEADINGS_BEFORE_WORKLOG = [
  HEADING_MERGE_CHECK,
  HEADING_DESIGN_CANDIDATES,
  HEADING_FINDINGS,
];
const PR_BODY_SECTIONS = HEADINGS_BEFORE_WORKLOG;
for (const [num, heading] of Object.entries(SCHEMA.caseHeadingsByNumber)) {
  if ([8, 9, 10, 11, 12].includes(Number(num))) {
    if (!heading) {
      throw new Error(`local case-schema headings.yaml case_headings number ${num} has no heading`);
    }
  }
}

const CASE_TERMINAL_STATUSES = [...SCHEMA.terminalStates.case];
const CASE_STATUS_VALUES = SCHEMA.caseStatusValues;
const CASE_LABEL_VALUES = SCHEMA.caseLabelValues;

const PR_TITLE_PREFIX = "### PR title: ";
const PR_BASE_PREFIX = "### PR base: ";
const PR_HEAD_PREFIX = "### PR head: ";
// PR 状態行の様式（prefix・値域・記録値）は case-schema headings.yaml pr_state_line の
// 機械可読定義を正として消費する。
const PR_STATE_PREFIX = SCHEMA.prStateLine.prefix;
const PR_STATE_VALUES = SCHEMA.prStateLine.values;
const PR_STATE_CREATE_VALUE = SCHEMA.prStateLine.createValue;
const PR_STATE_CLOSED_VALUE = SCHEMA.prStateLine.closedValue;

const COMMENT_ENTRY_HEADING_RE = /^### c(\d{2,}) (\S+)(?: \(updated (\S+)\))?$/;
// 採番なし見出し（`### {語}`、現行形式の `### c{NN} {ISO 8601}` とは一致しない）。
// 旧形式エントリの検知に使い、解釈・採番・移行には使わない（migrate が単独所有する）。
const UNNUMBERED_ENTRY_HEADING_RE = /^### (\S+)$/;
const COMMENT_ID_RE = /^issue-(\d{4})-c(\d{2,})$/;

export interface LocalRunnerOptions {
  /** ローカルIssueの配置ディレクトリ（`.agentdev/issues`）。 */
  readonly issuesDir: string;
  /** 日時の注入点（テスト用）。省略時は実行時刻。 */
  readonly now?: () => Date;
  readonly closeAcceptanceIo?: CloseAcceptanceIo;
}

/** ローカルIssueの共通メタデータ（frontmatter）。 */
export interface LocalIssueFrontmatter {
  readonly id: string;
  readonly title: string;
  readonly role: IssueRole;
  readonly status: string;
  readonly created_at: string;
  readonly updated_at: string;
  readonly closed_at: string;
  readonly labels: readonly string[];
  /** コメント採番の最高水位標（任意。初回コメント書込時に初期化し単調増加）。 */
  readonly comment_seq?: number;
}

/** role 条件付きスキーマの検証結果。 */
export interface LocalIssueValidation {
  readonly valid: boolean;
  readonly errors: readonly string[];
}

/** role ごとの status 値域（role 条件付きスキーマの機械検証用）。 */
export function localStatusValues(role: IssueRole): readonly string[] {
  return role === "tracking" ? LOCAL_TRACKING_STATUS_VALUES : CASE_STATUS_VALUES;
}

/**
 * role ごとの labels 値域（同上）。tracking は値域の列挙拘束とラベル値域の
 * 機械検証の適用外（原則空配列・通常ラベルの任意付与可）であり値域定義を持たない。
 * role: case の値域所属検証は現行どおり維持する。
 */
export function localLabelValues(role: IssueRole): readonly string[] {
  return role === "case" ? CASE_LABEL_VALUES : [];
}

/** role ごとの終端 status。 */
export function localTerminalStatuses(role: IssueRole): readonly string[] {
  return role === "tracking" ? ["closed"] : CASE_TERMINAL_STATUSES;
}

/** role 条件付きスキーマの検証（共通メタデータ、status 値域、labels 値域、closed_at 条件）。 */
export function validateLocalIssue(
  fm: LocalIssueFrontmatter,
  fileName: string,
): LocalIssueValidation {
  const errors: string[] = [];
  const expectedId = `${ISSUE_FILE_PREFIX}${fileName.replace(ISSUE_FILE_PREFIX, "").replace(ISSUE_FILE_SUFFIX, "")}`;
  if (fm.id !== fileName.replace(ISSUE_FILE_SUFFIX, "") && fm.id !== expectedId) {
    errors.push(`id must match the file name (${fileName})`);
  }
  if (!ISSUE_ID_PATTERN.test(fm.id)) {
    errors.push(`id must be ${ISSUE_FILE_PREFIX}{NNNN}: ${fm.id}`);
  }
  if (fm.title.length === 0) errors.push("title must not be empty");
  if (fm.role !== "tracking" && fm.role !== "case") {
    errors.push(`role must be tracking or case: ${fm.role}`);
    return { valid: false, errors };
  }
  if (!localStatusValues(fm.role).includes(fm.status)) {
    errors.push(`status '${fm.status}' is not in the ${fm.role} status values`);
  }
  // tracking の labels 値域は列挙拘束と機械検証の適用外（原則空配列・通常ラベルの
  // 任意付与可）。role: case の値域所属検証は現行どおり維持する。
  if (fm.role === "case") {
    const labelValues = localLabelValues(fm.role);
    for (const label of fm.labels) {
      if (!labelValues.includes(label)) {
        errors.push(`label '${label}' is not in the ${fm.role} label values`);
      }
    }
  }
  const terminal = localTerminalStatuses(fm.role).includes(fm.status);
  if (terminal && fm.closed_at.length === 0) {
    errors.push("terminal status requires closed_at");
  }
  if (!terminal && fm.closed_at.length > 0) {
    errors.push("non-terminal status must not have closed_at");
  }
  const commentSeqMinimum = SCHEMA.frontmatter.commentSeqMinimum ?? 0;
  if (fm.comment_seq !== undefined && (!Number.isInteger(fm.comment_seq) || fm.comment_seq < commentSeqMinimum)) {
    errors.push(`comment_seq must be an integer of at least ${commentSeqMinimum}: ${String(fm.comment_seq)}`);
  }
  if (!isValidIsoTimestamp(fm.created_at)) {
    errors.push(`created_at must be ISO 8601 timestamp: ${fm.created_at}`);
  }
  if (!isValidIsoTimestamp(fm.updated_at)) {
    errors.push(`updated_at must be ISO 8601 timestamp: ${fm.updated_at}`);
  }
  if (fm.closed_at.length > 0 && !isValidIsoTimestamp(fm.closed_at)) {
    errors.push(`closed_at must be ISO 8601 timestamp: ${fm.closed_at}`);
  }
  return { valid: errors.length === 0, errors };
}

function isValidIsoTimestamp(value: string): boolean {
  return ISO_8601_RE.test(value) && !Number.isNaN(Date.parse(value));
}

/**
 * 各行がコードフェンス（```）の内側（開始・終了フェンス行自体も含む）にあるかを返す。
 * 閉じられていないフェンスは末尾まで内側とみなす。
 */
function computeFenceMask(lines: readonly string[]): boolean[] {
  const inFence = new Array<boolean>(lines.length).fill(false);
  let inside = false;
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i] ?? "";
    if (/^\s{0,3}```/.test(line)) {
      inFence[i] = true;
      inside = !inside;
      continue;
    }
    inFence[i] = inside;
  }
  return inFence;
}

/** role ごとの必須本文見出し（コードフェンス外）を検証する。 */
export function validateLocalIssueBody(bodyAfterFrontmatter: string, role: IssueRole): LocalIssueValidation {
  const required = SCHEMA.requiredHeadings[role];
  if (required.length === 0) return { valid: true, errors: [] };
  const lines = toLf(bodyAfterFrontmatter).split("\n");
  const errors: string[] = [];
  for (const heading of required) {
    if (sectionSpans(lines, heading).length === 0) {
      errors.push(`role '${role}' requires heading '${heading}'`);
    }
  }
  return { valid: errors.length === 0, errors };
}

/** status 遷移の可否をスキーマ定義に基づいて判定する。 */
function isAllowedStatusTransition(
  role: IssueRole,
  from: string,
  to: string,
  via: "issue_update" | "issue_close" | "issue_reopen",
): { allowed: boolean; reason?: string } {
  if (from === to) return { allowed: true };
  if (role === "tracking") {
    if (localTerminalStatuses("tracking").includes(from)) {
      if (via === "issue_reopen" && to === REOPEN_TRACKING_STATE) return { allowed: true };
      return { allowed: false, reason: `tracking terminal status '${from}' cannot transition to '${to}' via ${via}` };
    }
    if (localTerminalStatuses("tracking").includes(to)) {
      if (via === "issue_close") return { allowed: true };
      return { allowed: false, reason: `tracking status '${from}' can transition to terminal '${to}' only via issue_close` };
    }
    if (via === "issue_update" && localStatusValues("tracking").includes(to)) {
      return { allowed: true };
    }
    return { allowed: false, reason: `invalid tracking transition '${from}' -> '${to}' via ${via}` };
  }
  for (const forbidden of SCHEMA.forbiddenTransitions) {
    if (forbidden.from === from && (forbidden.to === "*" || forbidden.to === to)) {
      return { allowed: false, reason: forbidden.reason || `forbidden transition '${from}' -> '${to}'` };
    }
  }
  if (via === "issue_update" && to === "closed") {
    return { allowed: false, reason: "transition to 'closed' must go through issue_close from 'review'" };
  }
  const matched = SCHEMA.caseTransitions.some(
    (rule) => rule.from.includes(from) && rule.to.includes(to),
  );
  if (!matched) {
    return { allowed: false, reason: `case transition '${from}' -> '${to}' is not permitted` };
  }
  return { allowed: true };
}

function isRecord(v: unknown): v is Record<string, unknown> {
  return typeof v === "object" && v !== null;
}

function toLf(text: string): string {
  return text.replace(/\r\n/g, "\n");
}

function issueFileName(number: number): string {
  return `${ISSUE_FILE_PREFIX}${String(number).padStart(4, "0")}${ISSUE_FILE_SUFFIX}`;
}

/**
 * Windows では既存ファイルの置換を伴う rename が、直前の書込みハンドル解放や
 * 検索インデクサ等の一時的な保持で非決定的に EPERM / EACCES になる。
 * 短期の bounded retry（指数バックオフ、最大約150ms）で吸収する。
 * リトライ不能な失敗は初回エラーをそのまま伝播する。
 */
function renameReplacingFile(from: string, to: string): void {
  const backoffMs = [0, 10, 20, 40, 80];
  let lastError: unknown = null;
  for (const wait of backoffMs) {
    if (wait > 0) sleepSync(wait);
    try {
      fs.renameSync(from, to);
      return;
    } catch (e) {
      const code = (e as { code?: string }).code;
      if (code !== "EPERM" && code !== "EACCES") throw e;
      lastError = e;
    }
  }
  throw lastError;
}

/** 同期スリープ（メインスレッドを待機させる。retry 経路のみで使用）。 */
function sleepSync(ms: number): void {
  Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms);
}

function parseIssueNumber(fileName: string): number | null {
  if (!fileName.startsWith(ISSUE_FILE_PREFIX) || !fileName.endsWith(ISSUE_FILE_SUFFIX)) return null;
  const digits = fileName.slice(ISSUE_FILE_PREFIX.length, -ISSUE_FILE_SUFFIX.length);
  if (!/^\d{4}$/.test(digits)) return null;
  const n = Number.parseInt(digits, 10);
  return Number.isInteger(n) && n > 0 ? n : null;
}

function quoteYamlString(value: string): string {
  return `"${value.replace(/\\/g, "\\\\").replace(/"/g, '\\"')}"`;
}

function serializeFrontmatter(fm: LocalIssueFrontmatter): string {
  const labels = fm.labels.length > 0 ? `[${fm.labels.join(", ")}]` : "[]";
  const lines = [
    FRONTMATTER_DELIMITER,
    `id: ${fm.id}`,
    `title: ${quoteYamlString(fm.title)}`,
    `role: ${fm.role}`,
    `status: ${fm.status}`,
    `created_at: ${quoteYamlString(fm.created_at)}`,
    `updated_at: ${quoteYamlString(fm.updated_at)}`,
    `closed_at: ${fm.closed_at.length > 0 ? quoteYamlString(fm.closed_at) : '""'}`,
    `labels: ${labels}`,
  ];
  if (fm.comment_seq !== undefined) lines.push(`comment_seq: ${fm.comment_seq}`);
  lines.push(FRONTMATTER_DELIMITER);
  return lines.join("\n");
}

interface ParsedIssue {
  readonly fm: LocalIssueFrontmatter;
  readonly bodyAfterFrontmatter: string;
  readonly raw: string;
  /** frontmatter の閉じデリミタ（`---`）の行番号（0 基）。 */
  readonly fmEndLine: number;
}

function unquoteYamlString(v: string): string {
  if (v.length >= 2 && v.startsWith('"') && v.endsWith('"')) {
    return v.slice(1, -1).replace(/\\"/g, '"').replace(/\\\\/g, "\\");
  }
  return v;
}

function parseIssueWithReason(raw: string): { ok: true; parsed: ParsedIssue } | { ok: false; reason: string } {
  const text = toLf(raw);
  const lines = text.split("\n");
  if (lines[0] !== FRONTMATTER_DELIMITER) {
    return { ok: false, reason: "missing opening frontmatter delimiter" };
  }
  const end = lines.indexOf(FRONTMATTER_DELIMITER, 1);
  if (end < 0) {
    return { ok: false, reason: "missing closing frontmatter delimiter" };
  }
  const fields = new Map<string, string>();
  for (let i = 1; i < end; i++) {
    const line = lines[i];
    if (line === undefined || line.trim().length === 0 || line.trim().startsWith("#")) continue;
    const colon = line.indexOf(": ");
    if (colon <= 0) {
      return { ok: false, reason: `malformed frontmatter line ${i + 1}` };
    }
    const key = line.slice(0, colon);
    if (!/^[A-Za-z_][\w]*$/.test(key)) {
      return { ok: false, reason: `invalid frontmatter key '${key}'` };
    }
    if (fields.has(key)) {
      return { ok: false, reason: `duplicate frontmatter key '${key}'` };
    }
    fields.set(key, line.slice(colon + 2).trim());
  }
  for (const key of fields.keys()) {
    if (SCHEMA.frontmatter.forbiddenFields.includes(key)) {
      return { ok: false, reason: `forbidden frontmatter field '${key}'` };
    }
  }
  for (const name of SCHEMA.frontmatter.requiredFields) {
    if (!fields.has(name)) {
      return { ok: false, reason: `missing required frontmatter field '${name}'` };
    }
  }
  const id = fields.get("id") as string;
  const title = fields.get("title") as string;
  const role = fields.get("role") as string;
  const status = fields.get("status") as string;
  const created = fields.get("created_at") as string;
  const updated = fields.get("updated_at") as string;
  if (!SCHEMA.frontmatter.roleValues.includes(role)) {
    return { ok: false, reason: `invalid role '${role}'` };
  }
  const labelsRaw = fields.get("labels") ?? "";
  if (!labelsRaw.startsWith("[") || !labelsRaw.endsWith("]")) {
    return { ok: false, reason: `labels must be a YAML inline array: ${labelsRaw}` };
  }
  const labelsInner = labelsRaw.slice(1, -1).trim();
  const labels = labelsInner.length > 0 ? labelsInner.split(",").map((s) => s.trim()) : [];
  if (labels.some((l) => l.length === 0)) {
    return { ok: false, reason: `labels must not contain empty items: ${labelsRaw}` };
  }
  const commentSeqRaw = fields.get("comment_seq");
  let commentSeq: number | undefined;
  if (commentSeqRaw !== undefined) {
    if (!/^\d+$/.test(commentSeqRaw)) {
      return { ok: false, reason: `comment_seq must be a non-negative integer: ${commentSeqRaw}` };
    }
    commentSeq = Number.parseInt(commentSeqRaw, 10);
  }
  const fm: LocalIssueFrontmatter = {
    id,
    title: unquoteYamlString(title),
    role: role as IssueRole,
    status,
    created_at: unquoteYamlString(created),
    updated_at: unquoteYamlString(updated),
    closed_at: unquoteYamlString(fields.get("closed_at") ?? '""'),
    labels,
    ...(commentSeq !== undefined ? { comment_seq: commentSeq } : {}),
  };
  const bodyAfterFrontmatter = lines.slice(end + 1).join("\n");
  if (commentSeq !== undefined) {
    const commentHeading = fm.role === "tracking" ? HEADING_DISCUSSION : HEADING_WORKLOG;
    const span = lastSectionSpan(lines, commentHeading);
    if (span !== null) {
      const analysis = parseCommentEntries(lines, span);
      for (const entry of analysis.entries) {
        if (entry.seq !== null && entry.seq > commentSeq) {
          return {
            ok: false,
            reason: `comment_seq (${commentSeq}) is smaller than existing comment c${commentSeqLabel(entry.seq)}`,
          };
        }
      }
    }
  }
  return {
    ok: true,
    parsed: {
      fm,
      bodyAfterFrontmatter,
      raw: text,
      fmEndLine: end,
    },
  };
}

function isTerminal(role: IssueRole, status: string): boolean {
  return localTerminalStatuses(role).includes(status);
}

/** 本文の `## ` レベル2見出し行の判定（`### ` レベル3は含まない）。 */
function isLevel2Heading(line: string): boolean {
  const t = line.trim();
  return t.startsWith("## ") && t !== "## ";
}

interface SectionSpan {
  readonly start: number;
  readonly end: number;
}

function sectionSpans(lines: readonly string[], heading: string): SectionSpan[] {
  const inFence = computeFenceMask(lines);
  const spans: SectionSpan[] = [];
  for (let i = 0; i < lines.length; i++) {
    if (inFence[i]) continue;
    if (lines[i]?.trim() !== heading) continue;
    let end = lines.length;
    for (let j = i + 1; j < lines.length; j++) {
      if (inFence[j]) continue;
      if (isLevel2Heading(lines[j] ?? "")) {
        end = j;
        break;
      }
    }
    spans.push({ start: i, end });
  }
  return spans;
}

function lastSectionSpan(lines: readonly string[], heading: string): SectionSpan | null {
  const spans = sectionSpans(lines, heading);
  return spans.length > 0 ? spans[spans.length - 1]! : null;
}

/** セクション本文行（先頭・末尾の空行を除去したもの）。 */
function sectionContentLines(lines: readonly string[], span: SectionSpan): string[] {
  const content = lines.slice(span.start + 1, span.end);
  while (content.length > 0 && content[0] === "") content.shift();
  while (content.length > 0 && content[content.length - 1] === "") content.pop();
  return content;
}

/** コメント相当エントリの解析結果（行範囲で保持し、本文は byte 保存で復元する）。 */
interface CommentEntrySpan {
  /** c{NN} の採番（現行形式のエントリのみを解析する）。 */
  readonly seq: number;
  readonly createdAt: string;
  /** 更新日時（`(updated ...)` 接尾辞から。未更新は null）。 */
  readonly updatedAt: string | null;
  readonly headingIdx: number;
  readonly bodyStart: number;
  readonly bodyEnd: number;
}

interface CommentSectionAnalysis {
  readonly entries: readonly CommentEntrySpan[];
}

/**
 * コメント相当セクションの現行形式エントリを解析する。採番なしの旧形式見出しは
 * エントリとして解析しない（detectUnnumberedCommentEntries が検知して拒否するため、
 * 本関数が旧形式を扱う経路は存在しない）。
 */
function parseCommentEntries(lines: readonly string[], span: SectionSpan): CommentSectionAnalysis {
  const inFence = computeFenceMask(lines);
  const entries: CommentEntrySpan[] = [];
  let current: CommentEntrySpan | null = null;
  for (let i = span.start + 1; i < span.end; i++) {
    if (inFence[i]) continue;
    const line = lines[i] ?? "";
    const m = COMMENT_ENTRY_HEADING_RE.exec(line);
    if (m !== null) {
      if (current !== null) {
        entries.push({ ...current, bodyEnd: i });
      }
      current = {
        seq: Number.parseInt(m[1] ?? "", 10),
        createdAt: m[2] ?? "",
        updatedAt: m[3] ?? null,
        headingIdx: i,
        bodyStart: i + 1,
        bodyEnd: span.end,
      };
    }
  }
  if (current !== null) entries.push(current);
  return { entries };
}

/**
 * エントリ本文。書込規約（本文行 + 区切り空行 1 行）に従い末尾の空行 1 行を除いて
 * 復元する。
 */
function commentBodyOf(lines: readonly string[], entry: CommentEntrySpan): string {
  const body = lines.slice(entry.bodyStart, entry.bodyEnd);
  if (body.length > 0 && body[body.length - 1] === "") body.pop();
  return body.join("\n");
}

/**
 * 採番なしの旧形式見出しエントリと、role: case のセクション先頭の無区切り作業ログ
 * 領域（最初のエントリより前の非空行）を検知する（fence 内の行は対象外）。旧形式は
 * 本実装では移行せず、検知結果は Comment 操作の operation-failed 判定に使う。
 */
function detectUnnumberedCommentEntries(
  lines: readonly string[],
  span: SectionSpan,
  role: IssueRole,
): { readonly headingIdxs: readonly number[]; readonly preludeNonEmpty: boolean } {
  const inFence = computeFenceMask(lines);
  const headingIdxs: number[] = [];
  let firstEntrySeen = false;
  let preludeNonEmpty = false;
  for (let i = span.start + 1; i < span.end; i++) {
    if (inFence[i]) continue;
    const line = lines[i] ?? "";
    if (COMMENT_ENTRY_HEADING_RE.test(line)) {
      firstEntrySeen = true;
      continue;
    }
    if (UNNUMBERED_ENTRY_HEADING_RE.test(line)) {
      headingIdxs.push(i);
      continue;
    }
    if (!firstEntrySeen && line.trim().length > 0) preludeNonEmpty = true;
  }
  return { headingIdxs, preludeNonEmpty: role === "case" && preludeNonEmpty };
}

function commentSeqLabel(seq: number): string {
  return String(seq).padStart(2, "0");
}

function commentIdOf(number: number, seq: number): string {
  return `issue-${String(number).padStart(4, "0")}-c${commentSeqLabel(seq)}`;
}

function commentEntryHeading(seq: number, createdAt: string, updatedAt: string | null): string {
  const base = `### c${commentSeqLabel(seq)} ${createdAt}`;
  return updatedAt === null ? base : `${base} (updated ${updatedAt})`;
}

function parseCommentId(commentId: string): { number: number; seq: number } | null {
  const m = COMMENT_ID_RE.exec(commentId);
  if (m === null) return null;
  const n = Number.parseInt(m[1] ?? "", 10);
  const seq = Number.parseInt(m[2] ?? "", 10);
  if (!(n > 0) || !(seq > 0)) return null;
  return { number: n, seq };
}

function isoNow(now: () => Date): string {
  return now().toISOString();
}

/** Local 実装の GhRunner。 */
export class LocalRunner implements GhRunner {
  private readonly issuesDir: string;
  private readonly now: () => Date;
  private readonly closeAcceptanceIo: CloseAcceptanceIo;

  constructor(options: LocalRunnerOptions) {
    this.issuesDir = options.issuesDir;
    this.now = options.now ?? (() => new Date());
    this.closeAcceptanceIo = options.closeAcceptanceIo ?? defaultCloseAcceptanceIo();
  }

  async run(request: GhRunnerRequest): Promise<GhRunnerReply> {
    try {
      return this.runSync(request);
    } catch (e) {
      return {
        ok: false,
        error: e instanceof Error ? e.message : String(e),
        exitCode: null,
        failureClass: "enforcement-crashed",
      };
    }
  }

  private fail(
    error: string,
    exitCode: number | null = null,
    failureClass: GhRunnerFailureClass = "operation-failed",
  ): GhRunnerReply {
    return { ok: false, error, exitCode, failureClass };
  }

  // Release 操作は GitHub 接続専用の例外（custom-tool-contracts Design が明示）。
  // ローカル環境では GitHub Release 相当の状態を持たないため、副作用を実行せず
  // 構造化失敗（operation-failed）を返す。
  private releaseUnsupported(operation: GhToolOperation): GhRunnerReply {
    return this.fail(
      `${operation} is GitHub-connected only; the local environment has no GitHub Release equivalent state`,
    );
  }

  private issuePath(number: number): string {
    return path.join(this.issuesDir, issueFileName(number));
  }

  private readIssueResult(
    number: number,
  ):
    | { ok: true; parsed: ParsedIssue; file: string }
    | { ok: false; kind: "not-found" | "corrupt" | "invalid-number"; error: string } {
    if (number < 1 || number > MAX_ISSUE_NUMBER) {
      return {
        ok: false,
        kind: "invalid-number",
        error: `local issue number out of 4-digit range (1..${MAX_ISSUE_NUMBER}): ${number}`,
      };
    }
    const file = this.issuePath(number);
    if (!fs.existsSync(file)) {
      return { ok: false, kind: "not-found", error: `local issue not found: ${issueFileName(number)}` };
    }
    let raw: string;
    try {
      raw = fs.readFileSync(file, "utf8");
    } catch (e) {
      return {
        ok: false,
        kind: "corrupt",
        error: `failed to read local issue ${issueFileName(number)}: ${e instanceof Error ? e.message : String(e)}`,
      };
    }
    const parsedRes = parseIssueWithReason(raw);
    if (!parsedRes.ok) {
      return {
        ok: false,
        kind: "corrupt",
        error: `corrupt local issue ${issueFileName(number)}: ${parsedRes.reason}`,
      };
    }
    const validation = validateLocalIssue(parsedRes.parsed.fm, path.basename(file));
    if (!validation.valid) {
      return {
        ok: false,
        kind: "corrupt",
        error: `local issue ${issueFileName(number)} violates the role-conditional schema: ${validation.errors.join("; ")}`,
      };
    }
    const bodyValidation = validateLocalIssueBody(
      parsedRes.parsed.bodyAfterFrontmatter,
      parsedRes.parsed.fm.role,
    );
    if (!bodyValidation.valid) {
      return {
        ok: false,
        kind: "corrupt",
        error: `local issue ${issueFileName(number)} violates the required body structure: ${bodyValidation.errors.join("; ")}`,
      };
    }
    return { ok: true, parsed: parsedRes.parsed, file };
  }

  private writeIssue(number: number, raw: string): void {
    if (number < 1 || number > MAX_ISSUE_NUMBER) {
      throw new Error(`local issue number out of 4-digit range (1..${MAX_ISSUE_NUMBER}): ${number}`);
    }
    // 原子的書込み: 同じディレクトリへの一時ファイル書込み後にリネームで置換する。
    // リネーム失敗時は一時ファイルを残さず、失敗を上位へ伝播する。
    fs.mkdirSync(this.issuesDir, { recursive: true });
    const target = this.issuePath(number);
    const tmp = path.join(this.issuesDir, `${issueFileName(number)}.tmp`);
    const normalized = toLf(raw);
    fs.writeFileSync(tmp, normalized, "utf8");
    try {
      renameReplacingFile(tmp, target);
    } catch (e) {
      fs.rmSync(tmp, { force: true });
      throw e;
    }
    // 書込み後の実ファイル読戻し検証
    const written = fs.readFileSync(target, "utf8");
    if (toLf(written) !== normalized) {
      throw new Error(`read-back verification failed: content mismatch for ${issueFileName(number)}`);
    }
    const parsedRes = parseIssueWithReason(written);
    if (!parsedRes.ok) {
      throw new Error(`read-back verification failed for ${issueFileName(number)}: ${parsedRes.reason}`);
    }
    const validation = validateLocalIssue(parsedRes.parsed.fm, issueFileName(number));
    if (!validation.valid) {
      throw new Error(
        `read-back verification failed for ${issueFileName(number)}: ${validation.errors.join("; ")}`,
      );
    }
    const bodyValidation = validateLocalIssueBody(
      parsedRes.parsed.bodyAfterFrontmatter,
      parsedRes.parsed.fm.role,
    );
    if (!bodyValidation.valid) {
      throw new Error(
        `read-back verification failed for ${issueFileName(number)}: ${bodyValidation.errors.join("; ")}`,
      );
    }
  }

  private requireNumber(args: Record<string, unknown>): number | null {
    const n = args.number;
    return typeof n === "number" && Number.isInteger(n) && n > 0 ? n : null;
  }

  private isManagedCandidateFile(entry: string): boolean {
    return entry.startsWith(ISSUE_FILE_PREFIX) && entry.endsWith(ISSUE_FILE_SUFFIX);
  }

  private latestIssueNumber(): { ok: true; max: number } | { ok: false; error: string } {
    fs.mkdirSync(this.issuesDir, { recursive: true });
    let max = 0;
    for (const entry of fs.readdirSync(this.issuesDir)) {
      if (!this.isManagedCandidateFile(entry)) continue;
      const n = parseIssueNumber(entry);
      if (n === null) {
        return {
          ok: false,
          error: `invalid managed local issue file name in ${this.issuesDir}: ${entry}`,
        };
      }
      if (n > max) max = n;
    }
    return { ok: true, max };
  }

  /** Issue 系の state 出力（role ごとの終端判定: 非終端 → open、終端 → closed）。 */
  private issueState(role: IssueRole, status: string): "open" | "closed" | null {
    if (!localStatusValues(role).includes(status)) return null;
    return isTerminal(role, status) ? "closed" : "open";
  }

  /** close reason（ローカル版は tracking / case とも導出しない。終端 reason は 検討経過 の履歴が保持する）。 */
  private trackingMetaOf(): {
    closeReason: CloseReason | null;
  } {
    return { closeReason: null };
  }

  /** 実行前状態（before）。issue_update / issue_reopen の応答へ含め、VERIFY の照合基準とする。 */
  private beforeFrom(parsed: ParsedIssue): Record<string, unknown> {
    const state = this.issueState(parsed.fm.role, parsed.fm.status);
    const meta = this.trackingMetaOf();
    return {
      state: state ?? "open",
      labels: [...parsed.fm.labels],
      role: parsed.fm.role,
      closeReason: meta.closeReason,
    };
  }

  /**
   * 対象セクションの PR 状態行を解析する（Pull Request 状態の正）。
   * state は状態行の値、状態行のないセクションは open とみなす（lineIdx は null）。
   * invalidValue は prefix に一致した行の値が case-schema 値域外である場合のその値
   * （様式不正。呼出側は operation-failed で拒否する）。
   */
  private prStateOf(lines: readonly string[], span: SectionSpan): {
    state: "open" | "closed";
    lineIdx: number | null;
    invalidValue: string | null;
  } {
    const inFence = computeFenceMask(lines);
    let state: "open" | "closed" = "open";
    let lineIdx: number | null = null;
    let invalidValue: string | null = null;
    for (let i = span.start + 1; i < span.end; i++) {
      if (inFence[i]) continue;
      const line = lines[i] ?? "";
      if (!line.startsWith(PR_STATE_PREFIX)) continue;
      const value = line.slice(PR_STATE_PREFIX.length).trim();
      if (PR_STATE_VALUES.includes(value)) {
        state = value === "closed" ? "closed" : "open";
        lineIdx = i;
        invalidValue = null;
      } else {
        invalidValue = value;
      }
    }
    return { state, lineIdx, invalidValue };
  }

  /** 最後の マージ前確認 セクション内の PR head 行の値（Pull Request を識別する）。 */
  private prHeadOfLines(lines: readonly string[]): string | null {
    const span = lastSectionSpan(lines, HEADING_MERGE_CHECK);
    if (span === null) return null;
    const inFence = computeFenceMask(lines);
    for (let i = span.start + 1; i < span.end; i++) {
      if (inFence[i]) continue;
      const line = lines[i] ?? "";
      if (line.startsWith(PR_HEAD_PREFIX)) {
        const value = line.slice(PR_HEAD_PREFIX.length).trim();
        if (value.length > 0) return value;
      }
    }
    return null;
  }

  /**
   * 本文内の全 マージ結果 セクションを解析する。マージ結果は取り込み元ブランチ
   * （PR head）によって統合した Pull Request に紐づく。取り込み元ブランチを
   * 記録しないマージ結果（head は null）はどの Pull Request にも紐づかない
   * （補填しない）。
   */
  private mergeResultsOf(lines: readonly string[]): {
    head: string | null;
    commitHash: string | null;
    pass: boolean;
  }[] {
    const inFence = computeFenceMask(lines);
    const results: { head: string | null; commitHash: string | null; pass: boolean }[] = [];
    for (const span of sectionSpans(lines, HEADING_MERGE_RESULT)) {
      let head: string | null = null;
      let commitHash: string | null = null;
      let pass = false;
      for (let i = span.start + 1; i < span.end; i++) {
        if (inFence[i]) continue;
        const line = lines[i] ?? "";
        if (line.startsWith("- 取り込み元ブランチ: ")) {
          const value = line.slice("- 取り込み元ブランチ: ".length).trim();
          if (value.length > 0) head = value;
          continue;
        }
        if (line.startsWith("- コミットハッシュ: ")) {
          const value = line.slice("- コミットハッシュ: ".length).trim();
          if (value.length > 0) commitHash = value;
          continue;
        }
        if (line.trim() === "- 結果: PASS") pass = true;
      }
      results.push({ head, commitHash, pass });
    }
    return results;
  }

  /**
   * 対象 Pull Request（PR head）に紐づく結果 PASS のマージ結果。
   * 同一の Pull Request について結果 PASS のマージ結果は高々 1 つである。
   * 対象セクションの PR head 行がない場合（head が null）、紐づくマージ結果は存在しない。
   */
  private linkedPassMergeResult(
    lines: readonly string[],
    head: string | null,
  ): { commitHash: string | null } | null {
    if (head === null) return null;
    for (const result of this.mergeResultsOf(lines)) {
      if (result.pass && result.head === head) return { commitHash: result.commitHash };
    }
    return null;
  }

  /**
   * pr_read の state: PR 状態が closed なら closed、そうでなければ
   * 対象の Pull Request に紐づく結果 PASS のマージ結果があれば merged、なければ open。
   * Issue の status は判定条件に含めない。
   */
  private prStateValueOf(
    lines: readonly string[],
    span: SectionSpan,
  ): "open" | "closed" | "merged" {
    const prState = this.prStateOf(lines, span);
    if (prState.state === "closed") return "closed";
    const linked = this.linkedPassMergeResult(lines, this.prHeadOfLines(lines));
    return linked !== null ? "merged" : "open";
  }

  /**
   * pr_mergeable の値: PR 状態が open で対象の Pull Request に紐づく結果 PASS の
   * マージ結果がなければ MERGEABLE、そうでなければ UNKNOWN。CONFLICTING は返さない。
   * Issue の status は判定条件に含めない。
   */
  private mergeableOf(lines: readonly string[], span: SectionSpan): "MERGEABLE" | "UNKNOWN" {
    const prState = this.prStateOf(lines, span);
    const linked = this.linkedPassMergeResult(lines, this.prHeadOfLines(lines));
    return prState.state === "open" && linked === null ? "MERGEABLE" : "UNKNOWN";
  }

  /** PR タイトル行の正統一: 最後の マージ前確認 セクション内の PR タイトル行のみを正とする。 */
  private prTitleOfLines(lines: readonly string[]): { lineIdx: number; title: string } | null {
    const span = lastSectionSpan(lines, HEADING_MERGE_CHECK);
    if (span === null) return null;
    const inFence = computeFenceMask(lines);
    let found: { lineIdx: number; title: string } | null = null;
    for (let i = span.start + 1; i < span.end; i++) {
      if (inFence[i]) continue;
      const line = lines[i] ?? "";
      if (line.startsWith(PR_TITLE_PREFIX)) {
        found = { lineIdx: i, title: line.slice(PR_TITLE_PREFIX.length).trim() };
      }
    }
    return found;
  }

  private runSync(request: GhRunnerRequest): GhRunnerReply {
    const args = isRecord(request.args) ? request.args : {};
    switch (request.operation) {
      case "issue_create":
        return this.issueCreate(args);
      case "issue_read":
        return this.issueRead(args);
      case "issue_update":
        return this.issueUpdate(args);
      case "issue_close":
        return this.issueClose(args);
      case "issue_list":
        return this.issueList(args);
      case "issue_reopen":
        return this.issueReopen(args);
      case "pr_create":
        return this.prCreate(args);
      case "pr_read":
        return this.prRead(args);
      case "pr_merge":
        return this.prMerge(args);
      case "pr_changed_files":
        return this.prChangedFiles(args);
      case "pr_mergeable":
        return this.prMergeable(args);
      case "pr_update":
        return this.prUpdate(args);
      case "pr_close":
        return this.prClose(args);
      case "pr_list":
        return this.prList(args);
      case "comment_create":
        return this.commentCreate(args);
      case "comment_list":
        return this.commentList(args);
      case "comment_update":
        return this.commentUpdate(args);
      case "comment_delete":
        return this.commentDelete(args);
      case "release_create":
      case "release_list":
      case "release_read":
      case "release_publish":
        return this.releaseUnsupported(request.operation);
    }
  }

  // ---------------------------------------------------------------------
  // Issue 系
  // ---------------------------------------------------------------------

  private issueCreate(args: Record<string, unknown>): GhRunnerReply {
    const title = typeof args.title === "string" && args.title.length > 0 ? args.title : null;
    const body = typeof args.body === "string" ? args.body : null;
    if (title === null || body === null) return this.fail("issue_create requires non-empty title and body");
    const rawRole = args.role;
    if (rawRole !== undefined && rawRole !== "tracking" && rawRole !== "case") {
      return this.fail(`invalid role '${String(rawRole)}'`);
    }
    const role: IssueRole = rawRole === "tracking" ? "tracking" : "case";
    const labels = Array.isArray(args.labels)
      ? args.labels.filter((l): l is string => typeof l === "string")
      : [];
    if (role !== "tracking") {
      const labelValues = localLabelValues(role);
      for (const label of labels) {
        if (!labelValues.includes(label)) {
          return this.fail(`label '${label}' is not in the ${role} label values`);
        }
      }
    }
    const bodyValidation = validateLocalIssueBody(toLf(body), role);
    if (!bodyValidation.valid) {
      return this.fail(`issue_create body violates the required structure: ${bodyValidation.errors.join("; ")}`);
    }
    const latest = this.latestIssueNumber();
    if (!latest.ok) {
      return this.fail(latest.error);
    }
    const number = latest.max + 1;
    if (number > MAX_ISSUE_NUMBER) {
      return this.fail(`local issue number limit exceeded (max ${MAX_ISSUE_NUMBER})`);
    }
    if (fs.existsSync(this.issuePath(number))) {
      return this.fail(`local issue already exists: ${issueFileName(number)}`);
    }
    const timestamp = isoNow(this.now);
    const initialStatus = role === "tracking" ? "created" : "open";
    const fm: LocalIssueFrontmatter = {
      id: `${ISSUE_FILE_PREFIX}${String(number).padStart(4, "0")}`,
      title,
      role,
      status: initialStatus,
      created_at: timestamp,
      updated_at: timestamp,
      closed_at: "",
      labels,
    };
    const validation = validateLocalIssue(fm, issueFileName(number));
    if (!validation.valid) {
      return this.fail(`issue_create violates the schema: ${validation.errors.join("; ")}`);
    }
    this.writeIssue(number, `${serializeFrontmatter(fm)}\n${toLf(body)}`);
    return { ok: true, payload: { number, url: this.issuePath(number) } };
  }

  private issueRead(args: Record<string, unknown>): GhRunnerReply {
    const number = this.requireNumber(args);
    if (number === null) return this.fail("issue_read requires number");
    const c = this.readIssueResult(number);
    if (!c.ok) return this.fail(c.error);
    const state = this.issueState(c.parsed.fm.role, c.parsed.fm.status);
    if (state === null) return this.fail(`unknown issue status: ${c.parsed.fm.status}`);
    const meta = this.trackingMetaOf();
    return {
      ok: true,
      payload: {
        number,
        title: c.parsed.fm.title,
        body: c.parsed.raw,
        state,
        labels: c.parsed.fm.labels,
        role: c.parsed.fm.role,
        closeReason: meta.closeReason,
        updatedAt: c.parsed.fm.updated_at,
      },
    };
  }

  private issueUpdate(args: Record<string, unknown>): GhRunnerReply {
    const number = this.requireNumber(args);
    if (number === null) return this.fail("issue_update requires number");
    const c = this.readIssueResult(number);
    if (!c.ok) return this.fail(c.error);
    const fm = c.parsed.fm;

    if (typeof args.body === "string") {
      const parsedRes = parseIssueWithReason(toLf(args.body));
      if (!parsedRes.ok) {
        return this.fail(`issue_update body must be the full local issue content: ${parsedRes.reason}`);
      }
      const replaced = parsedRes.parsed;
      const validation = validateLocalIssue(replaced.fm, issueFileName(number));
      if (!validation.valid) {
        return this.fail(`issue_update body violates the schema: ${validation.errors.join("; ")}`);
      }
      const bodyValidation = validateLocalIssueBody(replaced.bodyAfterFrontmatter, replaced.fm.role);
      if (!bodyValidation.valid) {
        return this.fail(`issue_update body violates the required structure: ${bodyValidation.errors.join("; ")}`);
      }
      if (replaced.fm.id !== fm.id) {
        return this.fail(`issue_update cannot change id from '${fm.id}' to '${replaced.fm.id}'`);
      }
      if (replaced.fm.role !== fm.role) {
        return this.fail(`issue_update cannot change role from '${fm.role}' to '${replaced.fm.role}'`);
      }
      if (replaced.fm.created_at !== fm.created_at) {
        return this.fail(`issue_update cannot change created_at`);
      }
      if (fm.comment_seq !== undefined && (replaced.fm.comment_seq ?? 0) < fm.comment_seq) {
        return this.fail(
          `issue_update cannot regress comment_seq from ${fm.comment_seq} to ${String(replaced.fm.comment_seq ?? "unset")}`,
        );
      }
      const transition = isAllowedStatusTransition(fm.role, fm.status, replaced.fm.status, "issue_update");
      if (!transition.allowed) {
        return this.fail(`issue_update status transition rejected: ${transition.reason}`);
      }
      this.writeIssue(number, toLf(args.body));
      return { ok: true, payload: { number, url: this.issuePath(number), before: this.beforeFrom(c.parsed) } };
    }

    const nextFm: {
      id: string;
      title: string;
      role: IssueRole;
      status: string;
      created_at: string;
      updated_at: string;
      closed_at: string;
      labels: string[];
      comment_seq?: number;
    } = {
      id: fm.id,
      title: fm.title,
      role: fm.role,
      status: fm.status,
      created_at: fm.created_at,
      updated_at: fm.updated_at,
      closed_at: fm.closed_at,
      labels: [...fm.labels],
      ...(fm.comment_seq !== undefined ? { comment_seq: fm.comment_seq } : {}),
    };
    let changed = false;
    if (typeof args.title === "string" && args.title.length > 0) {
      nextFm.title = args.title;
      changed = true;
    }
    if (Array.isArray(args.labels)) {
      const labels = args.labels.filter((l): l is string => typeof l === "string");
      if (fm.role === "case") {
        const labelValues = localLabelValues(fm.role);
        for (const label of labels) {
          if (!labelValues.includes(label)) {
            return this.fail(`label '${label}' is not in the ${fm.role} label values`);
          }
        }
      }
      nextFm.labels = labels;
      changed = true;
    }
    if (!changed) {
      return this.fail("issue_update requires title, body, or labels");
    }
    nextFm.updated_at = isoNow(this.now);
    const validation = validateLocalIssue(nextFm, issueFileName(number));
    if (!validation.valid) {
      return this.fail(`issue_update violates the schema: ${validation.errors.join("; ")}`);
    }
    this.writeIssue(
      number,
      `${serializeFrontmatter(nextFm)}\n${c.parsed.bodyAfterFrontmatter.replace(/^\n+/, "")}`,
    );
    return {
      ok: true,
      payload: { number, url: this.issuePath(number), before: this.beforeFrom(c.parsed) },
    };
  }

  private issueClose(args: Record<string, unknown>): GhRunnerReply {
    const number = this.requireNumber(args);
    if (number === null) return this.fail("issue_close requires number");
    const c = this.readIssueResult(number);
    if (!c.ok) return this.fail(c.error);
    const reason = typeof args.reason === "string" ? args.reason : "completed";
    const terminal =
      c.parsed.fm.role === "tracking"
        ? "closed"
        : reason === "not_planned"
          ? "cancelled"
          : "closed";
    const transition = isAllowedStatusTransition(c.parsed.fm.role, c.parsed.fm.status, terminal, "issue_close");
    if (!transition.allowed) {
      return this.fail(`issue_close status transition rejected: ${transition.reason}`);
    }
    if (c.parsed.fm.role === "case") {
      const acceptance = verifyCloseAcceptanceForClose(
        this.closeAcceptanceIo, path.resolve(this.issuesDir, "..", ".."), number, c.parsed.fm.updated_at,
      );
      if (!acceptance.ok) return this.fail(acceptance.detail, null, acceptance.kind);
    }
    const nowIso = isoNow(this.now);
    const fm: LocalIssueFrontmatter = {
      ...c.parsed.fm,
      status: terminal,
      closed_at: nowIso,
      updated_at: nowIso,
    };
    const validation = validateLocalIssue(fm, issueFileName(number));
    if (!validation.valid) {
      return this.fail(`issue_close violates the schema: ${validation.errors.join("; ")}`);
    }
    this.writeIssue(
      number,
      `${serializeFrontmatter(fm)}\n${c.parsed.bodyAfterFrontmatter.replace(/^\n+/, "")}`,
    );
    return { ok: true, payload: { number, state: "closed" } };
  }

  private issueList(args: Record<string, unknown>): GhRunnerReply {
    const role = args.role === "tracking" || args.role === "case" ? args.role : null;
    const state = args.state === "open" || args.state === "closed" ? args.state : null;
    const labels = Array.isArray(args.labels)
      ? args.labels.filter((l): l is string => typeof l === "string")
      : [];
    const search = typeof args.search === "string" && args.search.length > 0 ? args.search : null;

    fs.mkdirSync(this.issuesDir, { recursive: true });
    const issues: Record<string, unknown>[] = [];
    const entries = fs.readdirSync(this.issuesDir).sort();
    for (const entry of entries) {
      if (!this.isManagedCandidateFile(entry)) continue;
      const n = parseIssueNumber(entry);
      if (n === null) {
        return this.fail(`invalid managed local issue file name: ${entry}`);
      }
      const res = this.readIssueResult(n);
      if (!res.ok) {
        return this.fail(res.error);
      }
      const parsed = res.parsed;
      const issueState = this.issueState(parsed.fm.role, parsed.fm.status);
      if (issueState === null) {
        return this.fail(`unknown issue status in ${entry}: ${parsed.fm.status}`);
      }
      const meta = this.trackingMetaOf();
      if (role !== null && parsed.fm.role !== role) continue;
      if (state !== null && issueState !== state) continue;
      if (labels.length > 0 && !labels.every((l) => parsed.fm.labels.includes(l))) continue;
      if (search !== null && !parsed.fm.title.includes(search)) continue;
      issues.push({
        number: n,
        title: parsed.fm.title,
        url: this.issuePath(n),
        state: issueState,
        labels: parsed.fm.labels,
        role: parsed.fm.role,
        closeReason: meta.closeReason,
      });
    }
    return { ok: true, payload: { issues } };
  }

  private issueReopen(args: Record<string, unknown>): GhRunnerReply {
    const number = this.requireNumber(args);
    if (number === null) return this.fail("issue_reopen requires number", 0, "invalid-input");
    const c = this.readIssueResult(number);
    if (!c.ok) return this.fail(c.error);
    if (c.parsed.fm.role !== "tracking") {
      // 受理条件差（ローカルIssue共通スキーマ Design）: role: case は終端状態からの
      // 遷移を定義しないため、reopen を拒否する。
      return this.fail("issue_reopen applies only to tracking issues in the local implementation");
    }
    if (c.parsed.fm.status !== "closed") {
      // open 済み追跡Issueへの再オープンは要求的状態の確認をもって冪等に成功させる。
      return {
        ok: true,
        payload: { number, state: "open", before: this.beforeFrom(c.parsed) },
      };
    }
    const fm: LocalIssueFrontmatter = {
      ...c.parsed.fm,
      status: REOPEN_TRACKING_STATE,
      closed_at: "",
      updated_at: isoNow(this.now),
    };
    const validation = validateLocalIssue(fm, issueFileName(number));
    if (!validation.valid) {
      return this.fail(`issue_reopen violates the schema: ${validation.errors.join("; ")}`);
    }
    this.writeIssue(
      number,
      `${serializeFrontmatter(fm)}\n${c.parsed.bodyAfterFrontmatter.replace(/^\n+/, "")}`,
    );
    return {
      ok: true,
      payload: { number, state: "open", before: this.beforeFrom(c.parsed) },
    };
  }

  // ---------------------------------------------------------------------
  // Comment 系（role 分岐のコメント相当セクション上の c{NN} エントリ CRUD。
  // commentId の物理表現は issue-{NNNN}-c{NN}）
  // ---------------------------------------------------------------------

  private commentSectionHeading(role: IssueRole): string {
    return role === "tracking" ? HEADING_DISCUSSION : HEADING_WORKLOG;
  }

  /** コメント相当セクションを確保する（未作成なら作成する）。返り値は当該セクションの span。 */
  private ensureCommentSection(lines: string[], role: IssueRole): SectionSpan {
    const heading = this.commentSectionHeading(role);
    const existing = lastSectionSpan(lines, heading);
    if (existing !== null) return existing;
    if (role === "tracking") {
      lines.push("", heading);
    } else {
      const inFence = computeFenceMask(lines);
      let insertAt = lines.length;
      for (let i = 0; i < lines.length; i++) {
        if (inFence[i]) continue;
        const line = lines[i];
        if (line === undefined) continue;
        if (HEADINGS_BEFORE_WORKLOG.some((h) => line.trim() === h)) {
          insertAt = i;
          break;
        }
      }
      lines.splice(insertAt, 0, heading, "");
    }
    return lastSectionSpan(lines, heading)!;
  }

  /**
   * コメント相当セクションの解析と採番導出。現行形式エントリの最高採番と次回採番を
   * 返す。採番なしの旧形式エントリと role: case の無区切り作業ログは解析対象にしない
   * （unnumberedCommentFailure による拒否判定の後に呼ぶ）。
   */
  private analyzeComments(
    lines: readonly string[],
    span: SectionSpan,
    fm: LocalIssueFrontmatter,
  ): CommentSectionAnalysis & { nextSeq: number } {
    const analysis = parseCommentEntries(lines, span);
    let max = fm.comment_seq ?? 0;
    for (const entry of analysis.entries) {
      if (entry.seq > max) max = entry.seq;
    }
    return { ...analysis, nextSeq: max };
  }

  /**
   * コメント相当セクションに採番なしの旧形式エントリまたは role: case の無区切り
   * 作業ログがある場合に operation-failed の失敗メッセージを返す（検知時は解釈も
   * 移行もせず、Comment 操作を拒否する。移行は /agentdev/migrate が単独所有する）。
   * 旧形式がない場合は null を返す。
   */
  private unnumberedCommentFailure(lines: readonly string[], role: IssueRole): string | null {
    const span = lastSectionSpan(lines, this.commentSectionHeading(role));
    if (span === null) return null;
    const detected = detectUnnumberedCommentEntries(lines, span, role);
    if (detected.headingIdxs.length === 0 && !detected.preludeNonEmpty) return null;
    return "unnumbered comment entries (or an unnumbered worklog) detected; " +
      "run /agentdev/migrate to migrate them before Comment operations";
  }

  private commentCreate(args: Record<string, unknown>): GhRunnerReply {
    const number = this.requireNumber(args);
    if (number === null) {
      return this.fail("comment_create requires number", 0, "invalid-input");
    }
    const body = typeof args.body === "string" && args.body.length > 0 ? args.body : null;
    if (body === null) {
      return this.fail("comment_create requires a non-empty body", 0, "invalid-input");
    }
    const c = this.readIssueResult(number);
    if (!c.ok) return this.fail(c.error);
    const lines = c.parsed.raw.split("\n");
    const unnumberedFailure = this.unnumberedCommentFailure(lines, c.parsed.fm.role);
    if (unnumberedFailure !== null) return this.fail(unnumberedFailure);
    this.ensureCommentSection(lines, c.parsed.fm.role);
    const span = lastSectionSpan(lines, this.commentSectionHeading(c.parsed.fm.role))!;
    const analysis = this.analyzeComments(lines, span, c.parsed.fm);
    const seq = analysis.nextSeq + 1;
    const timestamp = isoNow(this.now);
    lines.splice(
      span.end,
      0,
      commentEntryHeading(seq, timestamp, null),
      ...toLf(body).split("\n"),
      "",
    );
    const fm: LocalIssueFrontmatter = {
      ...c.parsed.fm,
      updated_at: timestamp,
      ...(seq > (c.parsed.fm.comment_seq ?? 0) ? { comment_seq: seq } : {}),
    };
    this.writeIssue(number, this.reassemble(c.parsed, fm, lines));
    return {
      ok: true,
      payload: { commentId: commentIdOf(number, seq), url: this.issuePath(number) },
    };
  }

  private commentList(args: Record<string, unknown>): GhRunnerReply {
    const number = this.requireNumber(args);
    if (number === null) {
      return this.fail("comment_list requires number", 0, "invalid-input");
    }
    const c = this.readIssueResult(number);
    if (!c.ok) return this.fail(c.error);
    const lines = c.parsed.raw.split("\n");
    const unnumberedFailure = this.unnumberedCommentFailure(lines, c.parsed.fm.role);
    if (unnumberedFailure !== null) return this.fail(unnumberedFailure);
    const span = lastSectionSpan(lines, this.commentSectionHeading(c.parsed.fm.role));
    if (span === null) return { ok: true, payload: { number, comments: [] } };
    const analysis = this.analyzeComments(lines, span, c.parsed.fm);
    const comments = analysis.entries.map((entry) => ({
      commentId: commentIdOf(number, entry.seq),
      body: commentBodyOf(lines, entry),
      createdAt: entry.createdAt,
      updatedAt: entry.updatedAt ?? entry.createdAt,
      url: this.issuePath(number),
    }));
    return { ok: true, payload: { number, comments } };
  }

  private commentUpdate(args: Record<string, unknown>): GhRunnerReply {
    const cid = typeof args.commentId === "string" ? args.commentId : null;
    if (cid === null) {
      return this.fail("comment_update requires commentId", 0, "invalid-input");
    }
    const target = parseCommentId(cid);
    if (target === null) {
      return this.fail(
        "comment_update requires a commentId of the form issue-{NNNN}-c{NN}",
        0,
        "invalid-input",
      );
    }
    const body = typeof args.body === "string" && args.body.length > 0 ? args.body : null;
    if (body === null) {
      return this.fail("comment_update requires a non-empty body", 0, "invalid-input");
    }
    const c = this.readIssueResult(target.number);
    if (!c.ok) return this.fail(c.error);
    const lines = c.parsed.raw.split("\n");
    const unnumberedFailure = this.unnumberedCommentFailure(lines, c.parsed.fm.role);
    if (unnumberedFailure !== null) return this.fail(unnumberedFailure);
    const found = this.findCommentEntry(lines, c.parsed.fm.role, target.seq);
    if (found === null) {
      return this.fail(`comment not found: ${cid}`);
    }
    const timestamp = isoNow(this.now);
    lines.splice(
      found.entry.bodyStart,
      found.entry.bodyEnd - found.entry.bodyStart,
      ...toLf(body).split("\n"),
      "",
    );
    lines[found.entry.headingIdx] = commentEntryHeading(
      found.entry.seq,
      found.entry.createdAt,
      timestamp,
    );
    const fm: LocalIssueFrontmatter = {
      ...c.parsed.fm,
      updated_at: timestamp,
    };
    this.writeIssue(target.number, this.reassemble(c.parsed, fm, lines));
    return {
      ok: true,
      payload: { commentId: cid, url: this.issuePath(target.number), number: target.number },
    };
  }

  private commentDelete(args: Record<string, unknown>): GhRunnerReply {
    const cid = typeof args.commentId === "string" ? args.commentId : null;
    if (cid === null) {
      return this.fail("comment_delete requires commentId", 0, "invalid-input");
    }
    const target = parseCommentId(cid);
    if (target === null) {
      return this.fail(
        "comment_delete requires a commentId of the form issue-{NNNN}-c{NN}",
        0,
        "invalid-input",
      );
    }
    const c = this.readIssueResult(target.number);
    if (!c.ok) return this.fail(c.error);
    const lines = c.parsed.raw.split("\n");
    const unnumberedFailure = this.unnumberedCommentFailure(lines, c.parsed.fm.role);
    if (unnumberedFailure !== null) return this.fail(unnumberedFailure);
    const found = this.findCommentEntry(lines, c.parsed.fm.role, target.seq);
    if (found === null) {
      return this.fail(`comment not found: ${cid}`);
    }
    const timestamp = isoNow(this.now);
    lines.splice(found.entry.headingIdx, found.entry.bodyEnd - found.entry.headingIdx);
    const fm: LocalIssueFrontmatter = {
      ...c.parsed.fm,
      updated_at: timestamp,
    };
    this.writeIssue(target.number, this.reassemble(c.parsed, fm, lines));
    return { ok: true, payload: { commentId: cid, number: target.number } };
  }

  /** 移行済みセクションから指定採番のエントリを探す。 */
  private findCommentEntry(
    lines: readonly string[],
    role: IssueRole,
    seq: number,
  ): { entry: CommentEntrySpan } | null {
    const span = lastSectionSpan(lines, this.commentSectionHeading(role));
    if (span === null) return null;
    const analysis = parseCommentEntries(lines, span);
    const entry = analysis.entries.find((e) => e.seq === seq);
    return entry === undefined ? null : { entry };
  }

  /** frontmatter を置き換え、本文行配列と再結合してローカルIssue全文を組み立てる。 */
  private reassemble(parsed: ParsedIssue, fm: LocalIssueFrontmatter, lines: readonly string[]): string {
    const bodyLines = lines.slice(parsed.fmEndLine + 1);
    let raw = `${serializeFrontmatter(fm)}\n${bodyLines.join("\n")}`;
    if (!raw.endsWith("\n")) raw += "\n";
    return raw;
  }

  // ---------------------------------------------------------------------
  // PR 系（対象は role: case のローカルIssueに限る）
  // ---------------------------------------------------------------------

  private requireCaseIssue(number: number): { parsed: ParsedIssue } | GhRunnerReply {
    const c = this.readIssueResult(number);
    if (!c.ok) {
      return this.fail(c.error);
    }
    if (c.parsed.fm.role !== "case") {
      return this.fail(
        `PR operations apply only to role: case local issues: ${issueFileName(number)}`,
      );
    }
    return { parsed: c.parsed };
  }

  private prCreate(args: Record<string, unknown>): GhRunnerReply {
    const title = typeof args.title === "string" ? args.title : null;
    const body = typeof args.body === "string" ? args.body : null;
    const base = typeof args.base === "string" && args.base.length > 0 ? args.base : null;
    const head = typeof args.head === "string" && args.head.length > 0 ? args.head : null;
    if (title === null || body === null || base === null || head === null) {
      return this.fail("pr_create requires title, body, base, and head", 0, "invalid-input");
    }
    // 対象識別（number）は必須。対象を最新Caseの推測で解決せず、対象識別を欠く
    // 要求は副作用発生前に入力契約違反として拒否する（Design「対象操作の境界」節
    // の pr_create 対象識別契約条項）。
    const number = this.requireNumber(args);
    if (number === null) {
      return this.fail("pr_create requires number (target identification)", 0, "invalid-input");
    }
    const target = this.requireCaseIssue(number);
    if (!("parsed" in target)) return target;
    const section = [
      "",
      HEADING_MERGE_CHECK,
      "",
      `${PR_TITLE_PREFIX}${title}`,
      `${PR_BASE_PREFIX}${base}`,
      `${PR_HEAD_PREFIX}${head}`,
      `${PR_STATE_PREFIX}${PR_STATE_CREATE_VALUE}`,
      "",
      toLf(body).replace(/\n+$/, ""),
      "",
    ].join("\n");
    this.writeIssue(number, `${target.parsed.raw.replace(/\n+$/, "")}\n${section}`);
    return { ok: true, payload: { number, url: this.issuePath(number) } };
  }

  /** PR base / PR head / PR state 行（物理表現）を論理 PR 本文から除外する。 */
  private isPrPhysicalMetaLine(line: string): boolean {
    return (
      line.startsWith(PR_BASE_PREFIX) ||
      line.startsWith(PR_HEAD_PREFIX) ||
      line.startsWith(PR_STATE_PREFIX)
    );
  }

  /** 論理 PR 本文: 3セクション（マージ前確認 / Design確定候補 / Findings / Capture候補）の定義順直列化。 */
  private serializePrBody(lines: readonly string[]): string {
    const blocks: string[] = [];
    for (const heading of PR_BODY_SECTIONS) {
      const span = lastSectionSpan(lines, heading);
      const content = span === null ? [] : sectionContentLines(lines, span);
      const logical = heading === HEADING_MERGE_CHECK
        ? content.filter((l) => !this.isPrPhysicalMetaLine(l))
        : content;
      blocks.push(logical.length === 0 ? heading : `${heading}\n\n${logical.join("\n")}`);
    }
    return blocks.join("\n\n");
  }

  /**
   * マージ前確認セクションの物理行から pr_create 読戻し照合の取得情報
   * （base・head・createBody）を抽出する。createBody は PR タイトル行と
   * PR base / PR head / PR state 行の後の本文部分（pr_create が書込んだ作成時送信値の
   * 読戻し値）。タイトル行が存在しない場合は null（呼出側で失敗扱い）。
   */
  private mergeCheckReadBack(lines: readonly string[]): {
    base: string | null;
    head: string | null;
    createBody: string | null;
  } {
    const span = lastSectionSpan(lines, HEADING_MERGE_CHECK);
    if (span === null) return { base: null, head: null, createBody: null };
    const content = sectionContentLines(lines, span);
    let titleIdx = -1;
    for (let i = 0; i < content.length; i++) {
      if ((content[i] ?? "").startsWith(PR_TITLE_PREFIX)) {
        titleIdx = i;
        break;
      }
    }
    if (titleIdx < 0) return { base: null, head: null, createBody: null };
    let base: string | null = null;
    let head: string | null = null;
    const bodyLines: string[] = [];
    for (let i = titleIdx + 1; i < content.length; i++) {
      const line = content[i] ?? "";
      if (line.startsWith(PR_BASE_PREFIX) && base === null) {
        base = line.slice(PR_BASE_PREFIX.length).trim();
        continue;
      }
      if (line.startsWith(PR_HEAD_PREFIX) && head === null) {
        head = line.slice(PR_HEAD_PREFIX.length).trim();
        continue;
      }
      if (line.startsWith(PR_STATE_PREFIX)) continue;
      bodyLines.push(line);
    }
    while (bodyLines.length > 0 && bodyLines[0] === "") bodyLines.shift();
    while (bodyLines.length > 0 && bodyLines[bodyLines.length - 1] === "") bodyLines.pop();
    return { base, head, createBody: bodyLines.join("\n") };
  }

  /** 論理 PR 本文の入力をセクション単位へ分解する（各見出しは最後の出現を正とする）。 */
  private parsePrBodySections(body: string): Map<string, string[]> {
    const lines = body.split("\n");
    const inFence = computeFenceMask(lines);
    const headingIdx = new Map<string, number>();
    for (let i = 0; i < lines.length; i++) {
      if (inFence[i]) continue;
      const t = lines[i]?.trim();
      if (t !== undefined && (PR_BODY_SECTIONS as readonly string[]).includes(t)) {
        headingIdx.set(t, i);
      }
    }
    const sections = new Map<string, string[]>();
    for (const [heading, idx] of headingIdx) {
      let end = lines.length;
      for (const other of headingIdx.values()) {
        if (other > idx && other < end) end = other;
      }
      sections.set(heading, sectionContentLines(lines, { start: idx, end }));
    }
    return sections;
  }

  private prRead(args: Record<string, unknown>): GhRunnerReply {
    const number = this.requireNumber(args);
    if (number === null) return this.fail("pr_read requires number", 0, "invalid-input");
    const target = this.requireCaseIssue(number);
    if (!("parsed" in target)) return target;
    const lines = target.parsed.raw.split("\n");
    const span = lastSectionSpan(lines, HEADING_MERGE_CHECK);
    if (span === null) {
      return this.fail(
        `local issue has no '${HEADING_MERGE_CHECK}' section: ${issueFileName(number)}`,
      );
    }
    const title = this.prTitleOfLines(lines);
    if (title === null) {
      return this.fail(
        `local issue has no PR title line in '${HEADING_MERGE_CHECK}': ${issueFileName(number)}`,
      );
    }
    const prState = this.prStateOf(lines, span);
    if (prState.invalidValue !== null) {
      return this.fail(`invalid PR state line value: ${prState.invalidValue} in ${issueFileName(number)}`);
    }
    const readBack = this.mergeCheckReadBack(lines);
    const state = this.prStateValueOf(lines, span);
    const linked = this.linkedPassMergeResult(lines, this.prHeadOfLines(lines));
    return {
      ok: true,
      payload: {
        number,
        title: title.title,
        body: this.serializePrBody(lines),
        state,
        mergeable: this.mergeableOf(lines, span),
        isDraft: false,
        checks: [],
        base: readBack.base,
        head: readBack.head,
        createBody: readBack.createBody,
        ...(linked !== null && linked.commitHash !== null ? { mergeCommit: linked.commitHash } : {}),
      },
    };
  }

  private prUpdate(args: Record<string, unknown>): GhRunnerReply {
    const number = this.requireNumber(args);
    if (number === null) return this.fail("pr_update requires number", 0, "invalid-input");
    const title = typeof args.title === "string" && args.title.length > 0 ? args.title : null;
    const body = typeof args.body === "string" ? args.body : null;
    if (title === null && body === null) {
      return this.fail("pr_update requires title or body", 0, "invalid-input");
    }
    const target = this.requireCaseIssue(number);
    if (!("parsed" in target)) return target;
    const lines = target.parsed.raw.split("\n");
    if (lastSectionSpan(lines, HEADING_MERGE_CHECK) === null) {
      return this.fail(
        `local issue has no '${HEADING_MERGE_CHECK}' section: ${issueFileName(number)}`,
      );
    }
    if (body !== null) {
      const sections = this.parsePrBodySections(body);
      if (sections.size === 0) {
        return this.fail(
          `pr_update body contains none of the PR sections (${PR_BODY_SECTIONS.join(" / ")})`,
        );
      }
      for (const heading of PR_BODY_SECTIONS) {
        const content = sections.get(heading);
        if (content === undefined) continue;
        const span = lastSectionSpan(lines, heading);
        if (span === null) {
          if (lines.length > 0 && lines[lines.length - 1] !== "") lines.push("");
          lines.push(heading, ...content);
        } else {
          const replacement =
            content.length === 0 ? [heading] : [heading, "", ...content, ""];
          lines.splice(span.start, span.end - span.start, ...replacement);
        }
      }
    }
    if (title !== null) {
      const t = this.prTitleOfLines(lines);
      if (t === null) {
        return this.fail(
          `local issue has no PR title line in '${HEADING_MERGE_CHECK}': ${issueFileName(number)}`,
        );
      }
      lines[t.lineIdx] = `${PR_TITLE_PREFIX}${title}`;
    }
    this.writeIssue(number, this.reassemble(target.parsed, target.parsed.fm, lines));
    return { ok: true, payload: { number, url: this.issuePath(number) } };
  }

  /**
   * コミットハッシュがローカルIssueルート（`.agentdev/issues/` を含むリポジトリルート）の
   * git リポジトリに commit 型として実在することを確認する（VERIFY）。
   * 実在しない場合、git 実行自体の失敗（git 不在、リポジトリ不在）も含めて
   * operation-failed を返す。確認に成功した場合は null を返す。
   */
  private verifyCommitExists(commitHash: string): GhRunnerReply | null {
    const repoRoot = path.resolve(this.issuesDir, "..", "..");
    const r = spawnSync("git", ["cat-file", "-t", commitHash], { cwd: repoRoot, encoding: "utf8", windowsHide: true });
    const type = typeof r.stdout === "string" ? r.stdout.trim() : "";
    if (r.status !== 0 || type !== "commit") {
      const detail = r.error !== null && r.error !== undefined ? ` (spawnSync: ${r.error.message})` : "";
      return this.fail(
        `pr_merge requires commitHash that resolves to an existing commit in the local git repository: ${commitHash}${detail}`,
      );
    }
    return null;
  }

  private prMerge(args: Record<string, unknown>): GhRunnerReply {
    const number = this.requireNumber(args);
    if (number === null) return this.fail("pr_merge requires number");
    const target = this.requireCaseIssue(number);
    if (!("parsed" in target)) return target;
    const lines = target.parsed.raw.split("\n");
    const span = lastSectionSpan(lines, HEADING_MERGE_CHECK);
    if (span === null) {
      return this.fail(`local issue has no '${HEADING_MERGE_CHECK}' section: ${issueFileName(number)}`);
    }
    // 取り込み元ブランチは対象セクションの PR head 行から取得し、呼出元の申告では
    // 決めない（PR head 行のないセクションへの pr_merge は拒否する）。
    const head = this.prHeadOfLines(lines);
    if (head === null) {
      return this.fail(
        `pr_merge requires a PR head line in the target '${HEADING_MERGE_CHECK}' section: ${issueFileName(number)}`,
      );
    }
    // 同一の Pull Request について結果 PASS のマージ結果は高々 1 つ。結果 PASS が
    // 既に記録された Pull Request への pr_merge は拒否する。同一 Issue に紐づく他の
    // Pull Request のマージ結果は拒否理由にしない。
    if (this.linkedPassMergeResult(lines, head) !== null) {
      return this.fail(
        `this pull request (head: ${head}) already has a PASS merge result: ${issueFileName(number)}`,
      );
    }
    const commitHash = typeof args.commitHash === "string" && args.commitHash.length > 0 ? args.commitHash : null;
    if (commitHash === null) {
      return this.fail("pr_merge requires commitHash", 0, "invalid-input");
    }
    // 取り込みの実行主体はローカル版 case-close。本操作は記録の正確性の保証として
    // 実測コミットのローカル Git 実在を確認（VERIFY）してから記録する（fail-closed）。
    const notVerified = this.verifyCommitExists(commitHash);
    if (notVerified !== null) return notVerified;
    const method = typeof args.method === "string" ? args.method : "merge";
    const timestamp = isoNow(this.now);
    const record = [
      "",
      HEADING_MERGE_RESULT,
      "",
      `- 操作: ローカル取り込み（merge 方式: ${method}）`,
      `- コミットハッシュ: ${commitHash}`,
      `- 取り込み元ブランチ: ${head}`,
      `- 実行日時: ${timestamp}`,
      `- 結果: PASS`,
      "",
    ].join("\n");
    this.writeIssue(number, `${target.parsed.raw.replace(/\n+$/, "")}\n${record}`);
    return { ok: true, payload: { number, merged: true, mergeCommit: commitHash } };
  }

  private prChangedFiles(args: Record<string, unknown>): GhRunnerReply {
    const number = this.requireNumber(args);
    if (number === null) return this.fail("pr_changed_files requires number");
    const target = this.requireCaseIssue(number);
    if (!("parsed" in target)) return target;
    // ローカル版に変更ファイル一覧は存在しない（Git worktree の実状態が正）。
    return { ok: true, payload: { number, files: [] } };
  }

  private prMergeable(args: Record<string, unknown>): GhRunnerReply {
    const number = this.requireNumber(args);
    if (number === null) return this.fail("pr_mergeable requires number");
    const target = this.requireCaseIssue(number);
    if (!("parsed" in target)) return target;
    const lines = target.parsed.raw.split("\n");
    const span = lastSectionSpan(lines, HEADING_MERGE_CHECK);
    if (span === null) {
      return this.fail(`local issue has no '${HEADING_MERGE_CHECK}' section: ${issueFileName(number)}`);
    }
    const prState = this.prStateOf(lines, span);
    if (prState.invalidValue !== null) {
      return this.fail(`invalid PR state line value: ${prState.invalidValue} in ${issueFileName(number)}`);
    }
    return { ok: true, payload: { number, mergeable: this.mergeableOf(lines, span) } };
  }

  /**
   * pr_close: Pull Request を統合せずに閉じる WRITE。PR 状態行を closed へ置換
   * （ない場合はセクションへ追加）した後、読み戻し検証付き書込み（writeIssue）で
   * 反映を確認してから成功を返す。state が merged の Pull Request への pr_close は
   * 拒否する。Issue の status は判定条件に含めない。
   */
  private prClose(args: Record<string, unknown>): GhRunnerReply {
    const number = this.requireNumber(args);
    if (number === null) return this.fail("pr_close requires number", 0, "invalid-input");
    const target = this.requireCaseIssue(number);
    if (!("parsed" in target)) return target;
    const lines = target.parsed.raw.split("\n");
    const span = lastSectionSpan(lines, HEADING_MERGE_CHECK);
    if (span === null) {
      return this.fail(`local issue has no '${HEADING_MERGE_CHECK}' section: ${issueFileName(number)}`);
    }
    const prState = this.prStateOf(lines, span);
    if (prState.invalidValue !== null) {
      return this.fail(`invalid PR state line value: ${prState.invalidValue} in ${issueFileName(number)}`);
    }
    const head = this.prHeadOfLines(lines);
    if (prState.state !== "closed" && this.linkedPassMergeResult(lines, head) !== null) {
      return this.fail(
        `pr_close rejects a merged pull request (head: ${head}): ${issueFileName(number)}`,
      );
    }
    if (prState.lineIdx !== null) {
      lines[prState.lineIdx] = `${PR_STATE_PREFIX}${PR_STATE_CLOSED_VALUE}`;
    } else {
      // PR 状態行のないセクションへは closed の PR 状態行を追加する。
      // 挿入位置は PR title / base / head の物理メタ行群の直後（見出し直下の本文前置きを避ける）。
      const inFence = computeFenceMask(lines);
      let insertAt = span.start;
      for (let i = span.start + 1; i < span.end; i++) {
        if (inFence[i]) continue;
        const line = lines[i] ?? "";
        if (
          line.startsWith(PR_TITLE_PREFIX) ||
          line.startsWith(PR_BASE_PREFIX) ||
          line.startsWith(PR_HEAD_PREFIX)
        ) {
          insertAt = i;
        }
      }
      lines.splice(insertAt + 1, 0, `${PR_STATE_PREFIX}${PR_STATE_CLOSED_VALUE}`);
    }
    this.writeIssue(number, this.reassemble(target.parsed, target.parsed.fm, lines));
    return { ok: true, payload: { number, state: "closed" } };
  }

  /**
   * pr_list: マージ前確認セクションを持つ role: case のローカルIssueを走査し、
   * Issue ごとに最後のセクションから number・title・state・head・base・isDraft を
   * 1 件ずつ返す（完全一覧・絞り込みは issue_list と同一の規律）。
   * PR タイトル行・PR head 行のないセクションは pr_create 済みの Pull Request の
   * 実体ではないため一覧の対象から除外する（GitHub 版 runner の title 取得不能
   * レコード除外と同一規律）。
   */
  private prList(args: Record<string, unknown>): GhRunnerReply {
    const state = args.state === "open" || args.state === "closed" ? args.state : null;
    const labels = Array.isArray(args.labels)
      ? args.labels.filter((l): l is string => typeof l === "string")
      : [];
    const search = typeof args.search === "string" && args.search.length > 0 ? args.search : null;
    fs.mkdirSync(this.issuesDir, { recursive: true });
    const pullRequests: Record<string, unknown>[] = [];
    const entries = fs.readdirSync(this.issuesDir).sort();
    for (const entry of entries) {
      if (!this.isManagedCandidateFile(entry)) continue;
      const n = parseIssueNumber(entry);
      if (n === null) {
        return this.fail(`invalid managed local issue file name: ${entry}`);
      }
      const res = this.readIssueResult(n);
      if (!res.ok) return this.fail(res.error);
      if (res.parsed.fm.role !== "case") continue;
      const lines = res.parsed.raw.split("\n");
      const span = lastSectionSpan(lines, HEADING_MERGE_CHECK);
      if (span === null) continue;
      const title = this.prTitleOfLines(lines);
      const readBack = this.mergeCheckReadBack(lines);
      if (title === null || readBack.head === null) continue;
      const prState = this.prStateOf(lines, span);
      if (prState.invalidValue !== null) {
        return this.fail(`invalid PR state line value: ${prState.invalidValue} in ${entry}`);
      }
      const prStateValue = this.prStateValueOf(lines, span);
      if (state !== null) {
        // GitHub の closed 絞り込みは統合済み（merged）を含む物理写像。
        if (state === "open" && prStateValue !== "open") continue;
        if (state === "closed" && prStateValue !== "closed" && prStateValue !== "merged") continue;
      }
      if (labels.length > 0 && !labels.every((l) => res.parsed.fm.labels.includes(l))) continue;
      if (search !== null && !title.title.includes(search)) continue;
      pullRequests.push({
        number: n,
        title: title.title,
        url: this.issuePath(n),
        state: prStateValue,
        labels: res.parsed.fm.labels,
        head: readBack.head,
        ...(readBack.base !== null ? { base: readBack.base } : {}),
        isDraft: false,
      });
    }
    return { ok: true, payload: { pullRequests } };
  }
}

/** Local 実装の GhRunner を構築する。 */
export function createLocalRunner(options: LocalRunnerOptions): GhRunner {
  return new LocalRunner(options);
}
