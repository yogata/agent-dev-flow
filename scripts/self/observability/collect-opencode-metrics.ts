#!/usr/bin/env bun
//
// OpenCode セッション履歴データベースからの実行観測六指標集計（読取専用）。
// 同一の期間・母集団定義で前後の集計値を比較することを目的とし、
// データベースへの書込みを一切行わない（readonly 接続）。
//
// 使用方法:
//   bun scripts/self/observability/collect-opencode-metrics.ts \
//     [--db <path>] [--since <ms|ISO>] [--until <ms|ISO>] \
//     [--population all|roots] [--session-limit 500]
//
// 指標の定義（前後比較では同一の定義と母集団を用いる）:
// 1. turns_per_session             : セッションあたり user メッセージ数の平均（呼出回数近似）
// 2. turn1_input_tokens_avg        : 最初の assistant メッセージのコンテキストトークン（input + cache）の平均
// 3. context_tokens_avg            : assistant メッセージのコンテキストトークン（input + cache）平均（コンテキストサイズ近似）
// 4. tool_parts_per_assistant_msg  : assistant メッセージあたり tool part 数の平均
// 5. background_output_bytes_avg   : background_output ツール出力のバイト数平均
// 6. tool_output_reread_total      : 同一セッション内の同一 (tool, 入力) 重複出現の超過件数合計（再読込近似）
//
// 注記（比較の規律）:
// - 前後比較では、比較前後で期間（--since / --until）と母集団（--population、--session-limit）を一致させること。
//   報告 JSON の population・since・until・sessions が比較の母集団明示であり、比較する両者でこれらの値が
//   同一であることを確認してから六指標を比べること。
// - 六指標は REQ-048-007 の評価項目の測定可能近似である。指標値の増減は評価項目そのものの測定ではなく、
//   評価の入力として解釈すること。

