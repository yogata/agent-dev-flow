// agentdev-gh Custom Tool の操作契約。
//
// 本ファイルは Design `docs/designs/responsibilities/custom-tool-contracts.md`
// が所有する操作契約の構成要素（入力、出力、保証、失敗時の意味）を型と
// 操作カタログとして公開する。ツール名・公開単位・ファイル構成の詳細は
// 同 Design の所有事項である。
//
// 操作名称・副作用分類・共通入力検査の原本は operation-catalog.ts
// （単一テーブル。一元化）であり、本ファイルの操作カタログ（名称一覧と
// 副作用分類のエントリ）は原本から派生する。操作の追加は operation-catalog.ts
// の1箇所更新だけで本ファイル・public-schema.ts・各 specs へ反映される。
//
// 保証: 副作用操作は操作の結果を検証（読み戻し）してから成功を返す。
// 検証は engine.ts が所有し、各操作の読み戻し照合は specs が定義する。
//
// 失敗: 設定解釈不能、パス解決不能、強制処理異常終了、必須検証未了の
// いずれかの場合、対象副作用を実行せず成功扱いとしない（fail-closed）。

import {
  BODY_FILE_OPERATIONS,
  GH_TOOL_OPERATION_DEFINITIONS,
  GH_TOOL_OPERATION_NAMES,
  type OperationKindName,
} from "./operation-catalog.ts";


/** Issue 番号（GitHub Issue の識別数値）。PrNumber と型上の混入を防ぐ。 */
export type IssueNumber = number & { readonly __brand: "IssueNumber" };

/** PR 番号（GitHub Pull Request の識別数値）。IssueNumber と型上の混入を防ぐ。 */
export type PrNumber = number & { readonly __brand: "PrNumber" };

/**
 * head branch 参照の物理表現の正規化。短縮形式（branch 名）と完全形式
 * （owner:branch）を短縮形式の論理値へ統一する。pr_create の読み戻し照合は
 * 本関数で正規化した後の論理値で比較する（Design「対象操作の境界」節の
 * pr_create 読戻し照合条項）。GitHub の ref 名に `:` は含まれないため
 * 最初の `:` 以降を branch 名とする。Local 実装は branch 名をそのまま
 * 保持するため冪等（変化なし）。
 */
export function normalizeHeadRef(v: string): string {
  const i = v.indexOf(":");
  return i >= 0 ? v.slice(i + 1) : v;
}

/** Issue 番号の構築（境界でのみ使用）。 */
export function issueNumber(n: number): IssueNumber {
  if (!Number.isInteger(n) || n <= 0) {
    throw new RangeError(`invalid issue number: ${n}`);
  }
  return n as IssueNumber;
}

/** PR 番号の構築（境界でのみ使用）。 */
export function prNumber(n: number): PrNumber {
  if (!Number.isInteger(n) || n <= 0) {
    throw new RangeError(`invalid pr number: ${n}`);
  }
  return n as PrNumber;
}

/**
 * 操作名。Design「対象操作の境界」が所有する22操作の名称一覧。
 * 原本（operation-catalog.ts の操作定義テーブル）から派生し、独自の列挙を
 * 保持しない（一元化）。操作の意味論（Comment の共通論理リソース扱い、
 * Release 操作の GitHub 接続専用と公開モード非包含等）の正は Design と
 * 本ファイル上部の契約コメントが所有する。
 */
/**
 * 操作名。Design「対象操作の境界」が所有する22操作の名称一覧。
 * 原本（operation-catalog.ts の操作定義テーブル）から派生し、独自の列挙を
 * 保持しない（一元化）。操作の意味論（Comment の共通論理リソース扱い、
 * Release 操作の GitHub 接続専用と公開モード非包含等）の正は Design と
 * 本ファイル上部の契約コメントが所有する。
 */
export type GhToolOperation = (typeof GH_TOOL_OPERATION_DEFINITIONS)[number]["operation"];

export const GH_TOOL_OPERATIONS: readonly GhToolOperation[] = GH_TOOL_OPERATION_NAMES;

