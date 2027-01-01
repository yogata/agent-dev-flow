// agentdev-gh Custom Tool の fail-closed 実行ゲート。
//
// 全操作に共通する実行制御を所有する:
//   1. preflight   : 設定解釈（config-uninterpretable）とパス解決（path-unresolvable）。
//                    いずれか失敗すれば対象副作用を実行しない。
//   2. 入力解釈    : 操作スペックの validate。契約違反は invalid-input。
//   3. 前提検証    : 操作スペックの precondition（省略可）。操作単位の実行前提
//                    （例: issue_close の終了前提検証）を runner 副作用の前に検証し、
//                    不成立時は対象副作用を実行しない。
//   4. 実行        : 操作スペックの execute を呼ぶ。例外・異常終了は enforcement-crashed。
//   5. VERIFY      : 読み戻し照合。失敗・未了は verification-incomplete とし成功扱いとしない。
//
// Tool は実行機構であり、副作用の実行権限の所有者を変更しない。
// 権限の判断・承認は Workflow / 利用者側に留まり、本 Tool は操作の実行と検証のみを担う。


import * as path from "node:path";
import {
  GH_TOOL_OPERATION_CATALOG,
  type CapabilityContingency,
  type CommentSummary,
  type GhToolFailure,
  type GhToolFailureKind,
  type GhToolOperation,
  type GhToolRequest,
  type GhToolRequestInput,
  type GhToolResult,
  type GhToolSuccess,
  type OperationCatalogEntry,
} from "./contracts.ts";
import {
  deleteBodyTempFile,
  readBodyFile,
  resolveBodyOutDir,
  resolveBodyOutFile,
  verificationSha256,
  writeBodyOutFile,
  writeBodyTempFile,
  type BodyPathContext,
  type BodyPathFailure,
} from "./body-file.ts";
import {
  EXCLUSIVE_BODY_OPERATIONS,
  REQUIRED_BODY_FILE_OPERATIONS,
  PARTIAL_BODY_FILE_OPERATIONS,
} from "./operation-catalog.ts";
import { defaultCloseAcceptanceIo, type CloseAcceptanceIo } from "./close-acceptance.ts";
import { defaultMergeRetryClock, type MergeRetryClock } from "./merge-retry.ts";
import { isValidRepoSlug } from "./repo-resolution.ts";
import type { GhRunner, GhRunnerFailureClass, GhRunnerRequest } from "./runner.ts";

// ---------------------------------------------------------------------------
// 設定解釈（fail-closed 1: 設定を解釈できない場合は実行しない）
// ---------------------------------------------------------------------------

/** 正規化済み Tool 設定。 */
export interface GhToolConfig {
  /** 対象リポジトリ（owner/name 形式）。 */
  readonly repo: string;
  /** API base URL。省略時は GitHub 公開 API。 */
  readonly apiBaseUrl: string | null;
}

export type ConfigResult =
  | { readonly ok: true; readonly config: GhToolConfig }
  | { readonly ok: false; readonly detail: string };

function isValidHttpsUrl(value: unknown): value is string {
  if (typeof value !== "string" || value.length === 0 || /\s/.test(value)) return false;
  try {
    const parsed = new URL(value);
    return parsed.protocol === "https:" && parsed.hostname.length > 0;
  } catch {
    return false;
  }
}

/** 設定の解釈。不正な設定は失敗し、操作を実行しない。 */
export function interpretGhToolConfig(raw: unknown): ConfigResult {
  if (typeof raw !== "object" || raw === null) {
    return { ok: false, detail: "config must be an object" };
  }
  const obj = raw as Record<string, unknown>;
  if (typeof obj.repo !== "string" || !isValidRepoSlug(obj.repo)) {
    return { ok: false, detail: `config.repo must be owner/name, got: ${String(obj.repo)}` };
  }
  let apiBaseUrl: string | null = null;
  if (obj.apiBaseUrl !== undefined) {
    if (!isValidHttpsUrl(obj.apiBaseUrl)) {
      return { ok: false, detail: "config.apiBaseUrl must be an https:// URL when present" };
    }
    apiBaseUrl = obj.apiBaseUrl;
  }
  return { ok: true, config: { repo: obj.repo, apiBaseUrl } };
}

