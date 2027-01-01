// agentdev-gh Custom Tool の GitHub 実装（GhRunner）。
//
// 環境依存の実装詳細（gh オプション運用、--input によるファイル渡し、
// UTF-8 BOM なし一時ファイル、シェルを経由しない引数配列での gh 呼び出し、
// REST API による title/body 投入、応答の正規化）はすべて本ファイルの内側に
// 隠蔽する（GitHub I/O の Tool 内部完結契約条項）。呼び出し側（engine / plugin）には現れない。
//
// 実行方式:
//   - gh は node:child_process の spawnSync（シェル不使用、引数配列）で呼ぶ。
//     PowerShell パイプラインを経由しないため、日本語を含む引数と応答の
//     文字コード変換破損（cp932 化け）が構造的に発生しない
//   - 書き込み系は title と body を1つの UTF-8 (BOM なし) JSON ファイルへ
//     書き出し、`gh api --input` で投入する（inline --title / --body 不使用）
//   - 一時ファイルは操作ごとに作成し、成否にかかわらず削除する


import { spawnSync } from "node:child_process";
import * as fs from "node:fs";
import * as path from "node:path";
import { defaultCloseAcceptanceIo, verifyCloseAcceptanceForClose, type CloseAcceptanceIo } from "./close-acceptance.ts";
import {
  classifyMergeFailure,
  defaultMergeRetryClock,
  MERGE_RETRY_INTERVAL_MS,
  MERGE_RETRY_MAX_ATTEMPTS,
  MERGE_RATE_LIMIT_FALLBACK_WAIT_SECONDS,
  parseIncludeResponse,
  type MergeFailureClassification,
  type MergeFailureObservation,
  type MergeRetryClock,
} from "./merge-retry.ts";
import type {
  GhRunner,
  GhRunnerFailureClass,
  GhRunnerReply,
  GhRunnerRequest,
} from "./runner.ts";
import type { CiCheckItem } from "./contracts.ts";
import {
  buildTrackingLabels,
  deriveCloseReason,
  deriveRole,
  TRACKING_ROLE_LABEL,
  type CloseReason,
  type IssueRole,
} from "./tracking-schema.ts";

/** spawnSync 実行の異常情報（起動不能・シグナル終了等の要因）。 */
export interface GhSpawnError {
  /** Node のエラー種別コード（ENOENT、EACCES 等）。不明時は null。 */
  readonly code: string | null;
  readonly message: string;
}

/** gh 実行の注入点（テストは偽実装を差し込める）。 */
export type GhExec = (
  file: string,
  args: readonly string[],
) => {
  status: number | null;
  stdout: string;
  stderr: string;
  /** 起動不能・異常終了時の spawnSync エラー情報（環境起因識別 detail の出所）。 */
  error?: GhSpawnError;
};

/** 既定の gh 実行（シェル不使用、UTF-8 で応答を受け取る）。 */
export function defaultGhExec(): GhExec {
  return (file, args) => {
    const r = spawnSync(file, [...args], { encoding: "utf8", maxBuffer: 64 * 1024 * 1024, windowsHide: true });
    if (r.error === undefined) {
      return { status: r.status, stdout: r.stdout ?? "", stderr: r.stderr ?? "" };
    }
    const rawCode: unknown = "code" in r.error ? r.error.code : undefined;
    return {
      status: r.status,
      stdout: r.stdout ?? "",
      stderr: r.stderr ?? "",
      error: { code: typeof rawCode === "string" ? rawCode : null, message: r.error.message },
    };
  };
}

export interface CliRunnerOptions {
  /** 対象リポジトリ（owner/name 形式）。 */
  readonly repo: string;
  /** 一時ファイルを置くディレクトリ（engine の GhToolPaths.tempDir を渡す）。 */
  readonly tempDir: string;
  /** gh 実行の注入点（省略時は既定実装）。 */
  readonly exec?: GhExec;
  /** pr_merge の一時的失敗再試行の待機 clock（省略時は既定実装）。 */
  readonly mergeRetryClock?: MergeRetryClock;
  readonly closeAcceptanceIo?: CloseAcceptanceIo;
  readonly workspaceRoot?: string;
}

interface RawReply {
  readonly status: number | null;
  readonly stdout: string;
  readonly stderr: string;
  readonly error?: GhSpawnError;
}

/** 一覧完全取得のページング・パラメータ（Design「一覧完全性」の安全上限）。 */
const LIST_PER_PAGE = 100;
const LIST_MAX_PAGES = 10;

function isRecord(v: unknown): v is Record<string, unknown> {
  return typeof v === "object" && v !== null;
}

function str(v: unknown): string | null {
  return typeof v === "string" ? v : null;
}

/** gh pr view の state 値（OPEN/CLOSED/MERGED）を操作契約の値へ正規化する。 */
function normalizePrState(v: unknown): string | null {
  const s = str(v);
  if (s === null) return null;
  const lower = s.toLowerCase();
  if (lower === "open" || lower === "closed" || lower === "merged") return lower;
  return null;
}

/** gh の Issue state 値（OPEN/CLOSED）を操作契約の値へ正規化する。 */
function normalizeIssueState(v: unknown): "open" | "closed" | null {
  const s = str(v);
  if (s === null) return null;
  const lower = s.toLowerCase();
  if (lower === "open") return "open";
  if (lower === "closed") return "closed";
  return null;
}

function positiveIssueNumber(v: unknown): number | null {
  return typeof v === "number" && Number.isInteger(v) && v > 0 ? v : null;
}

/**
 * gh pr view の statusCheckRollup 要素（CheckRun / StatusContext）を CI 検査結果の
 * 正規化へ写像する。GitHub の状態を取りこぼさないため、完了前の検査は保留へ、
 * 判定不能・未知の結論値は失敗へ写像する（fail-closed。NEUTRAL・SKIPPED は
 * GitHub の成功扱いに従う）。要素から検査名（name / context）を取得できない
 * 場合のみ null（runner の構造化失敗）を返す。
 */
function normalizeCiCheckEntry(entry: Record<string, unknown>): CiCheckItem | null {
  const typename = str(entry.__typename);
  const name = typename === "StatusContext" ? str(entry.context) : str(entry.name);
  if (name === null) return null;
  if (typename === "CheckRun") {
    const status = str(entry.status);
    if (status !== null && status.toUpperCase() !== "COMPLETED") {
      return { name, conclusion: "pending" };
    }
    const conclusion = (str(entry.conclusion) ?? "").toUpperCase();
    if (conclusion === "SUCCESS" || conclusion === "NEUTRAL" || conclusion === "SKIPPED") {
      return { name, conclusion: "success" };
    }
    return { name, conclusion: "failure" };
  }
  const state = (str(entry.state) ?? "").toUpperCase();
  if (state === "SUCCESS") return { name, conclusion: "success" };
  if (state === "EXPECTED" || state === "PENDING") return { name, conclusion: "pending" };
  return { name, conclusion: "failure" };
}

