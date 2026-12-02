# STEP-4/5/6: 停止条件検出・adversarial-review 由来の停止伝播・bounded parent decision resolution（stop-and-decision-resolution）

> 本 reference は `agentdev-workflow-case-auto` SKILL.md の制御平面（STEP 一覧）STEP-4, STEP-5, STEP-6 詳細である。
> 停止条件検出（11項目）・停止理由分類（10分類。値域・定義・対応の正は case-auto command Design「停止理由分類」節）、adversarial-review 由来の停止伝播、bounded parent decision resolution（限定的親判断解決）を提供する。

## 目次

- STEP-4: 停止条件検出・停止理由分類
- 分離先 reference
  - [adversarial-stop-propagation.md](adversarial-stop-propagation.md): STEP-5: adversarial-review 由来の停止伝播
  - [parent-decision-resolution.md](parent-decision-resolution.md): STEP-6: bounded parent decision resolution

## STEP-4: 停止条件検出・停止理由分類

### Purpose

11項目の停止条件を検出し、停止理由を分類（10分類）で報告して再開可能な次コマンドを提示する。

### Input Resolution

1. SSoT 再構成: 各工程の結果、Issue/PR 状態、`case_auto_started_at` と L1 工程別タイムスタンプ
2. identifier 保持: Issue番号、PR番号、OU ID
3. 最小 scalar: 停止時刻、経過時間
4. runtime artifact: なし

### Preconditions

- STEP-3 で各工程の結果を受領

### Procedure

#### 停止条件（11項目）

以下のいずれかを検出した場合、実行を停止し停止理由・現在地点・再開入口（Root Case 指定の次コマンド）を報告する。

1. req-define 合意要件からの逸脱
2. 要件未合意の scope 拡大
3. repo 外実体変更の必要性
4. DB migration 実行の必要性
5. deploy/apply の必要性
6. 認証・秘密・権限変更の必要性
7. CI/test/lint 失敗が self-healing 不能
8. コンフリクト解消モデル Level 1〜3 全てを試行しても解消不能なコンフリクト（Level 2 インライン case-run 再実行を上限回数 2回試行しても解消しない場合、機械的競合 Level 1 で自動解決可能は停止条件外、remote hash 不一致は停止条件）
9. 作成元不明 branch / user-owned branch / 他作業 branch の削除検出
10. 未コミット変更の帰属不明
11. command 契約・実装不整合（execution_unit へ分割可能にも関わらず case-open が単一 Epic 子 Issue 上限により停止した場合を含む）

#### 停止時タイミング情報の追記

停止報告に `case_auto_started_at`、停止時刻（JST、人間が読みやすい形式）、経過時間、STEP-3 で記録した工程別タイムスタンプ内訳（停止時点までの工程分）を含める。

#### 停止時集約報告との接続

本 STEP は停止判定と停止理由分類のみを担い、完了済み / 進行中 / 未実行 / 観測不能の集約と再開に必要な次コマンドの報告構造の生成は STEP-8 の取りまとめ経路が実行する（二重実装しない。様式と生成経路は STEP-8 reference「停止時集約報告（取りまとめ経路）」節）。本 STEP の停止理由分類（10分類）と resume 契約は本節の追記によって変更されず、分類値は STEP-8 停止報告へそのまま透過する。集約対象は durable state（対象別・stage 別観測証跡、Issue/PR 状態）から再構成した現行観測であり、判定時点で観測不能な対象は進行中と断定せず観測不能として報告する。

#### 停止理由分類（10分類）

停止条件を次の分類（10分類）で報告する（HITL 境界の変更ではなく、再開コマンド選択とユーザー通知の精度向上が目的）。

| 分類 | 対応停止条件 |
|---|---|
| req-define 合意要件からの逸脱 | (1) |
| command 契約・実装不整合 | (11) |
| 要件未合意のスコープ拡大 | (2) |
| repo 外実体変更 | (3)(4)(5)(6) |
| CI/test/lint 失敗 | (7)(8) |
| branch 削除検出 | (9) |
| 未コミット変更の帰属不明 | (10) |
| 上位合意矛盾 | —（STEP-6 経由。bounded parent decision resolution で自律解決できない場合に限る） |
| 新規ユーザー判断事項 | —（STEP-6 経由。再開入口は Root Case 指定の req-define） |
| 並列起動不能（実行環境由来） | —（独立停止事由。当該 stage の背景起動が1件も成立しない場合。停止報告には起動試行履歴を含める。delegation-unavailable との弁別基準は case-auto Design「委譲起動不能時の扱い」節を参照） |

execution_unit 分割可能性があるにも関わらず case-open が停止した場合、「req-define 合意要件からの逸脱」ではなく「command 契約・実装不整合」として報告する（case-open の契約・実装不整合であり要件doc 側の問題ではない）。
分類の値域・定義・対応（実行結果状態、利用者判断の要否、再開入口）の正は case-auto command Design「停止理由分類」節であり、本節は分類値の列挙と対応停止条件の対応づけ（検出・分類適用手順）を所有する。

