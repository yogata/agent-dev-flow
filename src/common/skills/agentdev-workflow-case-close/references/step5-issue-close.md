# STEP-5 詳細: Post-merge テスト戦略検証・Issue クローズ（step5-issue-close）

> 本 reference は `agentdev-workflow-case-close` SKILL.md の制御平面 STEP-5 詳細である。hub は [cleanup-and-capture.md](cleanup-and-capture.md)。

## STEP-5: Post-merge テスト戦略検証・Issue クローズ

### Purpose

マージ後のみ確認可能な項目（CI 通過等）を反映して Issue 本文を更新する。

### Input Resolution

1. SSoT 再構成: PR の CI 状態、Issue 本文（テスト戦略チェックボックス）
2. identifier 保持: Issue番号、PR番号
3. 最小 scalar: なし
4. runtime artifact: なし

### Preconditions

- 単一 Issue クローズ ルート
- STEP-4 で PR マージ完了

### Procedure

#### STEP-5-1: Post-merge テスト戦略検証

マージ後のみ確認可能な項目（CI通過等）を反映。
`agentdev_gh` の issue_update 操作で更新 → VERIFY。

#### STEP-5-2: 完了記録の反映と Issue クローズ

**工程記録の完了契機反映**（SKILL.md「共通制約」参照。実行担当の報告に対し、判定主体として完了条件と証拠を照合した結果を反映する。実行の申告だけで完了扱いにしない）:

1. **完了記録コメントの投稿**: 記録種別=完了の工程記録コメントテンプレート（`agentdev-workflow-templates` 選定）を用いて本文を組み立て、投稿前に記録コメント検証スクリプト（`agentdev-workflow-case-run` の scripts/record-comments.ts、決定的処理）で基本項目と種別別必須項目（完了=判定根拠）を検査する（fail-closed。検証不備の本文は投稿しない）。検証詳細自体は重複記載せず成果物（PR 本文、対応記録コメント）を参照する。Custom Tool `agentdev_gh` の comment_create で投稿し、読み戻し検証（Tool VERIFY）に委任する
2. **本文結果セクションの更新**: 成果物、残件の扱いを results セクションとして同スクリプト（結果セクション構築と既存本文への適用）で組み立て、Custom Tool `agentdev_gh` の issue_update で更新し、読み戻し検証（Tool VERIFY）に委任する。終了状態は進行状況の正規状態が正であり、最終判定とその根拠を結果章に重複保存しない（必要な判断根拠はコメントおよび PR の証拠）。本文に結果セクションが存在しない場合は本文末尾へ追加する（既存セクションの順序と内容は保持）。**適用前のセクション後コンテンツ保全確認**（script 改善〔applySection の末尾セクション境界除外・`agentdev-workflow-case-run` scripts/record-comments.ts〕と併用する多層防御。agentdev-issue-management の VERIFY 運用〔置換後の読み戻しによる投稿内容確認〕とは保全対象の役割が異なる）: applySection 適用の前に本文を読み戻し、結果セクションが文書末尾にあり次の「## 」見出しが現れない場合は、セクション後に後続する工程記録 HTML コメント群（履歴コメント）を列挙して保全対象として記録する。適用後に当該コメント群がすべて残存していることを機械検索で確認し、欠落を検出した場合は更新を採用せず対象確認と復元へ進む（欠落した更新を完了扱いにしない）
3. **対応記録コメントの投稿**（既存の選定ルールに従う work_type 別対応記録。完了記録コメントとの間で検証詳細を重複記載しない）
4. **受入評価結果の確認（issue_close 実行前、進行禁止）**: Issue クローズの前に、STEP-2 の完了条件単位の最終評価（`scripts/src/final-acceptance.ts` の `evaluateFinalAcceptance`）と終了操作許可判定（`scripts/src/close_mechanical_steps.ts` の `isCloseOperationPermitted`、機械工程の報告 JSON から決定的に判定）の結果を確認する。受入評価が拒否（closeAllowed が false）または未確定（判定入力の組み立て前に機械工程が停止した等）、機械工程の失敗（contract-state-residue-check step の契約状態記録の未コミット・未追跡残存検出を含む）の場合は issue_close を実行せず、拒否理由と未成立条件を既存証拠チャネルへ記録して修正・再検証（case-run 差し戻し等の正規所有工程）へ戻す。受入評価の許可を終了操作の前提条件として扱い、拒否結果を保持したまま issue_close を実行しない。**機械工程と issue_close の freshness 順序（Case #4084）**: Issue 書込み（コメント投稿・本文更新）をすべて完了した後に、fresh revision（再 issue_read）で機械工程を冪等再実行して終了判定記録（`.agentdev/close-acceptance/`）を再生成し、直後に issue_close を実行する。機械工程の再実行と issue_close の間に Issue 書込みを挟まない（Issue 書込みは Issue revision を進め、終了判定記録の targetRevision 突合を失敗させるため）
5. **Issue クローズ**: `agentdev_gh` の issue_close 操作（理由: completed）

### Result

- CI 通過確認、Issue 本文更新（結果セクション更新を含む）
- 完了記録コメント投稿（検証スクリプト事前検査済み）
- Issue close 完了

### Evidence

- CI 状態確認結果、Issue 本文更新の VERIFY 結果、完了記録コメントの検証スクリプト事前検査結果と投稿の VERIFY 結果、Issue close 結果

### Completion Verification

- テスト戦略チェックボックスが更新済みであり（command 不変条件）、完了記録コメント（判定根拠必須）が投稿済みであり、本文結果セクション（成果物、最終判定と根拠、残件の扱い）が更新済みであり、Issue がクローズ済みであること

### Resume-Idempotency

- Issue の OPEN/CLOSED 状態（durable state）で再開点を判定する。クローズ済み Issue の再クローズは行わない

