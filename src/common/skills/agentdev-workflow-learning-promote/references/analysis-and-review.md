# STEP 詳細: 入力読込・正規化 / 評価 / 判定 / review（learning-promote）

> 本 reference は `agentdev-workflow-learning-promote` SKILL.md の制御平面（STEP 一覧）STEP-1〜STEP-4 詳細である。
> SKILL.md は control plane として STEP 遷移を管理し、本 reference は各 STEP の実行詳細を提供する。

## 目次

- STEP-1: 入力読込・正規化
- STEP-2: 評価（分類・意味評価・evaluation-report）
- STEP-3: 判定（廃棄判定・既存対策確認）
- STEP-4: review（adversarial-review）

## STEP-1: 入力読込・正規化

### Purpose

inbox.md の学びエントリを読み込み、13フィールド schema へ正規化する。
deferred.md はインデックススキャン → 候補エントリ本文読込の2フェーズで読み込む。

### Input Resolution

- `.agentdev/backlog/learning/inbox/`（必須。durable state 最優先）
- `.agentdev/backlog/learning/deferred/`（任意。不存在は空として扱う）
- 正規化ルール、entry schema は `agentdev-learning-pipeline` の公開操作契約に従う

### Preconditions

- learning-promote command が起動されている
- inbox.md が存在する（不存在時はエラー終了。「先に `agentdev-learning-capture` skill で学びを追加してください」）

### Procedure

1. inbox.md を読み込む。ファイルなしの場合はエラー終了する
2. `---` 区切りエントリをカウントする。0件の場合は「分析対象の学びがありません」と終了する
3. deferred.md をインデックススキャンする（存在すれば。不存在は空として扱う）。
grep により `^## ` 見出し行とタグ行を抽出し、{見出し, タグ, 位置} の候補一覧を構成する。
分離インデックスファイルは作らず、毎回現ファイルから計算する（grep on read）
4. 各 inbox エントリについて候補一覧から候補を選択し、候補エントリ本文を読み込む。
候補選択は過剰包含（recall 向上フィルタ）とし、次のいずれかで候補に加える: a) タグ1つでも一致、b) 見出しトークンが問題事象の固有名詞と一致、c) 常に直近20エントリ。
候補選択は duplicate 判定そのものを行わず、判定は候補エントリ本文読込後の突合で行う。
全面読みは既定経路から除外し、次の3類型の inbox エントリは deferred.md 全面読みへフォールバックする: 候補0件の inbox エントリ、タグ・見出しトークンのいずれでもマッチせず候補に上がらない inbox エントリ、候補本文読込後も判定が曖昧な inbox エントリ。
schema 正規化の対象区分は inbox.md が全面読込・正規化、deferred.md が候補本文のみ解析対象である（解析時のみ。元ファイルは不変）

### Result

- 正規化済みエントリ群、deferred.md の候補一覧と候補エントリ本文

### Evidence

- inbox.md のエントリ数、インデックススキャンによる候補数と候補本文読込分量、正規化の適用結果

### Completion Verification

- inbox.md の全エントリが読み込まれ、正規化済みであること
- deferred.md は候補選択と候補エントリ本文読込が完了していること（3類型フォールバック対象を除く）

### Resume-Idempotency

- inbox.md / deferred.md 実ファイルからインデックススキャン・候補選択・読込・正規化を再構築できる。元ファイルを変更しないため再実行に副作用がない

## STEP-2: 評価（分類・意味評価・evaluation-report）

### Purpose

正規化済みエントリを問題クラスへ分類し、意味評価（評価根拠の意味記述）を行い、evaluation-report.md を生成・更新する。

### Input Resolution

- STEP-1 の正規化済みエントリ群（中断時は inbox.md 実ファイルから STEP-1 を再構築して導出する）
- 問題クラス分類基準、意味評価の方針、evaluation-report schema は `agentdev-learning-pipeline` の公開操作契約に従う

### Preconditions

- STEP-1 完了（正規化済みエントリ確定）

### Procedure

1. 問題クラス分類を行う（根本原因 + 再発条件 + 予防策が同じ単位。単独のエントリも1つの問題クラスとして評価対象とする）
2. 多軸評価を行う（固定軸・点数採点を設けず、評価観点を対象に応じて動的に選択し、評価根拠を意味記述する。単一の重要観測も評価対象とする）
3. 禁止条件フィルタリングゲートを適用する（Decision 候補除外。`agentdev-decision-file-manager` の除外基準を必須適用）
4. evaluation-report.md を生成・更新する（毎回上書き。履歴蓄積しない）

### Result

- 問題クラス分類、多軸評価の評価根拠、evaluation-report.md

### Evidence

- evaluation-report.md（生成・更新済み）

### Completion Verification

- 全エントリが問題クラスへ分類され、評価根拠が意味記述されていること
- evaluation-report.md に評価根拠が反映されていること

### Resume-Idempotency

- evaluation-report.md は毎回上書きされるため、再実行は冪等である。 inbox.md 実ファイルから評価を再構築できる

## STEP-3: 判定（廃棄判定・既存対策確認）

### Purpose

各問題クラスの処分区分（7カテゴリ + duplicate）を判定し、既存対策と照合し、昇華可能性を評価する。

### Input Resolution

- STEP-2 の evaluation-report.md（durable state。実ファイルから再取得する）
- STEP-1 で構成した deferred.md の候補一覧と候補エントリ本文（中断時は deferred.md 実ファイルから STEP-1 を再構築して導出する）
- 処分区分、既存対策照合、prune 方針の判定基準は `agentdev-learning-pipeline` の公開操作契約に従う

### Preconditions

- evaluation-report.md が生成・更新済みであること

### Procedure

1. 廃棄判定（7カテゴリ + duplicate）を行う。
deferred.md 既存エントリとの突合は、STEP-1 で選択した候補エントリ本文に対して行う。
全面読みは既定経路から除外されており、STEP-1 の3類型フォールバック（候補0件・候補に上がらないエントリ・判定曖昧）の inbox エントリのみ deferred.md 全面読みの対象となる
2. 昇華可能性評価を行う。
多軸評価の評価根拠、禁止条件フィルタリングゲート、既存対策照合を基に昇華可否を判定する。
無条件の自動REQ化は禁止する。
既存対策照合は、STEP-1 と同じ deferred.md 候補集合（候補エントリ本文）に対して行う
3. 既存対策確認を行い、既存事実の整備状況を確定する（実現先の選択は行わない）
4. **deferred エントリの反映先実在性確認**: deferred 候補エントリの `想定反映先`（skill 名、docs パス等の反映先候補）について、実在性を実測（grep・ファイル存在確認等）で確認する。実測コマンドと結果を判定根拠として記録し、推定で消滅と判定しない。反映先が消滅している場合は、現行の恒久所有先・現行配布物への現行化、または廃棄判定（prune）のいずれかへ処理する
5. 昇華不能な知見（deferred 判定、情報が断片的、出現回数が少ない等）は deferred.md の living pool で維持する対象として確定する

### Result

- 処分区分判定結果、既存対策照合結果、昇華可能性評価

### Evidence

- 判定結果（promote/defer/reject/duplicate 候補と根拠）

### Completion Verification

- 全問題クラスに処分区分が付与されていること
- 既存対策との照合結果が記録されていること

### Resume-Idempotency

- 判定は evaluation-report.md と inbox.md / deferred.md 実ファイルから再構築できる。不可逆処理を含まないため再実行に副作用がない


STEP-4 review（adversarial-review）の詳細は references/step4-review.md を参照する。STEP-4 の実施は STEP-1〜3 の結果を入力とする。