/** GitHub 実装の GhRunner。 */
export class CliRunner implements GhRunner {
  private readonly repo: string;
  private readonly tempDir: string;
  private readonly exec: GhExec;
  private readonly mergeRetryClock: MergeRetryClock;
  private readonly closeAcceptanceIo: CloseAcceptanceIo;
  private readonly workspaceRoot: string;
  private tempCounter = 0;

  constructor(options: CliRunnerOptions) {
    this.repo = options.repo;
    this.tempDir = options.tempDir;
    this.exec = options.exec ?? defaultGhExec();
    this.mergeRetryClock = options.mergeRetryClock ?? defaultMergeRetryClock();
    this.closeAcceptanceIo = options.closeAcceptanceIo ?? defaultCloseAcceptanceIo();
    this.workspaceRoot = options.workspaceRoot ?? process.cwd();
  }

  async run(request: GhRunnerRequest): Promise<GhRunnerReply> {
    switch (request.operation) {
      case "issue_create":
        return this.issueCreate(request.args);
      case "issue_read":
        return this.issueRead(request.args);
      case "issue_update":
        return this.issueUpdate(request.args);
      case "issue_close":
        return this.issueClose(request.args);
      case "issue_list":
        return this.issueList(request.args);
      case "issue_reopen":
        return this.issueReopen(request.args);
      case "pr_create":
        return this.prCreate(request.args);
      case "pr_read":
      case "pr_mergeable":
        return this.prView(request.args);
      case "pr_changed_files":
        return this.prChangedFiles(request.args);
      case "pr_merge":
        return this.prMerge(request.args);
      case "pr_update":
        return this.prUpdate(request.args);
      case "pr_close":
        return this.prClose(request.args);
      case "pr_list":
        return this.prList(request.args);
      case "comment_create":
        return this.commentCreate(request.args);
      case "comment_list":
        return this.commentList(request.args);
      case "comment_update":
        return this.commentUpdate(request.args);
      case "comment_delete":
        return this.commentDelete(request.args);
      case "release_create":
        return this.releaseCreate(request.args);
      case "release_list":
        return this.releaseList(request.args);
      case "release_read":
        return this.releaseRead(request.args);
      case "release_publish":
        return this.releasePublish(request.args);
    }
  }

  // ---------------------------------------------------------------------
  // 内部: gh 実行の共通処理
  // ---------------------------------------------------------------------

  private fail(
    error: string,
    exitCode: number | null,
    failureClass: GhRunnerFailureClass = "operation-failed",
  ): GhRunnerReply {
    return { ok: false, error, exitCode, failureClass };
  }

  /**
   * exec 応答からの失敗 reply 生成。gh の終了コード、stderr の空・非空、
   * spawnSync エラー種別を detail に含め、環境起因失敗の識別に役立てる
   * 失敗分類の値域は変更しない。
   */
  private failFromExec(r: RawReply): GhRunnerReply {
    if (r.status === null) {
      let message = "failed to start gh (is gh installed and on PATH?)";
      if (r.error !== undefined) {
        message += `; spawnSync error: ${r.error.code ?? "unknown"} (${r.error.message})`;
      }
      return this.fail(message, null, "enforcement-crashed");
    }
    const stderr = r.stderr.trim();
    const stdout = r.stdout.trim();
    const envHint = "(non-zero exit with empty stderr may indicate a startup environment failure)";
    let detail: string;
    if (stderr.length > 0) {
      detail = `gh exited with code ${r.status}; stderr: ${stderr}`;
    } else if (stdout.length > 0) {
      detail = `gh exited with code ${r.status}; stderr is empty; stdout: ${stdout} ${envHint}`;
    } else {
      detail =
        `gh exited with code ${r.status}; stderr is empty ` +
        `${envHint}; check the AGENTDEV_GH_REPO setting and gh authentication`;
    }
    return this.fail(detail, r.status, "operation-failed");
  }

  private runGh(args: readonly string[]): { ok: true; payload: unknown } | GhRunnerReply {
    const r: RawReply = this.exec("gh", args);
    if (r.status !== 0) {
      return this.failFromExec(r);
    }
    const trimmed = r.stdout.trim();
    if (trimmed.length === 0) {
      // 空応答も operation-failed 経路であり、stderr の空・非空を診断情報として添える。
      const stderr = r.stderr.trim();
      const stderrInfo = stderr.length > 0 ? `stderr: ${stderr}` : "stderr is empty";
      return this.fail(`gh replied with empty output; ${stderrInfo}`, r.status, "operation-failed");
    }
    try {
      return { ok: true, payload: JSON.parse(trimmed) as unknown };
    } catch (e) {
      return this.fail(
        `gh reply is not valid JSON: ${e instanceof Error ? e.message : String(e)}`,
        r.status,
        "operation-failed",
      );
    }
  }

  /** UTF-8 (BOM なし) の JSON 一時ファイルを書き出し、パスを返す。 */
  private writeTempJson(body: unknown): string {
    this.tempCounter += 1;
    const file = path.join(
      this.tempDir,
      `agentdev-gh-${Date.now()}-${this.tempCounter}.json`,
    );
    fs.mkdirSync(this.tempDir, { recursive: true });
    fs.writeFileSync(file, JSON.stringify(body), "utf8");
    return file;
  }

  /** `gh api` の書き込み系（--input による JSON ファイル渡し）。一時ファイルは必ず削除する。 */
  private apiWithInput(
    method: "POST" | "PATCH" | "PUT",
    apiPath: string,
    body: unknown,
    toPayload: (record: Record<string, unknown>) => GhRunnerReply,
  ): GhRunnerReply {
    const temp = this.writeTempJson(body);
    try {
      const r = this.runGh(["api", "-X", method, apiPath, "--input", temp]);
      if (!r.ok) return r;
      if (!isRecord(r.payload)) {
        return this.fail("gh api reply is not an object", 0);
      }
      return toPayload(r.payload);
    } finally {
      fs.rmSync(temp, { force: true });
    }
  }

  /** `gh api` の読み取り系（GET）。応答がオブジェクト以外（配列等）も許容する。 */
  private apiGetAny(
    apiPath: string,
    toPayload: (payload: unknown) => GhRunnerReply,
  ): GhRunnerReply {
    const r = this.runGh(["api", apiPath]);
    if (!r.ok) return r;
    return toPayload(r.payload);
  }

  /** `gh api` の読み取り系（GET）。 */
  private apiGet(
    apiPath: string,
    toPayload: (record: Record<string, unknown>) => GhRunnerReply,
  ): GhRunnerReply {
    const r = this.runGh(["api", apiPath]);
    if (!r.ok) return r;
    if (!isRecord(r.payload)) {
      return this.fail("gh api reply is not an object", 0);
    }
    return toPayload(r.payload);
  }

  private requireNumber(args: Record<string, unknown>): number | null {
    const n = args.number;
    return typeof n === "number" && Number.isInteger(n) && n > 0 ? n : null;
  }

  /** 実行前状態（before）。issue_update / issue_reopen の応答へ含め、VERIFY の照合基準とする。 */
  private beforeFrom(rec: Record<string, unknown>): Record<string, unknown> | null {
    const meta = this.trackingMetaFrom(rec);
    const state = normalizeIssueState(rec.state);
    if (meta === null || state === null) return null;
    return {
      state,
      labels: meta.labels,
      role: meta.role,
      closeReason: meta.closeReason,
    };
  }

