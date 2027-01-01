// PR 系操作（6 操作）のスペック実装。
//
// 各スペックは操作ごとの差分（操作固有の入力検査、runner 要求の組立て、応答解釈、
// 読み戻し照合）のみを所有する。操作名称・必須・型・enum 値域の定型入力検査は
// 原本 operation-catalog.ts の validateOperationInput を消費する（一元化）。
// fail-closed の制御順序は engine.ts が所有する。


import {
  normalizeHeadRef,
  prNumber,
  summarizeCiChecks,
  type CiCheckItem,
  type CiCheckSummary,
  type GhToolRequest,
  type GhToolSuccess,
  type PrListItem,
} from "./contracts.ts";
import type { GhRunner, GhRunnerRequest } from "./runner.ts";
import type { OperationSpec, ValidateOutcome } from "./engine.ts";
import { defaultMergeRetryClock, type MergeRetryClock } from "./merge-retry.ts";
import { validateOperationInput } from "./operation-catalog.ts";
import { verificationSha256 } from "./body-file.ts";

function matchesHeadRef(requested: string, actual: string): boolean {
  if (requested.includes(":")) {
    return actual === requested;
  }
  return normalizeHeadRef(actual) === requested;
}

function isRecord(v: unknown): v is Record<string, unknown> {
  return typeof v === "object" && v !== null;
}

function str(v: unknown): string | null {
  return typeof v === "string" ? v : null;
}

function positiveInt(v: unknown): number | null {
  return typeof v === "number" && Number.isInteger(v) && v > 0 ? v : null;
}

// 出力 URL: GitHub 実装は https URL、Local 実装（Case ファイル）は絶対パスを識別子として返す（GitHub 実装と差し替え可能な Local 実装契約条項）。
function isAcceptedUrl(v: string): boolean {
  return /^https:\/\//.test(v) || v.startsWith("/") || /^[A-Za-z]:[\\/]/.test(v);
}

function parseMergeable(v: unknown): "MERGEABLE" | "CONFLICTING" | "UNKNOWN" | null {
  if (v === "MERGEABLE" || v === "CONFLICTING" || v === "UNKNOWN") return v;
  return null;
}

function stringArray(v: unknown): string[] | null {
  if (!Array.isArray(v)) return null;
  return v.every((l) => typeof l === "string") ? [...v] : null;
}

function parseCiChecks(v: unknown): CiCheckItem[] | null {
  if (!Array.isArray(v)) return null;
  const checks: CiCheckItem[] = [];
  for (const entry of v) {
    if (!isRecord(entry)) return null;
    const name = str(entry.name);
    if (name === null || name.length === 0) return null;
    const conclusion = entry.conclusion;
    if (conclusion !== "success" && conclusion !== "failure" && conclusion !== "pending") return null;
    checks.push({ name, conclusion });
  }
  return checks;
}

function parseCiCheckSummary(v: unknown): CiCheckSummary | null {
  if (v === "succeeded" || v === "failed" || v === "pending" || v === "none") return v;
  return null;
}

function prReadRequest(number: number): GhRunnerRequest {
  return { operation: "pr_read", args: { number } };
}

async function readPr(
  runner: GhRunner,
  number: number,
): Promise<Record<string, unknown> | null> {
  const reply = await runner.run(prReadRequest(number));
  if (!reply.ok || !isRecord(reply.payload)) return null;
  if (positiveInt(reply.payload.number) !== number) return null;
  return reply.payload;
}

function parsePrState(v: unknown): "open" | "closed" | "merged" | null {
  if (v === "open" || v === "closed" || v === "merged") return v;
  return null;
}

// マージ直後の merged 状態には読み取り伝播遅延があり得るため、verify は
// 短い待機付きの上限付き再照合で吸収する（release_create の VERIFY 再照合と同型）。
const MERGE_VERIFY_DELAYS_MS = [400, 1200, 2500];

async function readBackMergedPr(
  runner: GhRunner,
  number: number,
  clock: MergeRetryClock,
): Promise<Record<string, unknown> | null> {
  for (let attempt = 0; attempt <= MERGE_VERIFY_DELAYS_MS.length; attempt++) {
    if (attempt > 0) {
      await clock.sleep(MERGE_VERIFY_DELAYS_MS[attempt - 1] ?? 0);
    }
    const pr = await readPr(runner, number);
    if (pr === null) continue;
    if (parsePrState(pr.state) === "merged") return pr;
  }
  return null;
}

// ---------------------------------------------------------------------------
// pr_create
// ---------------------------------------------------------------------------

