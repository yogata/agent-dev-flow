# 完了条件単位の最終評価と受入評価の詳細（issue-resolution-and-qg4）

> 本 reference は `agentdev-workflow-case-close` references `issue-resolution-and-qg4.md` STEP-2 の詳細資料である。
> 契約状態記録・未追跡残存検査、3完全性ゲート、完了条件単位の最終評価、受入評価の母集団、verify-only closure を扱う。

## 契約状態記録・未追跡残存検査（完了判定の前置）

完了判定工程で、工程別 script `scripts/src/close_mechanical_steps.ts`（phase: pre-merge の contract-state-residue-check step、決定的判定 `evaluateContractStateResidue`）により、(a) 当該 Case 実行に関連して生成・更新された git 管理契約の状態記録（ローカル issues、capture 成果物等の正規契約で git 管理対象と宣言される記録）がコミット済みであること、および (b) リポジトリの未追跡かつ gitignore 管理対象外のファイル・ディレクトリが承認一覧対象外に残存しないことを検証する。評価範囲は正規契約から導出した全状態記録パスとリポジトリ全体の未追跡対象であり、変更ファイルのみの確認で達成としない。状態記録パスの範囲導出は意味判断としてモデルが担当し、入力契約 `contractStateCheck.contractStatePaths` として渡す。承認一覧は既存の ng-撤廃済みの承認一覧機構に代わり、正規入力の承認一覧は空とする。検出は全件を解消対象として扱い、検査実行が承認を自動追加することはない（Epic #4126 Phase 4）。状態記録パス配下でも承認一覧対象でもない検出は帰属が機械判定できないため、人間確認事項として完了判定の前に報告し、確認（`contractStateCheck.humanConfirmedPaths` の path と確認根拠 basis の実体）なしに完了判定へ進めない。未コミット・帰属不能残存の検出時は当該 step を失敗とし、完了扱いとせず `isCloseOperationPermitted` が終了操作を抑止する（fail-closed）。検証対象 git コマンドの実行不能は検査不能として扱い、検査不能時の処置は SKILL.md「トレーサビリティ能力の利用（QG-4 独立再検査）」節冒頭の統合文（検査不能と代替検証の関係）に従う。検証の契約全体像は SKILL.md「完了判定の契約状態記録・未追跡残存検証」節を参照する

## 検証対応の3完全性ゲート（完了阻止）

完了条件チェックボックスの評価とは別に、対象要件行（当該 Case の Issue 本文が対象とする要件行）の Design 対応、implementation 対応、verification 対応（policy が required と判定する要件行）の完全性を判定する。対象要件行に Design 対応、implementation 対応、または required 行の verification 対応の欠落が残る場合、当該 Case を**完了として扱わない**（チェックボックスが全て checked でも完了扱いにしない）。`agentdev-traceability` の check（`--req` で対象要件行に限定、`missing-design` / `missing-implementation` / `missing-verification` の findings を該当行の完了阻止条件として扱う）で機械的に導出する。check が正常に完全性を判定できなかった場合（check 実行不能、検査対象の取得不能等）の検査不能時の処置は SKILL.md「トレーサビリティ能力の利用（QG-4 独立再検査）」節冒頭の統合文（検査不能と代替検証の関係）に従う。**policy が optional と明示した要件行の verification 対応欠落は完全性違反に含めない**。Decision 対応の欠落は完了阻止条件に含めない。判定の所有は本 Workflow Skill が保持し、command 定義へ複製しない。ゲート停止の状態は REQ ファイル、トレーサビリティポリシー、対応宣言という durable state から再構成可能である。実行の詳細は SKILL.md「トレーサビリティ能力の利用（QG-4 独立再検査）」参照

## worktree root 起点の完全性判定時の再実行（誤差し戻し防止）

traceability check を worktree root 起点で実行して検出対象の完全性が確定できない場合、main 側 root で check を再実行し、トレーサビリティポリシー登録 commit の時系列（ブランチ分岐の前後）を確認してから完了阻止を判断する。durable state 上で解消済みの対象行を本変更起因の失敗と誤判定しない。再実行は読取系 check の実行のみで行い、GitHub I/O・Tool 操作契約は変更しない

## 完了条件単位の最終評価（検証義務独立導出・条件単位評価区分・非循環証拠・close 条件）

