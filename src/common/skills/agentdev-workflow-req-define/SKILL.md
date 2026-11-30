---
name: agentdev-workflow-req-define
description: "req-define command の workflow 実装本体。セッションコンテキスト検知・入力解決から壁打ち対話、既存REQ照合、要件展開、Decision判断、要件doc（draft-data）生成、work_type・Scale 判定、adversarial-review、ドラフト保存、要件doc確認、完了報告までの対話型 workflow 制御を所有する。USE FOR: req-define 実行時の workflow 制御（対話開始・HITL・blocked・resume・draft 生成）。DO NOT USE FOR: 実装実行・Issue 作成・PR 作成（case-auto とその内部 lifecycle の責務）、正規成果物（REQ/Decision/Design）の直接保存（Definition 保存は case-ready / case-revise の内部責務）。"
---


# req-define workflow スキル

req-define command の workflow 実装本体である。
機能追加またはバグ修正の要件を整理・定義する壁打ち workflow の制御構造を所有する。
主フロー req-define → case-auto（内部 lifecycle: case-open → case-ready → case-run → case-close）の起点であり、Case 確立後の Definition 変更は本 workflow での再合意を例外経路（case-revise → case-ready）の起点とする。
対話（HITL）と永続状態（要件doc draft、RU）の分離を維持し、中断・再開できるようにする。

req-define command は公開 interface（入出力契約・ガードレール）と本スキルへの dispatch のみを持ち、本スキルが workflow 実装本体を提供する（責務3層分化と1:N分割原則、要件doc draft 契約要件〔生成・配置・消費・削除〕）。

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

### STEP 間の依存と分岐

- **標準経路**: STEP-1 → STEP-2 → STEP-3 → STEP-4 → STEP-5 → STEP-6 → STEP-7 → STEP-8（skip 条件該当時は省略）→ STEP-9 → STEP-10 → STEP-11
- **引数あり開始**: STEP-1 をスキップし STEP-2 から開始できる（明示入力ファイル指定時）
- **差し戻し**: STEP-4 の Decision要否確認ゲートでブロッカーまたは未決事項残存時は STEP-2 へ。STEP-8 の Decision finding は STEP-5 へ戻し再評価、要件展開関連 finding は該当 STEP へ戻す。STEP-10 差し戻し時は壁打ち継続（STEP-2 へ）
- **session由来RU**: STEP-1/2 で `source_type: chat` かつ `generated_by: session` のRU を受領した場合、session由来RU 消費契約（一時成果物ライフサイクル要件 + artifact-contracts Design が正規原本）に従う

### resume protocol

- 再開点は永続状態から再構成する: 入力ファイル（RU、検出事項）、`.agentdev/drafts/` 配下の draft 下書き（STEP-6 生成後）、`draft-data` の `status` と `auto_gate`
- 対話ターン間の合意内容は draft-data 下書き（runtime artifact、workflow STEP 契約の durable state 優先順位）へ逐次反映し、会話コンテキスト喪失後も下書きから再開できる
- 未解決質問・未解決衝突・停止理由は draft の該当フィールドが正であり、会話履歴を権威情報源としない
- 採用判断・未決事項の区別も draft の該当フィールドが正である。中断や再実行によって区別を失わず、再開時に未決事項を無断で解決済みにせず、既存の採用判断を未採用へ変化させない（変更駆動入口での受理・中断再開時の状態維持の要件。採用済み所見の受理記録を含む）

### 終了条件（termination）

- 正常終了: STEP-11 の完了報告出力まで（1 回の req-define セッションで巨大な複数案件や連続実行を抱え込まず、`draft` の保存をもって独立して完了する。要件確定のみの単独工程の独立完了。利用者が要件確定のみを求めた場合は、要件doc（draft）の確定をもって完了とし、後続実装・Issue・PR を一律に要求しない。case-auto 起動は利用者の判断で行う。次コマンド実行を確定の意思表示として扱う）
- 停止終了: 有効な Requirement Source 構成不能、`agentdev_handoff: true` による前工程引き継ぎ整理、STEP-8 で未解決のユーザー判断事項が残る場合（STEP-9 へ進まない）
- 実装コードは一切書かない（壁打ちフェーズ、command 不変条件）

## 主要 Capability Skill 連携

本スキルは次の Capability Skill を名レベルで参照する。他 Skill の内部構造（protocol 名、Step 名、Section 名、見出し名、references 内部パス）へ直接依存しない。