const prCreateSpec: OperationSpec = {
  operation: "pr_create",
  validate(raw): ValidateOutcome {
    const declared = validateOperationInput("pr_create", raw);
    if (declared !== null) return declared;
    const record = raw as Record<string, unknown>;
    // 対象識別（number）は公開契約上は任意。Local 実装は runner 境界で必須検証する
    // （実行時検証が公開スキーマより厳密であることを許容する入力契約条項）。
    // 本文入力は validateOperationInput の排他検査を通過したため、body と body_file
    // のいずれか一方のみが存在する。
    return {
      ok: true,
      request: {
        operation: "pr_create",
        title: record.title as string,
        ...(record.body !== undefined
          ? { body: record.body as string }
          : { body_file: record.body_file as string }),
        base: record.base as string,
        head: record.head as string,
        ...(record.number !== undefined ? { number: record.number as number } : {}),
      },
    };
  },
  buildRequest(request): GhRunnerRequest {
    const r = request as Extract<GhToolRequest, { operation: "pr_create" }>;
    return {
      operation: "pr_create",
      args: {
        title: r.title,
        body: r.body,
        base: r.base,
        head: r.head,
        ...(r.number !== undefined ? { number: r.number } : {}),
      },
    };
  },
  parseSuccess(payload): GhToolSuccess | null {
    if (!isRecord(payload)) return null;
    const number = positiveInt(payload.number);
    const url = str(payload.url);
    if (number === null || url === null || !isAcceptedUrl(url)) return null;
    return { operation: "pr_create", number: prNumber(number), url };
  },
  async verify(runner, request, success) {
    const req = request as Extract<GhToolRequest, { operation: "pr_create" }>;
    const created = success as Extract<GhToolSuccess, { operation: "pr_create" }>;
    const pr = await readPr(runner, created.number);
    if (pr === null) return false;
    // 読戻し照合: base・head・body の3項目の一致を必須とし、いずれか1項目の
    // 不一致も成功確認を拒否する。head の物理表現（短縮形式 / owner:branch）は
    // 正規化後の論理値で比較する。本文の一致は 7 操作共通の改行正規化後の
    // sha256 照合で行う（CRLF と末尾改行の物理差異は吸収し、それ以外の差分は
    // 不一致として検出する）。runner が取得情報（base・head・createBody）を
    // 返さない場合は検証未了として成功を返さない（fail-closed）。
    const base = str(pr.base);
    const head = str(pr.head);
    const createBody = str(pr.createBody);
    if (base === null || head === null || createBody === null) return false;
    return (
      base === req.base &&
      matchesHeadRef(req.head, head) &&
      verificationSha256(createBody) === verificationSha256(req.body) &&
      str(pr.title) === req.title &&
      str(pr.state) === "open"
    );
  },
};

// ---------------------------------------------------------------------------
// pr_read
// ---------------------------------------------------------------------------

const prReadSpec: OperationSpec = {
  operation: "pr_read",
  validate(raw): ValidateOutcome {
    const declared = validateOperationInput("pr_read", raw);
    if (declared !== null) return declared;
    const record = raw as Record<string, unknown>;
    const request: {
      operation: "pr_read";
      number: ReturnType<typeof prNumber>;
      body_out_file?: string;
    } = { operation: "pr_read", number: prNumber(record.number as number) };
    if (record.body_out_file !== undefined) request.body_out_file = record.body_out_file as string;
    return { ok: true, request };
  },
  buildRequest(request): GhRunnerRequest {
    const r = request as Extract<GhToolRequest, { operation: "pr_read" }>;
    return prReadRequest(r.number);
  },
  parseSuccess(payload): GhToolSuccess | null {
    if (!isRecord(payload)) return null;
    const number = positiveInt(payload.number);
    const title = str(payload.title);
    const state = parsePrState(payload.state);
    const mergeable = parseMergeable(payload.mergeable);
    const body = str(payload.body);
    if (typeof payload.isDraft !== "boolean") return null;
    if (number === null || title === null || state === null || mergeable === null) return null;
    if (body === null) return null;
    // CI 検査結果: runner の正規化一覧から集約を決定的に導出する
    // （Local backend の検査なし〔一覧は空〕は集約 none になる）。
    const checks = parseCiChecks(payload.checks);
    if (checks === null) return null;
    const checksSummary = summarizeCiChecks(checks);
    const replySummary = parseCiCheckSummary(payload.checksSummary);
    if (replySummary !== null && replySummary !== checksSummary) return null;
    return {
      operation: "pr_read",
      number: prNumber(number),
      title,
      body,
      state,
      mergeable,
      isDraft: payload.isDraft,
      checks,
      checksSummary,
    };
  },
  async verify(runner, request, success) {
    const req = request as Extract<GhToolRequest, { operation: "pr_read" }>;
    const read = success as Extract<GhToolSuccess, { operation: "pr_read" }>;
    if (read.number !== req.number) return false;
    // CI 検査結果（checks / checksSummary）は時間変化し得る READ 値のため照合しない
    // （連続読取の一致を成功条件としない。pr_mergeable の時間変動 READ 値扱いと同型）。
    const pr = await readPr(runner, req.number);
    return (
      pr !== null &&
      str(pr.title) === read.title &&
      str(pr.body) === read.body &&
      parsePrState(pr.state) === read.state &&
      pr.isDraft === read.isDraft
    );
  },
};

