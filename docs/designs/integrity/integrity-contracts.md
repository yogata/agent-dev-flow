---
title: 整合性契約
status: accepted
created: 2026-08-20
updated: 2026-12-03
---
<!-- ADF-COVERS(implementation): REQ-010-006 -->
<!-- ADF-COVERS(implementation): REQ-036-022 -->
<!-- ADF-COVERS(implementation): REQ-007-010 -->
<!-- ADF-COVERS(implementation): REQ-099-020 -->
<!-- ADF-COVERS(design): REQ-010-007, REQ-010-008 -->

# 整合性契約

本 Design は agent-dev-flow リポジトリのみに適用される。

## 目的

整合性検査で用いる分類方法を定義し、検査結果の深刻度と対応フローを規定する（REQ-010）。

## 深刻度分類（Severity Classification）

| 分類 | 意味 | 判定時の動作 | 例 |
|---|---|---|---|
| **strict** | 基準違反。即座に修正が必要 | NG として報告し、当該コマンドの完了をブロックする | frontmatter 禁止フィールド混入、必須セクション欠落、参照切れ |
| **heuristic** | ヒューリスティック検出（パターンベース、誤検知リスクあり）。修正を推奨 | warning として報告し、完了はブロックしない | 行数超過、旧名前空間残存、旧用語使用 |
| **observation** | 情報提供。改善の参考 | info として報告し、対応は任意 | 未使用 skill の発見、改善候補の提示、潜在的乖離 |

## 検出事項分類（Finding Classification）

検査で検出された問題の分類:

| 検出事項種別 | 説明 | 既定 severity |
|---|---|---|
| document-drift | 文書内容と実装の乖離 | heuristic |
| broken-reference | リンク切れ、参照先不存在 | strict |
| obsolete-structure | 廃止済み構造の残存 | heuristic |
| canonical-conflict | 基準文書間の矛盾 | strict |
| workflow-gap | workflow 定義の欠落 | heuristic |
| integrity-rule-gap | 検査ルール自体の欠落 | observation |

> **REQ/Design 境界違反**: 現行 REQ 要件行の主たる文意が Design 詳細（スキーマフィールド、enum 値一覧、テストデータ詳細、チェッカー個別ルール、誤検知抑制方式、Step 番号、Phase 番号、内部アルゴリズム、作業履歴）である場合は canonical-conflict のサブカテゴリとして扱い、IR-044 で heuristic 検出する。
> REQ-001-068 の安定契約例外（公開コマンド名、公開入口、ドメイン状態位置づけ、他コマンド接続契約、利用者可視分類体系、安全境界、停止条件の大枠、後続工程が依存する安定した外部契約）に該当する要約残留は検出対象外とする。

## 検出事項経路マップ（Finding Route Map）

検出された検出事項の対応先:

| 検出事項種別 | 経路 | 対応先 |
|---|---|---|
| document-drift | intake | 会話経由の intake capture（`agentdev-workflow-intake-promote` スキル） |
| broken-reference | intake | 会話経由の intake capture（`agentdev-workflow-intake-promote` スキル） |
| obsolete-structure | intake | 会話経由の intake capture（`agentdev-workflow-intake-promote` スキル） |
| canonical-conflict | req-define | `/agentdev/req-define` |
| workflow-gap | intake + learning | 会話経由の intake capture（`agentdev-workflow-intake-promote` スキル） + 会話経由の learning capture（`agentdev-workflow-learning-promote` スキル） |
| integrity-rule-gap | learning | 会話経由の learning capture（`agentdev-workflow-learning-promote` スキル） |

## 整合性検査カテゴリ（Integrity Check Categories）

