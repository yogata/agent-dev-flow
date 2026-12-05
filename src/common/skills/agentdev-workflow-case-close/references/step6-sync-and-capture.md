# STEP-6 詳細: クリーンアップ・Capture 回収・永続化（step6-sync-and-capture）

> 本 reference は `agentdev-workflow-case-close` SKILL.md の制御平面 STEP-6 詳細である。hub は [cleanup-and-capture.md](cleanup-and-capture.md)。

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

`agentdev-workflow-learning-promote` スキル「learning capture（学びの入口）」節（manual reference）に従い、エージェントが自ら学びの有無を判断（**ユーザーに学びの有無を問うことは禁止**）。

- 学びあり → `.agentdev/backlog/learning/inbox/` に直接追記 → 通知
- 採用済み成果物取り込み判定 → `agentdev-workflow-learning-promote` スキル「learning pipeline 共通知識（capture → promote）」節（manual reference）の deferred ルール

##### Capture 回収責務

PR 本文の `## Findings / Capture候補` セクションから intake/ learning を分離回収する。

- **intake 候補**: `.agentdev/backlog/intake/inbox/`
- **learning 候補**: `.agentdev/backlog/learning/inbox/`
- **Epic 横断回収**: Epic 単位で一括回収
- **Capture 境界**: intake/ learning 境界は `agentdev-workflow-case-run` の公開知識節「case-run オーケストレーション知識」を参照。intake と learning を別々の成果物として扱う
- **一時会話コンテキスト不入力**: case-run の一時会話コンテキスト（ローカル変数、中間ファイル等）を capture の入力として使用しない。capture 情報の入力源は PR 本文のみ
- **verify-only closure の N/A 適用**: verify-only closure（PR も carrier commit も存在しない Issue 完了）では PR 本文が存在しないため capture 回収は N/A とする。SSoT コメントを capture 入力源として扱わない（SSoT コメントは検証証跡チャネルであり capture チャネルではない）

#### STEP-6-5: ドメイン状態永続化

`agentdev-git-worktree` に従い `.agentdev/` 配下を commit/push。
learning と intake を同一 commit に含める。

> **auto-close 回避の留意点**: 本コマンド名 `case-close` は "close" を含む複合語。
> コミットメッセージに `(case-close #N)` 等のコマンド名と Issue 番号の近接表記を用いると、GitHub が "close" を auto-close キーワードと誤認し Issue を意図せずクローズするリスクがある。
> コミットメッセージのフォーマットは `agentdev-workflow-lifecycle` skill の「コミットメッセージ規約」節（auto-close 回避を含む）に従い、コマンド名と Issue 番号を分離し `#` 記号による近接参照を避けること（例: `case-close for Issue N`）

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

