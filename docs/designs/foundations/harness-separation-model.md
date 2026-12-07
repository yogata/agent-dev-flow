---
title: harness 分離モデル
status: accepted
created: 2026-07-12
updated: 2026-12-06
---
<!-- ADF-COVERS(implementation): REQ-001-031, REQ-001-032 -->
<!-- ADF-COVERS(implementation): REQ-011-018 -->
<!-- ADF-COVERS(design): REQ-125-023 -->

# harness 分離モデル

## 目的

AgentDevFlow 配布物と harness 実行制御の責務分離モデルを定義する。
配布物は業務ワークフロー契約のみで完結し、harness 依存の具体を限定された場所へ集約する。
本 Design は配布物が固定してはならない harness 委譲領域と、配布物が定義してよい範囲を現行契約として確定する。

原本原則の正は DEC-001（AgentDevFlow 憲章）決定2（ADF が所有しない領域）であり、本 Design は決定2を Design として具体化し、配布成果物の責務境界（REQ-002）と協調して配布物の harness 非依存を担保する。

## 配布物の harness 非依存性

配布物（command、skill、Design、template、script）は次の harness 委譲領域を固定してはならない。
本節の意味境界の正規所有者は REQ-029（REQ-029-007）および `integrity/distribution-boundary.md` である。

- エージェント名
- モデル名
- 必須 skill 名
- timeout 値
- 再試行回数
- context 管理方式
- TDD の具体手順
- コードレビューエージェントの種類と構成
- デバッグ方法
- 実装計画の内部形式
- コード構造とテスト構造
- 起動 API と実行順序

配布物は次の範囲を定義してよい。

- 「必要能力」（検証能力、回帰防止、独立レビュー等）
- 「標準方針」（実装方針の推奨）

特定のエージェント名、skill 名、起動 API、実行順序を ADF 配布物で固定しない。
「必要能力」と「標準方針」は harness、モデル、適用プロジェクトが具体化する。

## 分離原則

### 配布物側（業務ワークフロー契約）

配布物の大多数（SKILL.md 本体、command .md 本体、docs/REQ、docs/Decision、docs/Design、docs/guides、README）は業務ワークフロー契約のみで完結する。

- 工程の進行条件、停止条件
- 永続成果物（REQ/Decision/Design/Issue/PR/`.agentdev/`）
- Quality Gate
- 実行結果契約
- 副作用の許可、禁止境界

### harness 側（実行制御）

実行エージェント選定、起動方法、実行制御パラメータは harness の責務として配置する。エージェント名、モデル名、agent 起動の timeout 値・再試行回数・起動 API 等の harness 固有の実行制御（REQ-029-007）は引き続き配布物が固定しない委譲領域である。配布スキルの本文（SKILL.md・`references/`）には、並列数上限・起動間隔・ポーリング秒数・リトライ回数・timeout 等の実行制御パラメータを数値として記載しない。外部システム（GitHub API 等）への決定的な待機・再試行は ADF 側のコードが担う。ADF が契約として所有する論理的な実行制御（stage 3 の共有 active Issue task 数の上限等、DEC-075）は値を当該 command Design が所有し、投入制御の Script が強制する。

- プロジェクトルート `AGENTS.md`: harness 選定、エージェント型指定
- 各 skill の `references/<topic>.md`: skill 固有の起動方法のノート（エージェント型名、起動方法）。実行制御パラメータの数値は置かない
- 各 skill の `scripts/` と Custom Tool（`agentdev-gh`）のコード: 外部システムへの決定的な待機・再試行（GitHub API の一時的失敗への上限付き再試行、mergeable 状態のポーリング等）。間隔・回数の値は当該操作の Design が所有し、コードの入力または既定値が強制する。配布スキルの本文は呼出しのみを持つ