  // ---------------------------------------------------------------------
  // Issue 系（REST API で title/body を UTF-8 JSON ファイル経由で投入する）
  // ---------------------------------------------------------------------

  private labelNames(rec: Record<string, unknown>): string[] | null {
    if (!Array.isArray(rec.labels)) return null;
    const names: string[] = [];
    for (const l of rec.labels) {
      if (!isRecord(l)) return null;
      const name = str(l.name);
      if (name === null) return null;
      names.push(name);
    }
    return names;
  }

  private trackingMetaFrom(rec: Record<string, unknown>): {
    labels: string[];
    role: IssueRole;
    closeReason: CloseReason | null;
  } | null {
    const state = normalizeIssueState(rec.state);
    if (state === null) return null;
    const labels = this.labelNames(rec);
    if (labels === null) return null;
    const reason = str(rec.state_reason);
    return {
      labels,
      role: deriveRole(labels),
      closeReason: deriveCloseReason(
        labels,
        state,
        reason === "completed" || reason === "not_planned" ? reason : null,
      ),
    };
  }

  private issueCreate(args: Record<string, unknown>): GhRunnerReply {
    const labels = Array.isArray(args.labels)
      ? args.labels.filter((l): l is string => typeof l === "string")
      : [];
    const role = args.role === "tracking" ? "tracking" : "case";
    const finalLabels = role === "tracking" ? buildTrackingLabels(labels) : labels;
    return this.apiWithInput("POST", `repos/${this.repo}/issues`, {
      title: args.title,
      body: args.body,
      labels: finalLabels,
    }, (rec) => {
      const number = rec.number;
      const url = str(rec.html_url);
      if (typeof number !== "number" || url === null) {
        return this.fail("issue create reply missing number/html_url", 0);
      }
      return { ok: true, payload: { number, url } };
    });
  }

  private issueRead(args: Record<string, unknown>): GhRunnerReply {
    const number = this.requireNumber(args);
    if (number === null) return this.fail("issue_read requires number", 0, "invalid-input");
    return this.apiGet(`repos/${this.repo}/issues/${number}`, (rec) => {
      const state = normalizeIssueState(rec.state);
      const title = str(rec.title);
      const body = str(rec.body);
      const updatedAt = str(rec.updated_at);
      if (state === null || title === null || body === null || updatedAt === null) {
        return this.fail("issue reply missing state/title/body/updated_at", 0);
      }
      const meta = this.trackingMetaFrom(rec);
      if (meta === null) {
        return this.fail("issue reply missing labels", 0);
      }
      return {
        ok: true,
        payload: {
          number,
          title,
          body,
          state,
          labels: meta.labels,
          role: meta.role,
          closeReason: meta.closeReason,
          updatedAt,
        },
      };
    });
  }

  private issueUpdate(args: Record<string, unknown>): GhRunnerReply {
    const number = this.requireNumber(args);
    if (number === null) {
      return this.fail("issue_update requires number", 0, "invalid-input");
    }
    const labelsRequested = Array.isArray(args.labels)
      ? args.labels.filter((l): l is string => typeof l === "string")
      : null;

    // 常に現状を取得する。応答の before は VERIFY の追跡軸保持照合の基準であり、
    // 通常ラベル置換は要求対象外の追跡軸（role）を現状から復元する（部分更新不変条件）。
    const current = this.apiGet(`repos/${this.repo}/issues/${number}`, (rec) => ({
      ok: true as const,
      payload: rec,
    }));
    if (!current.ok) return current;
    const rec = current.payload as Record<string, unknown>;
    const meta = this.trackingMetaFrom(rec);
    if (meta === null) return this.fail("issue update cannot read current labels", 0);
    const before = this.beforeFrom(rec);
    if (before === null) return this.fail("issue update cannot read current labels", 0);

    let nextLabels: string[] | null = null;
    if (labelsRequested !== null) {
      // labels 要求に role 物理ラベルを含む場合は role 変更要求として扱う
      // （labels 要求に追跡軸が含まれるため追跡軸は要求対象内）。
      // 含まない場合は要求対象外の追跡軸（role）を現状から復元する（部分更新不変条件）。
      const roleRequested = labelsRequested.includes(TRACKING_ROLE_LABEL)
        ? "tracking"
        : meta.role;
      nextLabels =
        roleRequested === "tracking"
          ? buildTrackingLabels(labelsRequested)
          : [...labelsRequested];
    }

    const body: Record<string, unknown> = {};
    if (args.title !== undefined && args.title !== null) body.title = args.title;
    if (args.body !== undefined && args.body !== null) body.body = args.body;
    if (nextLabels !== null) body.labels = nextLabels;
    return this.apiWithInput("PATCH", `repos/${this.repo}/issues/${number}`, body, (rec2) => {
      const url = str(rec2.html_url);
      if (url === null) {
        return this.fail("issue update reply missing html_url", 0);
      }
      return { ok: true, payload: { number, url, before } };
    });
  }

  private issueClose(args: Record<string, unknown>): GhRunnerReply {
    const number = this.requireNumber(args);
    if (number === null) return this.fail("issue_close requires number", 0, "invalid-input");
    const current = this.apiGet(`repos/${this.repo}/issues/${number}`, (rec) => ({ ok: true, payload: rec }));
    if (!current.ok) return current;
    if (!isRecord(current.payload) || current.payload.number !== number) {
      return this.fail("issue close cannot identify the target issue", 0);
    }
    const meta = this.trackingMetaFrom(current.payload);
    if (meta === null) return this.fail("issue close cannot read current role", 0);
    if (meta.role === "case") {
      const revision = str(current.payload.updated_at);
      if (revision === null || revision.length === 0) {
        return this.fail("issue close cannot read the target revision", 0, "verification-incomplete");
      }
      const acceptance = verifyCloseAcceptanceForClose(this.closeAcceptanceIo, this.workspaceRoot, number, revision);
      if (!acceptance.ok) return this.fail(acceptance.detail, 0, acceptance.kind);
    }
    const reason = str(args.reason) ?? "completed";
    return this.apiWithInput("PATCH", `repos/${this.repo}/issues/${number}`, {
      state: "closed",
      state_reason: reason,
    }, (rec) => {
      const state = normalizeIssueState(rec.state);
      if (state !== "closed") {
        return this.fail("issue close reply is not closed", 0);
      }
      return { ok: true, payload: { number, state: "closed" } };
    });
  }

  /** search/issues の q 値。repo と対象種別（is:issue / is:pr）で対象を限定し、state と label は既存のサーバ側絞り込み写像を qualifier へ写像する（search 推送要件は traceability sidecar を参照）。 */
  private searchIssuesQuery(
    search: string,
    state: string,
    labels: readonly string[],
    isQualifier: "is:issue" | "is:pr" = "is:issue",
  ): string {
    const parts = [`repo:${this.repo}`, isQualifier];
    if (state !== "all") parts.push(`state:${state}`);
    parts.push(search, "in:title");
    for (const label of labels) {
      parts.push(label.includes(" ") ? `label:"${label}"` : `label:${label}`);
    }
    return parts.join(" ");
  }