/** 操作の副作用分類。side-effect 操作は VERIFY（読み戻し）を必須とする。 */
export type OperationKind = "side-effect" | "read-only";

/**
 * 補助能力の継続契約。
 *
 * 能力が失敗したとき、利用者が代替手段へ継続できるかをこの契約が定義する。
 * 副作用操作は fail-closed（canContinue: false）、読み取り操作は代替手段を
 * 案内して継続できる（canContinue: true）。
 */
export interface CapabilityContingency {
  /** 代替手段の説明。存在しない場合は空配列。 */
  readonly fallbacks: readonly string[];
  /** 当該能力の喪失時に処理を継続できるか。 */
  readonly canContinue: boolean;
}

/** 操作カタログのエントリ。契約メタデータのみを保持する。 */
export interface OperationCatalogEntry {
  readonly operation: GhToolOperation;
  readonly kind: OperationKind;
  readonly contingency: CapabilityContingency;
}

const SIDE_EFFECT_CONTINGENCY: CapabilityContingency = {
  fallbacks: [],
  canContinue: false,
};

const READ_CONTINGENCY: CapabilityContingency = {
  fallbacks: ["gh CLI（読み取り系）の手動実行", "GitHub Web UI での確認"],
  canContinue: true,
};

function contingencyOf(kind: OperationKindName): CapabilityContingency {
  return kind === "side-effect" ? SIDE_EFFECT_CONTINGENCY : READ_CONTINGENCY;
}

/**
 * 操作カタログ（Design の対象操作の境界に対応）。操作名・副作用分類は
 * 原本（operation-catalog.ts）から派生する。継続契約は種別ごとの既定
 * （side-effect: 代替なし・継続不可、read-only: 代替手段あり・継続可）を適用する。
 */
export const GH_TOOL_OPERATION_CATALOG: readonly OperationCatalogEntry[] =
  GH_TOOL_OPERATION_DEFINITIONS.map((definition) => ({
    operation: definition.operation,
    kind: definition.kind,
    contingency: contingencyOf(definition.kind),
  }));

/** fail-closed 4異常系と運用上の失敗種別。 */
export type GhToolFailureKind =
  | "config-uninterpretable"
  | "path-unresolvable"
  | "enforcement-crashed"
  | "verification-incomplete"
  | "operation-failed"
  | "invalid-input";

/** 失敗の意味。エラー種別と再試行可否を返す（Design「失敗」要素）。 */
export interface GhToolFailure {
  readonly kind: GhToolFailureKind;
  readonly retryable: boolean;
  readonly detail: string;
  /** 当該操作の継続契約。 */
  readonly contingency: CapabilityContingency;
}

/**
 * 公開要求（呼出元の入力。未解決）。Design「対象操作の境界」が所有する22操作の入力。
 * 4 create 操作（issue_create、pr_create、comment_create、release_create）は本文を
 * body（文字列本文）または body_file（本文ファイルのパス）の排他選択で受け取り
 * （両方の指定・両方の欠落は副作用の発生前に invalid-input で拒否される）、
 * comment_update は body_file（必須）のみを受け取る。issue_update と pr_update は
 * body_file（任意・項目単位部分更新）を受け取る。issue_read と pr_read は本文の
 * 出力先パス（body_out_file、任意）を受け取る。body（解決済み本文）は engine が
 * 本文の解決（body_file の読み取り、または文字列本文の受理）に成功した後に
 * 注入する内部接合であり、解決済み要求（GhToolRequest）にのみ含まれる。
 */
