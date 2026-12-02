# STEP-1/2: Issue 番号解決・QG-4 達成判定（issue-resolution-and-qg4）

> 本 reference は `agentdev-workflow-case-close` SKILL.md の制御平面（STEP 一覧）STEP-1, STEP-2 詳細である。
> Issue 番号解決・ルーティング（単一 vs Epic Wave）と QG-4 最終完了判定ゲートを提供する。

## STEP-1: Issue 番号解決・ルーティング

### Purpose

Issue 番号を解決し、単一 Issue クローズと Epic Wave クローズの処理ルートを確定する。

### Input Resolution

1. SSoT 再構成: Issue 本文（実行構成表有無、`agentdev_gh` の issue_read 操作）
2. identifier 保持: Issue番号（ユーザー入力またはセッション内会話）
3. 最小 scalar: なし
4. runtime artifact: なし

### Preconditions

- case-close command から Issue 番号が渡されている

### Procedure

ユーザー入力またはセッション内会話から番号を取得。
複数候補時は直近を優先して確認。
検出不可時はユーザーに指定を求めて停止。

**Epic Issue 判定**: 解決した Issue 番号の本文を `agentdev_gh` の issue_read 操作で取得し、実行構成表（`agentdev-epic-tracker` の `| Wave | Issue | 前提 | 状態 |`）が存在するか確認。

- **テーブル存在時**: **Epic Wave クローズ**（STEP-E1〜E6、[references/epic-wave-close.md](epic-wave-close.md)）へ分岐
- **テーブル不存在時**: **単一 Issue クローズ**（STEP-1-1〜）へ進む（後方互換）

### STEP-1-1: 重複ファイルチェック（merge/pull 実行前、単一 Issue クローズ時）

`agentdev-git-worktree` の「PR merge 前重複ファイルチェック」プロシージャに従い、ローカル未コミット変更ファイルと対象 PR 変更ファイルの重複を検出し停止条件を判定する。
`agentdev_gh` の pr_changed_files / pr_mergeable 操作実行不可時は後方互換性として STEP-6（実行前同期）でフォールバック検出を維持する。

### Result

- 処理ルート確定（単一 Issue クローズ または Epic Wave クローズ）
- 単一 Issue クローズ時: 重複ファイルチェック結果

### Evidence

- Issue 番号の入手経路、Issue 本文読取結果、実行構成表有無の判定根拠、重複ファイルチェック結果

### Completion Verification

- 処理ルートが決定的処理として確定していること

### Resume-Idempotency

- 読取と判定のみで副作用を持たない。再実行時は同一 Issue 本文から同一ルート判定に到達する

## STEP-2: QG-4 達成判定（前提確認）

### Purpose

Issue 本文の完了条件チェックボックスを最終評価・更新し、達成判定（QG-4）を行う。
完了条件の評価と状態遷移は、既存の完了条件・証拠からの導出として自律確定する（確定権限: 正規契約からの導出）。最終工程であること自体を理由に人間承認を要求しない。修正が必要な場合は正規所有工程（case-run 差し戻し等）へ戻し、人間判断は引き上げ条件（`<foundations/responsibility-boundaries>` Design 所有）に該当する場合のみとする。

### Input Resolution

1. SSoT 再構成: Issue 本文（完了条件チェックボックス）、PR 本文（capture 入力源）、test strategy セクション、SSoT コメント（verify-only 判定根拠）
2. identifier 保持: Issue番号、PR番号
3. 最小 scalar: なし
4. runtime artifact: なし

### Preconditions

- 単一 Issue クローズ ルート（STEP-1 でテーブル不存在判定）

### Procedure

達成判定は `agentdev-quality-gates` の QG-4（Final Acceptance Gate）に従い、Issue 本文の完了条件チェックボックスを最終評価・更新する。