- `agentdev-req-analysis`: セッションコンテキスト検知、壁打ちメソドロジー、分析観点、detailed gates、チェックボックス品質基準
- `agentdev-req-file-manager`: 既存REQ照合方法論
- `agentdev-decision-guidelines`: Decision判断基準（manual reference）
- `agentdev-architecture-advisory`: Decision要否確認ゲートの助言委譲
- `agentdev-workflow-lifecycle`: work_type・Scale 判定、前工程引き継ぎ判定
- `agentdev-adversarial-review`: req-define の review 呼出
- `agentdev-project-extensions`: project extension 読込（5セクション、fail-open）
- `agentdev-traceability`: トレーサビリティ能力（coverage、impact。既存の明示的な対応関係と変更影響候補の確認。fail-open）
- 定型状態確認集約（case-open スキル配下の読取専用の単一実装。実行時パス `.agents/skills/agentdev-workflow-case-open/scripts/src/collect_status_summary.ts`）: git 作業状態・対象ファイル整合・滞留キュー・GitHub 状態の定型確認の機械的集約。本スキルは複製実装を持たない（重複実装禁止）

## トレーサビリティ能力の利用

本スキルは `agentdev-traceability` の coverage と impact を、既存の明示的な対応関係と変更影響候補の確認（STEP-3 既存REQ照合、STEP-4 要件展開）に利用できる。
問い合わせ結果は候補提供であり、変更対象、正規所有者、対象範囲の確定に用いない。

- トレーサビリティ情報だけで変更対象、正規所有者、対象範囲を確定しない
- impact の空結果を「影響なし」の根拠としない
- 将来作成される実装成果物または検証手段との対応関係を推測して正規情報として保存しない
- REQ の保存内部責務（`agentdev-req-file-manager` 委譲）は Design 対応、実装対応、検証対応のいずれかを作成する責務を持たない。新規要件の保存時点でこれらの対応が存在しないことを理由に保存を失敗させない
- 保存対象の要件行のうち検証対応を任意とする行がトレーサビリティポリシーへ明示登録されているかを保存結果に記録できる。未登録（検証対応必須扱い）であることを理由として保存を失敗させない
- agentdev-traceability の不在、実行失敗、空結果、候補過多だけを理由として workflow を停止しない（fail-open）。README 索引の参照や探索サブエージェントによる独立探索（判断主体は対象パスが確定している単一ファイルの限定的確認のみ直接実行）で継続し、正規成果物そのものの異常とトレーサビリティ機能側の異常を区別する

## 探索委譲と構造化サマリ受領

- **委譲対象と探索範囲**: コードベース探索、要件・設計・Decision 文書の横断検索、実現面と変更影響候補の抽出、既存テスト構造の調査、およびこれらに先立つキーワード抽出・ファイル列挙・検索の前処理のうち、複数の読込や検索を伴うものは読取専用の探索サブエージェントへ委譲して実行する（起動手段は実行基盤〔harness〕の責務）。専用の adapter skill は置かず、委譲プロンプトの構成は本スキルと `agentdev-req-analysis` の references が担う。探索の範囲は既存の限定探索（明示入力ファイル、要件文書の参照、変更影響候補抽出と Decision 判断に必要な探索）を変えない。
- **完全列挙と機械処理の維持**: 全件の存在確認を機械処理として維持し、完全列挙をキーワード検索で代替せず、調査優先対象をヒントとして扱う規律は、前処理を探索サブエージェントが実行する場合も維持する。
- **判断主体の保持と直接実行範囲**: 壁打ち対話、要件の人間判断、Decision 受理判断、最終的な `req-draft` の確定と保存は判断主体が保持し、探索サブエージェントへ委譲しない。判断主体が直接実行するのは、サマリ記載の参照のうち判断に必要な、対象パスが確定している単一ファイルの限定的確認だけとする。
- **探索サマリ返却契約**: 探索サブエージェントからの返却は、委譲契約（delegation-contracts Design の親セッション向け委譲結果サマリ）における読取専用委譲向け上限目安に従う構造化サマリとし、判定要約、関連ファイルパス（行・節を含む）、正規所有責務、制約と矛盾点、変更候補、未確認事項、副作用なしの旨の 7 項目に限定する（実装や検証にだけ該当する項目は省略する）。生の本文全文や大量の検索結果を返却本文に含めて判断主体の会話コンテキストへ持ち込まず、取得不能や未確認を成功として扱わない。

## 重要変更の通知と結果説明

壁打ちで合意した要件内容が既存の正規成果物（REQ・Decision・Design）への重要変更を含む場合、req-define は当該変更を STEP-3 既存REQ照合と STEP-4 変更影響候補の評価で識別する。識別は変更の意味と影響に基づく req-define 自身の判断責務であり、ファイル数や変更行数のみから重要性を決定しない。誤字修正、単純な参照修正、意味を変えない機械的更新は軽微な変更として扱い、重要変更の通知対象としない。

重要変更を識別した場合、req-define は STEP-9 ドラフト保存より前に、変更する理由、何をどのように変更する予定か、想定される影響、確定している事項と未確認の事項（該当する場合）を利用者への実行出力へ通知する。通知は変更の意味を利用者が理解できる文章とし、変更ファイル一覧だけで代替しない。ドラフト保存より後の初回提示を事前通知として扱わない。ドラフト保存の実行より先に通知を出力した事実を draft-data の該当フィールドへ記録し、実行時の記録から通知の提示がドラフト保存より先に成立したことを確認できる形にする。