export type GhToolRequestInput =
  | {
      readonly operation: "issue_create";
      readonly title: string;
      readonly labels: readonly string[];
      readonly role?: "tracking" | "case";
    } & ({ readonly body: string } | { readonly body_file: string })
  | { readonly operation: "issue_read"; readonly number: IssueNumber; readonly body_out_file?: string }
  | {
      readonly operation: "issue_update";
      readonly number: IssueNumber;
      readonly title?: string;
      readonly body_file?: string;
      readonly labels?: readonly string[];
    }
  | {
      readonly operation: "issue_close";
      readonly number: IssueNumber;
      readonly reason?: "completed" | "not_planned";
    }
  | {
      readonly operation: "issue_list";
      readonly role?: "tracking" | "case";
      readonly state?: "open" | "closed";
      readonly labels?: readonly string[];
      readonly search?: string;
    }
  | { readonly operation: "issue_reopen"; readonly number: IssueNumber }
  | {
      readonly operation: "pr_create";
      readonly title: string;
      readonly base: string;
      readonly head: string;
      /**
       * 作成対象の対象識別（対象番号の指定）。Local 実装では必須として検証し
       * （対象識別を欠く要求は副作用発生前に入力契約違反として拒否する）、
       * 指定番号で対象 Case（Issue）を解決する。GitHub 実装は受理して PR 作成の
       * 対象解決には使用しない（対象は head branch で特定する。受理条件差は
       * Design が宣言する例外であり pr_merge の commitHash と同一の形式）。
       */
      readonly number?: number;
    } & ({ readonly body: string } | { readonly body_file: string })
  | { readonly operation: "pr_read"; readonly number: PrNumber; readonly body_out_file?: string }
  | {
      readonly operation: "pr_merge";
      readonly number: PrNumber;
      readonly method: "merge" | "squash" | "rebase";
      /** ローカル版の取り込み確認情報（指定時は実在コミットで検証される）。GitHub 版では受理してマージ動作には使用しない。 */
      readonly commitHash?: string;
    }
  | { readonly operation: "pr_changed_files"; readonly number: PrNumber }
  | { readonly operation: "pr_mergeable"; readonly number: PrNumber }
  | {
      /** title と body の項目単位部分更新。指定していない項目は保持する。 */
      readonly operation: "pr_update";
      readonly number: PrNumber;
      readonly title?: string;
      readonly body_file?: string;
    }
  | {
      /** Pull Request を統合せずに閉じる WRITE。閉じた後の読み戻し（state=closed）で VERIFY する。reopen 操作はカタログに存在しない。 */
      readonly operation: "pr_close";
      readonly number: PrNumber;
    }
  | {
      /** Pull Request 一覧（READ）。issue_list と同じ完全一覧・安全上限・絞り込みの規律に従う（ページング指定は公開入力契約に存在しない）。 */
      readonly operation: "pr_list";
      readonly state?: "open" | "closed";
      readonly labels?: readonly string[];
      readonly search?: string;
    }
  | {
      readonly operation: "comment_create";
      readonly number: IssueNumber;
    } & ({ readonly body: string } | { readonly body_file: string })
  | {
      readonly operation: "comment_list";
      readonly number: IssueNumber;
      /** 出力先ディレクトリ（指定時はコメント 1 件を 1 ファイルへ保存し、成功結果に本文全文を含めない）。 */
      readonly body_out_dir?: string;
    }
  | {
      readonly operation: "comment_update";
      readonly commentId: string;
      readonly body_file: string;
    }
  | { readonly operation: "comment_delete"; readonly commentId: string }
  | {
      /**
       * Release 草稿作成（GitHub 接続専用）。公開モード（draft の解除）を
       * 入力契約に含めない。内部実装は常に草稿（draft）として作成し、公開は
       * 本操作の対象外（利用者が草稿作成とは別に明確に認めた場合に限る）。
       */
      readonly operation: "release_create";
      readonly tagName: string;
      readonly title: string;
      readonly prerelease: boolean;
    } & ({ readonly body: string } | { readonly body_file: string })
  | { readonly operation: "release_list" }
  | { readonly operation: "release_read"; readonly tagName: string }
  | {
      /**
       * Release 公開（GitHub 接続専用）。対象 Release の draft 解除のみを行い
       * （タイトル・本文・prerelease を変更しない）、タグ名と公開承認の根拠
       * （承認した HITL 質問 ID・回答の記録参照）を必須とする。承認根拠を欠く
       * 要求は副作用発生前に入力契約違反として拒否される（fail-closed）。
       * 承認根拠の検証は Tool 境界では構造検査（必須・非空・形式）までであり、
       * 参照された承認記録の実在・承認済み確認は呼出元 workflow の責務である。
       */
      readonly operation: "release_publish";
      readonly tagName: string;
      /** 公開承認の根拠（承認した HITL 質問 ID・回答の記録参照）。必須・非空。 */
      readonly approvalBasis: string;
    };