| カテゴリ | 検査対象 |
|---|---|
| REQ | frontmatter 整合性、ID 一意性、タグ妥当性 |
| ADR | status 遷移妥当性、参照 REQ 存在確認、現行、廃止コレクション区別（REQ-001-050） |
| Skill | USE FOR / DO NOT USE FOR 整合性、`references/` 存在確認 |
| Command | frontmatter 許可フィールド、Steps 構造 |
| Template | 必須セクション存在、プレースホルダー妥当性 |
| Workflow | ワークフロー経路定義の整合性 |
| Link | 文書間リンクの到達性 |
| Canonical | 正規境界の遵守 |
| Lifecycle | 状態遷移の妥当性 |
| Namespace | 旧名前空間残存確認 |
| ImplementationPattern | frontmatter 禁止フィールド検査（REQ-036-014〜021、REQ-037-001〜005 から反転） |
| ADRStatusNormalization | ADR status 旧形式検出 |
| RuidGroundReference | docs 永続文書内の RU-ID 参照検出 |
| WorkflowStatusProhibition | ワークフロー状態 / 6 マイクロフェーズ検出 |
| AcceptedAdrCitation | 承認済み以外の ADR 引用検出（推奨）。廃止 ADR への履歴参照は現行根拠引用 heuristic と区別する（REQ-001-050） |
| AbolishedSkillReference | 廃止済み skill への参照検知 |
| CommandLocalTemplate | command-local template 存在、整合性検査 |
| SkillSpecDependency | 実行時スキルから docs/designs/ への直接依存検出 |
| RetiredAdrCitation | 廃止 ADR への現行根拠引用検出（REQ-001-048, heuristic/observation） |
| ReqSpecBoundary | 現行 REQ 要件行への Design 詳細混入検出（REQ-001-067、REQ-001-068。IR-044 としてカタログ定義。REQ-001-068 安定契約例外は対象外） |

## レポート形式（Report Format）

検査結果のレポート形式:

- 出力先: `.agentdev/integrity/reports/`
- 形式: JSON / Markdown
- スキーマ: チェック項目ごとの status（OK / NG / warning / info）+ 検出事項一覧

RuleViolation の severity は検出時の報告水準（error / warning）であり、深刻度分類の catalog severity（strict / heuristic / observation）とは別の属性である。

### TargetedDocsReport 型契約（targeted-docs-guard-implementation.md Phase 2）

検証エンジン cli.ts --workflow（targeted docs guard。明示対象指定による変更文書限定検査）の JSON 出力型である TargetedDocsReport の型定義を固定する。
必須フィールド: workflow, files_checked, coupled_files_checked, unchecked_reasons, failures, warnings, doc_map_update_required, spec_readme_update_required, requirements_readme_update_required, full_docs_check_recommended, extensions_check_required, declared_files_check。
上記リストのみを必須フィールドとし、それ以外を許容しない。
型/戻り値/JSON/text出力/テストが一致する契約とする。
`files_checked` は入力列挙の写しではなく、実在確認と workflow profile（appliesTo）による絞り込みを通過した実検査対象集合である。入力から除外されたパスは `unchecked_reasons`（not-found / out-of-profile）で機械検証可能に報告し、ワークフロー側は files_checked と検査対象変更ファイルの一致確認に使用する。

### TargetedDocsReport 型契約（targeted-docs-guard-implementation.md Phase 2）

検証エンジン cli.ts --workflow（targeted docs guard。明示対象指定による変更文書限定検査）の JSON 出力型である TargetedDocsReport の型定義を固定する。
必須フィールド: workflow, files_checked, coupled_files_checked, unchecked_reasons, failures, warnings, doc_map_update_required, spec_readme_update_required, requirements_readme_update_required, full_docs_check_recommended, extensions_check_required, declared_files_check。
上記リストのみを必須フィールドとし、それ以外を許容しない。
型/戻り値/JSON/text出力/テストが一致する契約とする。
`files_checked` は入力列挙の写しではなく、実在確認と workflow profile（appliesTo）による絞り込みを通過した実検査対象集合である。入力から除外されたパスは `unchecked_reasons`（not-found / out-of-profile）で機械検証可能に報告し、ワークフロー側は files_checked と検査対象変更ファイルの一致確認に使用する。

## スクリプト契約（Script Contract）