// ---------------------------------------------------------------------------
// pr_merge
// ---------------------------------------------------------------------------

const prMergeSpec: OperationSpec = {
  operation: "pr_merge",
  validate(raw): ValidateOutcome {
    const declared = validateOperationInput("pr_merge", raw);
    if (declared !== null) return declared;
    const record = raw as Record<string, unknown>;
    const request: {
      operation: "pr_merge";
      number: ReturnType<typeof prNumber>;
      method: "merge" | "squash" | "rebase";
      commitHash?: string;
    } = {
      operation: "pr_merge",
      number: prNumber(record.number as number),
      method: record.method as "merge" | "squash" | "rebase",
    };
    // commitHash は任意フィールド（ローカル版の取り込み確認情報）。
    // 指定時は非空文字列のみ受理し、GitHub 版 runner は値をマージ動作に使用しない。
    if (record.commitHash !== undefined) request.commitHash = record.commitHash as string;
    return { ok: true, request };
  },
  buildRequest(request): GhRunnerRequest {
    const r = request as Extract<GhToolRequest, { operation: "pr_merge" }>;
    return {
      operation: "pr_merge",
      args: {
        number: r.number,
        method: r.method,
        ...(r.commitHash !== undefined ? { commitHash: r.commitHash } : {}),
      },
    };
  },
  parseSuccess(payload): GhToolSuccess | null {
    if (!isRecord(payload)) return null;
    const number = positiveInt(payload.number);
    if (number === null) return null;
    if (payload.merged !== true) return null;
    return { operation: "pr_merge", number: prNumber(number), merged: true };
  },
  async verify(runner, request, success, payload, clock = defaultMergeRetryClock()) {
    const req = request as Extract<GhToolRequest, { operation: "pr_merge" }>;
    const merged = success as Extract<GhToolSuccess, { operation: "pr_merge" }>;
    if (merged.number !== req.number) return false;
    const pr = await readBackMergedPr(runner, req.number, clock);
    if (pr === null) return false;
    const readCommit = str(pr.mergeCommit);
    const replyCommit = isRecord(payload) ? str(payload.mergeCommit) : null;
    if (req.commitHash !== undefined && readCommit !== null && readCommit !== req.commitHash) {
      return false;
    }
    if (replyCommit !== null && readCommit !== null && readCommit !== replyCommit) {
      return false;
    }
    return true;
  },
};

// ---------------------------------------------------------------------------
// pr_changed_files
// ---------------------------------------------------------------------------

const prChangedFilesSpec: OperationSpec = {
  operation: "pr_changed_files",
  validate(raw): ValidateOutcome {
    const declared = validateOperationInput("pr_changed_files", raw);
    if (declared !== null) return declared;
    const record = raw as Record<string, unknown>;
    return {
      ok: true,
      request: { operation: "pr_changed_files", number: prNumber(record.number as number) },
    };
  },
  buildRequest(request): GhRunnerRequest {
    const r = request as Extract<GhToolRequest, { operation: "pr_changed_files" }>;
    return { operation: "pr_changed_files", args: { number: r.number } };
  },
  parseSuccess(payload): GhToolSuccess | null {
    if (!isRecord(payload)) return null;
    const number = positiveInt(payload.number);
    if (number === null) return null;
    if (!Array.isArray(payload.files)) return null;
    if (!payload.files.every((f) => typeof f === "string" && f.length > 0)) return null;
    return { operation: "pr_changed_files", number: prNumber(number), files: payload.files };
  },
  async verify(runner, request, success) {
    const req = request as Extract<GhToolRequest, { operation: "pr_changed_files" }>;
    const changed = success as Extract<GhToolSuccess, { operation: "pr_changed_files" }>;
    if (changed.number !== req.number) return false;
    const pr = await readPr(runner, req.number);
    return pr !== null;
  },
};

