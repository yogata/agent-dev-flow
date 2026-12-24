---
title: ローカルIssue共通スキーマ
status: accepted
created: 2026-06-20
updated: "2026-12-23"
---
<!-- ADF-COVERS(implementation): REQ-009-014, REQ-009-026, REQ-009-027, REQ-009-028, REQ-009-029, REQ-009-030, REQ-009-031, REQ-009-032, REQ-009-033, REQ-009-034, REQ-009-037, REQ-009-039 -->
<!-- ADF-COVERS(implementation): REQ-127-005 -->
<!-- ADF-COVERS(implementation): REQ-011-007 -->
<!-- ADF-COVERS(implementation): REQ-100-001 -->
<!-- ADF-COVERS(design): REQ-009-029, REQ-009-033 -->
<!-- ADF-COVERS(design): REQ-011-036, REQ-011-037, REQ-011-039, REQ-011-040 -->

# ローカルIssue共通スキーマ

本 Design の状態記述は ADF v4 ライフサイクル状態機械（workflows/lifecycle-state-machine.md）の backend 抽象・物理写像が一般化契約として被覆する。

> **Scope**: 本 Design は agent-dev-flow リポジトリのリポジトリ内部設計文書である（REQ-001）。
> ローカル版 OpenCode 導入先リポジトリで運用されるローカルIssueの共通スキーマ、role 条件付きスキーマ、採番、見出しを定義する。
> 実行時配布対象ではなく、実行時コマンドは本ファイルに依存しない（REQ-001）。
> REQ-009 の詳細仕様を正とする。role、kind、状態の意味論は issue-tracking Design を正とし、本 Design は物理表現の写像に徹する。
> ローカルIssue仕様の原本は本 Design であり、`src/common/tools/agentdev-gh/local/case-schema/` 配下の定義は操作用定義（原本ではない）とする。

## 目的

GitHub Issue / PR を使わない個人利用環境（ローカル版 OpenCode）で、Issue / PR 相当の永続情報を保持するローカルIssueの構造を定義する（REQ-009-026〜033）。
ローカル版の Custom Tool（agentdev_gh の Local 実装）は本 Design に従って `.agentdev/issues/issue-{NNNN}.md` を読み書きする。上位の Command / Workflow / Capability は .agentdev/issues/ を直接読み書きせず、通常版と同一の Tool 操作契約経由でのみローカルIssueを操作する。

## 配置先と採番

- パス: `.agentdev/issues/issue-{NNNN}.md`
- `{NNNN}`: 4 桁ゼロ埋め番号（例: `0001`, `0042`）。GitHub Issue 番号に対応する一つの共通採番空間とし、role（tracking/case）ごとに採番を分けない
- 新規作成時は `.agentdev/issues/issue-*.md` の既存最大番号 + 1 を使用する。欠番は再利用しない（過去に削除、リネームされた番号を再採番しない）
- 同一番号のファイルが既に存在する場合、作成側は停止する（上書きしない）
- 複数プロセスによる同時作成の排他制御は対象外とする（暫定ローカル版の前提）
- リポジトリ管理対象: `.agentdev/issues/` 配下のローカルIssueは Issue / PR 相当の永続情報としてリポジトリ管理対象とする

## 共通メタデータ（YAML 前書き）

全ローカルIssueが持つ共通メタデータ。各フィールドの型、必須/任意、値域を定義する。

| フィールド | 型 | 必須/任意 | 値域、制約 |
|---|---|---|---|
| `id` | 文字列 | 必須 | `issue-{NNNN}` 形式。ファイル名 `issue-{NNNN}.md` と一致すること |
| `title` | 文字列 | 必須 | 自由記述。Issue の概要を簡潔に表す日本語または英語。書式は Issue タイトル記述規則（`workflows/issue-title-policy` Design）に従い、GitHub 版の起票経路と同一の役割別書式を適用する。本 Design は書式を複製しない |
| `role` | 文字列（enum） | 必須 | `tracking` / `case`。role の意味論は issue-tracking Design が所有する |
| `status` | 文字列（enum） | 必須 | role ごとの値域（後述）から選択される |
| `created_at` | 文字列（日時） | 必須 | ISO 8601 形式（例: `2026-06-20T21:39:00+09:00`） |
| `updated_at` | 文字列（日時） | 必須 | ISO 8601 形式。最終更新日時 |
| `closed_at` | 文字列（日時）または空 | 条件付き必須 | role ごとの終端状態の場合のみ値を持つ。それ以外では空文字列またはフィールド値なし |
| `labels` | 配列（文字列） | 必須 | role ごとの値域（後述）から選定。補助分類であり状態遷移やワークフロー状態の代替として扱わない |
| `comment_seq` | 数値 | 任意 | コメント採番の最高水位標 |

