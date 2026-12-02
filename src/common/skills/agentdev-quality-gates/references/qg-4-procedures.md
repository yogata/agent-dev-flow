# QG-4 checker 実測手順と評価・前提・接続の詳細手順

QG-4 Final Acceptance Gate の 配置、QG-4 checker 実測手順（merge 直前 HEAD・evidence 化・baseline 登録漏れ検査）、検査観点 12 の検査手順、完了条件チェックボックス評価の具体手順（責務帰属を含む）、traceability check の横断 durable state 前提手順、委譲接続点、責務境界を記載する。親文書は qg-4-final-acceptance.md である。


QG-4 で個別 checker（full integrity suite 以外の integrity checker、IR 検査）を実測する場合、次の3要素を満たして実施する。

1. **merge 直前 HEAD 実施**: checker 実測は、merge 直前の origin/main 取り込み済み branch HEAD で実施する。古い branch HEAD・分岐時点の baseline での実測結果を QG-4 の判定根拠に使わない。実行 HEAD（branch 名と commit hash）を実行記録へ残す
2. **evidence 化**: 検出した新規 NG の出所が自 Case 変更であることを evidence として記録する。fail 由来分類（既知欠陥・環境依存・当該変更起因）を付与し、実行 HEAD・checker 種別・検出箇所を PR 本文等の検証記録へ残す
3. **baseline 登録漏れ検査**: provenance-tracked baseline（NG baseline）への登録漏れを検査する。自 Case 変更で解消済みの既存 NG が baseline に残存していないか（stale baseline entry）、新規 NG が未登録のまま通過扱いになっていないかを確認する。stale entry を検出した場合は case-close の baseline 更新手順へ引き継ぐ


case-close STEP-2 での完了条件チェックボックス評価:

1. Issue 本文の `完了条件` セクションを読み取る
2. unchecked 項目（`- [ ]`）を抽出
3. 各 unchecked 項目を達成判定（証拠ソース: コミット、PR、CI 結果）
4. 達成判定した項目を `[x]` に更新（`agentdev_gh` の issue_update 操作）
5. **事後確認**: 更新後に Issue 本文を再読込し、全 `- [ ]` が `[x]` に反映されたことを確認。未反映の場合は再更新（最大 2 回）
6. 未達項目が残る場合 → 構造化エラーで停止（完了条件評価専任責務）

### 責務帰属

完了条件チェックボックスの評価、更新は **case-close の責務**（STEP-2）である。
QG-4 は判定基準を提供し、case-close が実際のチェックボックス更新を実行する。

> **注意**: 旧設計では case-run がチェックボックス更新を担う箇所があったが、完了条件チェックボックスの最終評価、更新は case-close QG-4 に集約する。
> case-run STEP-S5 のチェックボックス更新は実装中の進捗反映（work plan チェックボックス）に限定する。


QG-4 の traceability check は Design ヘッダの ADF-COVERS 宣言とトレーサビリティポリシー（`traceability/policy.yaml`）という単一 PR の差分に閉じない横断 durable state を判定対象とするため、次の前提手順を要求する。

- worktree root 起点の判定で検出対象の完全性が確定できない場合、main 側 root で check を再実行し、トレーサビリティポリシー（`traceability/policy.yaml`）登録 commit の時系列（ブランチ分岐の前後）を確認してから完了阻止を判断する。durable state 上で解消済みの対象行を本変更起因の失敗と誤判定しない
- main 側 root での check 再実行を worktree 検証から行う場合の汎用手順（`bun <path>` 形式・`--root <worktree root>` 指定・読取系 check の実行に限定・worktree 内検査結果との混在禁止）は `agentdev-git-worktree` references `worktree-operations.md`「main root 実体 + --root 指定による読取系 checker 実行手順」を参照する
- トレーサビリティポリシー不在時は全要件行を検証対応必須として扱う安全側既定は維持する
- checker 実装（--root の意味・検査項目）の変更は本前提手順に含まない。main 側 root での再実行は読取系 check の実行のみで行う