  /** search/issues 応答（total_count / items 形式）から items 配列を取り出す。 */
  private searchItemsFrom(payload: unknown): unknown[] | null {
    if (!isRecord(payload) || !Array.isArray(payload.items)) return null;
    return payload.items;
  }

  private issueList(args: Record<string, unknown>): GhRunnerReply {
    const role = args.role === "tracking" || args.role === "case" ? args.role : null;
    const state = args.state === "open" || args.state === "closed" ? args.state : null;
    const labels =
      Array.isArray(args.labels)
        ? args.labels.filter((l): l is string => typeof l === "string")
        : [];
    const search = typeof args.search === "string" && args.search.length > 0 ? args.search : null;

    // フィルタ可能な軸はサーバ側絞り込みクエリへ推送し、安全上限への到達可能性を
    // 低減する。追跡軸（role=tracking）は物理ラベルへ写像して推送する。
    const serverState = state ?? "all";
    const serverLabels = [...labels];
    if (role === "tracking") serverLabels.push(TRACKING_ROLE_LABEL);
    // search 指定時は search/issues エンドポイントへ推送し、
    // 安全ページ上限到達前に結果集合をサーバ側で絞り込む。
    // tokenized in:title 照合と substring の差は Design「一覧完全性」の物理写像差異宣言に従う。
    // search 未指定時は従来どおり list 系クエリの完全走査とする。
    const searchQuery = search === null
      ? null
      : this.searchIssuesQuery(search, serverState, serverLabels);
    let query = searchQuery === null
      ? `repos/${this.repo}/issues?state=${serverState}&per_page=${LIST_PER_PAGE}`
      : `search/issues?q=${encodeURIComponent(searchQuery)}&per_page=${LIST_PER_PAGE}`;
    if (searchQuery === null && serverLabels.length > 0) {
      query += `&labels=${serverLabels.map((l) => encodeURIComponent(l)).join(",")}`;
    }

    const collected: Record<string, unknown>[] = [];
    for (let page = 1; page <= LIST_MAX_PAGES; page++) {
      const r = this.apiGetAny(`${query}&page=${page}`, (payload) => {
        const list = searchQuery === null ? payload : this.searchItemsFrom(payload);
        if (!Array.isArray(list)) {
          return this.fail(
            searchQuery === null ? "issues list reply is not an array" : "issue search reply has no items array",
            0,
          );
        }
        return { ok: true, payload: list };
      });
      if (!r.ok) return r;
      const list = r.payload as unknown[];
      collected.push(...(list.filter((e) => isRecord(e)) as Record<string, unknown>[]));
      if (list.length < LIST_PER_PAGE) break;
      if (page === LIST_MAX_PAGES) {
        return this.fail(
          `issue_list reached the safety page limit (${LIST_MAX_PAGES} pages of ${LIST_PER_PAGE}); ` +
            "narrow the filters (state, labels, kind, trackingState, search) and retry",
          0,
          "operation-failed",
        );
      }
    }

    const issues: Record<string, unknown>[] = [];
    for (const rec of collected) {
      if (isRecord(rec.pull_request)) continue;
      const number = positiveIssueNumber(rec.number);
      const title = str(rec.title);
      const url = str(rec.html_url);
      const issueState = normalizeIssueState(rec.state);
      if (number === null || title === null || url === null || issueState === null) continue;
      const meta = this.trackingMetaFrom(rec);
      if (meta === null) continue;
      if (role !== null && meta.role !== role) continue;
      if (labels.length > 0 && !labels.every((l) => meta.labels.includes(l))) continue;
      issues.push({
        number,
        title,
        url,
        state: issueState,
        labels: meta.labels,
        role: meta.role,
        closeReason: meta.closeReason,
      });
    }
    issues.sort((a, b) => {
      const an = a.number as number;
      const bn = b.number as number;
      return an - bn;
    });
    return { ok: true, payload: { issues } };
  }

  private issueReopen(args: Record<string, unknown>): GhRunnerReply {
    const number = this.requireNumber(args);
    if (number === null) {
      return this.fail("issue_reopen requires number", 0, "invalid-input");
    }
    // 再オープンは role と通常ラベルを保持する。追跡状態の再オープン遷移は本文の
    // 状態保持節の更新として呼出側が行い、Tool は状態ラベルの再付与による遷移を
    // 機械適用しない。open 済みの場合は要求的状態の確認のみで冪等に成功させる。
    const current = this.apiGet(`repos/${this.repo}/issues/${number}`, (rec) => ({
      ok: true as const,
      payload: rec,
    }));
    if (!current.ok) return current;
    const rec = current.payload as Record<string, unknown>;
    const before = this.beforeFrom(rec);
    if (before === null) return this.fail("issue reopen cannot read current labels", 0);

    const body: Record<string, unknown> = { state: "open", state_reason: null };
    return this.apiWithInput("PATCH", `repos/${this.repo}/issues/${number}`, body, (rec2) => {
      const state = normalizeIssueState(rec2.state);
      if (state !== "open") {
        return this.fail("issue reopen reply is not open", 0);
      }
      return { ok: true, payload: { number, state: "open", before } };
    });
  }

  // ---------------------------------------------------------------------
  // PR 系
  // ---------------------------------------------------------------------

  private prCreate(args: Record<string, unknown>): GhRunnerReply {
    const body: Record<string, unknown> = {
      title: args.title,
      body: args.body,
      head: args.head,
      base: args.base,
    };
    return this.apiWithInput("POST", `repos/${this.repo}/pulls`, body, (rec) => {
      const number = rec.number;
      const url = str(rec.html_url);
      if (typeof number !== "number" || url === null) {
        return this.fail("pr create reply missing number/html_url", 0);
      }
      return { ok: true, payload: { number, url } };
    });
  }