infra-transient（ツール基盤故障）は停止種別であり本表の分類一覧の値ではない。Case 失敗（blocked / failed）と区別して報告し、判定条件と回復経路の正は case-auto command Design「infra-transient（ツール基盤故障）停止分類」節である。
user-decision-required（adversarial-review 由来）は停止伝播に付随する報告分類であり本表の分類一覧の値ではない（STEP-5 で扱う。位置づけの正は case-auto command Design「user-decision-required の位置づけ」節）。

#### 義務投影不完全・検証不能申告の停止伝播

子 Issue からの義務投影不完全・検証不能の申告は停止伝播として扱い、完了伝播を阻止する。必須条件の未達・未証明を Gate 全体の warn 等で通過させない。

- **受領**: 子 Issue の実行結果（result 4状態に付随する申告区分〔義務投影不完全 / 検証不能〕）または実行構成表・Case Issue 工程記録から申告を検出する
- **完了伝播の阻止**: 申告子の完了処理（Issue クローズ、実行構成表 completed 反映）を行わない。申告子は `canCompleteChild` が完了を拒否し、依存先である子の `isDependencySatisfied` の blocker として後続子 Issue の投入も阻止する。受入評価の結果が未提供の子（acceptance-missing）と受入評価が拒否している子も同じ経路で完了伝播・投入を阻止する（判定関数は `agentdev-workflow-case-auto` スキル配下の実行コード `scripts/src/wave-gate.ts`。stage 3 runtime 制御契約参照）
- **停止報告への反映**: 申告区分、対象子 Issue、再開条件（投影不完全の解消または検証方法の確定）を停止報告に含める。停止理由分類は既存分類（該当する場合は「req-define 合意要件からの逸脱」「command 契約・実装不整合」等）へ対応づけ、新規の分類を追加しない
- **他対象への影響**: 申告子だけを停止伝播の対象とし、影響しない他対象の進行を一律停止しない（部分停止、STEP-3 Wave 反復制御）。影響しない証拠・判定の一律破棄・一律再実行も行わない

### Result

- 停止判定（11項目のいずれか）
- 停止理由分類（10分類のいずれか）
- 義務投影不完全・検証不能申告の受領状態と停止伝播の実施結果（申告子の完了伝播阻止、依存先とする後続子 Issue の投入阻止）
- 停止時タイミング情報
- 停止時集約報告の生成入力（durable state から再構成した現行観測。集約と次コマンド報告の生成は STEP-8 取りまとめ経路が実行する）

### Evidence

- 検出した停止条件と根拠、停止理由分類、停止時タイミング情報（開始時刻、停止時刻、経過時間、工程別内訳）

### Completion Verification

- 停止条件非該当時は正規の永続状態への確定と引き継ぎ報告の後にセッションを終了し、次工程を新しいセッションで進めていること。該当時は停止理由・現在地点・再開入口（Root Case 指定の次コマンド）が報告されていること

### Resume-Idempotency

- 停止判定は各工程の durable state からの評価であり副作用を持たない。再開時は停止報告の再開ポイントから再構成する

## STEP-5: adversarial-review 由来の停止伝播

詳細は [adversarial-stop-propagation.md](adversarial-stop-propagation.md) を参照。

## STEP-6: bounded parent decision resolution

詳細は [parent-decision-resolution.md](parent-decision-resolution.md) を参照。

## resume point

- 停止条件検出結果（11項目のいずれか該当・非該当）
- 停止理由分類（10分類のいずれか）
- adversarial-review 由来の user-decision-required 受領状態、decision_context、resume point
- bounded parent decision resolution 判定結果（自律解決/作業仮定/上位合意矛盾/新規ユーザー判断）
- 判断変更時の受領確認状態（記録コメント・影響対象の処置判断・最新条件の引き渡し・適用方針報告の確認）

## 関連 STEP

- 前: STEP-3（input-resolution-and-orchestration）
- 次: STEP-8（conflict-resolution-and-reporting、停止報告時）

## 関連 Capability Skill

- `agentdev-workflow-orchestration`: capture 境界、bg task 破棄検知時の回復
- `agentdev-adversarial-review`: 停止伝播のみ受領（case-auto は直接起動しない）、再 review 条件・停止条件の正
- `agentdev-project-extensions`: case-auto command Design extension 経由（停止伝播契約、bounded parent decision resolution）

## 関連ガードレール（command 側で宣言、本 reference は詳細実装）

- ガードレール（子 task bg task 破棄検知時の回復で、未コミット変更の帰属が確認できない場合に強制 commit を行わない、整合確認できない場合は当該子 task を `blocked` とし「未コミット変更の帰属不明」（停止条件 (10)）として報告）