// ---------------------------------------------------------------------------
// パス解決（fail-closed 2: 対象パスを安全に解決できない場合は実行しない）
// ---------------------------------------------------------------------------

/** Tool が使用する一時領域等の解決済みパス。 */
export interface GhToolPaths {
  /** 実装詳細（一時ファイル等）が使用する一時ディレクトリ。 */
  readonly tempDir: string;
}

export type PathsResult =
  | { readonly ok: true; readonly paths: GhToolPaths }
  | { readonly ok: false; readonly detail: string };

/** パス探査境界（OS の一時ディレクトリ解説等の注入点。テストは失敗を注入できる）。 */
export interface PathProber {
  tempDir(): string | null;
}

/** パス解決。解決不能は失敗し、操作を実行しない。 */
export function resolveToolPaths(prober: PathProber): PathsResult {
  const tempDir = prober.tempDir();
  if (tempDir === null || tempDir.length === 0 || !path.isAbsolute(tempDir)) {
    return { ok: false, detail: "temp dir cannot be resolved safely" };
  }
  return { ok: true, paths: { tempDir } };
}

// ---------------------------------------------------------------------------
// 実行環境
// ---------------------------------------------------------------------------

/** fail-closed 前提が成立した実行環境。 */
export interface GhToolEnv {
  readonly runner: GhRunner;
  readonly config: GhToolConfig;
  readonly paths: GhToolPaths;
}

export type EnvResult =
  | { readonly ok: true; readonly env: GhToolEnv }
  | { readonly ok: false; readonly failure: GhToolFailure };

const CATALOG_BY_OPERATION: ReadonlyMap<GhToolOperation, OperationCatalogEntry> = new Map(
  GH_TOOL_OPERATION_CATALOG.map((e) => [e.operation, e]),
);

function contingencyOf(operation: GhToolOperation): CapabilityContingency {
  return CATALOG_BY_OPERATION.get(operation)?.contingency ?? {
    fallbacks: [],
    canContinue: false,
  };
}

function fail(
  operation: GhToolOperation,
  kind: GhToolFailure["kind"],
  retryable: boolean,
  detail: string,
): GhToolResult {
  return {
    ok: false,
    failure: { kind, retryable, detail, contingency: contingencyOf(operation) },
  };
}

/** 環境構築（preflight）。設定・パスのいずれかが解釈不能なら runner は一切呼ばれない。 */
export function buildGhToolEnv(
  rawConfig: unknown,
  prober: PathProber,
  runner: GhRunner,
): EnvResult {
  const config = interpretGhToolConfig(rawConfig);
  if (!config.ok) {
    return {
      ok: false,
      failure: {
        kind: "config-uninterpretable",
        retryable: false,
        detail: config.detail,
        contingency: { fallbacks: [], canContinue: false },
      },
    };
  }
  const paths = resolveToolPaths(prober);
  if (!paths.ok) {
    return {
      ok: false,
      failure: {
        kind: "path-unresolvable",
        retryable: false,
        detail: paths.detail,
        contingency: { fallbacks: [], canContinue: false },
      },
    };
  }
  return { ok: true, env: { runner, config: config.config, paths: paths.paths } };
}

// ---------------------------------------------------------------------------
// 操作スペック（各操作の入力検証・実行・応答解釈・読み戻し照合）
// ---------------------------------------------------------------------------

/** 操作単位の入力定義に基づく構造化検証エラー（Design「入力契約」）。 */
export interface InputContractError {
  /** unknown-field（契約外フィールド）/ missing-field（必須欠落）/ invalid-field（型・値域違反）/ empty-update（更新項目なし）。 */
  readonly code: "unknown-field" | "missing-field" | "invalid-field" | "empty-update";
  /** 問題となったフィールドまたは不足フィールドの名前。 */
  readonly field: string;
  readonly detail: string;
}

