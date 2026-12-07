// pr_merge の一時的失敗分類と再試行制御の共通部。
//
// 一時的失敗は「副作用未発生が確定できる失敗」に限定して再試行する:
//   系(1) HTTP 5xx と要求送信前の接続失敗: 5 秒間隔で最大 5 回再試行する
//   系(2) レート制限 (HTTP 429、x-ratelimit-remaining 0 の 403、
//         retry-after 付き 403): 応答の retry-after (なければ 60 秒) を
//         1 回だけ待って試し直す (操作ごとに合計 1 回、系(1) の回数と
//         間隔に含めない)
// 権限不足・認証失敗の 403、409、405、対象不在は再試行しない。
// 応答 timeout は副作用の有無が確定しないため分類のみを行い、再送可否は
// 呼び出し側 (runner) が PR 状態読取で判定する。
//
// 分類根拠は gh の実行観測値 (終了コード・stdout・stderr) である。gh は
// --include 指定時に HTTP 応答のステータス行とヘッダを stdout へ出力するため、
// レート制限の判別は応答ヘッダを根拠とする (ヘッダ名は大文字小文字を区別せず読む)。
// 待機は注入 clock で行い、テストは待機回数と値を観測できる。

/** 待機の注入点 (テストは待機回数と値を記録する偽実装を差し込める)。 */
export interface MergeRetryClock {
  sleep(ms: number): Promise<void>;
}

/** 既定の待機実装 (実時間で待つ)。 */
export function defaultMergeRetryClock(): MergeRetryClock {
  return {
    sleep: (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms)),
  };
}

/** gh 実行の観測値 (終了コード・stdout〔--include のヘッダ含む〕・stderr)。 */
export interface MergeFailureObservation {
  readonly status: number | null;
  readonly stdout: string;
  readonly stderr: string;
}

/** 一時的失敗の分類結果。 */
export interface MergeFailureClassification {
  readonly kind: "http-5xx" | "connection-before-send" | "rate-limit" | "timeout" | "non-retryable";
  /** レート制限時の待機秒数 (応答の retry-after、なければ既定値)。 */
  readonly retryAfterSeconds?: number;
}

/** 系(1) の再試行間隔 (ミリ秒)。 */
export const MERGE_RETRY_INTERVAL_MS = 5000;
/** 系(1) の最大再試行回数。 */
export const MERGE_RETRY_MAX_ATTEMPTS = 5;
/** 応答に retry-after がない場合のレート制限待機秒数。 */
export const MERGE_RATE_LIMIT_FALLBACK_WAIT_SECONDS = 60;

interface IncludeResponse {
  readonly statusCode: number | null;
  /** ヘッダ名を小文字化した応答ヘッダ (大文字小文字を区別せず読むため)。 */
  readonly headers: ReadonlyMap<string, string>;
  /** ヘッダブロックの後ろにあるボディ部分 (JSON)。 */
  readonly body: string;
}

/**
 * gh --include の stdout をステータス行・ヘッダブロック・ボディへ分離する。
 * 先頭が HTTP ステータス行でない場合 (gh がヘッダを出力しなかった場合) は
 * ヘッダなしとしてボディ全体を返す。
 */
export function parseIncludeResponse(stdout: string): IncludeResponse {
  const lines = stdout.split(/\r?\n/);
  const statusMatch = /^HTTP\/\d+(?:\.\d+)?\s+(\d{3})\b/.exec(lines[0] ?? "");
  if (statusMatch === null) {
    return { statusCode: null, headers: new Map(), body: stdout };
  }
  const statusCode = Number.parseInt(statusMatch[1] ?? "", 10);
  const headers = new Map<string, string>();
  let bodyStart = lines.length;
  for (let i = 1; i < lines.length; i++) {
    const line = lines[i] ?? "";
    if (line.trim().length === 0) {
      bodyStart = i + 1;
      break;
    }
    const colon = line.indexOf(":");
    if (colon > 0) {
      headers.set(line.slice(0, colon).trim().toLowerCase(), line.slice(colon + 1).trim());
    }
  }
  return {
    statusCode: Number.isFinite(statusCode) ? statusCode : null,
    headers,
    body: lines.slice(bodyStart).join("\n"),
  };
}

function statusCodeFromStderr(stderr: string): number | null {
  const m = /\(HTTP (\d{3})\)/.exec(stderr) ?? /\bHTTP (\d{3})\b/.exec(stderr);
  if (m === null) return null;
  const code = Number.parseInt(m[1] ?? "", 10);
  return Number.isFinite(code) ? code : null;
}

function retryAfterSecondsFrom(headers: ReadonlyMap<string, string>): number {
  const raw = headers.get("retry-after");
  if (raw === undefined) return MERGE_RATE_LIMIT_FALLBACK_WAIT_SECONDS;
  const seconds = Number.parseInt(raw, 10);
  return Number.isFinite(seconds) && seconds >= 0
    ? seconds
    : MERGE_RATE_LIMIT_FALLBACK_WAIT_SECONDS;
}

/** 要求送信前の接続失敗を示す stderr パターン (HTTP 応答を伴わない失敗)。 */
function isConnectionFailure(stderr: string): boolean {
  return /dial tcp|connection refused|no such host|network is unreachable|tls: failed to verify|certificate/i.test(
    stderr,
  );
}

/**
 * gh の実行観測値を一時的失敗へ分類する。
 *
 * 判定順序: 応答 timeout → レート制限 (429 / 403+ヘッダ根拠) → HTTP 5xx →
 * 要求送信前の接続失敗 → それ以外 (再試行しない)。
 * 判定根拠のない 403 は権限不足として再試行しない (曖昧な分類は
 * 再試行しない側へ倒す)。HTTP 状態は stdout のステータス行を優先し、
 * なければ stderr の表記から読む。
 */
export function classifyMergeFailure(obs: MergeFailureObservation): MergeFailureClassification {
  const stderr = obs.stderr;
  const parsed = parseIncludeResponse(obs.stdout);
  const statusCode = parsed.statusCode ?? statusCodeFromStderr(stderr);

  // 応答 timeout: 副作用の有無が確定しないため再送せず、PR 状態読取で判定する。
  if (/context deadline exceeded/i.test(stderr)) {
    return { kind: "timeout" };
  }

  // レート制限: HTTP 429、x-ratelimit-remaining が 0 の 403、retry-after 付き 403。
  if (statusCode === 429) {
    return { kind: "rate-limit", retryAfterSeconds: retryAfterSecondsFrom(parsed.headers) };
  }
  if (statusCode === 403) {
    const remainingZero = parsed.headers.get("x-ratelimit-remaining") === "0";
    const hasRetryAfter = parsed.headers.has("retry-after");
    if (remainingZero || hasRetryAfter) {
      return { kind: "rate-limit", retryAfterSeconds: retryAfterSecondsFrom(parsed.headers) };
    }
    // ヘッダ根拠のない 403 は権限不足・認証失敗として再試行しない。
    return { kind: "non-retryable" };
  }

  // HTTP 5xx。
  if (statusCode !== null && statusCode >= 500 && statusCode <= 599) {
    return { kind: "http-5xx" };
  }

  // 要求送信前の接続失敗: HTTP 応答を伴わない失敗。
  if (statusCode === null && isConnectionFailure(stderr)) {
    return { kind: "connection-before-send" };
  }

  // 409・405・404・401 等は再試行しない。
  return { kind: "non-retryable" };
}