/**
 * 実行要求（解決済み）。engine が本文の解決に成功した後の要求。本文の解決は、
 * body_file 指定時はパス境界判定（path-unresolvable）と UTF-8〔BOM なし〕の
 * 厳密読み取り（invalid-input）、4 create 操作の文字列 body 指定時はメイン
 * repo root 配下の `.agentdev/tmp/` への一時ファイル書込み（path-unresolvable）
 * であり、いずれも副作用の発生前に行われる。本文を書き込む操作は
 * body（解決済み本文）を含み、部分更新（issue_update、pr_update）は
 * body_file 未指定の部分更新のため optional。runner（GhRunnerRequest の組立て）と
 * spec の buildRequest / verify は解決済み要求のみを受ける
 * （Design「本文のファイル入出力と sha256 照合」節）。
 */
export type GhToolRequest =
  | Exclude<GhToolRequestInput, { operation: (typeof BODY_FILE_OPERATIONS)[number] }>
  | (Extract<
      GhToolRequestInput,
      { operation: "issue_create" | "pr_create" | "comment_create" | "comment_update" | "release_create" }
    > & { readonly body: string })
  | (Extract<GhToolRequestInput, { operation: "issue_update" | "pr_update" }> & { readonly body?: string });

/** 操作成功（出力）。構造化結果（番号、URL 等）のみを公開する。 */
export type GhToolSuccess =
  | {
      readonly operation: "issue_create";
      readonly number: IssueNumber;
      readonly url: string;
      /** 照合に使用した正規化後の本文の sha256（16 進・小文字）。 */
      readonly bodySha256?: string;
    }
  | {
      readonly operation: "issue_read";
      readonly number: IssueNumber;
      readonly title: string;
      /** 出力先（body_out_file）指定時は本文全文を含めず、出力した本文の sha256 を返す。 */
      readonly body?: string;
      /** 本文の出力先パス（指定時のみ。絶対パス）。 */
      readonly body_out_file?: string;
      /** 出力した本文（ファイルの内容そのもの）の sha256（指定時のみ）。 */
      readonly bodySha256?: string;
      readonly state: "open" | "closed";
      readonly labels: readonly string[];
      readonly role: "tracking" | "case";
      readonly closeReason: "completed" | "not_planned" | null;
      readonly updatedAt?: string;
    }
  | {
      readonly operation: "issue_update";
      readonly number: IssueNumber;
      readonly url: string;
      /** 照合に使用した正規化後の本文の sha256（body_file 指定時のみ）。 */
      readonly bodySha256?: string;
    }
  | {
      readonly operation: "issue_close";
      readonly number: IssueNumber;
      readonly state: "closed";
    }
  | {
      readonly operation: "issue_list";
      readonly issues: readonly IssueListItem[];
    }
  | {
      readonly operation: "issue_reopen";
      readonly number: IssueNumber;
      readonly state: "open";
    }
  | {
      readonly operation: "pr_create";
      readonly number: PrNumber;
      readonly url: string;
      /** 照合に使用した正規化後の本文の sha256（16 進・小文字）。 */
      readonly bodySha256?: string;
    }
  | {
      readonly operation: "pr_read";
      readonly number: PrNumber;
      readonly title: string;
      /** 出力先（body_out_file）指定時は本文全文を含めず、出力した本文の sha256 を返す。 */
      readonly body?: string;
      /** 本文の出力先パス（指定時のみ。絶対パス）。 */
      readonly body_out_file?: string;
      /** 出力した本文（ファイルの内容そのもの）の sha256（指定時のみ）。 */
      readonly bodySha256?: string;
      readonly state: "open" | "closed" | "merged";
      readonly mergeable: "MERGEABLE" | "CONFLICTING" | "UNKNOWN";
      /** GitHub Draft 状態の観測値。正規 lifecycle は Draft 状態を使用しない（設計PRの状態契約条項）。 */
      readonly isDraft: boolean;
      /** CI 検査結果（各検査の名前と結論の一覧）。時間変化し得る READ 値であり、連続読取の一致を成功条件としない。 */
      readonly checks: readonly CiCheckItem[];
      /** CI 検査結果の集約（成功・失敗・保留・検査なしの別）。検査なしは失敗として扱わない。 */
      readonly checksSummary: CiCheckSummary;
    }
  | {
      readonly operation: "pr_merge";
      readonly number: PrNumber;
      readonly merged: true;
    }
  | {
      readonly operation: "pr_changed_files";
      readonly number: PrNumber;
      readonly files: readonly string[];
    }
  | {
      readonly operation: "pr_mergeable";
      readonly number: PrNumber;
      readonly mergeable: "MERGEABLE" | "CONFLICTING" | "UNKNOWN";
    }
  | {
      readonly operation: "pr_update";
      readonly number: PrNumber;
      readonly url: string;
      /** 照合に使用した正規化後の本文の sha256（body_file 指定時のみ）。 */
      readonly bodySha256?: string;
    }
  | {
      /** pr_close の成功。閉じた後の読み戻しで state=closed まで確認済み。統合（merge）は発生しない。 */
      readonly operation: "pr_close";
      readonly number: PrNumber;
      readonly state: "closed";
    }
  | {
      readonly operation: "pr_list";
      readonly pullRequests: readonly PrListItem[];
    }
  | {
      readonly operation: "comment_create";
      readonly commentId: string;
      readonly url: string;
      /** 照合に使用した正規化後の本文の sha256（16 進・小文字）。 */
      readonly bodySha256?: string;
    }
  | {
      readonly operation: "comment_list";
      readonly number: IssueNumber;
      readonly comments: readonly CommentSummary[];
    }
  | {
      readonly operation: "comment_update";
      readonly commentId: string;
      readonly url: string;
      /** 照合に使用した正規化後の本文の sha256（16 進・小文字）。 */
      readonly bodySha256?: string;
    }
  | {
      readonly operation: "comment_delete";
      readonly commentId: string;
    }
  | {
      /** Release 草稿作成の成功。draft は常に true（公開モードは入力契約に存在しない）。 */
      readonly operation: "release_create";
      readonly tagName: string;
      readonly url: string;
      readonly draft: true;
      readonly prerelease: boolean;
      /** 照合に使用した正規化後の本文の sha256（16 進・小文字）。 */
      readonly bodySha256?: string;
    }
  | {
      readonly operation: "release_list";
      readonly releases: readonly ReleaseListItem[];
    }
  | {
      /** Release 読み戻しの成功。対応する Release が存在しない場合は失敗（operation-failed）。 */
      readonly operation: "release_read";
      readonly tagName: string;
      readonly title: string;
      readonly body: string;
      readonly draft: boolean;
      readonly prerelease: boolean;
      readonly url: string;
      /** 公開日時（GitHub published_at の正規化値）。draft の間は null。 */
      readonly publishedAt: string | null;
    }
  | {
      /**
       * Release 公開の成功。対象 Release の draft 解除のみが行われ、
       * 読み戻し（draft=false・publishedAt）まで確認されている。
       * alreadyPublished は呼出時に既に draft=false であった旨の報告であり、
       * true の場合は副操作（PATCH）を実行していない（冪等な記録完了扱いの入力）。
       */
      readonly operation: "release_publish";
      readonly tagName: string;
      readonly title: string;
      readonly body: string;
      readonly draft: false;
      readonly prerelease: boolean;
      readonly url: string;
      readonly publishedAt: string;
      readonly alreadyPublished: boolean;
    };