/** validate の結果。失敗は構造化エラーとして engine へ返す。request は公開要求（未解決）。 */
export type ValidateOutcome =
  | { readonly ok: true; readonly request: GhToolRequestInput }
  | { readonly ok: false; readonly error: InputContractError };

/**
 * 操作単位の実行前提検証に注入する依存（実行時は既定実装、テストは偽実装）。
 */
export interface OperationDeps {
  /** issue_close の終了前提検証が読み取る判定記録 I/O。 */
  readonly closeAcceptanceIo: CloseAcceptanceIo;
  /** 前提検証の実行コンテキスト（省略時は process.cwd()。worktree コンテキスト解決の検査に注入する）。 */
  readonly cwd?: string;
  /**
   * pr_merge の VERIFY 再照合（merged 読戻しの伝播遅延吸収）の待機 clock。
   * 省略時は既定実装。テストは待機回数を記録する偽実装を差し込める。
   */
  readonly mergeVerifyClock?: MergeRetryClock;
}

/** 前提検証の不成立（構造化失敗。contingency は engine が操作カタログから付与する）。 */
export type PreconditionFailure = {
  readonly kind: GhToolFailureKind;
  readonly retryable: boolean;
  readonly detail: string;
};

/** 操作ごとの差分実装。specs-issue.ts / specs-pr.ts が全操作分を定義する。 */
export interface OperationSpec {
  readonly operation: GhToolOperation;
  /** 未検証の要求（unknown）を構造化入力へ解釈する。失敗は構造化エラー（invalid-input）。 */
  readonly validate: (raw: unknown) => ValidateOutcome;
  /**
   * 副作用実行前の前提検証（省略可）。null は前提成立、それ以外は
   * 対象副作用を実行せず返される構造化失敗（fail-closed）。
   */
  readonly precondition?: (
    runner: GhRunner,
    request: GhToolRequest,
    deps: OperationDeps,
  ) => Promise<PreconditionFailure | null>;
  /** runner への構造化要求の組立て。 */
  readonly buildRequest: (request: GhToolRequest) => GhRunnerRequest;
  /** 実行応答の解釈。失敗は operation-failed。 */
  readonly parseSuccess: (payload: unknown) => GhToolSuccess | null;
  /**
   * 読み戻し照合（VERIFY）。true のみ成功扱い。例外は engine が
   * verification-incomplete へ分類する。要求（request）は照合値の参照用。
   * payload は実行応答の生ペイロードで、実行前状態（before）等の照合基準を運ぶ。
   */
  readonly verify: (
    runner: GhRunner,
    request: GhToolRequest,
    success: GhToolSuccess,
    payload: unknown,
    clock?: MergeRetryClock,
  ) => Promise<boolean>;
}

async function callRunner(
  runner: GhRunner,
  request: GhRunnerRequest,
): Promise<
  | { readonly ok: true; readonly payload: unknown }
  | { readonly ok: false; readonly error: string; readonly failureClass: GhRunnerFailureClass }
> {
  try {
    const reply = await runner.run(request);
    if (reply.ok) return { ok: true, payload: reply.payload };
    return { ok: false, error: reply.error, failureClass: reply.failureClass };
  } catch (e) {
    return {
      ok: false,
      error: e instanceof Error ? e.message : String(e),
      failureClass: "enforcement-crashed",
    };
  }
}

/** 本文の解決結果。失敗は invalid-input または path-unresolvable（副作用の発生前の構造化失敗）。 */
type BodyPreparation =
  | { readonly ok: true; readonly request: GhToolRequest; readonly tempBodyFile?: string }
  | {
      readonly ok: false;
      readonly kind: "invalid-input" | "path-unresolvable";
      readonly retryable: boolean;
      readonly detail: string;
    };

