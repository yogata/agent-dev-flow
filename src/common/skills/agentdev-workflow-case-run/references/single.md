# single workflow: 単一 Issue 実行（single）


> 本 reference は `agentdev-workflow-case-run` SKILL.md の workflow 詳細である。
> STEP-S1〜S3（フェーズ判定から前置 gate 群まで）と STEP-S6（クリーンアップ・完了報告）を所有する。
> STEP-S4/S5 は [references/delegation-and-result.md](delegation-and-result.md) を参照。
> STEP-S4 の委譲では、adversarial-review の発動条件を含む実行契約は Issue 本文を正とする。Issue 本文が非発動を記す場合、その契約に従い非発動とし、非発動の判定理由と代替自己反証（却下案・緩和策・unresolved なしの確認）を PR 本文へ必須記録する。

## 目次

- STEP-S6: worktree クリーンアップ確認・完了報告
- 分離先 reference
  - [step-s1-resume.md](step-s1-resume.md): STEP-S1: フェーズ判定・再開ポイント検出
  - [step-s2-issue-judgment.md](step-s2-issue-judgment.md): STEP-S2: Issue 抽出・確認・判定
  - [step-s3-preparation.md](step-s3-preparation.md): STEP-S3: Worktree 作成・ブランチ準備・前置 gate 群（前半）
  - [step-s3-gates.md](step-s3-gates.md): STEP-S3 前置 gate 群の適用（後半）
  - [sibling-cross-check.md](sibling-cross-check.md): 並列兄弟 branch 実差分交差確認（commit・push 前置）
  - [covers-declaration-cleanup.md](covers-declaration-cleanup.md): 配布物本体 ADF-COVERS 宣言の除去可否判定（cleanup 判定）
  - [verify-only-closure.md](verify-only-closure.md): verify-only closure の検証実行と SSoT コメント記録
  - [test-scope-selection.md](test-scope-selection.md): 試験影響範囲判定と実行試験範囲の特定

## STEP-S1: フェーズ判定・再開ポイント検出

詳細は [step-s1-resume.md](step-s1-resume.md) を参照。

## STEP-S2: Issue 抽出・確認・判定

詳細は [step-s2-issue-judgment.md](step-s2-issue-judgment.md) を参照。

## STEP-S3: Worktree 作成・ブランチ準備・前置 gate 群

詳細は [step-s3-preparation.md](step-s3-preparation.md)・[step-s3-gates.md](step-s3-gates.md) を参照。

## 並列兄弟 branch 実差分交差確認（commit・push 前置）

詳細は [sibling-cross-check.md](sibling-cross-check.md) を参照。

## 配布物本体 ADF-COVERS 宣言の除去可否判定（cleanup 判定）

詳細は [covers-declaration-cleanup.md](covers-declaration-cleanup.md) を参照。

## verify-only closure の検証実行と SSoT コメント記録

詳細は [verify-only-closure.md](verify-only-closure.md) を参照。

## 試験影響範囲判定と実行試験範囲の特定（検証義務ベースの試験範囲選択）

詳細は [test-scope-selection.md](test-scope-selection.md) を参照。

## STEP-S6: worktree クリーンアップ確認・完了報告

### Purpose

委譲 result を受領した後の worktree 状態を確認し、L2 内訳を含む完了報告を出力する。

### Input Resolution

1. SSoT 再構成: 委譲 result（PR URL、Issue コメント）、worktree の git status
2. identifier 保持: Issue番号、PR番号
3. 最小 scalar: L2 タイムスタンプ（本 Step 開始・終了時刻、JST）
4. runtime artifact: なし

### Preconditions

- STEP-S5 で result 処理完了（completed-pr 時は最終 gate 合格後）

### Procedure

- 未コミット変更あり: 報告してユーザーの指示に従う。自動的な破棄、コミットは行わない
- 未コミット変更なし: 完了報告へ。runtime workspace のクリーンアップは harness 側の責務であり（charter 原則、harness 分離モデル Design 参照）、case-run は関与しない
- **tmp/ 残存確認**: 当該実行で `.agentdev/tmp/` に作成した一時ファイルが残存していないことを確認する。残存時は workflow 側 cleanup 規定（当該実行内での削除）に従って処理し、残存ファイルと対応結果を完了報告に明示する
- 完了報告 template に従って出力する（実行担当サブエージェント result 状態、PR番号を含める）。verify-only closure 時は PR番号の代わりに SSoT コメント（検証証跡）の記録済み確認を含める
- 本 Step（worktree クリーンアップ）の開始時刻・終了時刻（JST）を記録し、worktree クリーンアップ時間を計測する。完了報告に L2 タイムスタンプ内訳（worktree 設定時間、実行担当サブエージェント実行時間、worktree クリーンアップ時間）を含める

