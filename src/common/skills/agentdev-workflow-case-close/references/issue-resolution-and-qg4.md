# STEP-1/2: Issue 番号解決・QG-4 達成判定（issue-resolution-and-qg4）

> 本 reference は `agentdev-workflow-case-close` SKILL.md の制御平面 STEP-1, STEP-2 詳細である。

## STEP-1: Issue 番号解決・ルーティング

ユーザー入力またはセッション内会話から番号を取得し、複数候補時は直近を優先して確認、検出不可時はユーザーに指定を求めて停止する。Issue 番号省略は同一セッション内で作成済みの場合のみ許可し、Issue/PR 一覧取得手続き等による解決は禁止する。

**Epic Issue 判定**: 解決した Issue 本文を `agentdev_gh` の issue_read で取得し、実行構成表（`agentdev-epic-tracker` の `| Wave | Issue | 前提 | 状態 |`）が存在する場合のみ Epic Wave クローズ（STEP-E1〜E6）へ分岐し、存在しない場合は単一 Issue クローズへ進む。

### STEP-1-1: 重複ファイルチェック（merge/pull 実行前、単一 Issue クローズ時）

`agentdev-git-worktree` の「PR merge 前重複ファイルチェック」プロシージャに従い、ローカル未コミット変更ファイルと対象 PR 変更ファイルの重複を検出し停止条件を判定する。pr_changed_files / pr_mergeable 実行不可時は STEP-6（実行前同期）でフォールバック検出を維持する。

## STEP-2: QG-4 達成判定（前提確認）

達成判定は `agentdev-quality-gates` の QG-4（Final Acceptance Gate）に従い、Issue 本文の完了条件チェックボックスを最終評価・更新する。完了条件の評価と状態遷移は、既存の完了条件・証拠からの導出として自律確定する。最終工程であること自体を理由に人間承認を要求せず、修正は正規所有工程（case-run 差し戻し等）へ戻す。

- **完了条件チェックボックス評価・更新は case-close の責務**（QG-4）。case-run、実行担当サブエージェント、外部実行バックエンドは更新しない。case-close は case-run とは別コンテキストで PR 作成後に独立して再読込し最終完了判定する。項目の機械的抽出は工程別 script（completion-checkbox-extraction step）が実行し、評価・確定（未達判定、not applicable 根拠判定）はモデルが担当する
- **PR 対象範囲 vs 全体 評価スコープ判定（QG-4 観点8）**: unchecked 完了条件の達成判定前に、各完了条件の評価スコープ（PR 対象範囲 または 全体）を観点8「判定マトリクス」に従い決定する
- **トレーサビリティ check の実行前提**: `agentdev-traceability` SKILL.md「実行方法」節の実行前提に従う（`--req` は要件行IDの個別カンマ指定のみ、`..` 非対応、`--root` はルート明示）。前提を満たさない実行結果は QG-4 の判定根拠に使わない
- **検証対応の3完全性ゲート（完了阻止）**: 対象要件行の Design 対応、implementation 対応、required 行の verification 対応の欠落が残る場合、全て checked でも**完了として扱わない**。判定は `agentdev-traceability` の check（`missing-design` / `missing-implementation` / `missing-verification` を該当行の完了阻止条件として扱う）で導出する。**policy が optional と明示した要件行の verification 対応欠落は完全性違反に含めない**。Decision 対応の欠落は完了阻止条件に含めない
- **契約状態記録・未追跡残存検査（完了判定の前置）**: 工程別 script（contract-state-residue-check step、`evaluateContractStateResidue`）の検査範囲・入力契約・人間確認の詳細は [終了前の機械検査と後片付け](close-acceptance-evidence.md) を適用する。検出時は `isCloseOperationPermitted` が終了操作を抑止する（fail-closed）
- **QG-4 checker 実測**: checker 実測は merge 直前 HEAD・evidence 化・baseline 登録漏れ検査の3要素を満たして実施する（3要素の正は `agentdev-quality-gates` references `qg-4-final-acceptance.md`「QG-4 checker 実測手順」節）。worktree root 起点で完全性が確定できない場合、main 側 root で check を再実行し、トレーサビリティポリシー登録 commit の時系列を確認してから完了阻止を判断する。durable state 上で解消済みの対象行を本変更起因の失敗と誤判定しない
- **完了条件単位の最終評価**: 達成判定は正規契約から評価範囲・期待結果・反例条件・許容除外を導出し、pass / fail / blocked / not applicable で区別する（not applicable は正規契約で説明できる場合だけ許可）。形式的一致だけを達成証拠にせず、全称条件では反例探索し、工程状態を証明へ循環利用しない。現在の完了条件を否定する反例を finding 分類しただけでは達成扱いにせず、切り離しには正規な要件変更等を要する。構造的検査は `scripts/src/final-acceptance.ts` の決定的関数 `evaluateFinalAcceptance` で行い、既存の QG-4 判定手順が消費する決定的検査であり、新しい品質ゲート、新しい結果状態、恒久的な受け入れ義務台帳を構成しない
- **受入評価の母集団導入と終了操作への接続**: 母集団は正規完了条件から独立取得し、実行担当の報告は照合対象（条件削除・重複・空化は突合で検出し拒否）。空状態は条件の取得失敗、必須条件があるのに判定配列が空、正規契約上の完了条件なしの3状態を区別し、抽出失敗を「条件なし」へ変換しない。pass 判定は `derivedFromContract` と `evidenceProvesSemanticProposition` の明示確認を要求する。拒否・未確定時は STEP-5 の issue_close と E1〜E6 へ進まず、理由と未成立条件を記録して修正・再検証へ戻す
- **verify-only closure の QG-4 達成判定（SSoT コメント参照）**: PR も carrier commit も存在しない完了では、case-run が記録した SSoT コメントの実行コマンド列と検証結果を判定根拠とする（3検査記録・新規違反 0・N/M 突合・再実行可能性を確認）。SSoT コメント不在・記載欠落時は QG-4 不合格として完了扱いにしない。docs_chore 特例は対象外
- mergeable 取得ポーリング、完了条件チェックボックス抽出、traceability check、full integrity suite の機械工程は `scripts/src/close_mechanical_steps.ts`（phase: pre-merge / post-merge）の呼び出しで実行する。報告 JSON の意味レビューと状態遷移はモデルが `agentdev_gh` 経由で担当する

## 局所読取と checkpoint 引き継ぎ（例外手順）

大型の Design・Decision 文書、要件文書、一時証跡の読取と、長大な工程境界での中断・引き継ぎに適用する。Read の offset/limit による範囲指定で必要な部分だけを読み、参照した節と根拠行を結果記録に残す。工程境界では `.agentdev/tmp/<case>/checkpoint.md` に現在工程・次ステップ・証跡パス・中断理由と再開条件を保存し、再開時は正規状態と突合してから継続する。正規状態と矛盾する記載は正規状態を優先する。

## 関連 Capability Skill

- Custom Tool `agentdev_gh`: Issue 本文読取・更新、Issue close、comment_create
- `agentdev-epic-tracker`: Epic Issue 判定、実行構成表形式
- `agentdev-quality-gates`: QG-4 Final Acceptance Gate、観点8 判定マトリクス
- `agentdev-traceability`: 3完全性ゲートの完了阻止判定手段（check）