import { Database } from "bun:sqlite";
import { existsSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";

export interface MetricsOptions {
  since: number;
  until: number;
  population: "all" | "roots";
  sessionLimit: number;
}

export interface MetricsReport {
  ok: boolean;
  error?: string;
  db: string;
  readonly: boolean;
  population: "all" | "roots";
  since: number;
  until: number;
  session_limit: number;
  matching_sessions: number;
  sessions: number;
  excluded_by_limit: number;
  limit_reached: boolean;
  metrics: {
    turns_per_session: number | null;
    turn1_input_tokens_avg: number | null;
    context_tokens_avg: number | null;
    tool_parts_per_assistant_msg: number | null;
    background_output_bytes_avg: number | null;
    tool_output_reread_total: number | null;
  };
  token_breakdown: {
    turn1_input_only_avg: number | null;
    turn1_cache_avg: number | null;
    context_input_only_avg: number | null;
    context_cache_avg: number | null;
  };
  denominators: {
    sessions: number;
    user_messages: number;
    assistant_messages: number;
    assistant_messages_with_tokens: number;
    assistant_messages_missing_tokens: number;
    sessions_with_assistant: number;
    sessions_with_turn1_tokens: number;
    sessions_missing_turn1_tokens: number;
    tool_parts: number;
    background_output_samples: number;
    invalid_message_rows: number;
    invalid_part_rows: number;
  };
  approximations: {
    turns_per_session: string;
    turn1_input_tokens_avg: string;
    context_tokens_avg: string;
    tool_parts_per_assistant_msg: string;
    background_output_bytes_avg: string;
    tool_output_reread_total: string;
  };
}

interface SessionRow {
  id: string;
  parent_id: string | null;
  time_created: number;
}

interface MessageRow {
  id: string;
  session_id: string;
  time_created: number;
  data: string;
}

interface PartRow {
  id: string;
  session_id: string;
  data: string;
}

interface MessageData {
  role?: unknown;
  tokens?: { input?: unknown; cache?: { read?: unknown; write?: unknown } };
}

interface PartData {
  type?: unknown;
  tool?: unknown;
  state?: {
    input?: unknown;
    output?: unknown;
    metadata?: { output?: unknown };
  };
}

function isFiniteNumber(value: unknown): value is number {
  return typeof value === "number" && Number.isFinite(value);
}

function isPlainRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function avg(values: number[]): number | null {
  if (values.length === 0) return null;
  const result = values.reduce((a, b) => a + b, 0) / values.length;
  return Number.isFinite(result) ? result : null;
}

const METRIC_APPROXIMATIONS: MetricsReport["approximations"] = {
  turns_per_session:
    "user メッセージ数による呼出回数近似（user 0 件セッションは 0 として対象セッション総数に含める）",
  turn1_input_tokens_avg:
    "各セッションの最初の assistant メッセージの tokens.input + cache.read + cache.write 平均（初回欠測時は後続で置換せずサンプルから除外）",
  context_tokens_avg:
    "有効な tokens.input を持つ全 assistant メッセージの tokens.input + cache.read + cache.write 平均（コンテキストサイズ近似）",
  tool_parts_per_assistant_msg:
    "tool part 総数を tokens 欠測を含む全 assistant メッセージ数で除した比率（assistant 0 件時は null）",
  background_output_bytes_avg:
    "出力文字列が取得できた background_output tool part の UTF-8 バイト数平均",
  tool_output_reread_total:
    "同一セッション内の同一 (tool, state.input) 重複出現の超過件数合計（再読込近似）",
};

export function collectOpencodeMetrics(
  db: Database,
  dbLabel: string,
  opts: MetricsOptions,
): MetricsReport {
  const populationFilter =
    opts.population === "roots" ? " AND parent_id IS NULL" : "";
  const countRow = db
    .query(
      `SELECT COUNT(*) AS count FROM session
       WHERE time_created >= ? AND time_created < ?${populationFilter}`,
    )
    .get(opts.since, opts.until) as { count: number } | null;
  const matchingSessions = countRow?.count ?? 0;

  const sessions = db
    .query(
      `SELECT id, parent_id, time_created FROM session
       WHERE time_created >= ? AND time_created < ?${populationFilter}
       ORDER BY time_created, id LIMIT ?`,
    )
    .all(opts.since, opts.until, opts.sessionLimit) as SessionRow[];

  const excludedByLimit = Math.max(0, matchingSessions - sessions.length);
  const report: MetricsReport = {
    ok: true,
    db: dbLabel,
    readonly: true,
    population: opts.population,
    since: opts.since,
    until: opts.until,
    session_limit: opts.sessionLimit,
    matching_sessions: matchingSessions,
    sessions: sessions.length,
    excluded_by_limit: excludedByLimit,
    limit_reached: excludedByLimit > 0,
    metrics: {
      turns_per_session: null,
      turn1_input_tokens_avg: null,
      context_tokens_avg: null,
      tool_parts_per_assistant_msg: null,
      background_output_bytes_avg: null,
      tool_output_reread_total: null,
    },
    token_breakdown: {
      turn1_input_only_avg: null,
      turn1_cache_avg: null,
      context_input_only_avg: null,
      context_cache_avg: null,
    },
    denominators: {
      sessions: sessions.length,
      user_messages: 0,
      assistant_messages: 0,
      assistant_messages_with_tokens: 0,
      assistant_messages_missing_tokens: 0,
      sessions_with_assistant: 0,
      sessions_with_turn1_tokens: 0,
      sessions_missing_turn1_tokens: 0,
      tool_parts: 0,
      background_output_samples: 0,
      invalid_message_rows: 0,
      invalid_part_rows: 0,
    },
    approximations: { ...METRIC_APPROXIMATIONS },
  };

  if (sessions.length === 0) {
    return report;
  }

  const targetSubquery = `SELECT id FROM session
       WHERE time_created >= ? AND time_created < ?${populationFilter}
       ORDER BY time_created, id LIMIT ?`;
  const messages = db
    .query(
      `SELECT m.id, m.session_id, m.time_created, m.data
       FROM message m JOIN (${targetSubquery}) t ON m.session_id = t.id
       ORDER BY m.session_id, m.time_created, m.id`,
    )
    .all(opts.since, opts.until, opts.sessionLimit) as MessageRow[];
  const parts = db
    .query(
      `SELECT p.id, p.session_id, p.data
       FROM part p JOIN (${targetSubquery}) t ON p.session_id = t.id`,
    )
    .all(opts.since, opts.until, opts.sessionLimit) as PartRow[];

  let userMessageCount = 0;
  let assistantMessageCount = 0;
  let assistantMessagesMissingTokens = 0;
  let sessionsMissingTurn1Tokens = 0;
  let invalidMessageRows = 0;
  let invalidPartRows = 0;
  const seenFirstAssistant = new Set<string>();
  const turn1InputOnly: number[] = [];
  const turn1Cache: number[] = [];
  const turn1ContextTokens: number[] = [];
  const assistantInputOnly: number[] = [];
  const assistantCache: number[] = [];
  const assistantContextTokens: number[] = [];
  let toolPartCount = 0;
  const backgroundOutputBytes: number[] = [];
  const toolInputOccurrences = new Map<string, number>();

  for (const m of messages) {
    let parsedRaw: unknown;
    try {
      parsedRaw = JSON.parse(m.data);
    } catch {
      invalidMessageRows += 1;
      continue;
    }
    if (!isPlainRecord(parsedRaw)) {
      invalidMessageRows += 1;
      continue;
    }
    const parsed = parsedRaw as MessageData;
    if (parsed.role === "user") {
      userMessageCount += 1;
      continue;
    }
    if (parsed.role !== "assistant") continue;

    assistantMessageCount += 1;
    const isFirstAssistant = !seenFirstAssistant.has(m.session_id);
    if (isFirstAssistant) {
      seenFirstAssistant.add(m.session_id);
    }

    const tokens = parsed.tokens;
    const input = tokens?.input;
    if (!isFiniteNumber(input)) {
      assistantMessagesMissingTokens += 1;
      if (isFirstAssistant) {
        sessionsMissingTurn1Tokens += 1;
      }
      continue;
    }
    const cacheRead = isFiniteNumber(tokens?.cache?.read) ? tokens.cache.read : 0;
    const cacheWrite = isFiniteNumber(tokens?.cache?.write) ? tokens.cache.write : 0;
    const cacheTokens = cacheRead + cacheWrite;
    const contextTokens = input + cacheTokens;
    if (!Number.isFinite(contextTokens)) {
      assistantMessagesMissingTokens += 1;
      if (isFirstAssistant) {
        sessionsMissingTurn1Tokens += 1;
      }
      continue;
    }

    assistantInputOnly.push(input);
    assistantCache.push(cacheTokens);
    assistantContextTokens.push(contextTokens);
    if (isFirstAssistant) {
      turn1InputOnly.push(input);
      turn1Cache.push(cacheTokens);
      turn1ContextTokens.push(contextTokens);
    }
  }

  for (const p of parts) {
    let parsedRaw: unknown;
    try {
      parsedRaw = JSON.parse(p.data);
    } catch {
      invalidPartRows += 1;
      continue;
    }
    if (!isPlainRecord(parsedRaw)) {
      invalidPartRows += 1;
      continue;
    }
    const parsed = parsedRaw as PartData;
    if (parsed.type !== "tool" || typeof parsed.tool !== "string") continue;
    toolPartCount += 1;
    const output =
      parsed.state?.output ?? parsed.state?.metadata?.output ?? null;
    if (parsed.tool === "background_output" && typeof output === "string") {
      backgroundOutputBytes.push(Buffer.byteLength(output, "utf-8"));
    }
    const key = `${p.session_id}:${parsed.tool}:${JSON.stringify(parsed.state?.input ?? null)}`;
    toolInputOccurrences.set(key, (toolInputOccurrences.get(key) ?? 0) + 1);
  }

  let rereadTotal = 0;
  for (const count of toolInputOccurrences.values()) {
    if (count >= 2) rereadTotal += count - 1;
  }

  report.metrics = {
    // セッションあたり user メッセージ数の平均。user メッセージ 0 件のセッションは 0 として母集団に含める。
    turns_per_session: userMessageCount / sessions.length,
    turn1_input_tokens_avg: avg(turn1ContextTokens),
    context_tokens_avg: avg(assistantContextTokens),
    tool_parts_per_assistant_msg:
      assistantMessageCount === 0 ? null : toolPartCount / assistantMessageCount,
    background_output_bytes_avg: avg(backgroundOutputBytes),
    tool_output_reread_total: rereadTotal,
  };
  report.token_breakdown = {
    turn1_input_only_avg: avg(turn1InputOnly),
    turn1_cache_avg: avg(turn1Cache),
    context_input_only_avg: avg(assistantInputOnly),
    context_cache_avg: avg(assistantCache),
  };
  report.denominators = {
    sessions: sessions.length,
    user_messages: userMessageCount,
    assistant_messages: assistantMessageCount,
    assistant_messages_with_tokens: assistantContextTokens.length,
    assistant_messages_missing_tokens: assistantMessagesMissingTokens,
    sessions_with_assistant: seenFirstAssistant.size,
    sessions_with_turn1_tokens: turn1ContextTokens.length,
    sessions_missing_turn1_tokens: sessionsMissingTurn1Tokens,
    tool_parts: toolPartCount,
    background_output_samples: backgroundOutputBytes.length,
    invalid_message_rows: invalidMessageRows,
    invalid_part_rows: invalidPartRows,
  };
  return report;
}

function homeDirFromEnv(env: Record<string, string | undefined>): string | null {
  for (const key of ["USERPROFILE", "HOME"] as const) {
    const value = env[key];
    if (value !== undefined && value.length > 0) return value;
  }
  const fallback = homedir();
  return fallback.length > 0 ? fallback : null;
}

export function resolveDefaultDbPath(
  env: Record<string, string | undefined>,
  exists: (path: string) => boolean,
): string | null {
  const fromEnv = env.OPENCODE_DB;
  if (fromEnv !== undefined && fromEnv.length > 0) return fromEnv;
  const home = homeDirFromEnv(env);
  const homeDefault =
    home === null ? null : join(home, ".local", "share", "opencode", "opencode.db");
  const candidates: string[] = [];
  const xdg = env.XDG_DATA_HOME;
  if (xdg !== undefined && xdg.length > 0) {
    candidates.push(join(xdg, "opencode", "opencode.db"));
  }
  if (homeDefault !== null) candidates.push(homeDefault);
  const localAppData = env.LOCALAPPDATA;
  if (localAppData !== undefined && localAppData.length > 0) {
    candidates.push(join(localAppData, "opencode", "opencode.db"));
  }
  for (const candidate of candidates) {
    if (exists(candidate)) return candidate;
  }
  return homeDefault;
}

function defaultDbPath(): string | null {
  return resolveDefaultDbPath(process.env, existsSync);
}

function parseTime(value: string, flag: string): { ms: number } | { error: string } {
  if (/^\d+$/.test(value)) return { ms: Number(value) };
  const parsed = Date.parse(value);
  if (Number.isNaN(parsed)) return { error: `${flag} is not ms or ISO: ${value}` };
  return { ms: parsed };
}

export function parseCliArgs(argv: string[]):
  | { args: MetricsOptions & { db: string | null } }
  | { error: string } {
  const args = {
    db: defaultDbPath(),
    since: Date.now() - 24 * 3600 * 1000,
    until: Date.now(),
    population: "all" as "all" | "roots",
    sessionLimit: 500,
  };
  for (let i = 0; i < argv.length; i += 1) {
    const flag = argv[i];
    const value = argv[i + 1];
    if (value === undefined) return { error: `missing value for ${flag}` };
    i += 1;
    switch (flag) {
      case "--db":
        args.db = value;
        break;
      case "--since":
      case "--until": {
        const t = parseTime(value, flag);
        if ("error" in t) return t;
        if (flag === "--since") args.since = t.ms;
        else args.until = t.ms;
        break;
      }
      case "--population":
        if (value !== "all" && value !== "roots") {
          return { error: `--population must be all or roots, got ${value}` };
        }
        args.population = value;
        break;
      case "--session-limit": {
        const n = Number(value);
        if (!Number.isInteger(n) || n <= 0) {
          return { error: `--session-limit must be a positive integer, got ${value}` };
        }
        args.sessionLimit = n;
        break;
      }
      default:
        return { error: `unknown flag: ${flag}` };
    }
  }
  if (args.since >= args.until) {
    return { error: `--since (${args.since}) must be earlier than --until (${args.until})` };
  }
  if (args.db === null) {
    return { error: "database path unresolved: set --db or OPENCODE_DB" };
  }
  return { args };
}

function main(): number {
  const parsed = parseCliArgs(process.argv.slice(2));
  if ("error" in parsed) {
    console.error(`error: ${parsed.error}`);
    return 1;
  }
  const a = parsed.args;
  let db: Database;
  try {
    db = new Database(a.db, { readonly: true });
  } catch (error) {
    console.error(`error: database open failed (readonly): ${String(error)}`);
    return 1;
  }
  let report: MetricsReport;
  try {
    report = collectOpencodeMetrics(db, a.db, {
      since: a.since,
      until: a.until,
      population: a.population,
      sessionLimit: a.sessionLimit,
    });
  } finally {
    db.close();
  }
  console.log(JSON.stringify(report, null, 2));
  return report.ok ? 0 : 1;
}

if (import.meta.main) {
  process.exit(main());
}