type RequiredBodyFileInput = Extract<GhToolRequestInput, { operation: (typeof REQUIRED_BODY_FILE_OPERATIONS)[number] }>;
type PartialBodyFileInput = Extract<GhToolRequestInput, { operation: (typeof PARTIAL_BODY_FILE_OPERATIONS)[number] }>;
type ExclusiveBodyInput = Extract<GhToolRequestInput, { operation: (typeof EXCLUSIVE_BODY_OPERATIONS)[number] }>;

function isRequiredBodyFileInput(input: GhToolRequestInput): input is RequiredBodyFileInput {
  return (REQUIRED_BODY_FILE_OPERATIONS as readonly string[]).includes(input.operation);
}

function isPartialBodyFileInput(input: GhToolRequestInput): input is PartialBodyFileInput {
  return (PARTIAL_BODY_FILE_OPERATIONS as readonly string[]).includes(input.operation);
}

function isExclusiveBodyInput(input: GhToolRequestInput): input is ExclusiveBodyInput {
  return (EXCLUSIVE_BODY_OPERATIONS as readonly string[]).includes(input.operation);
}

function bodyReadFailure(read: { ok: false; failure: BodyPathFailure }): BodyPreparation {
  return {
    ok: false,
    kind: read.failure.kind,
    retryable: read.failure.retryable,
    detail: read.failure.detail,
  };
}

/**
 * 公開要求（未解決）の本文入力を解決し、実行要求（解決済み）へ変換する。
 * 4 create 操作（ExclusiveBodyInput）は body と body_file の排他選択を解決する。
 * body_file 指定時はパス境界判定（path-unresolvable）と UTF-8〔BOM なし〕の
 * 厳密読み取り（invalid-input）を副作用の発生前に行い、文字列 body 指定時は
 * 送信本文をそのまま用い、メイン repo root 配下の `.agentdev/tmp/` への一時
 * ファイル書込み（path-unresolvable）を副作用の発生前に行う。一時ファイルは
 * executeOperation が成功・失敗・検証失敗のすべての終路で削除する
 * （Design「本文のファイル入出力と sha256 照合」節）。runner は解決済みの
 * 本文のみを受け取る。comment_update は body_file 必須、部分更新
 * （issue_update、pr_update）は body_file 未指定の部分更新のため解決を経ない。
 */
function resolveRequestBody(input: GhToolRequestInput, context: BodyPathContext): BodyPreparation {
  if (isExclusiveBodyInput(input)) {
    if ("body_file" in input) {
      const read = readBodyFile(input.body_file, context);
      if (!read.ok) return bodyReadFailure(read);
      return { ok: true, request: { ...input, body: read.body } };
    }
    const written = writeBodyTempFile(input.body, context);
    if (!written.ok) {
      return { ok: false, kind: "path-unresolvable", retryable: false, detail: written.detail };
    }
    return { ok: true, request: input, tempBodyFile: written.absolutePath };
  }
  if (isRequiredBodyFileInput(input)) {
    const read = readBodyFile(input.body_file, context);
    if (!read.ok) return bodyReadFailure(read);
    return { ok: true, request: { ...input, body: read.body } };
  }
  if (isPartialBodyFileInput(input)) {
    if (input.body_file === undefined) {
      return { ok: true, request: input };
    }
    const read = readBodyFile(input.body_file, context);
    if (!read.ok) return bodyReadFailure(read);
    return { ok: true, request: { ...input, body: read.body } };
  }
  return { ok: true, request: input };
}

/** 成功結果の仕上げ結果。読取操作の出力先への書込み失敗は operation-failed。comment_list の境界外出力先は path-unresolvable。 */
type FinalizeResult =
  | { readonly ok: true; readonly success: GhToolSuccess }
  | {
      readonly ok: false;
      readonly kind: "operation-failed" | "path-unresolvable";
      readonly detail: string;
    };