整合性検査スクリプトは共通 CLI 契約に準拠する:

- `--help`, `--json`, `--dry-run` オプションをサポート
- exit code: 0（OK）、1（NG/warning）、2（error）
- stdout = 機械可読出力、stderr = 診断メッセージ
- 非対話実行、破壊的変更禁止

### 検証エンジン cli.ts --workflow（targeted docs guard） 挙動Design 契約（targeted-docs-guard-implementation.md Phase 1, 3）

検証エンジン cli.ts --workflow（targeted docs guard）は以下の挙動 Design 契約に従う。まず引数を解析して対象を確定し（entry）、--files または --base-ref から files_checked を生成し（対象解決。--files は実在確認、--base-ref は git diff base...HEAD。Git 列挙失敗は終了コード 2 の error として表面化し空成功しない）、--workflow に応じた profileFor を適用し（profile 呼出）、残存ルール（rules レジストリ）の選択実行と更新要否フラグ判定を実行し（validator 呼出。違反は files_checked と連動対象に限定して報告）、TargetedDocsReport 形式で JSON/text を出力し（report 契約）、終了コードを OK(0) / FAILURE(1) / error(2) で返す（exit code）。

対象確定はコマンド側が行い、検証エンジン cli.ts --workflow は対象選定の十分性を判定しない。
files_checked が空の場合は検証モード（--files / --base-ref）問わず FAILURE とする（REQ-010-076。旧仕様の「--base-ref 空 WARNING」の非対称は廃止済み）。
汎用差分実行（--changed）は本モードと独立に維持され、対象外のみの変更は即時 Exit 0 する。engine の終了コード単独で workflow の受入を決定せず、空・不一致の fail-closed 判定はワークフロー側が行う。
評価対象はフォーマット検査に限定し、意味評価を行わない。

## 適用範囲宣言

`docs/designs/` は agent-dev-flow リポジトリ専用のリポジトリ内部設計文書である（REQ-001）。
他プロジェクトへの適用を意図しない。
実行時コマンドは Design ファイルに依存しない（REQ-001）。

## ガードレール分類（Guardrails Classification）

コマンドガードレールを以下の 6 カテゴリに分類する:

| カテゴリ | 意味 | 例 |
|---|---|---|
| **KEEP_AS_GUARDRAIL** | ユーザー安全性に関わる制約。command 定義に残置 | ファイル操作制限、ユーザー承認必須、破壊的操作禁止 |
| **STATIC_CHECK** | 機械的検証可能な検査。docs-check に移行 | frontmatter 規約、必須セクション存在、行数上限 |
| **POSTFLIGHT_DIFF** | 実行後の diff 検証。postflight スクリプトで検査 | 意図しないファイル変更、スコープ外の編集 |
| **HELPER_SCRIPT** | 補助的処理。script に移行 | 検査、変換、フォーマット処理 |
| **MOVE_TO_SPEC** | Design へ移譲すべき内容。Design 定義に委譲 | アーティファクト構造定義、命名規則の詳細 |
| **DELETE_AS_OBVIOUS** | 自明な制約。削除可能 | LLM 既知の常識的内容 |

## 許可変更プロファイル（Allowed Changes Profiles）

各コマンドの許可変更（allowed changes: 許可されるファイル変更範囲）:

| Command | 許可変更 | 禁止 |
|---|---|---|
| `req-define` | `.agentdev/drafts/req-draft-*.md` の生成（対話セッションで合意形成し、原本文書は変更しない） | 原本文書（`docs/`、`.opencode/`）の変更、Issue/PR 作成、更新、commit/push |
| `case-ready` / `case-revise`（Definition 保存の内部責務、Capability Skill 委譲） | `docs/requirements/`, `docs/decisions/`, `docs/designs/`, `.agentdev/backlog/intake/inbox/req-restructure/`（REQ 再構成 intake のみ） | `.agentdev/`（req-restructure 除く）, `.opencode/` |
| `case-open` | GitHub Issue/PR のみ | ローカルファイル |
| `case-run` | worktree 内の全ファイル | worktree 外、`.agentdev/` |
| `case-close` | GitHub Issue/PR, worktree 削除 | `.agentdev/backlog/intake/inbox/` 直接書込 |
| `docs-check` | `.agentdev/integrity/reports/`, `.agentdev/backlog/intake/inbox/`（実行時。実行自体を承認として扱い、追加のユーザー承認は不要。REQ-001-059） | 検査対象アーティファクト |