// ---------------------------------------------------------------------------
// pr_mergeable
// ---------------------------------------------------------------------------

const prMergeableSpec: OperationSpec = {
  operation: "pr_mergeable",
  validate(raw): ValidateOutcome {
    const declared = validateOperationInput("pr_mergeable", raw);
    if (declared !== null) return declared;
    const record = raw as Record<string, unknown>;
    return {
      ok: true,
      request: { operation: "pr_mergeable", number: prNumber(record.number as number) },
    };
  },
  buildRequest(request): GhRunnerRequest {
    const r = request as Extract<GhToolRequest, { operation: "pr_mergeable" }>;
    return { operation: "pr_mergeable", args: { number: r.number } };
  },
  parseSuccess(payload): GhToolSuccess | null {
    if (!isRecord(payload)) return null;
    const number = positiveInt(payload.number);
    const mergeable = parseMergeable(payload.mergeable);
    if (number === null || mergeable === null) return null;
    return { operation: "pr_mergeable", number: prNumber(number), mergeable };
  },
  async verify(_runner, request, success) {
    // 時間変動 READ 値のため、直後の再読取との一致確認は行わない。
    // 単一読取の正規化結果（UNKNOWN を含む）と要求番号の一致のみを確認する。
    const req = request as Extract<GhToolRequest, { operation: "pr_mergeable" }>;
    const result = success as Extract<GhToolSuccess, { operation: "pr_mergeable" }>;
    return result.number === req.number;
  },
};

// ---------------------------------------------------------------------------
// pr_update（title と body の項目単位部分更新）
// ---------------------------------------------------------------------------

const prUpdateSpec: OperationSpec = {
  operation: "pr_update",
  validate(raw): ValidateOutcome {
    const declared = validateOperationInput("pr_update", raw);
    if (declared !== null) return declared;
    const record = raw as Record<string, unknown>;
    if (record.title === undefined && record.body_file === undefined) {
      return {
        ok: false,
        error: {
          code: "empty-update",
          field: "title",
          detail: "specify at least one of title, body_file",
        },
      };
    }
    const request = {
      operation: "pr_update",
      number: prNumber(record.number as number),
    } as {
      operation: "pr_update";
      number: ReturnType<typeof prNumber>;
      title?: string;
      body_file?: string;
    };
    if (record.title !== undefined) request.title = record.title as string;
    if (record.body_file !== undefined) request.body_file = record.body_file as string;
    return { ok: true, request };
  },
  buildRequest(request): GhRunnerRequest {
    const r = request as Extract<GhToolRequest, { operation: "pr_update" }>;
    return {
      operation: "pr_update",
      args: { number: r.number, title: r.title, body: r.body },
    };
  },
  parseSuccess(payload): GhToolSuccess | null {
    if (!isRecord(payload)) return null;
    const number = positiveInt(payload.number);
    const url = str(payload.url);
    if (number === null || url === null || !isAcceptedUrl(url)) return null;
    return { operation: "pr_update", number: prNumber(number), url };
  },
  async verify(runner, request, success) {
    const req = request as Extract<GhToolRequest, { operation: "pr_update" }>;
    const updated = success as Extract<GhToolSuccess, { operation: "pr_update" }>;
    if (updated.number !== req.number) return false;
    const pr = await readPr(runner, req.number);
    if (pr === null) return false;
    if (req.title !== undefined && str(pr.title) !== req.title) return false;
    // 本文の成功確認は 7 操作共通の改行正規化後の sha256 の一致で行う
    // （body_file 指定の部分更新のみ照合する）。
    if (req.body !== undefined) {
      const actualBody = str(pr.body);
      if (actualBody === null || verificationSha256(actualBody) !== verificationSha256(req.body)) return false;
    }
    return true;
  },
};

// ---------------------------------------------------------------------------
// pr_close（Pull Request を統合せずに閉じる WRITE。閉じた後の読み戻しで state=closed を確認する）
// ---------------------------------------------------------------------------