/**
 * comment_list の要素。commentId は Comment 論理リソースの識別子で、公開型は
 * 文字列とする（GitHub 実装は数値コメント id を文字列化する）。
 * body は出力先ディレクトリ（body_out_dir）を指定しない場合にのみ含む。
 * 出力先ディレクトリを指定した場合の各要素は commentId、createdAt、updatedAt、url、
 * 本文ファイルの絶対パス（body_out_file、{commentId}.md）、出力した本文の sha256
 * （bodySha256）を含み、本文全文を含めない。
 */
export interface CommentSummary {
  readonly commentId: string;
  /** 出力先ディレクトリを指定しない場合にのみ含む。 */
  readonly body?: string;
  readonly createdAt: string | null;
  readonly updatedAt: string | null;
  readonly url: string | null;
  /** 出力先ディレクトリを指定した場合にのみ含む。本文ファイルの絶対パス。 */
  readonly body_out_file?: string;
  /** 出力先ディレクトリを指定した場合にのみ含む。出力した本文の sha256。 */
  readonly bodySha256?: string;
}

/** issue_list の一覧エントリ（絞り込み可能な構造化結果）。 */
export interface IssueListItem {
  readonly number: IssueNumber;
  readonly title: string;
  readonly url: string;
  readonly state: "open" | "closed";
  readonly labels: readonly string[];
  readonly role: "tracking" | "case";
  readonly closeReason: "completed" | "not_planned" | null;
}

