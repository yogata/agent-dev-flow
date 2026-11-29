# STEP-5/6: Post-merge・Issue クローズ・クリーンアップ・Capture 回収・永続化（cleanup-and-capture）

> 本 reference は `agentdev-workflow-case-close` SKILL.md の制御平面（STEP 一覧）STEP-5, STEP-6 詳細である。
> Post-merge テスト戦略検証、Issue クローズ、worktree/ローカルブランチ削除、親Epic 自動クローズ判定、実行前同期（main）、Capture 回収、学び検知、ドメイン状態永続化、完了報告を提供する。

## 目次

- STEP-5: Post-merge テスト戦略検証・Issue クローズ
- STEP-6: クリーンアップ・Capture 回収・永続化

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

## STEP-6: クリーンアップ・Capture 回収・永続化

### Purpose

worktree/ローカルブランチ削除、親Epic 自動クローズ判定、実行前同期、Capture 回収、学び検知、ドメイン状態永続化、tmp/ 残存確認、完了報告を実施する。

### Input Resolution

1. SSoT 再構成: PR 本文（`## Findings / Capture候補`）、Epic Issue 本文（実行構成表、子Issue 状態）、git 状態
2. identifier 保持: Issue番号、親Epic 番号
3. 最小 scalar: なし
4. runtime artifact: なし

### Preconditions

- 単一 Issue クローズ ルート
- STEP-5 で Issue クローズ完了

### Procedure

#### STEP-6-1: ローカルブランチ、worktree 削除

`agentdev-git-worktree` の worktree 削除手順に従う。

- **未コミット変更検出**: `agentdev-git-worktree` skill に従い
- **remove 前退避ファイル掃除**: `git worktree remove` の実行前に、worktree 内の退避ファイル（`.agentdev/tmp/`〔worktree root 相対〕配下の checker stdout / stderr 分離退避、検査入力 JSON 等の一時ファイル）を列挙し、削除する。あわせて、依存整備物（`node_modules`・`vendor/` 等の gitignore 対象で本検証のために作成した整備実体）も掃除対象へ含める（列挙・削除手順の詳細は `agentdev-git-worktree` references `worktree-operations.md`「remove 前退避ファイル掃除」節を参照する）。削除は明示パス指定とし、ドメイン状態（`.agentdev/` 配下の tmp/ 以外）は削除対象外とする
- **`--force` 不使用の維持**: worktree remove は `--force` を付けずに実行する（現行運用の維持）。退避ファイルの残存により remove が失敗した場合は、残存退避ファイルを確認・掃除してから再試行する
- **squash merge 済みの場合**: 当該 worktree が隔離されている（専用 worktree + branch で index が独立）場合のみ `git checkout .` で破棄可
- **共有作業ツリー（main worktree）では `git checkout .` は禁止**（他セッション変更の無差別破壊）
- 本 Step は worktree 削除フェーズ内の隔離 worktree でのみ実行する
- **runtime workspace のクリーンアップは harness 側の責務**（charter 原則、harness 分離モデル Design 参照）、case-close は関与しない
- worktree remove → Permission denied 時は停止（リトライは skill 定義に従う）
- ローカルブランチ削除（squash merge 後の条件付き `-D` は skill 定義に従う）
- リモートブランチ削除は実行しない（GitHub の deleteBranchOnMerge 自動削除に委譲）
- ローカルブランチ・worktree の削除失敗時は警告表示して停止すること

#### STEP-6-2: 親Epic Issue 更新

`agentdev-epic-tracker` スキル参照。

- **Issue 本文から親Epic Issue 番号を特定**: `親Epic: #{N}` パターン
- **Parent なし** → スキップ
- **ステータストラッキング表を更新** → `agentdev_gh` issue_update（読み戻し検証済み）
- **子Issue 状態事前取得**: `agentdev_gh` の issue_read 操作で全子Issue の OPEN/CLOSED 状態を一覧取得しログ出力
- **Epic 自動クローズ判定**: 全子Issue CLOSED → 自動クローズ。1件以上 OPEN → スキップ

#### STEP-6-3: 実行前同期

##### STEP-6-3-1: 重複ファイルチェック再実行

`git pull --ff-only` 直前に、`agentdev-git-worktree` の「PR merge 前重複ファイルチェック」プロシージャを再実行する（L-013、PR #1128 由来、共有 main worktree で STEP-1-1 実行時点から STEP-6-3-1 実行までの間に並列セッションが加えた未コミット変更を検知するため）。
重複ファイルを検出した場合、構造化エラーで停止しユーザーによる対応（stash/commit/checkout）を促すこと。

**untracked 競合の安全解消手順（同一性証明成立時の限定経路）**: worktree 実行 Workflow が main リポジトリ側に git 管理対象ファイルを生成し、同一パスを PR 側で commit した場合、`git pull --ff-only` は当該パスを untracked 競合として失敗し得る。この場合、次の安全解消手順を同一性証明が成立したときに限り適用する。同一性が証明できない場合は前述のとおり構造化エラーで停止しユーザー対応を促す（既存の停止規定は維持する）。