const prCloseSpec: OperationSpec = {
  operation: "pr_close",
  validate(raw): ValidateOutcome {
    const declared = validateOperationInput("pr_close", raw);
    if (declared !== null) return declared;
    const record = raw as Record<string, unknown>;
    return { ok: true, request: { operation: "pr_close", number: prNumber(record.number as number) } };
  },
  buildRequest(request): GhRunnerRequest {
    const r = request as Extract<GhToolRequest, { operation: "pr_close" }>;
    return { operation: "pr_close", args: { number: r.number } };
  },
  parseSuccess(payload): GhToolSuccess | null {
    if (!isRecord(payload)) return null;
    const number = positiveInt(payload.number);
    if (number === null) return null;
    if (payload.state !== "closed") return null;
    return { operation: "pr_close", number: prNumber(number), state: "closed" };
  },
  async verify(runner, request, success) {
    const req = request as Extract<GhToolRequest, { operation: "pr_close" }>;
    const closed = success as Extract<GhToolSuccess, { operation: "pr_close" }>;
    if (closed.number !== req.number) return false;
    // 読み戻しを返さない場合（readPr === null）と state が closed でない場合は
    // 成功を返さない（verification-incomplete）。merge の副作用は存在しない。
    const pr = await readPr(runner, req.number);
    return pr !== null && parsePrState(pr.state) === "closed";
  },
};

// ---------------------------------------------------------------------------
// pr_list（Pull Request 一覧。issue_list と同じ完全一覧・安全上限・絞り込みの規律。
// 応答の自己整合は parse と verify で検証する）
// ---------------------------------------------------------------------------

const prListSpec: OperationSpec = {
  operation: "pr_list",
  validate(raw): ValidateOutcome {
    const declared = validateOperationInput("pr_list", raw);
    if (declared !== null) return declared;
    const record = raw as Record<string, unknown>;
    const request = { operation: "pr_list" } as {
      operation: "pr_list";
      state?: "open" | "closed";
      labels?: string[];
      search?: string;
    };
    if (record.state !== undefined) request.state = record.state as "open" | "closed";
    if (record.labels !== undefined) request.labels = [...(record.labels as string[])];
    if (record.search !== undefined) request.search = record.search as string;
    return { ok: true, request };
  },
  buildRequest(request): GhRunnerRequest {
    const r = request as Extract<GhToolRequest, { operation: "pr_list" }>;
    return {
      operation: "pr_list",
      args: {
        state: r.state,
        labels: r.labels,
        search: r.search,
      },
    };
  },
  parseSuccess(payload): GhToolSuccess | null {
    if (!isRecord(payload) || !Array.isArray(payload.pullRequests)) return null;
    const pullRequests: PrListItem[] = [];
    for (const entry of payload.pullRequests) {
      if (!isRecord(entry)) return null;
      const number = positiveInt(entry.number);
      const title = str(entry.title);
      const url = str(entry.url);
      const state = parsePrState(entry.state);
      if (number === null || title === null || url === null || !isAcceptedUrl(url) || state === null) return null;
      const labels = stringArray(entry.labels);
      if (labels === null) return null;
      // head・base・isDraft は Local 実装の pr_list 要素の観測値（任意。指定時のみ転記し、
      // GitHub 実装の要素は設定しない）。
      const head = str(entry.head);
      const base = str(entry.base);
      pullRequests.push({
        number: prNumber(number),
        title,
        url,
        state,
        labels,
        ...(head !== null ? { head } : {}),
        ...(base !== null ? { base } : {}),
        ...(entry.isDraft === true || entry.isDraft === false ? { isDraft: entry.isDraft } : {}),
      });
    }
    return { operation: "pr_list", pullRequests };
  },
  async verify(_runner, request, success) {
    const req = request as Extract<GhToolRequest, { operation: "pr_list" }>;
    const listed = success as Extract<GhToolSuccess, { operation: "pr_list" }>;
    const numbers = new Set(listed.pullRequests.map((p) => p.number));
    if (numbers.size !== listed.pullRequests.length) return false;
    if (req.state !== undefined) {
      for (const item of listed.pullRequests) {
        // GitHub の closed 絞り込みは統合済み（merged）を含む物理写像であり、
        // 正規化後の state はその差を保持する（merged を取りこぼさない）。
        if (item.state !== req.state && !(req.state === "closed" && item.state === "merged")) return false;
      }
    }
    if (req.labels !== undefined) {
      for (const item of listed.pullRequests) {
        if (!req.labels.every((l) => item.labels.includes(l))) return false;
      }
    }
    return true;
  },
};

/** PR 系操作のスペック一覧。 */
export const PR_OPERATION_SPECS: readonly OperationSpec[] = [
  prCreateSpec,
  prReadSpec,
  prMergeSpec,
  prChangedFilesSpec,
  prMergeableSpec,
  prUpdateSpec,
  prCloseSpec,
  prListSpec,
];