### role: case の条件付きフィールド

role: case のローカルIssueは工程別の再開入口フィールドを持たない。`resume_command` を廃止する。再開入口は Root Case 指定に共通化し、経路解決は Root Case の正規状態、Epic 実行構成、既存成果物、実行の生存状況の照合で行う（REQ-006-114）。

### YAML 前書きに含めないフィールド

`work_type`、`source`、`branch`、`base_branch` を YAML 前書きに持たせない。
ブランチ情報はブランチを使った場合のみ role: case の `## マージ結果` セクションに記録する。

## role: tracking の条件付きスキーマ

追跡Issueの物理表現。保持する情報の意味論（role、kind、状態と状態遷移、再評価・解決・反映追跡の意味）は issue-tracking Design を正とする。

- `status` 値域: 追跡Issue 6状態の論理トークンと同一値（`created`、`in-discussion`、`on-hold`、`ready`、`resolved`、`closed`）。issue-tracking Design の状態の三段写像に従う
- `labels` 値域: 原則空配列。通常ラベルの任意付与可（labels は Tool 契約上の必須フィールドであり、付与するラベル値の選択は任意、起票時の既定付与は設けない）。値域の列挙拘束とラベル値域の機械検証は適用しない（`role: case` の値域所属検証は現行どおり維持する）。kind は本文標準構造の kind 項目で表現し、ラベルでは表現しない。物理写像表の正は issue-tracking Design
- 本文: 追跡Issue本文の標準構造（件名、背景、影響、関連成果物、選択肢、判断材料、不足情報、保留理由と再評価条件、解決結論、反映先と反映状態、関連 Case Issue 参照）に従う。Case 固有セクション（PR 相当セクション、マージ結果）を必須項目としない
- コメント相当履歴: GitHub Issue コメント相当の検討経過を、本文内の追記型コメント相当セクション（日時エントリの時系列）として保持する。物理表現は `## 検討経過` セクションに `### {ISO 8601 日時}` 見出しと本文からなる日時エントリの時系列とする
- クローズ: issue_close の reason（completed / not_planned）のいずれも `closed` へ遷移する。reason の詳細は `## 検討経過` の履歴で保持し、ローカル版 issue_read は closeReason を null として返す。再オープンは `closed` → `in-discussion` とする（issue-tracking Design の再オープン遷移に従う）

## role: case の条件付きスキーマ

Case 実行の物理表現。旧ローカル Case ファイルの構造を引き継ぐ。

### status 値域（role: case）

Root Case の正規状態の値域は open、ready、running、blocked、review、closed、cancelled の7値とし、各値の意味は REQ-006-112 の変更前原文に従う（独自に再定義しない）。

| status | 意味 | 終端状態 |
|---|---|---|
| `open` | Root Case 確立済み、Definition / execution contract 未確定、実行不可 | いいえ |
| `ready` | canonical Definition と execution contract が確定し実行可能 | いいえ |
| `running` | 実行中 | いいえ |
| `blocked` | 継続条件不足 | いいえ |
| `review` | 実装完了、最終受入対象 | いいえ |
| `closed` | 完了 | はい |
| `cancelled` | 中止 | はい |

`closed` と `cancelled` は終端状態とし、終端状態からの遷移は定義しない（reopen を拒否する）。Epic 実行構成が所有する子 Issue の blocked、failed を Root の status 値へ重複コピーしない（子状態の重複保持禁止、REQ-035-004）。この規律は Root 自身の継続条件不足を `blocked` で表すことを禁じるものではない（子状態の重複コピー禁止と Root 固有の blocked は区別する）。停止・待機の理由はコメント（停止理由）で表現する。

### 状態遷移表（role: case）

| 操作 | 変更前 status | 変更後 status |
|---|---|---|
| ローカル版 `case-open` | （新規作成） | `open` |
| ローカル版 `case-ready` 成功 | `open` / `blocked` | `ready` |
| ローカル版 `case-run` 開始 | `ready` / `blocked` | `running` |
| ローカル版 `case-run` 完了 | `running` | `review` |
| ローカル版 `case-run` 停止 | `running` | `blocked` |
| ローカル版 `case-close` 停止 | `review` | `blocked` |
| ローカル版 `case-close` 再開 | `blocked` | `review` |
| ローカル版 `case-close` 完了 | `review` | `closed` |
| 明示中止 | `open` / `ready` / `running` / `blocked` / `review` | `cancelled` |

