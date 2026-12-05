# STEP-7/8: コンフリクト解消 Level 2/3・完了報告（conflict-resolution-and-reporting）

> 本 reference は `agentdev-workflow-case-auto` SKILL.md の制御平面（STEP 一覧）STEP-7, STEP-8 詳細である。
> コンフリクト解消 Level 2/3（インライン case-run 再実行、オーケストレーション級判断）と完了報告（L1 タイムスタンプ、4次元集約、OU処理ループ、停止時集約報告、取りまとめ経路〔反映・読み戻し確認・引き渡し・未反映回復〕）を提供する。

## STEP-7: コンフリクト解消 Level 2/3

### Purpose

case-close からエスカレーションされた PR マージコンフリクトを Level 2（インライン case-run 再実行）と Level 3（オーケストレーション級判断）で解消する。

### Input Resolution

1. SSoT 再構成: 両 PR の diff、コンフリクト箇所、マージ順序候補
2. identifier 保持: PR番号群、Issue番号群
3. 最小 scalar: Level 2 再実行回数（最大2回、元の並列実行を含む計3回）
4. runtime artifact: なし

### Preconditions

- PR マージコンフリクト発生時（case-close から Level 1 失敗エスカレーション受領時）

### Procedure

PR マージコンフリクト発生時は、以下3レベルのエスカレーションで解消を図る。
各レベルを試行しても解消できない場合のみ次のレベルへ進む。
**機械的競合（rebase で自動解決可能）は停止条件に含まず**、Level 1 で case-close が解消する（Level 1 は case-close の責務、本 STEP では Level 2/3 の case-auto 責務を定義する）。

| Level | 担当 | 手順 | 失敗時 |
|---|---|---|---|
| Level 1 | case-close | `git rebase` による機械的解消、自動解決時は再マージ | case-auto へエスカレーション |
| Level 2 | case-auto | 両PR の diff を読み取りコンフリクト箇所を特定しコンフリクト文脈を付けてインライン case-run を再実行、最大2回（元の並列実行を含む計3回の case-run 実行） | Level 3 へ |
| Level 3 | case-auto | マージ順序変更、blocked 単位の隔離 | 停止（STEP-4 停止条件 (8)） |

Level 2 コンフリクト文脈付きインライン case-run 再実行、Level 3 オーケストレーション級判断、発生元非依存、停止条件の段階化の詳細は `agentdev-workflow-case-run` の公開知識節「case-run オーケストレーション知識」を参照。

### Result

- コンフリクト解消（Level 2 または 3 で解消時）→ STEP-3 へ戻り再マージ
- 解消不能時（Level 3 失敗）→ STEP-4 停止経路（停止条件 (8)）

### Evidence

- Level 別の試行記録（再実行回数、マージ順序変更、blocked 隔離）、解消/停止の判定結果

### Completion Verification

- 各レベルを試行しても解消できない場合のみ次レベルへ進んでいること。機械的競合を停止条件に含めていないこと

### Resume-Idempotency

- Level 2 再実行は回数上限（最大2回）を durable に数え、上限到達時は Level 3 へ遷移する。解消済みコンフリクトの再処理は行わない

## STEP-8: 完了報告

詳細は [completion-report-procedure.md](completion-report-procedure.md)・[completion-report-details.md](completion-report-details.md) を参照。

## resume point

- コンフリクト解消状態（Level 1/2/3 の進行、解消/停止）
- 完了報告出力状態
- L1 タイムスタンプ内訳、4次元集約結果

## 関連 STEP

- 前: STEP-3（input-resolution-and-orchestration）、STEP-4（stop-and-decision-resolution）、STEP-6（bounded parent decision resolution 上位合意矛盾/新規ユーザー判断時）
- 次: なし（workflow 終了、または OU処理ループで STEP-3 へ戻る）

## 関連 Capability Skill

- `agentdev-workflow-case-run`: コンフリクト解消 Level 2/3 詳細、オーケストレーション級判断、停止条件の段階化、bg task 破棄検知時の回復
- `agentdev-workflow-case-run` の公開知識節「実行担当委譲契約（外部実行アダプター）」: Level 2 インライン case-run 再実行時の委譲契約
- `agentdev-git-worktree`: コンフリクト解消 rebase パス補助、並列実行安全ステージング
- `agentdev-epic-tracker`: Epic Issue 本文実行構成表（読取のみ、Epic テーブル単一書き手制約）

## 関連ガードレール（command 側で宣言、本 reference は詳細実装）

- 不変条件（成果物本文 verbatim、判定結果・調査過程・中間ログ・読解メモは要約）
- ガードレール（case-auto は独自の操作単位ステータス追跡を持たない、Epic Issue 本文書き込みは case-close 単一書き手、case-auto は読取のみ）
- 不変条件（委譲工程の完了結果のみを親コンテキストに保持）
