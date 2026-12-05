# STEP-1/2/3: 入力解決・工程分岐・orchestration 実行（input-resolution-and-orchestration）

> 本 reference は `agentdev-workflow-case-auto` SKILL.md の制御平面（STEP 一覧）STEP-1, STEP-2, STEP-3 詳細である。
> 入力解決、工程分岐、orchestration 実行（stage モデル、クリーンアップ検証ゲート、Wave 反復、bg task 管理）を提供する。

## 目次

- 分離先 reference
  - [input-resolution-and-branch.md](input-resolution-and-branch.md): STEP-1: 入力解決・開始時刻記録、STEP-2: 工程分岐（継続工程確定）
  - [step3-orchestration-1.md](step3-orchestration-1.md): STEP-3: orchestration 実行（その1）
  - [step3-orchestration-2.md](step3-orchestration-2.md): STEP-3: orchestration 実行（その2）
  - [step3-orchestration-3.md](step3-orchestration-3.md): STEP-3: orchestration 実行（その3）
  - [step3-orchestration-4.md](step3-orchestration-4.md): STEP-3: orchestration 実行（その4）

## STEP-1: 入力解決・開始時刻記録

詳細は [input-resolution-and-branch.md](input-resolution-and-branch.md) を参照（STEP-1、STEP-2）。

## STEP-3: orchestration 実行

詳細は [step3-orchestration-1.md](step3-orchestration-1.md)・[step3-orchestration-2.md](step3-orchestration-2.md)・[step3-orchestration-3.md](step3-orchestration-3.md)・[step3-orchestration-4.md](step3-orchestration-4.md) を参照。

## resume point

- `case_auto_started_at`、入力モード、工程順序
- 各工程の起動結果（Issue/PR番号）、RU パス、capture 対象情報
- L1 工程別タイムスタンプ、orchestration stage 別結果、対象別・stage 別の開始/完了観測証跡（対象識別子付きタイムスタンプまたは等価の bg task ID・Issue status 遷移記録）、修復完了の確認から再委託の起動までの境界記録（修復確認済み対象の再委託）
- 起動時対象集合の安定識別子（ローカル一時実行状態。draft / RU 削除後も対象集合を同一集合として識別し、削除だけを理由に対象を消失させない）
- bg task 状態、結果状態4次元

## 関連 STEP

- 前: なし（workflow 開始）
- 次: STEP-4（stop-and-decision-resolution、停止条件検出時）、STEP-8（conflict-resolution-and-reporting、完了時）

## 関連 Capability Skill

- `agentdev-workflow-case-run`: orchestration 詳細プロトコル、bg task 破棄検知・状態別回復、Subagent 委譲プロトコル、capture 境界
- `agentdev-workflow-case-run` の公開知識節「実行担当委譲契約（外部実行アダプター）」: case-run 委譲契約（インライン実行時）
- `agentdev-git-worktree`: 並列実行安全ステージングプロシージャ
- `agentdev-epic-tracker`: Epic Issue 本文実行構成表の読取、および Case Issue 工程記録の取りまとめによる記録契機別の実行構成表状態反映の書き込み（per-Epic 排他制御・局所直列化の下で closing 書き込み〔case-close〕と直列化。詳細は同スキル references/epic-reflect-coordination.md）
- Custom Tool `agentdev_gh`: GitHub Issue/PR/comment/merge/close I/O
- `agentdev-project-extensions`: project extension 読込

## 関連ガードレール（command 側で宣言、本 reference は詳細実装）

- 不変条件（GitHub Issue/PR/comment/merge/close は自走対象）
- 不変条件（委譲工程は各コマンド委譲契約に従い起動、case-run はインライン実行、委譲起動不能時は `delegation-unavailable` として報告）
- 不変条件（工程固有の詳細手順と case-auto 定義が矛盾する場合、工程固有処理は既存コマンド定義を優先）
- 不変条件（case-auto は Issue 階層決定ロジックを持たない、複数 REQ doc または scale:large の場合は case-open のルールに委譲）
- 不変条件（case-open / case-ready から後工程への状態引き継ぎ時、複数 REQ doc の保存結果をフィルタリングまたは再評価しない）
- 不変条件（Epic Wave 実行時、Wave 反復制御、依存充足済みの子Issue 選択、stage 3 共有 active Issue task 枠（上限 5）による空き枠補充・状態管理・再開時二重起動防止・依存充足ゲート単独条件のスロット型キュー投入（Wave 収束前提の撤廃）・委譲前重複実行時検出 を直接担当、case-run(#epic) への委譲は行わない（legacy 経路は廃止済み）、各子Issue ごとにインライン case-run、Wave 境界のクローズは case-close(#epic) に委譲）
- ガードレール（case-auto は独自の操作単位ステータス追跡を持たない、Epic Issue の実行構成表を使用、Epic Issue 本文の書き込みは case-close 単一書き手、case-auto は読み取るのみ）
- 不変条件（case-auto は操作単位キューの管理・制御のみを担い、OU 本文の抽出・変換・REQ 操作解釈を行わない）
- 不変条件（case-auto は orchestration pre-reader として case-open 前のみ req_draft を読み込み、case-ready 成功後は invalid post-case reader として req_draft を読まない、case-ready 成功後の停止・再開・完了処理は Issue と Epic だけで成立、クリーンアップ検証ゲートは stage 2（case-ready）の対象群収束後・stage 3 開始前に実行し評価対象を stage 2 を正常完了した対象に限定、独自の OU 状態管理を持たない）
- 不変条件（OU 間依存は queue dependency として扱い、依存関係があるだけでは Epic Issue 化しない）
- 不変条件（case-auto は Epic Issue 化の判定に関与しない、case-open の判定結果に従う）
- 不変条件（各工程の起動は工程別契約に従い、inputs に指定された情報のみを渡し、output_contract に指定された結果のみを受領）
- 不変条件（委譲工程の完了結果のみを親コンテキストに保持し、委譲工程内部の調査過程・中間ログ・読解メモを親コンテキストに累積しない。case-run インライン実行時のコンテキスト管理は harness 実行機構に属する、責務分界は harness 分離モデル Design 参照）
- 不変条件（case-auto の所有対象の限定。harness 実行機構との責務分界は harness 分離モデル Design 参照）
- 不変条件（subagent 委譲時の category 選定、事務的手続きには `unspecified-high` を推奨、`writing` category は執筆作業のみに限定）
- 不変条件（全ての subagent 委譲 prompt に MUST NOT DO セクションを必須、スコープ外作業を明示列挙）
- 不変条件（委譲 prompt に cleanup 権限〔draft・RU の削除権限等〕や工程の責務範囲に関する記述を含める場合、生成時に当該権限記述を対象工程の現行契約（draft・RU の削除は case-ready が所有する等、case-open / case-ready 実行契約）と突合し、旧契約に基づく文言を含んだまま委譲しない。突合は委譲 prompt 生成側（case-auto orchestration）の責務である）
- 不変条件（case-auto は orchestration stage 3 だけで case-run を並列起動し、stage 1・2・4 では case-run を並列起動しない。並列実行は必須であり、並列起動が当該 stage の起動可能対象集合に対して1件も成立しない場合は停止理由「並列起動不能」と再開可能性を報告して停止する）