  /**
   * `gh pr view --json` を使う読み取り（pr_read / pr_mergeable）。mergeable は時間変動値のため単一読取の正規化結果を返す。isDraft は GitHub Draft 状態の観測値（設計PRの状態契約条項）。
   * base・head・createBody は pr_create の読戻し照合（VERIFY）に必要な取得情報であり、runner 実装が取得する（Design「対象操作の境界」節の pr_create 読戻し照合条項）。head は GitHub の物理表現（短縮形式 / owner:branch）をそのまま返し、正規化は照合側が行う。
   * statusCheckRollup は pr_read の CI 検査結果（正規化一覧）として返す。集約は spec 側が一覧から決定的に導出する。
   */
  private prView(args: Record<string, unknown>): GhRunnerReply {
    const number = this.requireNumber(args);
    if (number === null) return this.fail("pr view requires number", 0, "invalid-input");
    const r = this.runGh([
      "pr",
      "view",
      String(number),
      "--repo",
      this.repo,
      "--json",
      "number,title,body,state,mergeable,isDraft,baseRefName,headRefName,headRepositoryOwner,mergeCommit,statusCheckRollup",
    ]);
    if (!r.ok) return r;
    if (!isRecord(r.payload)) {
      return this.fail("gh pr view reply is not an object", 0);
    }
    const rec = r.payload;
    const title = str(rec.title);
    const body = str(rec.body) ?? "";
    const state = normalizePrState(rec.state);
    const mergeable = str(rec.mergeable);
    const base = str(rec.baseRefName);
    const rawHead = str(rec.headRefName);
    const headOwner = isRecord(rec.headRepositoryOwner) ? str(rec.headRepositoryOwner.login) : null;
    const head =
      rawHead !== null && !rawHead.includes(":") && headOwner !== null && headOwner.length > 0
        ? `${headOwner}:${rawHead}`
        : rawHead;
    const mergeCommit = isRecord(rec.mergeCommit) ? str(rec.mergeCommit.oid) : null;
    if (typeof rec.isDraft !== "boolean") {
      return this.fail("pr view reply missing isDraft", 0);
    }
    if (title === null || state === null || mergeable === null) {
      return this.fail("pr view reply missing title/state/mergeable", 0);
    }
    if (base === null || head === null) {
      return this.fail("pr view reply missing baseRefName/headRefName", 0);
    }
    const rollup = rec.statusCheckRollup;
    if (!Array.isArray(rollup)) {
      return this.fail("pr view reply missing statusCheckRollup array", 0);
    }
    const checks: CiCheckItem[] = [];
    for (const entry of rollup) {
      if (!isRecord(entry)) {
        return this.fail("statusCheckRollup entry is not an object", 0);
      }
      const normalized = normalizeCiCheckEntry(entry);
      if (normalized === null) {
        return this.fail("statusCheckRollup entry missing check name/context", 0);
      }
      checks.push(normalized);
    }
    return {
      ok: true,
      payload: {
        number,
        title,
        body,
        state,
        mergeable,
        isDraft: rec.isDraft,
        base,
        head,
        createBody: body,
        checks,
        ...(mergeCommit !== null && mergeCommit.length > 0 ? { mergeCommit } : {}),
      },
    };
  }

  private prUpdate(args: Record<string, unknown>): GhRunnerReply {
    const number = this.requireNumber(args);
    if (number === null) return this.fail("pr_update requires number", 0, "invalid-input");
    // 指定された項目のみを PATCH へ投入し、未指定項目は GitHub 側で保持させる。
    const body: Record<string, unknown> = {};
    if (args.title !== undefined && args.title !== null) body.title = args.title;
    if (args.body !== undefined && args.body !== null) body.body = args.body;
    return this.apiWithInput("PATCH", `repos/${this.repo}/pulls/${number}`, body, (rec) => {
      const url = str(rec.html_url);
      if (url === null) {
        return this.fail("pr update reply missing html_url", 0);
      }
      return { ok: true, payload: { number, url } };
    });
  }

  private prClose(args: Record<string, unknown>): GhRunnerReply {
    const number = this.requireNumber(args);
    if (number === null) return this.fail("pr_close requires number", 0, "invalid-input");
    // 統合せずに閉じる: PATCH は state の変更のみを含み、merge を誘発しない。
    const body: Record<string, unknown> = { state: "closed" };
    return this.apiWithInput("PATCH", `repos/${this.repo}/pulls/${number}`, body, (rec) => {
      const state = normalizePrState(rec.state);
      if (state !== "closed") {
        return this.fail("pr close reply is not closed", 0);
      }
      return { ok: true, payload: { number, state: "closed" } };
    });
  }

  private prList(args: Record<string, unknown>): GhRunnerReply {
    const state = args.state === "open" || args.state === "closed" ? args.state : null;
    const labels =
      Array.isArray(args.labels)
        ? args.labels.filter((l): l is string => typeof l === "string")
        : [];
    const search = typeof args.search === "string" && args.search.length > 0 ? args.search : null;

    // フィルタ可能な軸はサーバ側絞り込みクエリへ推送する（issue_list と同一の規律）。
    const serverState = state ?? "all";
    const searchQuery = search === null
      ? null
      : this.searchIssuesQuery(search, serverState, labels, "is:pr");
    let query = searchQuery === null
      ? `repos/${this.repo}/pulls?state=${serverState}&per_page=${LIST_PER_PAGE}`
      : `search/issues?q=${encodeURIComponent(searchQuery)}&per_page=${LIST_PER_PAGE}`;
    if (searchQuery === null && labels.length > 0) {
      query += `&labels=${labels.map((l) => encodeURIComponent(l)).join(",")}`;
    }

    const collected: Record<string, unknown>[] = [];
    for (let page = 1; page <= LIST_MAX_PAGES; page++) {
      const r = this.apiGetAny(`${query}&page=${page}`, (payload) => {
        const list = searchQuery === null ? payload : this.searchItemsFrom(payload);
        if (!Array.isArray(list)) {
          return this.fail(
            searchQuery === null ? "pulls list reply is not an array" : "pr search reply has no items array",
            0,
          );
        }
        return { ok: true, payload: list };
      });
      if (!r.ok) return r;
      const list = r.payload as unknown[];
      collected.push(...(list.filter((e) => isRecord(e)) as Record<string, unknown>[]));
      if (list.length < LIST_PER_PAGE) break;
      if (page === LIST_MAX_PAGES) {
        return this.fail(
          `pr_list reached the safety page limit (${LIST_MAX_PAGES} pages of ${LIST_PER_PAGE}); ` +
            "narrow the filters (state, labels, search) and retry",
          0,
          "operation-failed",
        );
      }
    }

    const pullRequests: Record<string, unknown>[] = [];
    for (const rec of collected) {
      const number = positiveIssueNumber(rec.number);
      const title = str(rec.title);
      const url = str(rec.html_url);
      if (number === null || title === null || url === null) continue;
      // GitHub の closed 絞り込みは統合済みを含む物理写像。merged_at を正の
      // 識別子として正規化し、merged を取りこぼさない。
      const mergedAt = str(rec.merged_at);
      const prState = mergedAt !== null ? "merged" : normalizePrState(rec.state);
      if (prState === null) continue;
      const entryLabels = this.labelNames(rec) ?? [];
      pullRequests.push({ number, title, url, state: prState, labels: entryLabels });
    }
    pullRequests.sort((a, b) => {
      const an = a.number as number;
      const bn = b.number as number;
      return an - bn;
    });
    return { ok: true, payload: { pullRequests } };
  }

  private prChangedFiles(args: Record<string, unknown>): GhRunnerReply {
    const number = this.requireNumber(args);
    if (number === null) return this.fail("pr_changed_files requires number", 0, "invalid-input");
    const r = this.runGh([
      "pr",
      "view",
      String(number),
      "--repo",
      this.repo,
      "--json",
      "files",
    ]);
    if (!r.ok) return r;
    if (!isRecord(r.payload)) {
      return this.fail("gh pr view reply is not an object", 0);
    }
    const files = r.payload.files;
    if (!Array.isArray(files)) {
      return this.fail("pr view reply missing files array", 0);
    }
    const paths: string[] = [];
    for (const f of files) {
      if (!isRecord(f)) return this.fail("files entry is not an object", 0);
      const p = str(f.path);
      if (p === null) return this.fail("files entry missing path", 0);
      paths.push(p);
    }
    return { ok: true, payload: { number, files: paths } };
  }