通知と承認を区別する。壁打ちによる合意形成と既存の HITL 境界を通知で代替せず、合意済み要件の具体化（委譲された裁量の範囲内）は事前通知のみで STEP-9 以降を継続する。利用者に留保された新たな判断が必要な部分は、通知しただけで承認済みと扱わず、既存の停止終了条件と未解決質問の保留に従う。実行開始時点では識別されていなかった重要変更が STEP-4 以降で判明した場合、req-define は判明した内容と影響をドラフト保存前に追加通知する。追加通知では、すでに通知済みの内容との差分を説明し、同じ内容の重複通知を繰り返さない。STEP-11 の完了報告には、実際にドラフトへ反映した重要事項、事前の見込みと実績の違い、未決のまま残る影響を含める。

## 共通制約

- **壁打ちフェーズのみ**: 実装コードを書かない。`.agentdev/drafts/**` のみ作成・編集を許可する
- **参照専用入力**: ユーザーが明示した入力ファイル、RU、promoted 成果物は変更・削除しない。RU の削除は case-ready が draft と同一タイミング（case-ready 成功後）で実行する
- **人間判断と委譲された裁量の分離**: 人間に留保された判断（新しい目的、価値、優先順位、対象範囲、外部契約、受け入れ条件の確定を要するもの）は壁打ち対話で確定し、合意済み要件の draft-data への構造化、関連文書の探索、テンプレート準拠の整形等は委譲された裁量として処理する
- **実現面確定の先送り禁止**: 実現面（正規所有責務を持つ既存実体・成果物）と Design 面の両面を分析し、どの実現面を変更すべきかの確定を後続工程へ先送りしない。コードレベルの作業計画は後続工程の責務とする
- **実現面の変更方針の出力**: 実現面の変更がある場合は、正規所有責務、変更すべき実現面、変更意図、検証との対応を `realization_actions` セクションへ構造化して出力する。`realization_actions` は `artifact_actions` と分離した独立構造とし、成果物種別を固定 enum としないドメイン中立契約とする
- **Design 操作の分離**: Design 分離基準に該当する要件行は `artifact_actions`（`artifact: design`）へ分離する（安定契約例外は除く）。test strategy 項目は verification（検証手順）・pass_criteria（合格基準）・on_failure（不合格時の処置）の3要素を欠落なく持ち、欠落項目は保存前に品質ゲート fail として扱う
- **docs 参照の限定**: docs/ の参照は、明示入力ファイル・要件文書の参照・変更影響候補抽出と Decision 判断に必要な限定探索の3経路に限定する
- **関連ドキュメントの特定**: 関連ドキュメントの特定（探索サブエージェントへの委譲を含む）は本スキルが担い、ユーザーへの個別ファイル列挙の依頼は省く
- **draft-data 形式**: 出力は構造化 `draft-data`（`# draft-data` fenced YAML block）。`operation_units` を出力し、`execution_groups` は出力しない。`workflow_route` は派生値として保存しない（後続工程の分岐は `artifact_actions` の存在で決定）
- **Issue 階層非決定**: req-define は Issue 階層を決定しない。`depends_on` は case-open の execution_unit 構成が使用する依存情報であり、最終 Issue 構成は case-open が決定する
- **session由来RU 消費契約**: 正規原本（一時成果物ライフサイクル要件 + artifact-contracts Design）へ委譲し、本スキルで再定義しない
- **機械抽出・安全な書込みの規律**: 調査対象の全文は既存の機械的手段で抽出し、モデルに逐語再生成させない。取得物は後続担当が実際に読める形で引き継ぐ。ドラフト保存は実行基盤が提供する安全な書込み手段を優先し、書込み後に読み戻しで完結性を確認する。独立した調査・評価だけ並列化し、調査結果を入力とする評価は確定を待つ。手段の具体（ツール名、シェル、起動 API）は実行基盤側の操作規律に委譲し、固定しない

## See Also

- **`<workflows/workflow-skill-model>` Design**: Workflow Skill 固有契約の正規所有者
- **`<foundations/durable-state-and-recovery>` Design**: STEP reference 構造、resume point
- **責務3層分化と1:N分割原則**: Command は公開入口、Workflow Skill は工程の実装、Capability Skill は共通能力を所有する。Workflow Skill の分割は制御構造の実質差異に基づき評価し、操作の違いだけでは分割しない
- **STEP resume point と会話記憶非依存**: 安定した STEP 識別子と永続情報から再開点を再構成する。再開点を決める契約と、実行基盤による現在 STEP の選択処理を区別する。
- **req-define command**: 本スキルの呼出元（公開 interface・ガードレール・dispatch を所有）