> **注記**: `docs-check` は `/repo/docs-check` として実行される配布対象外コマンドである（REQ-001）。
> AgentDevFlow の配布対象外。

| Command | 許可変更 | 禁止 |
|---|---|---|
| `intake-capture` | `.agentdev/backlog/intake/inbox/` | 他 `.agentdev/` パス |
| `intake-from-github` | `.agentdev/backlog/intake/inbox/` | 他 `.agentdev/` パス |
| `intake-promote` | `.agentdev/backlog/intake/promoted/` | 他パス |
| `learning-promote` | `.agentdev/backlog/learning/promoted/` | 他パス |
| `backlog-review` | `.agentdev/backlog/req-units/`, `.agentdev/backlog/intake/promoted/`, `.agentdev/backlog/learning/promoted/` | `.opencode/`, 検査対象外アーティファクト |
| `inspect-docs` | `.agentdev/backlog/inspect/inbox/inspect-docs-finding-*.md` の生成、`.agentdev/backlog/inspect/` 配下の git 永続化（commit / push） | 検査対象アーティファクト（docs/、REQ/Decision/Design/guides、Command/Skill/Template/Script）の変更、許可範囲外 commit/push、Issue/PR 作成、更新 |

## 実行後差分検査（Postflight Diff Checking）

実行後差分検査（postflight diff checking）は検査対象を直接修正しないコマンドから段階導入する:

**検査対象を直接修正しないコマンド検証**:
- `inspect-docs` は実行後に検査対象アーティファクト（docs/、REQ/Decision/Design/guides、Command/Skill/Template/Script）に変更がないことを確認。許可出力（`.agentdev/backlog/inspect/inbox/inspect-docs-finding-*.md` の生成、`.agentdev/backlog/inspect/` 配下の commit/push）以外の変更を warning として報告する
- `docs-check`（配布対象外 `/repo/docs-check`）は検査対象アーティファクトを変更しないが、許可された出力（`.agentdev/integrity/reports/`, `.agentdev/backlog/intake/inbox/`）を生成する。実行後差分検査は「検査対象アーティファクトへの変更がないこと」を確認し、許可出力範囲外の変更を warning として報告する
- `backlog-review` も検査対象外アーティファクトを変更せず、許可された `.agentdev/` 配下の出力のみを行う
- 変更が検出された場合は warning として報告

## 3層検出構造の責務分担（REQ-010-008, REQ-003-008）

整合性検出は以下の3層構造で責務分担する:

| 層 | 担当 | 検出対象 | 検出形式 |
|---|---|---|---|
| 機械的検出 | docs-check + IR（[integrity-rule-catalog.md](integrity-rule-catalog.md)） | 文書構造、ID 参照、frontmatter、命名規則等、決定論的検出可能な違反 | strict / heuristic / observation の severity 分類 |
| 意味的診断 | inspect-skills（REQ-036） | Command → Skill 参照妥当性、Skill 構造、読み取り専用診断 | finding 出力、推奨 route 提示 |
| 査読時観点 | 各リポジトリの textlint 運用（文章表層品質）＋ inspect 系診断（文意品質） | 文書種別責務、要件性、文意品質、粒度 | textlint の検出結果、inspect 系診断の finding、査読コメント |

各層は他層の担当を重複して実施せず、検出内容に応じて適切な層へ委譲する。
機械的検出で偽陽性となる意味的判断は inspect-skills へ、文書品質の査読は査読時観点の担当（各リポジトリの textlint 運用と inspect 系診断）へ、それぞれ振り分ける。