再開経路と禁止遷移:

- 再開入口は Root Case 指定に共通とし、工程別の resume_command を使用しない。経路解決は Root Case の正規状態、Epic 実行構成、既存成果物（ローカル Git 上の取り込み結果、draft、RU）、実行の生存状況の照合で行う（REQ-006-114）
- 終端状態（`closed` / `cancelled`）からの遷移は定義しない（reopen を拒否する）
- `blocked` から `closed` への直接遷移は禁止する。`blocked` から `closed` に至る場合は `review` を経由する
- 実行契約の確定（case-ready）を経ない実装開始を行わない（REQ-017）

### labels 値域（role: case）

`feature`、`bugfix`、`maintenance`、`docs`、`refactor`、`chore`、`epic` から選定する。

### 本文構成（role: case）

Case ファイル本文は Case Issue 本文構造（目的、対象範囲・対象外（対象要件、主な変更対象、対象外を含む）、実現方針（条件付き）、実行構成（Epic Root のみ）、完了条件、進行状況、結果（条件付き））に対応するセクション見出しを保持できる。`Design確定候補` と `Findings / Capture候補` は必須とする（GitHub 版で PR 本文が担っていた引き継ぎ情報の代替であり、case-close への引き継ぎ経路を失わせないため）。

| # | 見出し | 必須/任意 | 役割 |
|---|---|---|---|
| 1 | `## 目的` | 任意 | Case の目的 |
| 2 | `## 対象範囲・対象外` | 任意 | 対象要件、主な変更対象、対象外 |
| 3 | `## 実現方針` | 任意 | 再判断してはならない合意がある場合のみ（非常設） |
| 4 | `## 実行構成` | 任意 | Epic Root のみ（`| Wave | Issue | 前提 | 状態 |` の表） |
| 5 | `## 完了条件` | 任意 | 条件・検証方法・合格条件のチェックボックス形式 |
| 6 | `## 進行状況` | 任意 | 正規状態と開始・終了日時 |
| 7 | `## 結果` | 任意 | 完了・中止確定時のみ（非常設）。成果物と必要な残件 |
| 8 | `## 作業ログ` | 任意 | 判断理由・証拠となる記録 |
| 9 | `## マージ前確認` | 任意 | マージ前確認事項。GitHub PR 本文の引き継ぎ情報の一部 |
| 10 | `## Design確定候補` | **必須** | Design 確定候補。GitHub PR 本文が担っていた引き継ぎ情報の代替 |
| 11 | `## Findings / Capture候補` | **必須** | Findings / Capture候補。下位に `### intake` と `### learning` サブ見出しを持つ |
| 12 | `## マージ結果` | 任意 | ローカル Git 上の取り込み結果。ブランチ情報は本セクションに記録する |
| 13 | `## 残課題` | 任意 | 残課題、フォローアップ項目 |
| 14 | （自由拡張） | 任意 | 上記以外のセクションは必要に応じて追加可能 |

### closed_at の値条件（role: case）

`closed_at` は `status: closed`（クローズ日時）または `status: cancelled`（キャンセル日時）の場合のみ ISO 8601 形式で値を持ち、それ以外の `status` では空文字列またはフィールド値なしとする。

### マージ結果の記録方針（role: case）

`## マージ結果` セクションには、ローカル版 `case-close` がローカル Git 上で実施済みの取り込み、反映結果を記録する。GitHub PR 取り込みは実行しない。

必須記録項目: 実行した操作、関連するコミットハッシュ、実行日時、結果（`PASS` / `FAIL`）。
ブランチを使用した場合は取り込み先ブランチ、取り込み元ブランチも記録する（ブランチ未使用時はブランチ名の記録を必須としない）。pr_merge による取り込みでは、取り込み元ブランチは対象の `## マージ前確認` セクションの PR head 行から取得し、呼出元の申告では決めない（PR head 行のないセクションへの pr_merge は拒否する）。
マージ結果は統合した Pull Request ごとに記録し、取り込み元ブランチ（PR head）によって対象の Pull Request に紐づける。取り込み元ブランチを記録しないマージ結果は、どの Pull Request にも紐づかず、pr_merge の再統合の拒否、pr_mergeable、pr_read の state のいずれの判定にも用いない。同一の Pull Request について結果が PASS のマージ結果は高々 1 つとし、結果が PASS のマージ結果が既に記録された Pull Request への pr_merge は拒否する。同一 Issue に紐づく他の Pull Request のマージ結果は、対象の Pull Request の作成・読取・統合の成否に影響しない（REQ-011-039、REQ-011-040）。
取り込み、反映結果が失敗または未完了の場合、ローカル版 `case-close` は `status` を `blocked` に更新し、理由を `## 残課題` に記録する。
ローカル版 Tool はマージ結果の記録に際し、関連コミットハッシュのローカル Git 上の実在を確認（VERIFY）してから記録する。実在しないコミットハッシュでは記録せず失敗する。