- **完了条件チェックボックス評価・更新は case-close の責務**（QG-4）。case-run、実行担当サブエージェント、外部実行バックエンドは更新しない。case-close は case-run とは**別コンテキスト**で PR 作成後に独立して再読込し最終完了判定する。項目の機械的抽出は工程別 script（completion-checkbox-extraction step）が実行し、評価・確定（未達判定、not applicable 根拠判定）はモデルが担当する
- **契約状態記録・未追跡残存検査（完了判定の前置）**: 工程別 script（contract-state-residue-check step、`evaluateContractStateResidue`）が (a) git 管理契約の状態記録のコミット済み確認と (b) 未追跡・gitignore 対象外ファイルの残存なし確認を行う（帰属不能検出は人間確認事項とし確認なしに完了判定へ進めない）。検出時は step を失敗とし `isCloseOperationPermitted` が終了操作を抑止する（fail-closed）。詳細は [final-acceptance-evaluation.md](final-acceptance-evaluation.md) を参照する
- **トレーサビリティ check の実行前提**: `agentdev-traceability` SKILL.md「実行方法」節の実行前提に従う（`--req` 個別カンマ指定のみ、`..` 非対応、`--root` ルート明示等）。前提を満たさない実行結果は QG-4 の判定根拠に使わない
- **QG-4 checker 実測手順と baseline 規約**: checker 実測は merge 直前 HEAD・evidence 化・baseline 登録漏れ検査の3要素を満たし、baseline は provenance 付き登録のみ許容・再生成時 provenance 保全・役割分離・合否判定基準・ACT 要否確認の規約に従う。詳細は [qg4-checker-baseline.md](qg4-checker-baseline.md) を参照する
- **検証対応の3完全性ゲート（完了阻止）**: Design 対応・implementation 対応・required 行の verification 対応の欠落が残る場合、全て checked でも**完了として扱わない**（`agentdev-traceability` の check で導出。**optional 明示要件行の欠落は完全性違反に含めない**。Decision 欠落は含めない。判定の所有は本 Workflow Skill）。詳細は [final-acceptance-evaluation.md](final-acceptance-evaluation.md) を参照する
- **PR 対象範囲 vs 全体 評価スコープ判定（QG-4 観点8）**: unchecked 完了条件の達成判定前に、各完了条件の評価スコープ（PR 対象範囲 または 全体）を観点8「判定マトリクス」に従い決定する（境界ケース #1532 由来）
- **完了条件単位の最終評価**: 達成判定は正規契約から評価範囲・期待結果・反例条件・許容除外を導出し、pass / fail / blocked / not applicable で区別する（not applicable は正規契約で説明できる場合だけ許可）。形式的一致だけを達成証拠にせず、全称条件では反例探索し、工程状態を証明へ循環利用しない。構造的検査は `scripts/src/final-acceptance.ts` の `evaluateFinalAcceptance` で行い、既存の QG-4 判定手順が消費する決定的検査であり、新しい品質ゲート、新しい結果状態、恒久的な受け入れ義務台帳を構成しない。詳細は [final-acceptance-evaluation.md](final-acceptance-evaluation.md) を参照する
- **受入評価の母集団導入と終了操作への接続**: 母集団は正規完了条件から独立取得し、実行担当の報告は照合対象（条件削除・重複・空化は突合で検出し拒否）。空状態は3状態を区別し抽出失敗を「条件なし」へ変換しない。拒否・未確定時は STEP-5 の issue_close と E1〜E6 へ進まず、理由と未成立条件を記録して修正・再検証へ戻す。終了操作許可判定は `isCloseOperationPermitted`。詳細は [final-acceptance-evaluation.md](final-acceptance-evaluation.md) を参照する
- 手順、再 grep/再検査/再計測、再読込 VERIFY、未達残存時の停止、test strategy 処理完了確認（未処理項目残存時は構造化エラーで停止）の詳細は `agentdev-quality-gates` の QG-4 を参照
- mergeable 取得ポーリング、完了条件チェックボックス抽出、traceability check、full integrity suite、textlint 最終検査の機械工程は `scripts/src/close_mechanical_steps.ts`（phase: pre-merge / post-merge）の呼び出しで実行する。報告 JSON の意味レビューと状態遷移はモデルが `agentdev_gh` 経由で担当する
- PR 存在確認
- **verify-only closure の QG-4 達成判定（SSoT コメント参照）**: PR も carrier commit も存在しない完了では、case-run が記録した SSoT コメントの実行コマンド列と検証結果を判定根拠とする（検証証跡の恒久記録の正。3検査記録・新規違反 0・N/M 突合・コマンド列の再実行可能性を確認）。SSoT コメント不在・記載欠落時は QG-4 不合格として完了扱いにしない。docs_chore 特例は対象外。詳細は [final-acceptance-evaluation.md](final-acceptance-evaluation.md) を参照する

