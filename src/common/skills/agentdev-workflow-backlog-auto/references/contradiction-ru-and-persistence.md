# STEP 詳細: 矛盾検出 / RU 生成・成果物削除 / Git 永続化・完了報告（backlog-review）

> 本 reference は `agentdev-workflow-backlog-auto` SKILL.md「backlog-review 工程」節の制御平面（STEP 一覧）STEP-6〜STEP-7 詳細である。
> SKILL.md は control plane として STEP 遷移を管理し、本 reference は各 STEP の実行詳細を提供する。

## 目次

- STEP-6: 矛盾検出・追加判断
- STEP-7: RU 生成・知識文書保存・成功成果物削除

## STEP-6: 矛盾検出・追加判断

### Purpose

採用済み成果物間の矛盾を検出し、検出された場合のみユーザーに追加判断を求める。

### Input Resolution

- STEP-5 で承認確定した RU 構成案（中断時は promoted/ 実ファイルから再構築する）
- 矛盾検出ロジック、出力形式は `agentdev-workflow-backlog-auto` の公開知識節「バックログレビュー統合知識」の判断基準に従う
- STEP-4 の review で指摘された矛盾は本 STEP へ引き継がれる（矛盾の判定、partial success 扱い、ユーザー追加判断への委ねは本 STEP の既存ロジックが正）

### Preconditions

- 承認確定済み（STEP-5 完了）

### Procedure

1. RU 構成案に含まれる採用済み成果物間の矛盾を検出する
2. 矛盾が検出されない場合: そのまま STEP-7 へ進む（単一承認で RU 生成扱い。追加の HITL は不要）
3. 矛盾が検出された場合のみ、ユーザーに追加判断を求める。
矛盾する artifact を RU 化せずユーザーに確認する。
自動解決しない
4. 矛盾しない artifact は通常通り RU 化する（partial success）

### Result

- 矛盾検出結果（なし / あり + ユーザー追加判断結果、partial success 扱いの確定）

### Evidence

- 矛盾検出結果、追加判断の対話記録（検出時）

### Completion Verification

- 矛盾検出の実行結果が記録されていること
- 検出時に自動解決していないこと（ユーザー判断を経ていること）

### Resume-Idempotency

- promoted/ 実ファイルから矛盾検出を再実行できる。不可逆処理を含まないため再実行に副作用がない

## STEP-7: RU 生成・知識文書保存・成功成果物削除

### Purpose

RU を生成し、承認済みの docs/knowledge/ 知識文書保存を実行し、RU 生成または知識文書保存が成功した採用済み成果物のみを削除する。

### Input Resolution

- STEP-5 で承認確定した RU 構成案、STEP-6 の矛盾検出結果（durable state: promoted/ 実ファイル、RU-ID）
- RU 生成ルール、frontmatter スキーマ、depends_on 検証は `agentdev-workflow-backlog-auto` の公開知識節「バックログレビュー統合知識」の判断基準に従う
- docs/knowledge/ 知識文書保存・知識の削除・保留の実行境界は `agentdev-workflow-backlog-auto` の公開知識節「バックログレビュー統合知識」の docs/knowledge/ 知識文書保存と backlog 自体の処置の契約に従う
- docs/knowledge/ 直接保存手順の正規原本は backlog-review Design「learning 由来プロジェクト知識の docs/knowledge/ 直接保存」節、操作種別判定基準は `agentdev-workflow-backlog-auto` の公開知識節「バックログレビュー統合知識」の docs/knowledge/ 知識文書保存と backlog 自体の処置の契約に従う
- session由来RU の生成形式は一時成果物ライフサイクル要件と artifact-contracts Design「RU アーティファクト契約（session由来RU）」セクションを正規原本とする

### Preconditions

- 承認確定、矛盾処理完了であること
- 矛盾により除外された成果物がある場合は、ユーザーの追加判断が確定していること
- docs/knowledge/ 知識文書保存の処置がある場合は、操作種別（新規、更新、置換、削除）ごとの変更内容が STEP-5 で承認済みであること

### Procedure

1. RU 構成案に基づき `.agentdev/backlog/req-units/RU-*.md` を生成する（frontmatter: `source_type`, `generated_by`, `generated_at`, `status`, `depends_on`, `tentative_classification`, `sources` / 本文: Sources, Source Summary, 統合理由, 要件化の方向）
   - **採番の git 履歴検査（生成の前置・fail-closed）**: `agentdev-workflow-backlog-auto` の公開知識節「バックログレビュー統合知識」の RU 生成採番規則に従い、採番の前に git 履歴検査（`git log --all` 相当、消費済み・削除済み RU 番号を含む使用済み集合の収集）を実行する。履歴検査が実行できない環境では採番を確定せず、履歴検査不能の理由（実行した手段と失敗内容）を報告して停止する（履歴検査不能を検査済みとして扱わない）
   - **履歴検査実施記録**: 履歴検査の実施（実行手段、収集した使用済み番号の範囲、衝突の有無、確定した提案番号）を進捗記録（Evidence）に残す。衝突により採番を進めた場合は代替番号の決定根拠も記録する
