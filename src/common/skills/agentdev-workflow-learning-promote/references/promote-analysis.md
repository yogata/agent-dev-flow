# 分析と判定の STEP 詳細（STEP-1〜STEP-4）

本 reference は `agentdev-workflow-learning-promote` SKILL.md の制御平面（STEP 一覧）STEP-1〜STEP-4 の実行詳細である。
SKILL.md は control plane として STEP 遷移を管理し、本 reference は各 STEP の実行詳細を提供する。
inbox entry schema、正規化ルール、問題クラス分類基準、意味評価の方針、禁止条件フィルタリングゲート、evaluation-report schema は本ファイルが扱う。処分区分の判定基準、採用済み成果物スキーマ、prune 方針は [references/disposition-and-artifacts.md](disposition-and-artifacts.md) を参照する。

## 目次

- [inbox entry schema（13フィールド）と正規化ルール](#inbox-entry-schema13フィールドと正規化ルール)
- [問題クラス分類基準](#問題クラス分類基準)
- [意味評価の方針](#意味評価の方針)
- [禁止条件フィルタリングゲート](#禁止条件フィルタリングゲート)
- [Evaluation-Report Schema](#evaluation-report-schema)
- [STEP-1: 入力読込・正規化](#step-1-入力読込正規化)
- [STEP-2: 評価（分類・意味評価・evaluation-report）](#step-2-評価分類意味評価evaluation-report)
- [STEP-3: 判定（廃棄判定・既存対策確認）](#step-3-判定廃棄判定既存対策確認)
- [STEP-4: review（adversarial-review）](#step-4-reviewadversarial-review)

## inbox entry schema（13フィールド）と正規化ルール

inbox entry は 13フィールド schema（基準テンプレート: [references/capture-guide.md](capture-guide.md)）を基準とする。

- schema に存在しないフィールドや欠損しているフィールドは空文字として扱う（推測補完はしない）
- 発生局面、検知方法、ユーザー確認の有無、REQ・Decision・Design影響、横展開観点、再発条件、想定反映先 が空のエントリは、空のまま評価に渡す
- 正規化は解析時のみ適用。元ファイルの内容は書き換えない

## 問題クラス分類基準

テーマクラスタリングではなく**問題クラス**（根本原因 + 再発条件 + 予防策が同じ単位）で分類する。

- **分類基準**: 以下の3要素が全て同じエントリを同一問題クラスにグループ化
  1. 根本原因が本質的に同じ
  2. 再発条件が同じ
  3. 予防策が同じ
- **分類粒度**: 「Windows環境でのパスエスケープ問題」「Supabase RLSポリシーの権限漏れ」レベルの具体性
- **タグの取り扱い**: タグは参考情報。分類の主軸にはしない

## 意味評価の方針

評価は固定軸・点数採点を設けず、評価根拠を意味記述する。

- 評価観点は対象の問題内容に応じて動的に選択する。影響の大きさ、横展開性、req-define へ引き渡す問題・根拠・望ましい状態・制約・既存事実の整備度、予防策の自動化適性、プロジェクト固有知識としての再利用性、再発可能性、予防コスト対リスク低減効果等を意味的に考慮する
- 点数付け、合計値算出、閾値判定を行わない。評価観点の全項目実行を評価の成立条件、完了条件としない
- 評価根拠は「どの観点で、どの観測事実に基づき、どのように判断したか」を文章で記述し、evaluation-report の各問題クラスに記録する
- 評価結果は昇格優先度の判断材料である（learning-promote での処分判定に用いる）

## 禁止条件フィルタリングゲート

Decision 候補分類の前に、`agentdev-decision-file-manager` の除外基準を適用すること（必達）。
以下に該当する item は Decision 候補から除外し、REQ・Design・guide・command 等の適切な反映先候補として扱う。

- 技術判断不在: アーキテクチャ上の決定、技術選定、設計判断を含まない
- 仕様変更のみ: 変更後の振る舞い、制約、状態の定義のみで、技術判断を含まない
- command仕様: command の入出力、手順、ガードレール、状態遷移の定義
- 運用ルール: 作業手順、承認手順、運用上の制約の定義
- 非技術的合意: 命名、整理方針、合意事項の記録で技術的トレードオフを含まない

learning-promote は除外した item について、evaluation-report に除外理由と代替反映先候補を記録すること。
除外理由は「どの除外基準に該当したか」と「根拠事実」を含める。

## Evaluation-Report Schema

パス: `.agentdev/backlog/learning/evaluation-report.md`（毎回上書き、追記しない）

```markdown
# 評価レポート

## メタデータ
- **実行日時**: YYYY-MM-DD HH:mm
- **対象エントリ数**: N件（inbox: N件, deferred: N件）
- **問題クラス数**: N（単独クラス含む）

## 問題クラス一覧

### 問題クラス1: {問題クラス名}

- **根本原因**: {共通する根本原因}
- **再発条件**: {共通する再発条件}
- **予防策**: {共通する予防策}

#### 多軸評価（評価根拠の意味記述）

- **評価観点**: {対象に応じて選択した観点（影響の大きさ、横展開性、反映先情報の整備度、自動化適性、再利用性、再発可能性、コスト対効果等から選択）}
- **評価根拠**: {どの観点で、どの観測事実に基づき、どのように判断したかを文章で記述する}

- **推奨処分案**: {learning 固有の評価結果に基づく処分区分（references/disposition-and-artifacts.md の処分区分表参照）と理由}

#### エントリ一覧
- YYYY-MM-DD: タイトル [inbox/deferred]

## promote 時prune結果

- **対象エントリ数**: N件
- **prune実施**: あり/なし
- **prune候補**: N件（実施時のみ）
- **prune却下**: N件（実施時のみ）

## 全体傾向
- 高頻出・高影響の問題クラス
- 横展開性が高い問題クラス
- 自動化適性が高い問題クラス
- 全体的な観察所見

## Decision候補除外記録
- **対象item**: {タイトルまたは識別子}
- **除外理由**: {技術判断不在/仕様変更のみ/command仕様/運用ルール/非技術的合意}
- **根拠事実**: {除外基準に該当すると判断した事実}
- **代替反映先候補**: {REQ・Design・guide・command等}
```

## STEP-1: 入力読込・正規化

### Purpose

inbox/ の学びエントリを読み込み、13フィールド schema へ正規化する。
deferred/ はインデックススキャン → 候補エントリ本文読込の2フェーズで読み込む。

### Input Resolution

- `.agentdev/backlog/learning/inbox/`（必須。durable state 最優先）
- `.agentdev/backlog/learning/deferred/`（任意。不存在は空として扱う）
- 正規化ルール、entry schema は本ファイルの「inbox entry schema（13フィールド）と正規化ルール」節に従う

### Preconditions

- learning-promote workflow が起動されている
- inbox/ にエントリが存在する（不存在時はエラー終了。「先に learning capture 入口（本スキルの公開知識節）で学びを追加してください」）

### Procedure

1. inbox/ のエントリファイル（1トピック1ファイル）を読み込む。エントリが 0件の場合は「分析対象の学びがありません」と終了する
2. 読み取れないエントリ（見出し・エントリ区切りの不整合等）は当該エントリをスキップし警告を出力する。処理は継続する
3. deferred/ をインデックススキャンする（存在すれば。不存在は空として扱う）。
   各エントリの `^## ` 見出し行とタグ行を抽出し、{見出し, タグ, 位置} の候補一覧を構成する。
   分離インデックスファイルは作らず、毎回現ファイルから計算する（grep on read）
4. 各 inbox エントリについて候補一覧から候補を選択し、候補エントリ本文を読み込む。
   候補選択は過剰包含（recall 向上フィルタ）とし、次のいずれかで候補に加える: a) タグ1つでも一致、b) 見出しトークンが問題事象の固有名詞と一致、c) 常に直近20エントリ。
   候補選択は duplicate 判定そのものを行わず、判定は候補エントリ本文読込後の突合で行う。
   全面読みは既定経路から除外し、次の3類型の inbox エントリは deferred/ 全面読みへフォールバックする: 候補0件の inbox エントリ、タグ・見出しトークンのいずれでもマッチせず候補に上がらない inbox エントリ、候補本文読込後も判定が曖昧な inbox エントリ。
   schema 正規化の対象区分は inbox/ が全面読込・正規化、deferred/ が候補本文のみ解析対象である（解析時のみ。元ファイルは不変）

### Result

- 正規化済みエントリ群、deferred/ の候補一覧と候補エントリ本文

### Evidence

- inbox/ のエントリ数、インデックススキャンによる候補数と候補本文読込分量、正規化の適用結果

### Completion Verification

- inbox/ の全エントリが読み込まれ、正規化済みであること
- deferred/ は候補選択と候補エントリ本文読込が完了していること（3類型フォールバック対象を除く）

### Resume-Idempotency

- inbox/ / deferred/ 実ファイルからインデックススキャン・候補選択・読込・正規化を再構築できる。元ファイルを変更しないため再実行に副作用がない

## STEP-2: 評価（分類・意味評価・evaluation-report）

### Purpose

正規化済みエントリを問題クラスへ分類し、意味評価（評価根拠の意味記述）を行い、evaluation-report.md を生成・更新する。

### Input Resolution

- STEP-1 の正規化済みエントリ群（中断時は inbox/ 実ファイルから STEP-1 を再構築して導出する）
- 問題クラス分類基準、意味評価の方針、evaluation-report schema は本ファイルの各節に従う

### Preconditions

- STEP-1 完了（正規化済みエントリ確定）

### Procedure

1. 問題クラス分類を行う（根本原因 + 再発条件 + 予防策が同じ単位。単独のエントリも1つの問題クラスとして評価対象とする）
2. 多軸評価を行う（固定軸・点数採点を設けず、評価観点を対象に応じて動的に選択し、評価根拠を意味記述する。単一の重要観測も評価対象とする）
3. 禁止条件フィルタリングゲートを適用する（Decision 候補除外。`agentdev-decision-file-manager` の除外基準を必須適用）
4. evaluation-report.md を生成・更新する（毎回上書き。履歴蓄積しない。evaluation-report.md は本 workflow の評価根拠中間成果物であり、外部コマンドの入力としての依存関係を持たない）

### Result

- 問題クラス分類、多軸評価の評価根拠、evaluation-report.md

### Evidence

- evaluation-report.md（生成・更新済み）

### Completion Verification

- 全エントリが問題クラスへ分類され、評価根拠が意味記述されていること
- evaluation-report.md に評価根拠が反映されていること

### Resume-Idempotency

- evaluation-report.md は毎回上書きされるため、再実行は冪等である。 inbox/ 実ファイルから評価を再構築できる

## STEP-3: 判定（廃棄判定・既存対策確認）

### Purpose

各問題クラスの処分区分（7カテゴリ + duplicate）を判定し、既存対策と照合し、昇華可能性を評価する。

### Input Resolution

- STEP-2 の evaluation-report.md（durable state。実ファイルから再取得する）
- STEP-1 で構成した deferred/ の候補一覧と候補エントリ本文（中断時は deferred/ 実ファイルから STEP-1 を再構築して導出する）
- 処分区分、既存対策照合、prune 方針の判定基準は [references/disposition-and-artifacts.md](disposition-and-artifacts.md) に従う

### Preconditions

- evaluation-report.md が生成・更新済みであること

### Procedure

1. 廃棄判定（7カテゴリ + duplicate）を行う。
   deferred/ 既存エントリとの突合は、STEP-1 で選択した候補エントリ本文に対して行う。
   全面読みは既定経路から除外されており、STEP-1 の3類型フォールバック（候補0件・候補に上がらないエントリ・判定曖昧）の inbox エントリのみ deferred/ 全面読みの対象となる。
   各クラスタの処分区分を learning 固有の評価結果に基づき判定する（evaluation-report.md の問題クラスラスタを主入力とし、raw learning item の再分類は禁止）
2. 昇華可能性評価を行う。
   多軸評価の評価根拠、禁止条件フィルタリングゲート、既存対策照合を基に昇華可否を判定する。
   無条件の自動REQ化は禁止する（SKILL.md の「共通制約」節）。
   既存対策照合は、STEP-1 と同じ deferred/ 候補集合（候補エントリ本文）に対して行う
3. 既存対策確認を行い、既存事実の整備状況を確定する（実現先の選択は行わない）
4. **deferred エントリの反映先実在性確認**: deferred 候補エントリの `想定反映先`（skill 名、保存先パス等の反映先候補）について実在性確認を行う。判定基準（実測による確認と記録根拠、消滅時の現行化/ prune 処理、skill 廃止系 Case の案内）は [references/disposition-and-artifacts.md](disposition-and-artifacts.md) の「処分区分（7カテゴリ + duplicate）」節の **deferred エントリの反映先実在性確認** に従う
5. 昇華不能な知見（deferred 判定、情報が断片的、出現回数が少ない等）は deferred/ の living pool で維持する対象として確定する

### Result

- 処分区分判定結果、既存対策照合結果、昇華可能性評価

### Evidence

- 判定結果（promote/defer/reject/duplicate 候補と根拠）

### Completion Verification

- 全問題クラスに処分区分が付与されていること
- 既存対策との照合結果が記録されていること

### Resume-Idempotency

- 判定は evaluation-report.md と inbox/ / deferred/ 実ファイルから再構築できる。不可逆処理を含まないため再実行に副作用がない

## STEP-4: review（adversarial-review）

### Purpose

evaluation-report.md を adversarial-review で検証し、accepted finding を判定対象へ反映する。
発動条件判定と review 呼出を分離して実施する。
learning-promote の発動条件、挿入位置、戻り先、evaluation-report 戻しループの実装詳細は本節と本スキルの公開知識節（learning pipeline 共通知識）が所有する。
共通 caller integration 契約の正規所有者は共通配布 Skill `agentdev-adversarial-review` である。

### Input Resolution

- STEP-2 / STEP-3 の結果が反映された evaluation-report.md（durable state）
- 挿入位置は STEP-3（判定）完了後、STEP-5（判定確定）開始前である

### Preconditions

- evaluation-report.md が STEP-2 で生成・更新済みであり、STEP-3（廃棄判定）と既存対策確認の結果が反映されていること

### Procedure

1. **発動条件判定**: 次のいずれも満たす場合に発動する（default-on）。
   evaluation-report.md 反映済み、skip 条件非該当。
   skip 条件は inbox/ エントリが1件のみで既存対策との重複が確実（新規性なし、廃棄判定確定）、または inbox/ 空。
   skip 判断のためだけの新規 HITL、承認点は追加しない
2. **ユーザー明示指示時**: ユーザーが review の実施を明示的に指示した場合は通常のユーザー指示としてその場で実行する（専用の検出・フラグ・保存・伝播・skip 条件の専用上書き処理を持たない）。ただし evaluation-report.md 反映済みは引き続き必須とする
3. **review 呼出**: 発動と判定された場合のみ `agentdev-adversarial-review` を起動する。
   review 対象は evaluation-report.md のみとする（正規化結果、問題クラス分類、多軸評価の評価根拠、廃棄判定、既存対策照合結果）。
   inbox → deferred 移動、prune、commit/push 等の不可逆処理は未実行であることを確認する
4. **accepted finding 反映**: 本 workflow が責任を持って判定対象へ反映する。adversarial-review 自身は反映を行わない
5. **evaluation-report 戻しループ**: review 反映時（review 対象の意味内容が変更された場合）は STEP-2 へ戻り、STEP-2（evaluation-report 生成・更新）→ STEP-3（廃棄判定）→ STEP-4 発動条件判定 → 再 review 発動条件（新たな本質的争点が生じ得る場合）を満たす場合のみ再 review、の順で再実行する。
   停止条件（新たな本質的争点なし、全 finding 処理済み、HITL/blocker 移行、意味内容変化なし）を満たした時点でループを離脱し STEP-5 へ進む。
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