### Result

- worktree 状態・tmp/ 残存確認結果、完了報告（result 状態、PR番号、L2 内訳）

### Evidence

- git status 結果、tmp/ 残存確認結果、完了報告出力

### Completion Verification

- 完了報告に result 状態と L2 内訳が含まれていること
- 当該実行で `.agentdev/tmp/` に作成した一時ファイルが残存していないこと（残存時は対応結果を報告済みであること）

### Resume-Idempotency

- 報告のみの STEP であり副作用を持たない。再実行時は最新の git status と result から再構成する

## 関連 STEP

- 前: STEP-S5（delegation-and-result.md）
- 次: なし（workflow 終了）

## 関連 Capability Skill

- `agentdev-git-worktree`: worktree 作成、worktree 内判定ヘルパー
- `agentdev-epic-tracker`: 親Epic 実行構成表の子状態更新
- `agentdev-quality-gates`: QG-3 前置 staleness check
- 本スキル「再開プロトコル（resume protocol）」節: 再開フェーズ判定
- `agentdev-workflow-req-define`: チェックボックス品質基準

## 関連ガードレール（command 側で宣言、本 reference は詳細実装）

- ガードレール（全ファイル操作は worktree 内で実行、`POL-worktree-isolation`）
- ガードレール・不変条件（STEP-S3 precondition gate、worktree root 相対パス引き渡し）
- ガードレール・不変条件（QG-3 前置 staleness check、差異検出時の引き渡しと差異報告、blocked 遷移と Root Case 指定の正規再開経路）

## 関連ガイドライン

- **テスト戦略（TS）標準手順**: 関数削除を伴う Issue の test strategy には、削除対象関数の全使用箇所 grep 確認手順を含める（L-014、PR #1140 / #1139 Epic #1138 由来。詳細は `agentdev-workflow-req-define` 参照）
- **Windows PowerShell 外部 CLI 出力のエンコーディング防御**: 検証・比較系タスク（Issue 本文読取、検証結果の文字列突合、stdout 退避等）で PowerShell 経由の gh / git 出力を扱う場合の防御手順（Issue #2634 の4障害事例由来）。PowerShell はネイティブコマンド（gh、git）の UTF-8 出力をコンソールコードページ（cp932）でデコードするため、パイプ・変数キャプチャ・リダイレクト経由の文字列処理で mojibake と静かな情報欠落が発生する:
  - (1) Issue/PR 書き込み系: gh CLI 書き込み操作（Issue 本文更新等の body-file 渡し）では UTF-8 ファイル文字化けが発生した事例があるため、UTF-8 (BOM なし) JSON ファイル渡しと読み戻し検証が Tool 実装の内側に隠蔽された Custom Tool `agentdev_gh` 経路へ標準化済みである。Issue/PR 操作は Custom Tool `agentdev_gh` を標準とし、gh 書き込み系の直接実行は行わない。書き込み後の検証は Tool の VERIFY 手順（読み戻し検証）で行う
  - (2) gh 読み取り系: `--jq` は複数行文字列を正しく扱えない事例がある（実際の文字数より大幅に少なく取得される）。`--json` 全体取得 + `ConvertFrom-Json` パースへ標準化する。`--jq` は単一行フィールドに限定し、取得結果の文字数突合 VERIFY を必須とする
  - (3) 退避・書き戻し: stdout 直接パイプ・変数キャプチャで多バイト文字列を受け取らない。UTF-8 明示のファイル退避（`Out-File -Encoding utf8`）→ Read ツール参照に置き換える。書き戻しは JSON payload + `gh api --input` に統一する
  - (4) git 出力解析: `[Console]::OutputEncoding` の UTF-8 設定に加え、生バイト系コマンド（`git grep` 等の件数カウント）によるクロスチェックを行う。Windows 環境での git 出力処理の詳細は `agentdev-git-worktree` の「Windows git 出力のエンコーディング処理」（`references/git-common-procedures.md`）を参照する
  - **静かな欠落の運用指針**: エンコーディング破損と情報欠落は例外を投げず、部分的な成功として通過する。検証・比較系タスクでは、取得文字数と件数の突合を検証手順に含め、欠落の疑義を検証結果に残す
- **エラー処理**: エラー発生時の対応は本スキル公開知識節「case-run オーケストレーション知識」に従う。result が blocked/failed の場合、Issue コメント（SSoT）を参照して停止理由、再開ポイントをユーザーに報告する