2. session由来RU（`source_type: chat`、`generated_by: session`）の場合は、正規原本（一時成果物ライフサイクル要件、artifact-contracts Design「RU アーティファクト契約（session由来RU）」）へ委譲した要件（二段階承認、frontmatter 必須フィールド、`agreement_confirmed_at`、session 論理URI、RU 本文必須8セクション、永続ID 採番）に従う
3. depends_on 検証を実行する（RU-ID のみ許容、unresolved、循環の検証）
  4. docs/knowledge/ 知識文書保存処置を実行する。STEP-5 で承認済みの操作種別（新規、更新、置換、削除）に従い、整形済み知識文書（1知識1ファイル、kebab-case slug、必須内容5項目）を docs/knowledge/ へ書き込む。承認なしの docs/knowledge/ 書き込みは行わない（docs/knowledge/ 知識文書契約の利用者承認要件）。docs/knowledge/ への書き込みは git 永続化対象の副作用である。知識文書の保存が確認できた採用済み成果物を promoted から削除する（バックログ統合要件の成功成果物削除規定）
5. RU 生成が成功した採用済み成果物のみを削除する。
削除条件は当該成果物が RU に取り込まれ、RU ファイルの生成が確認できた場合のみ。
RU 化に失敗した成果物、矛盾により除外された成果物は残置する
6. docs/knowledge/ 知識の削除処置は、STEP-5 で明示承認済みの場合に限り実行し、該当採用済み成果物を promoted から削除する。保留および project-local 資産への昇華指示（指示出力型）の成果物は promoted に残置する
7. 削除結果、知識文書保存結果、RU 以外の処置の実行結果を記録する。
削除済み成果物の記録には、パスに加えて prune を跨ぐ代替識別子（生成した RU の番号、元 intake / learning item のタイトル、関連 Case 番号）を含める。
これは Issue / PR 本文の evidence 記録（path + prune 後耐久識別子の併記。evidence 記録規約は `agentdev-workflow-templates` Design「review_dispositions 証跡セクション」節が正規所有）との突合手順の前提である。
後続工程・監査で evidence path の不在が指摘された場合、本記録との突合により、当該 path の不在が prune 済みか欠落かを判別できる。

### Result

- `.agentdev/backlog/req-units/RU-*.md`
- 承認済み docs/knowledge/ 知識文書の保存
- RU 化成功成果物、知識文書保存成功成果物の削除、docs/knowledge/ 知識の削除処置の実行、残置成果物の記録

### Evidence

- 生成済み RU のファイルパス一覧、採番の git 履歴検査の実施記録（実行手段、収集した使用済み番号の範囲、衝突の有無、衝突時は代替番号の決定根拠。履歴検査不能時は実行した手段と失敗内容）、docs/knowledge/ 知識文書の保存結果（操作種別と対象ファイル）、削除/ 残置の成果物一覧（削除済み成果物には prune を跨ぐ代替識別子〔RU 番号、learning タイトル、関連 Case 番号〕を含む）、RU 以外の処置別の実行結果

### Completion Verification

- RU 構成案の全 RU について RU ファイルが生成されていること（矛盾除外分を除く）
- 採番の git 履歴検査が実行され、提案番号が履歴上の使用済み番号（消費済み・削除済みを含む）と衝突していないこと。履歴検査の実施が進捗記録（Evidence）に残っていること。履歴検査不能の場合は採番が確定されず理由が報告されていること（履歴検査不能が成功扱いになっていないこと）
- docs/knowledge/ 知識文書の書き込みが承認済み操作種別に一致していること。承認なしの書き込みが 0件であること
- RU 生成成功分、知識文書保存成功分の成果物のみが削除されていること
- docs/knowledge/ 知識の削除処置が明示承認済みのものに限られていること

### Resume-Idempotency

- 生成済みの RU は再生成しない。req-units/、docs/knowledge/、promoted/ の実ファイル状態から削除未完了の成果物を特定し、残処理のみ実行する
- RU 実ファイルと docs/knowledge/ の知識文書実ファイルの存在が承認・生成・保存証跡となる

STEP-8（Git 永続化・完了報告）の実行詳細は [git-persistence-and-report.md](git-persistence-and-report.md) を参照する。