- **前提条件（同一性証明）**: `git cat-file` で origin/main 側の当該パスの blob を取得し、untracked 側ファイルとの sha256 比較によりバイト同一性を証明する
- **同一性証明成立時のみ**: untracked 側ファイルを削除し、`git pull --ff-only` で復元する
- **復元後の再確認**: 復元後に再度 hash を確認し、origin/main 側 blob と一致することを検証する
- **同一性不証明時**: 構造化エラーによる停止を維持し、ユーザーによる対応（stash/commit/checkout）を促す。本手順は無条件の停止のみの運用を同一性証明の成立条件付きで狭めるものであり、停止規定自体を変更しない

##### STEP-6-3-2: 同期リスク事前検出・代替同期手順選択

`git pull --ff-only` 直前に、`agentdev-git-worktree` の「git 同期リスク事前検出プロシージャ」に従い、worktree 状態（dirty tree）・並列実行による ref lock 競合・main 以外のブランチ占有の3リスク事前検出と代替同期手順選択を実行する。
同期対象のブランチは main である。
`agentdev-git-worktree` に従い `git pull --ff-only` を実行（ローカル変更事前チェック、hash 検証、不一致時は評価・承認のやり直し）。

#### STEP-6-4: 学びの検知・抽出・Capture 回収

##### 学び検知

`agentdev-learning-capture` スキル（manual reference）に従い、エージェントが自ら学びの有無を判断（**ユーザーに学びの有無を問うことは禁止**）。

- 学びあり → `.agentdev/backlog/learning/inbox/` に直接追記 → 通知
- 採用済み成果物取り込み判定 → `agentdev-learning-pipeline`（manual reference）の deferred ルール

##### Capture 回収責務

PR 本文の `## Findings / Capture候補` セクションから intake/ learning を分離回収する。

- **intake 候補**: `.agentdev/backlog/intake/inbox/`
- **learning 候補**: `.agentdev/backlog/learning/inbox/`
- **Epic 横断回収**: Epic 単位で一括回収
- **Capture 境界**: intake/ learning 境界は `agentdev-workflow-orchestration`（capture-boundaries）を参照。intake と learning を別々の成果物として扱う
- **一時会話コンテキスト不入力**: case-run の一時会話コンテキスト（ローカル変数、中間ファイル等）を capture の入力として使用しない。capture 情報の入力源は PR 本文のみ
- **verify-only closure の N/A 適用**: verify-only closure（PR も carrier commit も存在しない Issue 完了）では PR 本文が存在しないため capture 回収は N/A とする。SSoT コメントを capture 入力源として扱わない（SSoT コメントは検証証跡チャネルであり capture チャネルではない）

#### STEP-6-5: ドメイン状態永続化

`agentdev-git-worktree` に従い `.agentdev/` 配下を commit/push。
learning と intake を同一 commit に含める。

> **auto-close 回避の留意点**: 本コマンド名 `case-close` は "close" を含む複合語。
> コミットメッセージに `(case-close #N)` 等のコマンド名と Issue 番号の近接表記を用いると、GitHub が "close" を auto-close キーワードと誤認し Issue を意図せずクローズするリスクがある。
> コミットメッセージのフォーマットは `agentdev-conventional-commits` skill の「GitHub auto-close 回避ガイドライン」に従い、コマンド名と Issue 番号を分離し `#` 記号による近接参照を避けること（例: `case-close for Issue N`）

#### STEP-6-6: tmp/ 残存確認

当該実行で `.agentdev/tmp/` に作成した一時ファイルが残存していないことを確認する。
worktree remove 前の退避ファイル掃除（STEP-6-1 の remove 前退避ファイル掃除手順）で削除漏れがあった場合はここで検出される。
残存時は workflow 側 cleanup 規定（当該実行内での削除）に従って処理し、残存ファイルと対応結果を STEP-6-7 の完了報告に明示する。

#### STEP-6-7: 完了報告

完了報告 template に従って出力。
結果状態に応じた種別を選択。

| 結果状態 | template 種別 |
|---|---|
| 全系統成功 | `.opencode/commands/agentdev/templates/case-close/standard.md` |
| `.agentdev` push 失敗 | `agentdev-push-failed.md` |
| ブランチ・worktree 削除失敗 | `worktree-cleanup-failed.md` |