/**
 * 成功結果の仕上げ。(1) 本文を書き込んだ操作は、照合に使用した正規化後の本文の
 * sha256（16 進・小文字）を成功結果へ注入する。期待値の入力は呼出元から受け取らず、
 * Tool が送信本文から計算した値を返す。(2) 読取操作（issue_read、pr_read）の
 * 出力先指定時は、読み取った本文の改行を LF に正規化して UTF-8〔BOM なし〕で
 * 当該ファイルへ保存し、成功結果に出力先のパスと出力本文（ファイルの内容そのもの）の
 * sha256 を含め、本文全文を含めない。出力ファイルは Tool が
 * 自動削除せず、回収は呼出側の責務である。(3) comment_list の出力先ディレクトリ
 * 指定時は、各コメント本文の改行を LF に正規化して UTF-8〔BOM なし〕で
 * `{commentId}.md` へ保存し、成功結果の各要素に本文ファイルの絶対パスと出力した
 * 本文の sha256 を含め、本文全文を含めない。ディレクトリは解決済み（存在確認ずみ）。
 */
function finalizeSuccess(request: GhToolRequest, success: GhToolSuccess, context: BodyPathContext): FinalizeResult {
  if (success.operation === "issue_read" || success.operation === "pr_read") {
    const readRequest = request as Extract<GhToolRequest, { operation: "issue_read" | "pr_read" }>;
    if (readRequest.body_out_file === undefined) {
      return { ok: true, success };
    }
    const resolved = resolveBodyOutFile(readRequest.body_out_file, context);
    if (!resolved.ok) {
      return { ok: false, kind: "operation-failed", detail: resolved.failure.detail };
    }
    const readSuccess = success as Extract<GhToolSuccess, { operation: typeof success.operation }>;
    const body = readSuccess.body;
    if (typeof body !== "string") {
      return { ok: false, kind: "operation-failed", detail: "the read operation success does not carry a body to write out" };
    }
    const written = writeBodyOutFile(resolved.absolutePath, body);
    if (!written.ok) {
      return { ok: false, kind: "operation-failed", detail: written.detail };
    }
    const { body: _omitted, ...withoutBody } = readSuccess;
    return {
      ok: true,
      success: { ...withoutBody, body_out_file: resolved.absolutePath, bodySha256: written.sha256 },
    };
  }
  if (success.operation === "comment_list") {
    const listRequest = request as Extract<GhToolRequest, { operation: "comment_list" }>;
    if (listRequest.body_out_dir === undefined) {
      return { ok: true, success };
    }
    const resolved = resolveBodyOutDir(listRequest.body_out_dir, context);
    if (!resolved.ok) {
      return { ok: false, kind: resolved.failure.kind, detail: resolved.failure.detail };
    }
    const listSuccess = success as Extract<GhToolSuccess, { operation: "comment_list" }>;
    const comments: CommentSummary[] = [];
    for (const comment of listSuccess.comments) {
      if (typeof comment.body !== "string") {
        return {
          ok: false,
          kind: "operation-failed",
          detail: "the comment_list success does not carry a body to write out",
        };
      }
      const target = path.join(resolved.absolutePath, `${comment.commentId}.md`);
      const written = writeBodyOutFile(target, comment.body);
      if (!written.ok) {
        return { ok: false, kind: "operation-failed", detail: written.detail };
      }
      const { body: _omitted, ...withoutBody } = comment;
      comments.push({
        ...withoutBody,
        body_out_file: target,
        bodySha256: written.sha256,
      });
    }
    return {
      ok: true,
      success: { operation: "comment_list", number: listSuccess.number, comments },
    };
  }
  if ("body" in request && typeof request.body === "string") {
    const bodyOperation = request.operation;
    const writeSuccess = success as Extract<GhToolSuccess, { operation: typeof bodyOperation }>;
    return { ok: true, success: { ...writeSuccess, bodySha256: verificationSha256(request.body) } };
  }
  return { ok: true, success };
}