### Result

- 完了条件チェックボックス評価・更新完了（再読込 VERIFY 済み）
- 観点8 評価スコープ確定
- 完了条件単位の評価区分と `evaluateFinalAcceptance` 判定結果（違反検出、必須未達集約、close 可否）、母集団の取得状態と空状態区分、終了操作許可判定の結果
- test strategy 処理完了確認
- 対象要件行の3完全性判定結果（対応欠落の有無）
- verify-only closure 時: SSoT コメント参照手順の確認結果

### Evidence

- 完了条件チェックボックスの評価結果と再読込 VERIFY 結果、観点8 スコープ判定、test strategy 処理状態、段階ゲートの判定根拠
- 完了条件単位の評価記録: 各条件の根拠契約、検証義務、評価範囲、検証手段、取得証拠と対象成果物の状態、除外根拠、判定区分（既存証拠チャネルから追跡可能に記録。追跡不能な「独立検証済み」記録だけを最終受け入れ証拠にしない）
- 受入評価関連の判定記録（`evaluateFinalAcceptance`、母集団状態、終了操作許可判定）と verify-only closure 時の SSoT コメント参照結果

### Completion Verification

- 未達チェックボックス残存なし（残存時は構造化エラーで停止）。再読込 VERIFY 合格。必須条件に fail、blocked、未判定、未投影、証拠不足、検証不能、意味不一致、未解決反例が1件も残らず、not applicable には正規契約上の根拠あり。必須未達を warn で通過させない。3完全性ゲートの完了阻止条件を満たす（optional 欠落は理由にせず Decision 欠落は含めない）。verify-only closure 時は SSoT コメントが存在し検証結果記載が欠落していないこと

### Resume-Idempotency

- Issue 本文のチェックボックス状態（durable state、更新後に再読込）で評価済み否かを再構成する。更新済みチェックボックスを再評価しない
- verify-only closure 時は Issue コメント一覧（durable state、comment_list）から SSoT コメント有無を再構成する。不在時の完了抑止は再実行時も維持する

## resume point

- Issue 番号解決状態、Epic Wave vs 単一 Issue ルート判定
- 重複ファイルチェック結果（単一 Issue ルート）
- QG-4 完了条件チェックボックス評価・更新状態、観点8 評価スコープ、verify-only closure 時の SSoT コメント参照状態

## 関連 STEP

- 前: なし（workflow 開始）
- 次（単一 Issue ルート）: STEP-3（docs-and-spec-promotion）
- 次（Epic Wave ルート）: STEP-E1〜E6（epic-wave-close）

## 関連 Capability Skill

- Custom Tool `agentdev_gh`: Issue 本文読取
- `agentdev-epic-tracker`: Epic Issue 判定、実行構成表形式
- `agentdev-git-worktree`: 重複ファイルチェックプロシージャ
- `agentdev-quality-gates`: QG-4 Final Acceptance Gate、観点8 判定マトリクス
- `agentdev-traceability`: 3完全性ゲートの完了阻止判定手段（check。対応欠落行の導出）

## 関連ガードレール（command 側で宣言、本 reference は詳細実装）

- ガードレール（未マージ PR はクローズしない）
- 不変条件（Issue 番号省略は同一セッション内で作成済みの場合のみ）
- 不変条件（Issue 番号解決に Issue/PR 一覧取得手続き等は禁止）
- ガードレール・不変条件（未達残存時の構造化エラー停止、更新後の再読込 VERIFY 必須、チェックボックス評価・更新は case-close 専任責務、`POL-completion-checkbox-single-writer`）