GitHub 完了後に `.agentdev` push 失敗の場合は standard 種別を使用してはならない。
**結果状態の分離報告**: GitHub 側完了状態、`.agentdev` 永続化状態、ローカルブランチ削除状態を独立して報告。
資源回収は操作応答だけで成功とせず、当該実行が所有する worktree・branch・一時ファイルの実在を読み戻す。保持は retained、削除後も残存または読取不能なら回収失敗とし、reclaimed と混同しない。終了判定記録は `reclaimCloseAcceptanceRecord` が削除後の不存在を確認する。範囲外の worktree・branch・ファイルを削除せず、回収失敗だけを理由に成功済み merge や Issue close を再送しない。

### Result

- worktree/ローカルブランチ削除完了
- 親Epic 自動クローズ判定・更新完了
- 実行前同期完了（main への `git pull --ff-only`）
- Capture 回収完了（intake/learning 分離）
- 学び検知完了
- `.agentdev/` 永続化完了
- tmp/ 残存確認完了（残存時は対応結果を報告）
- 完了報告出力

### Evidence

- worktree・ローカルブランチ削除結果、親Epic 更新の VERIFY 結果、重複ファイルチェックとリスク検出結果、Capture 回収ファイル群、`.agentdev/` commit hash と push 結果、tmp/ 残存確認結果、完了報告出力

### Completion Verification

- worktree/ローカルブランチ削除が完了（失敗時は警告表示して停止）していること。Capture 回収が intake/learning 分離済みであること。結果状態の分離報告（GitHub 側、`.agentdev` 永続化、ローカルブランチ削除）がなされていること。当該実行で `.agentdev/tmp/` に作成した一時ファイルが残存していないこと（残存時は対応結果を報告済みであること）

### Resume-Idempotency

- worktree・ローカルブランチの非存在、Capture 回収済みファイル、`.agentdev/` の commit/push 状態（durable state）で再開点を判定する。削除済みリソースの再削除、回収済み capture の再回収を行わない

## resume point

- CI 通過状態、Issue close 状態
- worktree/ローカルブランチ削除状態
- 親Epic 自動クローズ判定結果、子Issue 状態一覧
- 実行前同期状態（重複ファイルチェック、同期リスク検出）
- Capture 回収状態（intake/learning 分離）
- 学び検知状態、`.agentdev/` commit/push 状態

## 関連 STEP

- 前: STEP-4（pr-merge-and-conflict）
- 次: なし（workflow 終了）

## 関連 Capability Skill

- Custom Tool `agentdev_gh`: Issue 本文更新、Issue close、comment_create による対応記録コメント、子Issue 状態取得
- `agentdev-git-worktree`: worktree/branch 削除、重複ファイルチェック、git 同期リスク検出、`git pull --ff-only`、並列実行安全ステージング
- `agentdev-epic-tracker`: 親Epic Issue 本文ステータステーブル更新、Epic 自動クローズ判定
- `agentdev-learning-capture`: 学び検知・抽出（エージェント自律）
- `agentdev-learning-pipeline`: deferred ルール、採用済み成果物取り込み判定
- `agentdev-intake-pipeline`: intake inbox への Capture 回収
- `agentdev-workflow-orchestration`: capture 境界（intake/learning 分離）
- `agentdev-workflow-templates`: 完了報告 template
- `agentdev-conventional-commits`: GitHub auto-close 回避ガイドライン
- `agentdev-project-extensions`: project extension 読込

## 関連ガードレール（command 側で宣言、本 reference は詳細実装）

- 不変条件（ローカルブランチ、worktree 削除は必ず実行、失敗時は警告表示して停止。remote ブランチの削除は GitHub の deleteBranchOnMerge 自動削除に委譲し case-close は実行しない）
- 不変条件（`git pull --ff-only` は必ず実行、pull 前 ローカル変更チェック、hash 検証必須）
- 不変条件（テスト戦略チェックボックスを必ず更新）
- 不変条件（コメントテンプレートの【必須】セクション確認）
- 不変条件（学びの検知はエージェント自律、ユーザーに問わない）
- 不変条件（intake と learning を混合した単一成果物にしない、learning と intake を同一 commit に含める、今回の完了条件に含まれる未対応事項を intake に逃がして完了扱いにしない）
- ガードレール（STEP-6-5 の commit は並列実行安全ステージングプロシージャに従い、明示パスでステージ、`git add` は `.agentdev/` 全体の一括スコープにしない）
- 不変条件（STEP-6-6 は当該実行で `.agentdev/tmp/` に作成した一時ファイルの残存なしを確認、残存時は cleanup 規定に従い処理して報告）
- 不変条件（STEP-6-7 は結果状態を分離して報告、`.agentdev` push 失敗時は完了扱いにしない）
- ガードレール・不変条件（case-close の capture 責務は「回収・保存」、Design status 昇格は case-close の責務、Design 確定候補の処理は `## Design確定候補` を入力とし `## Findings / Capture候補` とは区別）
- ガードレール（`git pull --ff-only` 実行前に worktree 状態・ref lock 競合・main 以外のブランチ占有の3リスクを事前検出し代替同期手順を選択、同期対象は main）