上記のうち harness 固有の実行制御は、「harness execution mechanism」（agent 起動、background task、並列実行、context 管理）として ADF 規範所有対象外である（REQ-011-018）。
本 Design は harness execution mechanism の境界宣言のみを所有し、起動 API、timeout 等の具体は各 skill の `references/` へ集約し、決定的な待機・再試行は各 skill の `scripts/` または Custom Tool のコードへ集約する。
external execution boundary（外部バックエンド接続）は REQ-011 が正規所有する（REQ-011-017）。

並列可否、処理単位間の依存関係、合流条件は ADF が判定し、並列起動は実行基盤が担う（DEC-073、DEC-039）。
REQ-011-018 の「並列実行」は並列起動機構を指し、並列の可否・依存・合流の判定は ADF 側実行判断（REQ-011-019）が所有する。
実際に起動するエージェント数、起動 API、実行基盤固有の並列化手段を ADF の正規契約へ固定しない。

## 実行結果契約

case-run、case-auto の実行結果契約は次の4状態を区別する。

- `completed-pr`: 実装完了、PR 作成済み
- `blocked`: 回答可能な blocker に遭遇
- `failed`: 実装試行後の領域レベル失敗
- `delegation-unavailable`: 実行インフラ起動不能

`failed` と `delegation-unavailable` は異なる回復アクションを要する独立の結果状態として扱う。
結果状態の遷移機械、委譲契約、ラベル構造の詳細は `docs/designs/workflows/delegation-contracts.md` を正規所有者とし、本 Design は境界宣言へ縮約する。

## case-auto の orchestration stage と bg task 管理

case-auto の orchestration stage（stage 1 case-open・stage 2 case-ready・stage 4 case-close は stage 内最大並列、stage 3 case-run は並列実行。各 stage は stage 内最大並列・stage 間全対象収束で進行、REQ-034-025）、stage 3 の固定並列数、bg task の状態管理、破棄検知時の状態別回復（commit 済み PR 未作成、未コミット変更残存の区別）は AgentDevFlow 側の業務ワークフロー契約として所有する。
これらは後続工程が依存する安全境界と回復契約であり、配布物で共有する。

bg task API、実行エージェント選定、実行担当サブエージェント内部の推論、context 管理、再試行、heartbeat、エラー解析は harness 側の所有とする（harness execution mechanism、ADF 規範所有対象外、REQ-011-018）。
共有状態への書き込み（main push、capture、commit、同一 Epic Issue 本文等）は競合部分のみを局所的に直列化する AgentDevFlow 側の契約（REQ-034-026）とし、bg task API 経由の実行制御は harness 側の責務として維持する。

工程別の所有対象、非所有対象の所有権は `docs/designs/workflows/delegation-contracts.md`（references/case-execution-terms.md）「case 実行責務の 4 用語と委譲」が正規所有者とする。

## 参照実装

`agentdev-workflow-case-run` skill が本モデルの参照実装である。

- `SKILL.md`: 業務ワークフロー契約（result 4状態契約、test-fix ループ、worktree 隔離、Findings 配置等）
- `references/`: 起動方法など harness 固有のノート（実行制御パラメータの数値は持たない。ファイル構成は SKILL.md の条件分岐表が正）

`agentdev-workflow-req-define` も同じ分離モデルに従い、アーキテクチャ助言の相談の契約を `SKILL.md` に、起動方法の詳細を `references/architecture-review-delegation.md` に置く。

## v4 Harness/Backend adapter 境界への接続

本 Design が定める配布物の harness 非依存性と実行結果契約は、v4 において Harness/Backend adapter 境界（ADF v4 実装責務境界 Design「Harness / Backend adapter 境界」節・DEC-073）の下で維持される。

OpenCode を first-class reference harness と位置づける。他 harness へのアダプターは必要になった時点で追加し、未使用の Harness/Backend adapter を先回りして実装しない。Senpi（OmO Native v5）接続はこの契機に従って追加された最初の追加ホスト接続であり、共通原本とホスト別接続領域の分離（src/common/、src/opencode/、src/senpi/）として具現化する。配備形態（原本配置・投影モデル）の原本は Decision「ADF 共通原本とホスト接続領域の分離」およびマルチホスト原本モデル Design が所有し、責務境界（semantic contract と実行機構の分離）と adapter 追加契機は DEC-073 が所有する。

