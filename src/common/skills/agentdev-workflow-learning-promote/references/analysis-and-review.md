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
3. 禁止条件フィルタリングゲートを適用する（Decision 候補除外。`agentdev-decision-guidelines` の除外基準を必須適用）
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

## STEP-4: review（adversarial-review）

### Purpose

evaluation-report.md を adversarial-review で検証し、accepted finding を判定対象へ反映する。
発動条件判定と review 呼出を分離して実施する。

### Input Resolution

- STEP-2 / STEP-3 の結果が反映された evaluation-report.md（durable state）
- learning-promote の候補判断、呼出タイミング、evaluation-report 戻しループの実行詳細は `agentdev-learning-pipeline` の公開操作契約に従う
- 共通 caller integration 契約の正規所有者は共通配布 Skill `agentdev-adversarial-review` である

### Preconditions

- evaluation-report.md が STEP-2 で生成・更新済みであり、STEP-3（廃棄判定）と既存対策確認の結果が反映されていること
- 挿入境界、発動条件の正は learning-promote command Design の adversarial-review 挿入境界節である

### Procedure

1. **発動条件判定**: 次のいずれも満たす場合に発動する（default-on）。
evaluation-report.md 反映済み、skip 条件非該当。
skip 条件は inbox.md エントリが1件のみで既存対策との重複が確実（新規性なし、廃棄判定確定）、または inbox.md 空。
skip 判断のためだけの新規 HITL、承認点は追加しない
2. **ユーザー明示指示時**: ユーザーが review の実施を明示的に指示した場合は通常のユーザー指示としてその場で実行する（専用の検出・フラグ・保存・伝播・skip 条件の専用上書き処理を持たない）。ただし evaluation-report.md 反映済みは引き続き必須とする
3. **review 呼出**: 発動と判定された場合のみ `agentdev-adversarial-review` を起動する。
review 対象は evaluation-report.md のみとする（正規化結果、問題クラス分類、多軸評価の評価根拠、廃棄判定、既存対策照合結果）。
inbox → deferred 移動、prune、commit/push 等の不可逆処理は未実行であることを確認する
4. **accepted finding 反映**: 本 workflow が責任を持って判定対象へ反映する。adversarial-review 自身は反映を行わない
5. **evaluation-report 戻しループ**: review 反映時（review 対象の意味内容が変更された場合）は STEP-2 へ戻り、STEP-2（evaluation-report 生成・更新）→ STEP-3（廃棄判定）→ STEP-4 発動条件判定 → 再 review 発動条件（新たな本質的争点が生じ得る場合）を満たす場合のみ再 review、の順で再実行する。
停止条件（4点）を満たした時点でループを離脱し STEP-5 へ進む。
新証拠、新前提、異なる failure condition、未評価範囲のいずれも伴わない同一 finding の再起票を禁止する
6. **unresolved 扱い**: unresolved な本質的争点またはユーザー判断事項が残る場合、STEP-5（判定確定）、STEP-6（deferred 移動、prune、commit/push）等の不可逆処理へ進まない。unresolved は既存の HITL（STEP-5 のユーザー承認）または blocker 扱いへ振り向ける
7. **呼出失敗時**: silent skip を禁止し、利用不能を報告した上で従来フロー（STEP-5 以降）と既存 HITL を維持する

### Result

- review 結果反映済み evaluation-report.md（skip 時、呼出失敗時は従来フローを継承）

### Evidence

- 発動条件判定結果（発動/ skip と根拠）、review 呼出記録、accepted finding と反映結果（発動時）

### Completion Verification

- 発動条件判定が記録されていること（発動・skip いずれも）
- 発動時は accepted finding の反映結果が evaluation-report.md へ反映済みであること
- ループ離脱時に unresolved が残っていないこと（残る場合は不可逆処理へ進んでいないこと）

### Resume-Idempotency

- review は書き込み禁止型（`semantic_review`）のため再呼出に副作用がない。evaluation-report.md 実ファイルから反映状態を再構築できる
