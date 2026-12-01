---
name: agentdev-workflow-req-define
description: "req-define command の workflow 実装本体。セッションコンテキスト検知・入力解決から壁打ち対話、既存REQ照合、要件展開、Decision判断、要件doc（draft-data）生成、work_type・Scale 判定、adversarial-review、ドラフト保存、要件doc確認、完了報告までの対話型 workflow 制御を所有する。USE FOR: req-define 実行時の workflow 制御（対話開始・HITL・blocked・resume・draft 生成）。DO NOT USE FOR: 実装実行・Issue 作成・PR 作成（case-auto とその内部 lifecycle の責務）、正規成果物（REQ/Decision/Design）の直接保存（Definition 保存は case-ready / case-revise の内部責務）。"
---


# req-define workflow スキル

req-define command の workflow 実装本体である。
機能追加またはバグ修正の要件を整理・定義する壁打ち workflow の制御構造を所有する。
主フロー req-define → case-auto（内部 lifecycle: case-open → case-ready → case-run → case-close）の起点であり、Case 確立後の Definition 変更は本 workflow での再合意を例外経路（case-revise → case-ready）の起点とする。
対話（HITL）と永続状態（要件doc draft、RU）の分離を維持し、中断・再開できるようにする。

req-define command は利用者向け入口と本スキルへの dispatch のみを持ち、入出力契約・確認境界（ガードレール）と workflow 実装本体は本スキルが正規所有する（責務3層分化と1:N分割原則、要件doc draft 契約要件〔生成・配置・消費・削除〕）。

## 入力

- ユーザーの自然言語による要求説明（機能追加、bug report 等）
- GitHub Issue URL（既存Issueの場合）、エラー・ログ・障害情報、外部課題、finding
- 工程駆動で形成・反映済みの正規成果物（canonical REQ/Decision/Design）への後続変更要求。工程駆動の操作や遷移を前置必須とせず、本 workflow から直接受理する（参照専用入力）
- ユーザーが明示した入力ファイル（設計メモ、調査メモ、RU `.agentdev/backlog/req-units/RU-*.md` 等、参照専用）
- エラー・障害入力では、現象理解 → 原因分析 → 期待状態 → 影響分析 → 要求化の必要性の評価経路を経て REQ/Decision/Design へ接続する（`standard-lifecycle` Design「req-define の入力意味と要件化責務」節）
- Definition 保存内部責務の SPLIT 検出時の検出事項、inspect-skills 診断結果の検出事項
- promoted 成果物（`.agentdev/backlog/intake/promoted/`、`.agentdev/backlog/learning/promoted/`）は backlog-review による RU 化を経由して参照する

## 出力

- `.agentdev/drafts/req-draft-{topic-slug}.md`（全 work_type 共通、構造化 `draft-data` 形式）
- draft の direct consumer 集合は {case-open, case-ready, case-revise} である。主フローでは case-open が消費し、Definition 実変更を伴う例外経路では case-revise が消費して case-ready へ進む

## 副作用

- `.agentdev/drafts/**` 配下のファイル作成・更新のみ（ファイル編集スコープ制約）。`git` コマンドは実行しない（git コマンド実行禁止制約）。ただしドラフト保存後、保存した draft ファイルを対象とする明示パス指定の commit（スイープ操作を行わない保存時永続化。STEP-9 参照）はこの制約の対象外とする
- RU、promoted 成果物、inbox//deferred/ は読取のみ（参照専用入力）

## 制御平面（STEP 一覧）

req-define workflow は次の11 STEP で構成する。
各 STEP は再開ポイント（resume point）を持つ（STEP resume point と会話記憶非依存、`docs/designs/<foundations/durable-state-and-recovery>.md`）。
対話の進行は永続状態（入力ファイル、壁打ちで確定した合議内容を含む draft-data 下書き）から再構成でき、会話コンテキストのみに依存しない。

| STEP | 名称 | 開始条件 | 結果 | 詳細 reference |
|---|---|---|---|---|
| STEP-1 | セッションコンテキスト検知・入力解決 | req-define 起動 | 6項目推論（信頼度付き）、入力ソース確定、既存の確定事項・未決事項・採用判断の区別を維持した受理（変更駆動入口） | [references/input-and-dialogue.md](references/input-and-dialogue.md) |
| STEP-2 | 壁打ち対話（引き継ぎ判定含む） | 入力ソース確定 | 壁打ちで確定した要件内容、`agentdev_handoff` 判定、合意反映時の採用根拠照合（作業継続指示・エージェント提案・形式受理を仕様判断の採用根拠としない。未確定部分は未解決質問として保留） | [references/input-and-dialogue.md](references/input-and-dialogue.md) |
| STEP-3 | 既存REQ照合 | 壁打ち合意内容確定 | 操作分類結果（`artifact_actions` 記録用） | [references/requirement-development.md](references/requirement-development.md) |
| STEP-4 | 要件展開 | 操作分類確定 | 変更影響候補、分類ゲート、Decision要否確認、変更誘発境界リスク導出（5観点境界）、test strategy 定義 | [references/requirement-development.md](references/requirement-development.md) |
| STEP-5 | Decision判断 | 要件展開完了 | Decision判断記録（`new:{topic-slug}` 形式） | [references/requirement-development.md](references/requirement-development.md) |
| STEP-6 | 要件doc生成 | Decision判断完了 | 構造化 `draft-data`（operation_units、artifact_actions、test_strategy、review_dispositions） | [references/draft-generation.md](references/draft-generation.md) |
| STEP-7 | work_type・Scale 判定 | 要件doc生成完了 | work_type 4値、scale（全 work_type で standard/large 設定可） | [references/draft-generation.md](references/draft-generation.md) |
| STEP-8 | adversarial-review | STEP-7 完了後、STEP-9 前 | review 結果反映（skip 時は従来フロー継続） | [references/adversarial-review-integration.md](references/adversarial-review-integration.md) |
| STEP-9 | ドラフト保存 | review 完了または skip | `.agentdev/drafts/req-draft-{topic-slug}.md` 保存 | [references/draft-generation.md](references/draft-generation.md) |
| STEP-10 | 要件doc確認 | ドラフト保存完了 | ユーザー提示済み（承認は求めず提示のみ） | [references/draft-generation.md](references/draft-generation.md) |
| STEP-11 | 完了報告 | 提示完了 | 種別別完了報告 | [references/draft-generation.md](references/draft-generation.md) |