  /**
   * pr_merge。一時的失敗（HTTP 5xx・要求送信前の接続失敗・レート制限）は
   * 副作用未発生が確定できる失敗に限って再試行する。再試行の前には PR の
   * 状態を読み、既に merged ならマージ要求を再送せず VERIFY へ進む。
   * 応答 timeout は副作用の有無が確定しないため再送せず、PR 状態読取で判定する。
   * 上限超過・状態読取失敗は検証未了のまま成功を返さない（verification-incomplete）。
   */
  private async prMerge(args: Record<string, unknown>): Promise<GhRunnerReply> {
    const number = this.requireNumber(args);
    if (number === null) return this.fail("pr_merge requires number", 0, "invalid-input");
    const method = str(args.method) ?? "merge";
    let sendFailures = 0;
    let rateLimitRetried = false;
    for (;;) {
      const outcome = this.mergeApiRequest(number, method);
      if (outcome.kind !== "transport-failure") return outcome.reply;
      const observation = outcome.observation;
      const classified = classifyMergeFailure(observation);
      switch (classified.kind) {
        case "non-retryable":
          return this.failFromObservation(observation, classified);
        case "timeout":
          return this.judgeAfterUncertainSend(number, observation, "merge request timed out");
        case "rate-limit": {
          if (rateLimitRetried) {
            return this.verificationIncomplete(
              "rate limited again after the single allowed retry",
              observation,
            );
          }
          rateLimitRetried = true;
          await this.mergeRetryClock.sleep(
            (classified.retryAfterSeconds ?? MERGE_RATE_LIMIT_FALLBACK_WAIT_SECONDS) * 1000,
          );
          const judged = this.judgeRetryPrerequisite(number, observation);
          if (judged !== null) return judged;
          continue;
        }
        case "http-5xx":
        case "connection-before-send": {
          if (sendFailures >= MERGE_RETRY_MAX_ATTEMPTS) {
            return this.verificationIncomplete(
              `merge request kept failing after the retry limit (${classified.kind})`,
              observation,
            );
          }
          sendFailures += 1;
          await this.mergeRetryClock.sleep(MERGE_RETRY_INTERVAL_MS);
          const judged = this.judgeRetryPrerequisite(number, observation);
          if (judged !== null) return judged;
          continue;
        }
      }
    }
  }

  /**
   * pr_merge の 1 回分のマージ要求。HTTP 失敗・接続失敗・timeout は観測値ごと
   * 返して分類を呼び出し側へ委ねる。要求は --include 付きで送り、応答ヘッダを
   * 失敗分類の根拠として観測可能にする。
   */
  private mergeApiRequest(
    number: number,
    method: string,
  ):
    | { readonly kind: "merged"; readonly reply: GhRunnerReply }
    | { readonly kind: "failure"; readonly reply: GhRunnerReply }
    | { readonly kind: "transport-failure"; readonly observation: MergeFailureObservation } {
    const temp = this.writeTempJson({ merge_method: method });
    try {
      const r = this.exec("gh", [
        "api",
        "-X",
        "PUT",
        `repos/${this.repo}/pulls/${number}/merge`,
        "--input",
        temp,
        "--include",
      ]);
      if (r.status === null) {
        return { kind: "failure", reply: this.failFromExec(r) };
      }
      if (r.status !== 0) {
        return {
          kind: "transport-failure",
          observation: { status: r.status, stdout: r.stdout, stderr: r.stderr },
        };
      }
      // 成功応答: --include のヘッダブロックを分離してから JSON として解釈する。
      const parsed = parseIncludeResponse(r.stdout);
      let rec: unknown;
      try {
        rec = JSON.parse(parsed.body) as unknown;
      } catch (e) {
        return {
          kind: "failure",
          reply: this.fail(
            `gh reply is not valid JSON: ${e instanceof Error ? e.message : String(e)}`,
            r.status,
          ),
        };
      }
      if (!isRecord(rec)) {
        return { kind: "failure", reply: this.fail("gh api reply is not an object", r.status) };
      }
      if (rec.merged !== true) {
        return {
          kind: "failure",
          reply: this.fail(str(rec.message) ?? "pr merge reply is not merged", r.status),
        };
      }
      const mergeCommit = str(rec.sha);
      return {
        kind: "merged",
        reply: {
          ok: true,
          payload: {
            number,
            merged: true,
            ...(mergeCommit !== null && mergeCommit.length > 0 ? { mergeCommit } : {}),
          },
        },
      };
    } finally {
      fs.rmSync(temp, { force: true });
    }
  }

  /** 再試行判定のための PR 状態読取（READ 操作）。読取失敗は state: null。 */
  private readMergeState(
    number: number,
  ): { readonly state: "merged" | "open" | "closed" | null; readonly mergeCommit: string | null } {
    const reply = this.prView({ number });
    if (!reply.ok || !isRecord(reply.payload)) return { state: null, mergeCommit: null };
    const state = normalizePrState(reply.payload.state);
    if (state !== "merged" && state !== "open" && state !== "closed") {
      return { state: null, mergeCommit: null };
    }
    const mergeCommit = str(reply.payload.mergeCommit);
    return {
      state,
      mergeCommit: mergeCommit !== null && mergeCommit.length > 0 ? mergeCommit : null,
    };
  }

  private mergedReplyFromReadback(
    number: number,
    read: { readonly state: string | null; readonly mergeCommit: string | null },
  ): GhRunnerReply {
    return {
      ok: true,
      payload: {
        number,
        merged: true,
        ...(read.mergeCommit !== null ? { mergeCommit: read.mergeCommit } : {}),
      },
    };
  }

  /** 再試行の前の PR 状態読取。merged なら合成成功 reply、読取失敗なら検証未了、非 merged は null（再試行続行）。 */
  private judgeRetryPrerequisite(
    number: number,
    observation: MergeFailureObservation,
  ): GhRunnerReply | null {
    const read = this.readMergeState(number);
    if (read.state === "merged") return this.mergedReplyFromReadback(number, read);
    if (read.state === null) {
      return this.verificationIncomplete(
        "the PR state could not be read before resending the merge request",
        observation,
      );
    }
    return null;
  }

  /** timeout 後の判定。マージ要求は再送せず、PR 状態読取だけで副作用の有無を確定する。 */
  private judgeAfterUncertainSend(
    number: number,
    observation: MergeFailureObservation,
    reason: string,
  ): GhRunnerReply {
    const read = this.readMergeState(number);
    if (read.state === "merged") return this.mergedReplyFromReadback(number, read);
    const stderr = observation.stderr.trim();
    if (read.state === null) {
      return this.fail(
        `${reason} (stderr: ${stderr}) and the PR state could not be read to confirm the outcome`,
        observation.status,
        "verification-incomplete",
      );
    }
    return this.fail(
      `${reason} without producing a merge; the PR state is ${read.state} (stderr: ${stderr})`,
      observation.status,
      "operation-failed",
    );
  }