/**
 * fail-closed 実行ゲート。全操作がこの順序を通る:
 * preflight（環境構築時）→ 入力解釈 → 本文の解決（body_file のパス境界判定と
 * 厳密読み取り、または文字列本文の一時ファイル書込み。副作用の発生前に拒否する）→
 * 前提検証 → 実行 → 読み戻し照合 → 成功結果の仕上げ（sha256 注入・読取操作の
 * 出力書込み）→ 成功。いずれかの段階が失敗すれば成功を返さない。
 * 文字列本文の一時ファイルは、作成後のすべての終路（成功・実行失敗・検証失敗）で
 * finally により削除される。
 */
export async function executeOperation(
  env: GhToolEnv,
  spec: OperationSpec,
  rawRequest: unknown,
  deps?: Partial<OperationDeps>,
): Promise<GhToolResult> {
  const validated = spec.validate(rawRequest);
  if (!validated.ok) {
    return fail(
      spec.operation,
      "invalid-input",
      true,
      `request does not match the ${spec.operation} input contract ` +
        `(${validated.error.code} [${validated.error.field}]: ${validated.error.detail})`,
    );
  }
  const operationDeps: OperationDeps = {
    closeAcceptanceIo: deps?.closeAcceptanceIo ?? defaultCloseAcceptanceIo(),
    ...(deps?.cwd !== undefined ? { cwd: deps.cwd } : {}),
  };
  const bodyContext: BodyPathContext = {
    cwd: operationDeps.cwd ?? process.cwd(),
    closeAcceptanceIo: operationDeps.closeAcceptanceIo,
  };
  const prepared = resolveRequestBody(validated.request, bodyContext);
  if (!prepared.ok) {
    return fail(spec.operation, prepared.kind, prepared.retryable, prepared.detail);
  }
  const resolvedRequest = prepared.request;
  try {
    if (spec.precondition !== undefined) {
      let preconditionFailure: PreconditionFailure | null;
      try {
        preconditionFailure = await spec.precondition(env.runner, resolvedRequest, operationDeps);
      } catch (e) {
        return fail(
          spec.operation,
          "enforcement-crashed",
          false,
          `precondition check threw: ${e instanceof Error ? e.message : String(e)}`,
        );
      }
      if (preconditionFailure !== null) {
        return fail(
          spec.operation,
          preconditionFailure.kind,
          preconditionFailure.retryable,
          preconditionFailure.detail,
        );
      }
    }
    const run = await callRunner(env.runner, spec.buildRequest(resolvedRequest));
    if (!run.ok) {
      return fail(
        spec.operation,
        run.failureClass,
        run.failureClass !== "verification-incomplete" && run.failureClass !== "path-unresolvable",
        `operation execution failed (${run.failureClass}): ${run.error}`,
      );
    }
    const success = spec.parseSuccess(run.payload);
    if (success === null) {
      const isSideEffect = CATALOG_BY_OPERATION.get(spec.operation)?.kind === "side-effect";
      return fail(
        spec.operation,
        "operation-failed",
        !isSideEffect,
        "operation reply does not match the success contract",
      );
    }
    let verified: boolean;
    try {
      const verifyClock = deps?.mergeVerifyClock ?? defaultMergeRetryClock();
      verified = await spec.verify(env.runner, resolvedRequest, success, run.payload, verifyClock);
    } catch (e) {
      return fail(
        spec.operation,
        "verification-incomplete",
        false,
        `verification threw: ${e instanceof Error ? e.message : String(e)}`,
      );
    }
    if (!verified) {
      return fail(
        spec.operation,
        "verification-incomplete",
        false,
        "verification read-back did not confirm the operation result",
      );
    }
    const finalized = finalizeSuccess(resolvedRequest, success, bodyContext);
    if (!finalized.ok) {
      return fail(spec.operation, finalized.kind, finalized.kind !== "path-unresolvable", finalized.detail);
    }
    return { ok: true, success: finalized.success };
  } finally {
    if (prepared.tempBodyFile !== undefined) {
      deleteBodyTempFile(prepared.tempBodyFile);
    }
  }
}