各完了条件の達成判定は、case-run の合格申告や実装 diff だけを最終基準とせず、根拠となる正規契約から評価範囲、期待結果、反例条件、許容される除外を導出または照合する。判定は完了条件単位に pass / fail / blocked / not applicable の評価区分で区別し、not applicable は当該条件が評価対象に適用されないことを正規契約から説明できる場合だけ許可する（未投影、未実装、未検証、証拠不足、検証不能、予定変更対象外、実行担当の責務外判断を根拠にしない。適用性判断の根拠を判定記録へ保持する）。証拠がその条件の意味命題を実際に立証していることを確認し、条件ID・名称の一致、テスト名の類似、関連ファイルの検査といった形式的一致だけを達成証拠にしない。「残存0件」「全経路」「すべて整合」「漏れなし」等の全称・不存在条件では、正規契約から導出した評価範囲を対象に反例探索を行い、変更ファイルのみまたは実装担当が選択した対象のみの確認を、全評価範囲を被覆しない限り達成証拠にしない。Issue closed、PR merged、QG pass、完了条件チェック済み等の工程状態を、成立前提である機能・品質・契約条件の証明へ循環利用しない（工程状態自体が明示的な完了条件である場合は当該条件に限り直接証拠として利用できる）。現在の完了条件を否定する反例 finding を intake、learning、後続 Issue、Findings、別途確認等へ分類しただけでは当該条件を達成扱いにせず、反例を元条件から切り離すには正規な要件変更、対象範囲変更またはあらかじめ定められた項目固有処置を要する。合意済み検証方法を別手段へ変更する場合は、元の検証義務に対して同等以上の観測能力を持ち未証明範囲が増えないことを確認する（同等性未確認の代替検査〔通し実行から単体テスト、実 runtime から静的構造確認、実ホストからスタブ、リポジトリ全体から変更ファイルのみへの変更を含む〕を達成証拠にしない）。終了対象が負う必須完了条件に fail、blocked、未判定、未投影、証拠不足、検証不能、意味不一致、未解決反例が1件でも存在する場合は close せず、必須未達を Gate 全体の warn 等で通過させない。上記の構造的検査（証拠・根拠の性質検査、必須未達の集約、close 可否判定）は `agentdev-workflow-case-close` スキル配下の実行コード `scripts/src/final-acceptance.ts` の決定的関数 `evaluateFinalAcceptance` で行う。本関数は既存の QG-4 判定手順が消費する決定的検査であり、新しい品質ゲート、新しい結果状態、恒久的な受け入れ義務台帳を構成しない

## 受入評価の母集団導入と終了操作への接続

受入評価（`evaluateFinalAcceptance`）の母集団（判定対象）は終了対象の正規完了条件から独立取得する。単一・子 Issue は Issue 本文の完了条件チェックボックス抽出（工程別 script `scripts/src/close_mechanical_steps.ts` の抽出フェーズが母集団導出を兼ねる。抽出結果の取得成否と正規条件数を受入評価入力へ渡し、報告 JSON に母集団・判定・拒否理由を含める）、Epic は Epic Issue の完了条件と実行構成表から導出する。実行担当の報告（合格申告・実行証拠報告）は母集団の正ではなく正規条件との照合対象であり、報告から必須条件を削除・重複・空化しても受入側は母集団の正規条件数・必須条件 ID 一覧との突合で欠落・重複を検出して終了を拒否する（対象外項目の混入で欠落を隠せない）。母集団の空状態は、条件の取得失敗、必須条件があるのに判定配列が空、正規契約上の完了条件なしの3状態を区別する（前二者は終了を拒否し、後者は正規契約上の根拠を記録した場合に既存契約どおり処遇する。抽出失敗を「条件なし」へ変換しない）。pass 判定は判定根拠の正規契約導出（`derivedFromContract`）と証拠の意味命題立証（`evidenceProvesSemanticProposition`）が明示的に確認されていることを要求し、`grounds: {}` 等の未設定の欠落入力を許可の根拠にしない。受入評価の拒否（close 可否判定の拒否）または未確定の場合は進行禁止であり、STEP-5 の issue_close 実行と E1〜E6 の Epic 終了・Wave クローズへ進まず、拒否理由と未成立条件を既存証拠チャネルへ記録して修正・再検証へ戻す。機械工程の終了操作許可判定は `scripts/src/close_mechanical_steps.ts` の決定的関数 `isCloseOperationPermitted` が報告 JSON から判定する（受入評価の未確定・拒否・機械工程の失敗は終了操作の前提を満たさない。GitHub I/O（issue_close・Issue 本文更新）は `agentdev_gh` 境界のまま script では実行しない）

## verify-only closure の QG-4 達成判定（SSoT コメント参照）

verify-only closure（PR も carrier commit も存在しない Issue 完了）では、case-run が記録した SSoT コメント（Issue コメント）の実行コマンド列と検証結果を判定根拠として参照する。PR が存在しないため PR 本文の検証差分セクションは存在せず、SSoT コメントが検証証跡の恒久記録の正となる。SSoT コメントから次の3点を確認する:

- 3検査（配布依存境界・runtime-unresolved-reference・トレーサビリティ）の実行記録と新規違反 0 件確認
- integrity suite の N/M 件数突合と直前実績比較
- 実行コマンド列の再実行可能性（実行 cwd・実行形態の記載）

SSoT コメントが存在しない verify-only closure、または SSoT コメントに検証結果の記載が欠落している場合は QG-4 不合格として完了扱いにしない。docs_chore 特例フロー（main 直接 commit が存在する PR なし完了）は本手順の対象外であり、直接 commit 内容で QG-4 を検証する