  /** 再試行しない失敗の reply。終了コード・stderr・分類を診断情報として保持する。 */
  private failFromObservation(
    observation: MergeFailureObservation,
    classified: MergeFailureClassification,
  ): GhRunnerReply {
    const stderr = observation.stderr.trim();
    return this.fail(
      `gh exited with code ${observation.status ?? "null"} (${classified.kind}); stderr: ${stderr}`,
      observation.status,
    );
  }

  private verificationIncomplete(
    detail: string,
    observation: MergeFailureObservation,
  ): GhRunnerReply {
    return this.fail(
      `${detail}; last stderr: ${observation.stderr.trim()}`,
      observation.status,
      "verification-incomplete",
    );
  }

  // ---------------------------------------------------------------------
  // Comment 系（Issue と Pull Request の会話コメントの共通論理リソース。
  // commentId は GitHub の数値コメント id を文字列化した公開識別子）
  // ---------------------------------------------------------------------

  private commentIdArg(args: Record<string, unknown>): number | null {
    const s = str(args.commentId);
    if (s === null || !/^\d+$/.test(s)) return null;
    const n = Number.parseInt(s, 10);
    return Number.isSafeInteger(n) && n > 0 ? n : null;
  }

  /** コメント応答の issue_url（…/issues/{N}）から親 Issue/PR 番号を導出する。 */
  private parentNumberFromUrl(v: unknown): number | null {
    const s = str(v);
    if (s === null) return null;
    const m = /\/issues\/(\d+)$/.exec(s);
    if (m === null) return null;
    const n = Number.parseInt(m[1] ?? "", 10);
    return Number.isSafeInteger(n) && n > 0 ? n : null;
  }

  private commentCreate(args: Record<string, unknown>): GhRunnerReply {
    const number = this.requireNumber(args);
    if (number === null) {
      return this.fail("comment_create requires number", 0, "invalid-input");
    }
    const body = str(args.body);
    if (body === null || body.length === 0) {
      return this.fail("comment_create requires a non-empty body", 0, "invalid-input");
    }
    return this.apiWithInput(
      "POST",
      `repos/${this.repo}/issues/${number}/comments`,
      { body },
      (rec) => {
        const id = rec.id;
        const url = str(rec.html_url);
        if (typeof id !== "number" || url === null) {
          return this.fail("comment create reply missing id/html_url", 0);
        }
        return { ok: true, payload: { commentId: String(id), url } };
      },
    );
  }

  private commentList(args: Record<string, unknown>): GhRunnerReply {
    const number = this.requireNumber(args);
    if (number === null) {
      return this.fail("comment_list requires number", 0, "invalid-input");
    }
    // 完全一覧: 必要なページをすべて取得する。安全上限到達時は不完全な一覧を
    // 成功結果として返さず、再試行可能な失敗とする。
    const collected: Record<string, unknown>[] = [];
    for (let page = 1; page <= LIST_MAX_PAGES; page++) {
      const r = this.apiGetAny(
        `repos/${this.repo}/issues/${number}/comments?per_page=${LIST_PER_PAGE}&page=${page}`,
        (payload) => {
          if (!Array.isArray(payload)) {
            return this.fail("comments reply is not an array", 0);
          }
          return { ok: true, payload };
        },
      );
      if (!r.ok) return r;
      const list = r.payload as unknown[];
      for (const entry of list) {
        if (!isRecord(entry)) return this.fail("comment entry is not an object", 0);
        collected.push(entry);
      }
      if (list.length < LIST_PER_PAGE) break;
      if (page === LIST_MAX_PAGES) {
        return this.fail(
          `comment_list reached the safety page limit (${LIST_MAX_PAGES} pages of ${LIST_PER_PAGE}); retry with a narrower target`,
          0,
          "operation-failed",
        );
      }
    }
    const comments: Record<string, unknown>[] = [];
    for (const entry of collected) {
      const id = entry.id;
      const body = str(entry.body);
      if (typeof id !== "number" || body === null) {
        return this.fail("comment reply missing id/body", 0);
      }
      comments.push({
        commentId: String(id),
        body,
        createdAt: str(entry.created_at),
        updatedAt: str(entry.updated_at),
        url: str(entry.html_url),
      });
    }
    return { ok: true, payload: { number, comments } };
  }

  private commentUpdate(args: Record<string, unknown>): GhRunnerReply {
    const id = this.commentIdArg(args);
    if (id === null) {
      return this.fail("comment_update requires a numeric commentId", 0, "invalid-input");
    }
    const body = str(args.body);
    if (body === null || body.length === 0) {
      return this.fail("comment_update requires a non-empty body", 0, "invalid-input");
    }
    return this.apiWithInput(
      "PATCH",
      `repos/${this.repo}/issues/comments/${id}`,
      { body },
      (rec) => {
        const url = str(rec.html_url);
        const number = this.parentNumberFromUrl(rec.issue_url);
        if (url === null || number === null) {
          return this.fail("comment update reply missing html_url/issue_url", 0);
        }
        return { ok: true, payload: { commentId: String(id), url, number } };
      },
    );
  }

  private commentDelete(args: Record<string, unknown>): GhRunnerReply {
    const id = this.commentIdArg(args);
    if (id === null) {
      return this.fail("comment_delete requires a numeric commentId", 0, "invalid-input");
    }
    // 削除応答は 204（本文なし）のため、VERIFY の対象特定（親 Issue 番号）を
    // 先行 GET で確保してから削除する。対象不在はこの時点で operation-failed。
    const current = this.apiGet(`repos/${this.repo}/issues/comments/${id}`, (rec) => ({
      ok: true as const,
      payload: rec,
    }));
    if (!current.ok) return current;
    const rec = current.payload as Record<string, unknown>;
    const number = this.parentNumberFromUrl(rec.issue_url);
    if (number === null) {
      return this.fail("comment reply missing issue_url", 0);
    }
    const r = this.exec("gh", ["api", "-X", "DELETE", `repos/${this.repo}/issues/comments/${id}`]);
    if (r.status !== 0) {
      return this.failFromExec(r);
    }
    return { ok: true, payload: { commentId: String(id), number } };
  }

  // ---------------------------------------------------------------------
  // Release 系（GitHub 接続専用。release_create は常に草稿（draft）として
  // 作成し、公開モードは入力契約に存在しない。公開は release_publish
  // （draft 解除のみ。タイトル・本文・prerelease 不変）が所有する）
  // ---------------------------------------------------------------------

  /** GitHub Release API の応答要素を操作契約の正規化形へ写像する。 */
  private releaseItemFrom(rec: Record<string, unknown>): Record<string, unknown> | null {
    const tagName = str(rec.tag_name);
    const url = str(rec.html_url);
    if (typeof rec.draft !== "boolean" || typeof rec.prerelease !== "boolean") return null;
    // Release タイトル（API の name）は省略可能なため、欠落時は空文字へ正規化する。
    const title = str(rec.name) ?? "";
    // published_at は draft の間は欠落（null）であり、公開後に時刻文字列が入る。
    const publishedAt = str(rec.published_at);
    if (tagName === null || tagName.length === 0 || url === null) return null;
    return {
      tagName,
      title,
      body: str(rec.body) ?? "",
      draft: rec.draft,
      prerelease: rec.prerelease,
      publishedAt,
      url,
    };
  }