Design 保存（Design 本体へ要件を反映する case-ready / case-revise 内部責務の保存工程。v4 標準ライフサイクルの語彙）における Design ヘッダの既存 ADF-COVERS 宣言ブロックの更新要否確認（横断 durable state の書き込み側前提）は `agentdev-design-file-manager` の Design 保存手順が定める。

## 委譲接続点

QG-4 の検査をサブエージェントに委譲する場合:

- サブエージェントは達成判定候補、証拠候補、未達候補のみを返す。
- 親エージェントが pass/fail を確定し、チェックボックス更新、マージ判断を行う。

## 責務境界

- QG-4 は**判定基準の提供と判定結果の提示**に限定する。
- チェックボックス更新、PR マージ、Issue クローズは case-close コマンドの責務。
- QG-4 は fail 判定後の修正を所有しない（品質ゲート所有境界条項）。失敗原因を分類し（失敗原因分類条項）、実装不具合は case-run 差し戻し、証拠不足は証拠再取得、人間判断への引き上げ条件に該当する原因の場合のみユーザー判断へ移行する。

## 配置

| コマンド | 配置ステップ | 対象成果物 |
|---------|-------------|-----------|
| case-close | STEP-2（達成判定、test strategy 処理完了確認）、STEP-3（docs 検証）、STEP-3-1（close 時局所確認） | PR/ CI 結果/ Issue 完了条件チェックボックス/ Issue テスト戦略項目/ PR Findings/ docs |



#### 検査手順

1. 各完了条件の判定を完了条件単位の評価区分で区別して記録する。not applicable には正規契約上の根拠を要求し、未投影、未実装、未検証、証拠不足、検証不能、予定変更対象外、実行担当の責務外判断を根拠にした非該当化を fail とする（観点 11 の not applicable 根拠確認と同一根拠を消費する）
2. 各 pass 判定の証拠がその条件の意味命題を実際に立証していることを確認する。条件ID・名称の一致、テスト名の類似、関連ファイルの検査といった形式的一致のみの達成証拠は fail とする
3. 「残存0件」「全経路」「すべて整合」「漏れなし」等の全称・不存在条件では、正規契約から導出した評価範囲への反例探索を確認する。変更ファイルのみまたは実装担当が選択した対象のみの確認で全評価範囲を被覆していない pass 判定は fail とする
4. Issue closed、PR merged、Child completed、Wave 完了、QG pass、完了条件チェック済み等の工程状態が、成立前提である機能・品質・契約条件の証明へ循環利用されていないことを確認する。工程状態自体が明示的な完了条件である場合は当該条件に限り直接証拠として利用できる（例外成立を判定記録で確認する）
5. 現在の完了条件を否定する反例 finding が、intake、learning、後続 Issue、Findings、別途確認等への分類だけで当該条件の達成扱いになっていないことを確認する。切り離しには正規な要件変更、対象範囲変更またはあらかじめ定められた項目固有処置を要する
6. 合意済み検証方法を別手段へ変更した判定では、元の検証義務に対する同等以上の観測能力と未証明範囲の不増の確認を要求する。同等性未確認の代替検査（通し実行から単体テスト、実 runtime から静的構造確認、実ホストからスタブ、リポジトリ全体から変更ファイルのみへの変更を含む）による pass 判定は fail とする
7. 終了対象が負う必須完了条件に fail、blocked、未判定、未投影、証拠不足、検証不能、意味不一致、未解決反例が1件でも存在する場合、close を拒否する。必須未達を Gate 全体の warn で通過させない
8. 子 Issue の終了は当該子が負う必須条件で判定し、親に残る横断義務の未完了を理由に条件を満たした子 Issue の終了を禁止しない。親の横断義務は Epic または Root Case の最終終了時に評価し、未成立が残る場合は Epic/Root を close しない
