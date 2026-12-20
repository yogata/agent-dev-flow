# フロー・制約・連携（flow-and-constraints）

`agentdev-workflow-req-define` の STEP 間依存・resume protocol、実行全体に適用される共通制約、Capability Skill 連携とトレーサビリティ利用、アーキテクチャ助言サブエージェント委譲の harness 具象ノートを集約する。

## 目次

- [STEP 間依存と resume protocol](#step-間依存と-resume-protocol)
- [共通制約](#共通制約)
- [Capability Skill 連携](#capability-skill-連携)
- [アーキテクチャ助言サブエージェント委譲（harness 具象ノート）](#アーキテクチャ助言サブエージェント委譲harness-具象ノート)

## STEP 間依存と resume protocol

req-define の STEP 間依存・分岐制御と、中断からの再開（resume protocol）の規約である。

### STEP 間の依存と分岐

- **標準経路**: STEP-1 → STEP-2 → STEP-3 → STEP-4 → STEP-5 → STEP-6 → STEP-7 → STEP-8（skip 条件該当時は省略）→ STEP-9 → STEP-10 → STEP-11
- **引数あり開始**: STEP-1 をスキップし STEP-2 から開始できる（明示入力ファイル指定時）
- **差し戻し**: STEP-4 の Decision要否確認ゲートでブロッカーまたは未決事項残存時は STEP-2 へ。STEP-8 の Decision finding は STEP-5 へ戻し再評価、要件展開関連 finding は該当 STEP へ戻す。STEP-10 差し戻し時は壁打ち継続（STEP-2 へ）
- **session由来RU**: STEP-1/2 で `source_type: chat` かつ `generated_by: session` のRU を受領した場合、session由来RU 消費契約に従う（詳細は [steps-dialogue-and-investigation.md](steps-dialogue-and-investigation.md)「STEP-1: セッションコンテキスト検知・入力解決」節の session由来RU 受領時の項）

### resume protocol

- 再開点は永続状態から再構成する: 入力ファイル（RU、検出事項）、`.agentdev/drafts/` 配下の draft 下書き（STEP-6 生成後）、`draft-data` の `status` と `auto_gate`
- 対話ターン間の合意内容は draft-data 下書き（runtime artifact、workflow STEP 契約の durable state 優先順位）へ逐次反映し、会話コンテキスト喪失後も下書きから再開できる
- 未解決質問・未解決衝突・停止理由は draft の該当フィールドが正であり、会話履歴を権威情報源としない
- 採用判断・未決事項の区別も draft の該当フィールドが正である。中断や再実行によって区別を失わず、再開時に未決事項を無断で解決済みにせず、既存の採用判断を未採用へ変化させない（変更駆動入口での受理・中断再開時の状態維持の要件。採用済み所見の受理記録を含む）

## 共通制約

req-define 実行全体に適用される共通制約である。

- **壁打ちフェーズのみ**: 実装コードを書かない。`.agentdev/drafts/**` のみ作成・編集を許可する
- **参照専用入力**: ユーザーが明示した入力ファイル、RU、promoted 成果物は変更・削除しない。RU の削除は case-ready が draft と同一タイミング（case-ready 成功後）で実行する
- **人間判断と委譲された裁量の分離**: 人間に留保された判断（新しい目的、価値、優先順位、対象範囲、外部契約、受け入れ条件の確定を要するもの）は壁打ち対話で確定し、合意済み要件の draft-data への構造化、関連文書の探索、テンプレート準拠の整形等は委譲された裁量として処理する
- **実現面確定の先送り禁止**: 実現面（正規所有責務を持つ既存実体・成果物）と Design 面の両面を分析し、どの実現面を変更すべきかの確定を後続工程へ先送りしない。コードレベルの作業計画は後続工程の責務とする
- **実現面の変更方針の出力**: 実現面の変更がある場合は、正規所有責務、変更すべき実現面、変更意図、検証との対応を `realization_actions` セクションへ構造化して出力する。`realization_actions` は `artifact_actions` と分離した独立構造とし、成果物種別を固定 enum としないドメイン中立契約とする
- **Design 操作の分離**: Design 分離基準に該当する要件行は `artifact_actions`（`artifact: design`）へ分離する（安定契約例外は除く）。test strategy 項目は条件（成果状態）・検証方法・合格条件（反例条件を含む）の3要素を欠落なく持ち、欠落項目は保存前に品質ゲート fail として扱う。on_failure（不合格時の処置）は、既定の処置（実装を修正して再検証）と異なる特別な処置が必要な場合に限り記載する任意要素であり、その欠落を fail としない
- **探索対象の限定**: 探索対象は、明示入力ファイル・要件文書の参照・変更影響候補抽出と Decision 判断に必要な限定探索の3経路に限定する。限定探索範囲の定義は [steps-requirement-development.md](steps-requirement-development.md)「変更影響候補抽出」節を参照し、探索範囲を広げない
- **関連ドキュメントの特定**: 関連ドキュメントの特定（探索サブエージェントへの委譲を含む）は本スキルが担い、ユーザーへの個別ファイル列挙の依頼は省く
- **draft-data 形式**: 出力は構造化 `draft-data`（`# draft-data` fenced YAML block）。`operation_units` を出力し、`execution_groups` は出力しない。`workflow_route` は派生値として保存しない（後続工程の分岐は `artifact_actions` の存在で決定）
- **Issue 階層非決定**: req-define は Issue 階層を決定しない。`depends_on` は case-open の execution_unit 構成が使用する依存情報であり、最終 Issue 構成は case-open が決定する
- **session由来RU 消費契約**: session由来RU の消費は session由来RU 消費契約へ委譲し、本スキルで再定義しない（契約の概要は [steps-dialogue-and-investigation.md](steps-dialogue-and-investigation.md)「STEP-1: セッションコンテキスト検知・入力解決」節の session由来RU 受領時の項）
- **機械抽出・安全な書込みの規律**: 調査対象の全文の機械抽出と取得物の引き継ぎは [steps-dialogue-and-investigation.md](steps-dialogue-and-investigation.md)「サブエージェント調査委譲スコープの絞り込み」節の「全文の機械抽出と取得物の引き継ぎ」に従う。ドラフト保存の安全な書込みと読み戻しによる完結性確認は [steps-draft.md](steps-draft.md)「ドラフト保存時永続化」節に従う。調査委譲の並列化と依存待機は [steps-requirement-development.md](steps-requirement-development.md)「STEP-4 展開ゲート詳細」節に従う。手段の具体（ツール名、シェル、起動 API）は実行基盤側の操作規律に委譲し、固定しない

## Capability Skill 連携

本スキルは次の Capability Skill を名レベルで参照する。他 Skill の内部構造（protocol 名、Step 名、Section 名、見出し名、references 内部パス）へ直接依存しない。

- SKILL.md の要件分析の公開知識節: セッションコンテキスト検知、壁打ちメソドロジー、分析観点、detailed gates、チェックボックス品質基準、Decision要否確認ゲートの助言委譲（アーキテクチャ助言サブエージェントへの委譲契約）
- `agentdev-req-file-manager`: 既存REQ照合方法論
- `agentdev-decision-file-manager`: Decision判断基準（manual reference）
- `agentdev-workflow-lifecycle`: work_type・Scale 判定、前工程引き継ぎ判定
- `agentdev-adversarial-review`: req-define の review 呼出
- `agentdev-project-extensions`: project extension 読込（5セクション、fail-open）
- `agentdev-traceability`: トレーサビリティ能力（coverage、impact。既存の明示的な対応関係と変更影響候補の確認。fail-open）
- 定型状態確認集約（`agentdev-workflow-case-open` スキル配下の読取専用の単一実装）: git 作業状態・対象ファイル整合・滞留キュー・GitHub 状態の定型確認の機械的集約。本スキルは複製実装を持たない（重複実装禁止）

### トレーサビリティ能力の利用

利用規範の原本は SKILL.md の「トレーサビリティ能力の利用」節である。本節は参照契約の詳細である。

本スキルは `agentdev-traceability` の coverage と impact を、既存の明示的な対応関係と変更影響候補の確認（STEP-3 既存REQ照合、STEP-4 要件展開）に利用できる。
問い合わせ結果は候補提供であり、変更対象、正規所有者、対象範囲の確定に用いない。

- トレーサビリティ情報だけで変更対象、正規所有者、対象範囲を確定しない
- impact の空結果を「影響なし」の根拠としない
- 将来作成される実装成果物または検証手段との対応関係を推測して正規情報として保存しない
- agentdev-traceability の不在、実行失敗、空結果、候補過多だけを理由として workflow を停止しない（fail-open）。README 索引の参照や探索サブエージェントによる独立探索（判断主体は対象パスが確定している単一ファイルの限定的確認のみ直接実行）で継続し、正規成果物そのものの異常とトレーサビリティ機能側の異常を区別する

## アーキテクチャ助言サブエージェント委譲（harness 具象ノート）

req-define がアーキテクチャ助言サブエージェントへアーキテクチャレビューを委譲する際の起動方法、相談プロトコル具体を集約する harness 具象ノートである。
SKILL.md「アーキテクチャ助言サブエージェントの委譲契約」節が相談プロトコル知識（実行条件、入力テンプレート、4 ラベル構造、分類権限、利用不可時の取り扱い）を提供し、起動方法の具体は本節および AGENTS.md、references/<harness>.md に配置する。

### 起動方法

アーキテクチャ助言サブエージェントの起動手段、実行制御パラメータは AGENTS.md および references/<harness>.md 参照。
配布物は起動手段を固定せず、各 harness が AGENTS.md で選定した起動方式に従う。

### 委譲時最小契約

アーキテクチャ助言サブエージェントへの委譲は委譲時最小契約（inputs, side_effect_boundary, output_contract, capture_handoff）に従う。4欄の内容（相談入力の標準テンプレート、ファイル編集を行わない副作用境界、4 ラベル構造の soft-contract 出力、親エージェントが分類してドラフトへ反映する capture と引継ぎ）は SKILL.md「アーキテクチャ助言サブエージェントの委譲契約（req-define 内部工程）」節を正とする。

### 相談プロトコル具象

相談プロトコルの具象（入力テンプレートの組立てと欠落要素確認、助言内容と 4 ラベル付け、ラベル分類の最終権限、裏付けのない内容の確定事項混入禁止）は SKILL.md「アーキテクチャ助言サブエージェントの委譲契約（req-define 内部工程）」節を正とする。

### 利用不可時の取り扱い

アーキテクチャ助言サブエージェントが利用できない状態で助言確認が必要な条件（SKILL.md「アーキテクチャ助言サブエージェントの委譲契約（req-define 内部工程）」節の「実行条件」参照）に該当する場合、req-define はブロッカーとして報告し、静かにスキップしない（取り扱いの正は SKILL.md「親エージェントの分類権限と利用不可時の取り扱い」節）。

## See Also

- SKILL.md（要件分析の公開知識節、アーキテクチャ助言サブエージェントの委譲契約、トレーサビリティ能力の利用）