  private releaseCreate(args: Record<string, unknown>): GhRunnerReply {
    const tagName = str(args.tagName);
    const title = str(args.title);
    const body = str(args.body);
    if (tagName === null || tagName.length === 0 || title === null || body === null) {
      return this.fail("release_create requires tagName, title, and body", 0, "invalid-input");
    }
    if (typeof args.prerelease !== "boolean") {
      return this.fail("release_create requires a boolean prerelease", 0, "invalid-input");
    }
    // draft: true は内部実装の固定値。公開モードは入力契約に含めない
    // （操作契約の Release 操作節と対応 sidecar を正とする）。
    return this.apiWithInput("POST", `repos/${this.repo}/releases`, {
      tag_name: tagName,
      name: title,
      body,
      prerelease: args.prerelease,
      draft: true,
    }, (rec) => {
      const item = this.releaseItemFrom(rec);
      if (item === null) {
        return this.fail("release create reply missing tag_name/html_url", 0);
      }
      if (item.draft !== true) {
        return this.fail("release create reply is not a draft", 0);
      }
      return { ok: true, payload: item };
    });
  }

  private releaseList(_args: Record<string, unknown>): GhRunnerReply {
    const reply = this.fetchAllReleases();
    if (!reply.ok) return reply;
    return { ok: true, payload: { releases: reply.payload } };
  }

  private releaseRead(args: Record<string, unknown>): GhRunnerReply {
    const tagName = str(args.tagName);
    if (tagName === null || tagName.length === 0) {
      return this.fail("release_read requires tagName", 0, "invalid-input");
    }
    // GitHub API の草稿参照制約（GET /releases/tags/{tag} は published のみ）を
    // runner 境界内で吸収するため、一覧取得から対象タグを引く（draft も取得可能）。
    const reply = this.fetchAllReleases();
    if (!reply.ok) return reply;
    const releases = reply.payload as Record<string, unknown>[];
    const found = releases.find((r) => r.tagName === tagName);
    if (found === undefined) {
      return this.fail(`no release found for tag ${tagName}`, 0);
    }
    return { ok: true, payload: found };
  }

  /** 全 Release の一覧取得（ページング）。draft を含む正規化形（正規化配列）で返す。 */
  private fetchAllReleases(): GhRunnerReply {
    const raw = this.fetchRawReleases();
    if (!raw.ok) return raw;
    const entries = raw.payload as Record<string, unknown>[];
    const releases: Record<string, unknown>[] = [];
    for (const entry of entries) {
      const item = this.releaseItemFrom(entry);
      if (item === null) {
        return this.fail("release entry missing tag_name/html_url or draft/prerelease flags", 0);
      }
      releases.push(item);
    }
    return { ok: true, payload: releases };
  }

  /** 全 Release の raw 要素（release id 等の runner 内部使用フィールドを含む）取得（ページング）。 */
  private fetchRawReleases(): GhRunnerReply {
    const collected: Record<string, unknown>[] = [];
    for (let page = 1; page <= LIST_MAX_PAGES; page++) {
      const r = this.apiGetAny(
        `repos/${this.repo}/releases?per_page=${LIST_PER_PAGE}&page=${page}`,
        (payload) => {
          if (!Array.isArray(payload)) {
            return this.fail("releases reply is not an array", 0);
          }
          return { ok: true, payload };
        },
      );
      if (!r.ok) return r;
      const list = r.payload as unknown[];
      for (const entry of list) {
        if (!isRecord(entry)) return this.fail("release entry is not an object", 0);
        collected.push(entry);
      }
      if (list.length < LIST_PER_PAGE) break;
      if (page === LIST_MAX_PAGES) {
        return this.fail(
          `release_list reached the safety page limit (${LIST_MAX_PAGES} pages of ${LIST_PER_PAGE}); retry with a narrower target`,
          0,
          "operation-failed",
        );
      }
    }
    return { ok: true, payload: collected };
  }

  /**
   * Release 公開（draft 解除のみ）。対象 Release の draft 状態を一覧読取で確認し、
   * 既に draft=false（公開済み）の場合は PATCH を実行せず副操作なしの報告を返す
   * （alreadyPublished: true。公開承認根拠の検証は engine 側の入力契約が所有し、
   * 参照された承認記録の実在確認は呼出元 workflow の責務）。draft=true の場合は
   * PATCH で draft のみ解除し、タイトル・本文・prerelease が変化していないことを
   * 応答時点で確認する（不変条件違反は operation-failed）。
   */
  private releasePublish(args: Record<string, unknown>): GhRunnerReply {
    const tagName = str(args.tagName);
    const approvalBasis = str(args.approvalBasis);
    if (tagName === null || tagName.length === 0 || approvalBasis === null || approvalBasis.length === 0) {
      return this.fail("release_publish requires tagName and approvalBasis", 0, "invalid-input");
    }
    const raw = this.fetchRawReleases();
    if (!raw.ok) return raw;
    const entries = raw.payload as Record<string, unknown>[];
    const matches = entries.filter((entry) => str(entry.tag_name) === tagName);
    if (matches.length > 1) {
      return this.fail(`duplicate releases found for tag ${tagName}; refusing ambiguous publish`, 0);
    }
    const target = matches[0];
    if (target === undefined) {
      return this.fail(`no release found for tag ${tagName}`, 0);
    }
    const current = this.releaseItemFrom(target);
    if (current === null) {
      return this.fail("release entry missing tag_name/html_url or draft/prerelease flags", 0);
    }
    const releaseId = typeof target.id === "number" ? target.id : null;
    if (releaseId === null) {
      return this.fail("release entry missing numeric id", 0);
    }
    if (current.draft === false) {
      // 公開済み（draft=false）検出: 副操作なしで現状態を報告する（重複実行防止）。
      const publishedAt = str(target.published_at);
      if (publishedAt === null || publishedAt.length === 0) {
        return this.fail("already published release is missing published_at", 0);
      }
      return { ok: true, payload: { ...current, publishedAt, alreadyPublished: true } };
    }
    return this.apiWithInput("PATCH", `repos/${this.repo}/releases/${releaseId}`, { draft: false }, (rec) => {
      const item = this.releaseItemFrom(rec);
      if (item === null) {
        return this.fail("release publish reply missing tag_name/html_url", 0);
      }
      if (item.draft !== false) {
        return this.fail("release publish reply is still a draft", 0);
      }
      // draft 解除のみ: 公開操作はタイトル・本文・prerelease を変更しない。
      if (item.title !== current.title || item.body !== current.body || item.prerelease !== current.prerelease) {
        return this.fail("release publish changed an immutable field (title/body/prerelease)", 0);
      }
      const publishedAt = str(rec.published_at);
      if (publishedAt === null || publishedAt.length === 0) {
        return this.fail("release publish reply is missing published_at", 0);
      }
      return { ok: true, payload: { ...item, publishedAt, alreadyPublished: false } };
    });
  }
}

/** GitHub 実装の GhRunner を構築する。 */
export function createCliRunner(options: CliRunnerOptions): GhRunner {
  return new CliRunner(options);
}