/** pr_list の一覧エントリ（issue_list と同じ完全一覧・絞り込みの規律に従う構造化結果）。 */
export interface PrListItem {
  readonly number: PrNumber;
  readonly title: string;
  readonly url: string;
  readonly state: "open" | "closed" | "merged";
  readonly labels: readonly string[];
  /**
   * Pull Request を識別する head（Local 実装は対象セクションの PR head 行の値）。
   * GitHub 実装は設定しない（Pull Request を head ブランチで特定するため、
   * 一覧要素に head・base・Draft 状態の観測値は不要）。
   */
  readonly head?: string;
  /** Pull Request の base（Local 実装は対象セクションの PR base 行の値）。 */
  readonly base?: string;
  /** GitHub Draft 状態の観測値（Local 実装は false 固定）。GitHub 実装は設定しない。 */
  readonly isDraft?: boolean;
}

/**
 * pr_read の CI 検査結果の1検査（名前と結論）。GitHub backend は GitHub の
 * 検査結果をこの正規化へ写像し、GitHub の状態を取りこぼさない
 * （判定不能な状態・未知の値は失敗へ写像する。fail-closed）。
 */
export interface CiCheckItem {
  readonly name: string;
  readonly conclusion: "success" | "failure" | "pending";
}

/** CI 検査結果の集約（成功・失敗・保留・検査なしの別）。検査なしは失敗として扱わない。 */
export type CiCheckSummary = "succeeded" | "failed" | "pending" | "none";

/**
 * CI 検査結果の一覧から集約を決定的に導出する（単一実装。GitHub 版 runner の
 * 正規化応答と Local 版の検査なし応答〔一覧は空 → none〕の双方で使用する）。
 * 優先順: 検査なし（一覧空）→ 失敗を含む → 保留を含む → すべて成功。
 */
export function summarizeCiChecks(checks: readonly CiCheckItem[]): CiCheckSummary {
  if (checks.length === 0) return "none";
  if (checks.some((c) => c.conclusion === "failure")) return "failed";
  if (checks.some((c) => c.conclusion === "pending")) return "pending";
  return "succeeded";
}

/** release_list の一覧エントリ（版タグと Release の対応確認用の正規化結果）。 */
export interface ReleaseListItem {
  readonly tagName: string;
  readonly title: string;
  readonly draft: boolean;
  readonly prerelease: boolean;
  readonly url: string;
}

/** 操作結果（保証と失敗を型で強制する）。 */
export type GhToolResult =
  | { readonly ok: true; readonly success: GhToolSuccess }
  | { readonly ok: false; readonly failure: GhToolFailure };