## PR 系操作の対象解決

PR 系操作の対象解決（拡張）:

- PR 系操作（pr_create、pr_read、pr_merge、pr_changed_files、pr_mergeable、pr_update、pr_close、pr_list）の対象は role: case のローカルIssueに限る
- ローカル版における Pull Request 本文の論理範囲は、`## マージ前確認`、`## Design確定候補`、`## Findings / Capture候補` の3セクションの内容を定義順に直列化したものとする。pr_read の body は当該直列化を返し、pr_update の body 指定は当該3セクションの内容を置換する（セクション見出し構造は呼出側の round-trip 責任。GitHub 版の本文全体置換と同一規律）
- Pull Request タイトルの正は `## マージ前確認` セクション内の PR タイトル行とし、pr_read の title は同行から、pr_update の title 指定は同行を置換する。frontmatter の title はローカルIssue（Issue 側）のタイトルであり Pull Request タイトルの更新対象としない
- `## マージ前確認` セクションが存在しない場合、pr_read と pr_update は operation-failed とする。セクションが複数存在する場合（pr_create の繰り返し実行時）、最後のセクションを対象とする
- Pull Request の状態の正は対象セクション内の PR 状態行（`### PR state:`。値は open または closed）とする。pr_create は open を記録し、pr_close は closed へ置換する。PR 状態行のないセクションは open とみなす。PR 状態行は PR base 行・PR head 行と同じく論理 PR 本文から除外する
- pr_read の state は、PR 状態が closed なら closed、そうでなければ対象の Pull Request に紐づく結果 PASS のマージ結果（「マージ結果の記録方針（role: case）」節）があれば merged、なければ open とする
- pr_mergeable は、PR 状態が open で対象の Pull Request に紐づく結果 PASS のマージ結果がない場合に MERGEABLE を返し、PR 状態が closed の場合と結果 PASS のマージ結果がある場合に UNKNOWN を返す。CONFLICTING は Local 版では返さない。Issue の status を state と mergeable の判定条件に含めない
- pr_close は PR 状態行を closed へ置換した後、読み戻して state が closed であることを VERIFY する。PR 状態行のないセクションへの pr_close は、PR 状態行（closed）を当該セクションへ追加した後、読み戻して VERIFY する。state が merged の Pull Request への pr_close は拒否する。`## マージ前確認` セクションが存在しない場合の pr_close と pr_mergeable は operation-failed とする（pr_read と pr_update に準じる）。pr_list は `## マージ前確認` セクションを持つ role: case のローカルIssueを走査し、Issue ごとに最後のセクションから number（ローカルIssue番号）、title、state、head（PR head 行）、base（PR base 行）、isDraft（false）を返す
- PR 状態行の様式は case-schema の機械可読定義が所有する

## コメント読み替えの role 分岐

コメント読み替えと Comment 操作の物理写像（拡張）:

- Comment 操作（comment_create、comment_list、comment_update、comment_delete）の読み替え先は role により分岐する: role: tracking は `## 検討経過`、role: case は `## 作業ログ` 等の Case 実行のコメント相当情報セクション。両 role のコメント相当エントリは同一の物理形式を採用する
- コメント相当エントリは安定したコメント識別子を持つ。見出し形式を `### c{NN} {ISO 8601}` とし、commentId の物理表現は `issue-{NNNN}-c{NN}`（公開型は文字列）とする
- 採番はローカルIssueの frontmatter 項目 `comment_seq`（任意項目。初回コメント書込時に初期化し単調増加）を最高水位標として管理し、削除による欠番は再利用しない。同一Issueへのコメント操作は逐次実行を前提とする（既存の採番前提と同一）
- role: case では、セクション先頭の無区切り作業ログ本文（見出しのない旧形式領域）がある場合、Comment 操作を operation-failed で拒否する（移行は `/agentdev/migrate` が単独所有する）
- comment_list は出力先ディレクトリを指定しない場合、全エントリを commentId、body、createdAt、updatedAt（未更新なら createdAt と同一値）、url（当該ローカルIssueファイルの絶対パス）で返す。出力先ディレクトリを指定した場合の入力と成功結果の契約は Comment 操作の本文ファイル入出力の規定に従う
- comment_update は対象エントリの本文を置換し updated_at を更新する。comment_delete は対象エントリを除去する（git 履歴から復旧可能）
- 採番なしの旧形式エントリ（`### {ISO 8601 日時}` のみの見出し）は解釈・移行せず Comment 操作を operation-failed で拒否する（移行は `/agentdev/migrate` が単独所有する）
- コメント書込（新規採番を含む）はファイル全体の原子的書込み（一時ファイル書込み後にリネーム）で行う
- case 系 workflow の作業ログ追記は comment_create 経由とし、issue_update による本文全体置換の際はコメントエントリ構造を保持して round-trip する