- STEP 間の依存・分岐と resume protocol の規約は [references/flow-and-resume.md](references/flow-and-resume.md) を参照する。
### 終了条件（termination）

- 正常終了: STEP-11 の完了報告出力まで（1 回の req-define セッションで巨大な複数案件や連続実行を抱え込まず、`draft` の保存をもって独立して完了する。要件確定のみの単独工程の独立完了。利用者が要件確定のみを求めた場合は、要件doc（draft）の確定をもって完了とし、後続実装・Issue・PR を一律に要求しない。case-auto 起動は利用者の判断で行う。次コマンド実行を確定の意思表示として扱う）
- 停止終了: 有効な Requirement Source 構成不能、`agentdev_handoff: true` による前工程引き継ぎ整理、STEP-8 で未解決のユーザー判断事項が残る場合（STEP-9 へ進まない）
- 実装コードは一切書かない（壁打ちフェーズ、command 不変条件）

- 主要な Capability Skill 連携とトレーサビリティ能力の利用は [references/capability-links.md](references/capability-links.md) を参照する。
## トレーサビリティ能力の利用

- REQ の保存内部責務（`agentdev-req-file-manager` 委譲）は Design 対応、実装対応、検証対応のいずれかを作成する責務を持たない。新規要件の保存時点でこれらの対応が存在しないことを理由に保存を失敗させない
- 保存対象の要件行のうち検証対応を任意とする行がトレーサビリティポリシーへ明示登録されているかを保存結果に記録できる。未登録（検証対応必須扱い）であることを理由として保存を失敗させない
## 探索委譲と構造化サマリ受領

- **委譲対象と探索範囲**: コードベース探索、要件・設計・Decision 文書の横断検索、実現面と変更影響候補の抽出、既存テスト構造の調査、およびこれらに先立つキーワード抽出・ファイル列挙・検索の前処理のうち、複数の読込や検索を伴うものは読取専用の探索サブエージェントへ委譲して実行する（起動手段は実行基盤〔harness〕の責務）。専用の adapter skill は置かず、委譲プロンプトの構成は本スキルと `agentdev-req-analysis` の references が担う。探索の範囲は既存の限定探索（明示入力ファイル、要件文書の参照、変更影響候補抽出と Decision 判断に必要な探索）を変えない。
- **完全列挙と機械処理の維持**: 全件の存在確認を機械処理として維持し、完全列挙をキーワード検索で代替せず、調査優先対象をヒントとして扱う規律は、前処理を探索サブエージェントが実行する場合も維持する。
- **判断主体の保持と直接実行範囲**: 壁打ち対話、要件の人間判断、Decision 受理判断、最終的な `req-draft` の確定と保存は判断主体が保持し、探索サブエージェントへ委譲しない。判断主体が直接実行するのは、サマリ記載の参照のうち判断に必要な、対象パスが確定している単一ファイルの限定的確認だけとする。
- **探索サマリ返却契約**: 探索サブエージェントからの返却は、委譲契約（delegation-contracts Design の親セッション向け委譲結果サマリ）における読取専用委譲向け上限目安に従う構造化サマリとし、判定要約、関連ファイルパス（行・節を含む）、正規所有責務、制約と矛盾点、変更候補、未確認事項、副作用なしの旨の 7 項目に限定する（実装や検証にだけ該当する項目は省略する）。生の本文全文や大量の検索結果を返却本文に含めて判断主体の会話コンテキストへ持ち込まず、取得不能や未確認を成功として扱わない。

- 重要変更の通知と結果説明の規約は [references/notification-discipline.md](references/notification-discipline.md) を参照する。
- 共通制約（判断主体の保持事項、配布物規律、検証規律等）は [references/common-constraints.md](references/common-constraints.md) を参照する。
## See Also

- **`<workflows/workflow-skill-model>` Design**: Workflow Skill 固有契約の正規所有者
- **`<foundations/durable-state-and-recovery>` Design**: STEP reference 構造、resume point
- **責務3層分化と1:N分割原則**: Command は公開入口、Workflow Skill は工程の実装、Capability Skill は共通能力を所有する。Workflow Skill の分割は制御構造の実質差異に基づき評価し、操作の違いだけでは分割しない
- **STEP resume point と会話記憶非依存**: 安定した STEP 識別子と永続情報から再開点を再構成する。再開点を決める契約と、実行基盤による現在 STEP の選択処理を区別する。
- **req-define command**: 本スキルの呼出元（入口・引数・dispatch を所有）