Custom Tool（`agentdev-gh`）とガードはこの境界の OpenCode 側実装例である。共通処理は共通原本に、OpenCode への登録・配線は `src/opencode/` に置く。Senpi 側の接続も配布物の harness 非依存原則に従う。

定義の所有は responsibility-boundaries と DEC-073 にあり、本節は参照にとどまる。既存節は不変とする。

## 適用基準

配布物から harness 固有の記述を分離する基準を次に示す。

| 配布物側に残す | harness 側へ分離 |
|---|---|
| サブエージェントへの委譲ステップ（業務ワークフロー契約） | サブエージェントの具体名、起動方法 |
| result 契約、ラベル構造、分類権限 | agent 起動の timeout、harness の並列度制限、agent 起動の再試行等の harness 固有の実行制御パラメータ（外部システムへの決定的な待機・再試行と、ADF が契約として所有する論理的な上限は含まない） |
| 進行条件、停止条件、永続成果物、QG | harness 起動失敗の解析、救済手順 |

## 配布 docs の制約

配布 docs（REQ/Decision/Design/guides/README）は runtime workspace ディレクトリ（`.sisyphus/` 等）の管理を扱わず、業務ワークフロー契約のみを記述する。
runtime workspace 管理は harness 側の責務とする。

## 具象参照抽象化

配布物からプロジェクト固有要素を除去する方針を定める。
本 Design は方針のみを所有し、除去対象パターン、検出ルール、baseline の具体的な一覧は [references/concrete-abstraction.md](references/concrete-abstraction.md) へ集約する。

除去対象の核心は、配布物本文にプロジェクト固有識別子（REQ-ID、ADR-ID、IR-ID 形式）と消費プロジェクトの文書ディレクトリ内部パス（`docs/designs/**`、`docs/guides/**` 等）を残置しないことである。
識別子、パスを除去した後のトレーサビリティは git 履歴と原本側 docs/ で担保し、配布物には残置しない。

## ToDo と compaction 復元

AgentDevFlow 配布契約は STEP 識別子と永続情報から再開点を決定できる契約を所有する（DEC-011）。
ToDo の使用・compaction 検出・current STEP 選択の実処理は harness 固有機能とする。
AgentDevFlow 配布command / Workflow Skill / Design は ToDo を必須機構として規定しない
（DEC-001 context管理harness委譲、REQ-029-007 harness固有詳細禁止）。

## 関連

- DEC-001（AgentDevFlow 憲章）: 決定2（ADF が所有しない領域）が本 Design の原本原則。
- DEC-049: 共通原本と投影を分け、実行基盤への依存を投影境界に置く。
- REQ-002（配布成果物の責務境界）: 配布成果物側の正規所有者。本 Design は交叉参照として所有内容を重複しない。
- v2:ADR-0136（配布物の harness 実行制御分離）: 吸収元。決定本質は charter 決定2 に先駆的適用として含まれる。
- v2:REQ-0162（配布物の harness 実行制御分離）: 吸収元。原則の SSoT と各要件行（4状態結果契約、配布 docs 制約、ADF 可観測タイムスタンプ境界、ID 除去、パス除去）を本 Design および REQ-002 へ統合した。
- v2:ADR-0114（case-run 実行責務の外部実行バックエンド委譲）: 吸収元。harness 選定領域に降格された実行制御側の知見を取り込み、result 4状態契約の前身である委譲モデルを本 Design の前段として位置づける。
- `docs/designs/workflows/delegation-contracts.md`: 委譲契約詳細（delegation envelope、委譲種別、adversarial-review 接続）の正規所有者。result 4 状態は lifecycle-state-machine、authority・副作用は runtime-execution-model、case 実行責務の 4 用語の所有権は同 Design references/case-execution-terms.md「case 実行責務の 4 用語と委譲」節が正である。