共通メタデータ表は `comment_seq`（数値、任意、コメント採番の最高水位標）を持つ。`src/common/tools/agentdev-gh/local/case-schema/` の機械可読定義（case-file.md、headings.yaml 等）は本拡張に合わせて更新済みである。

## role ごとの必須項目・状態値・許可操作の検証

ローカル版 Tool 実装は、role ごとの必須メタデータ、status 値域、許可操作を機械検証する。Case 固有セクション（PR 相当セクション、マージ結果）を role: tracking の必須項目としない。

case-schema 機械可読定義: `src/common/tools/agentdev-gh/local/case-schema/rules/` の機械可読定義（frontmatter.yaml、status.yaml、labels.yaml、headings.yaml）は共通メタデータと role 条件付きスキーマへ拡張されており、role ごとの値域・必須項目を定義に反映して本 Design と矛盾しないことを検証する。

## GitHub Issue / PR 置換対応表

ローカル版では GitHub Issue / PR が担う情報をローカルIssueに集約する。

| GitHub 版 | ローカル版 |
|---|---|
| GitHub Issue 本文 | ローカルIssue本文 |
| GitHub Issue コメント | role に応じたコメント相当セクション |
| GitHub Issue の状態 | ローカルIssueの `status`（role ごとの値域） |
| GitHub Issue のラベル | ローカルIssueの `labels`（role ごとの値域） |
| GitHub PR 本文 | role: case の `## マージ前確認` / `## Design確定候補` / `## Findings / Capture候補` |
| GitHub PR 取り込み結果 | role: case の `## マージ結果` |
| GitHub Issue のクローズ | 終端 `status` + `closed_at` |
| GitHub Issue コメント（commentId 付き） | コメント相当セクションの `### c{NN}` エントリ（commentId = issue-{NNNN}-c{NN}） |
| GitHub PR 本文の読取・更新（pr_read.body / pr_update） | マージ前確認・Design確定候補・Findings / Capture候補の3セクション直列化と PR タイトル行 |

ローカル版各コマンドの責務:

- ローカル版 `case-open`: Case Issue 作成ではなく role: case のローカルIssue作成を行う
- ローカル版 `case-run`: GitHub PR 作成ではなく role: case のローカルIssueへの PR 相当セクション追記を行う
- ローカル版 `case-close`: GitHub PR 取り込み / Issue クローズではなくローカルIssueの完了更新を行う
- 追跡Issue操作（`agentdev-issue-management` スキル）: role: tracking のローカルIssueへ Tool 操作契約経由で実行する
- GitHub Issue 作成、PR 作成、PR 取り込み、Issue クローズおよび `gh issue` / `gh pr` をローカル版の必須操作にしない

runner-local 固有の前提と差分（REQ-011-006）: ローカル版の Tool 操作は、同一の操作契約で Case ファイル読み書きを実装した Local 実装 Tool 経由で実行する。GitHub 環境の存在を前提とせず、GitHub 版との差分は上記の物理写像への集約に限られる。操作順序、読み戻し検証（VERIFY）契約、失敗時動作は GitHub 版と同一である。

## v4 adapter 境界への接続

Local backend adapter（同一操作契約の GitHub/Local 差し替え・REQ-011-006/007/024）は v4 の Harness/Backend adapter 境界（ADF v4 実装責務境界 Design・DEC-073）における Backend 側の実例である。

定義の所有は responsibility-boundaries にあり、本節は参照にとどめる。既存節は不変とする。

## 関連項目

- **関連 REQ**: REQ-009（ローカル版導入方式とローカルIssue運用）、REQ-049（追跡Issue管理機構）、REQ-011-006（Custom Tool の Local 実装差し替え）
- **関連 Design**: skills/agentdev-issue-management/references/issue-tracking.md（role、kind、状態の意味論の正）、custom-tool-contracts.md（Tool 操作契約）、runtime-package-boundary.md

