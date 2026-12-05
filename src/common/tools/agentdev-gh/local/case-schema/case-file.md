# ローカルIssue スキーマ定義

> **原本**: `docs/designs/local/local-case-file.md`（意味仕様の原本）。本ファイルは運用参照資料であり、Design と矛盾してはならない。
> **機械可読定義**: `case-schema/rules/*.yaml`（frontmatter、status、labels、headings）。

## 目的

GitHub Issue / PR を使わない個人利用環境（ローカル版 OpenCode）において、Issue / PR 相当の永続情報を保持するローカルIssueの構造を定義する。
ローカルIssueは role（tracking / case）ごとの条件付きスキーマを持ち、ローカル版の Custom Tool（agentdev_gh の Local 実装）が本定義に従って `.agentdev/issues/issue-{NNNN}.md` を読み書きする。上位の Command / Workflow / Capability はローカルIssueを直接読み書きせず、通常版と同一の Tool 操作契約経由でのみ操作する。

## 配置先と採番

- パス: `.agentdev/issues/issue-{NNNN}.md`
- `{NNNN}`: 4 桁ゼロ埋め番号（例: `0001`, `0042`）。GitHub Issue 番号に対応する一つの共通採番空間とし、role（tracking/case）ごとに採番を分けない
- 新規作成時は `.agentdev/issues/issue-*.md` の既存最大番号 + 1 を使用する。欠番は再利用しない
- 同一番号のファイルが既に存在する場合、作成側は停止する（上書きしない）
- リポジトリ管理対象: `.agentdev/issues/` 配下のローカルIssueは Issue / PR 相当の永続情報としてリポジトリ管理対象とする

## YAML 前書きスキーマ（共通メタデータ）

全ローカルIssueが持つ共通メタデータ。機械可読定義は `rules/frontmatter.yaml` 参照。

| フィールド | 型 | 必須/任意 | 値域、制約 |
|---|---|---|---|
| `id` | 文字列 | 必須 | `issue-{NNNN}` 形式。ファイル名 `issue-{NNNN}.md` と一致 |
| `title` | 文字列 | 必須 | 自由記述。Issue の概要を簡潔に表す日本語または英語。書式は Issue タイトル記述規則（`workflows/issue-title-policy` Design）に従い、GitHub 版と同一の役割別書式をローカル版起票でも適用する。本スキーマは書式を複製しない |
| `role` | 文字列（enum） | 必須 | `tracking` / `case`。role の意味論は agentdev-issue-tracking Design が所有 |
| `status` | 文字列（enum） | 必須 | role ごとの値域（`rules/status.yaml`）から選択 |
| `created_at` | 文字列（日時） | 必須 | ISO 8601 形式 |
| `updated_at` | 文字列（日時） | 必須 | ISO 8601 形式。最終更新日時 |
| `closed_at` | 文字列（日時）または空 | 条件付き必須 | role ごとの終端状態の場合のみ値を持つ |
| `labels` | 配列（文字列） | 必須 | role ごとの値域（`rules/labels.yaml`）から選定 |
| `comment_seq` | 数値 | 任意 | コメント採番の最高水位標。コメント書込時に初期化し、削除後も減少・再利用しない |

### YAML 前書きに含めないフィールド

`work_type`、`source`、`branch`、`base_branch` を YAML 前書きに持たせない。
ブランチ情報はブランチを使った場合のみ role: case の `## マージ結果` セクションに記録する。

### YAML 前書きの例

```yaml
---
id: issue-0042
title: "ユーザー認証機能を追加"
role: case
status: open
created_at: "2026-06-20T21:39:00+09:00"
updated_at: "2026-06-20T22:05:00+09:00"
closed_at: ""
labels: [feature]
---
```

## role: tracking の条件付きスキーマ（追跡Issue）

- `status` 値域: 追跡Issue 6 状態（起票 `created`、検討中 `in-discussion`、保留 `on-hold`、実行準備完了 `ready`、解決済み `resolved`、クローズ済み `closed`）。三段写像は agentdev-issue-tracking Design が所有
- `labels` 値域: 原則空配列。通常ラベルの任意付与可（labels は Tool 契約上の必須フィールドであり、付与するラベル値の選択は任意、起票時の既定付与は設けない）。値域の列挙拘束とラベル値域の機械検証は適用しない（`role: case` の値域所属検証は現行どおり維持する）。kind は本文標準構造の kind 項目で表現し、ラベルでは表現しない
- 本文: 追跡Issue本文の標準構造（件名、背景、影響、関連成果物、選択肢、判断材料、不足情報、保留理由と再評価条件、解決結論、反映先と反映状態、関連 Case Issue 参照）に従う。Case 固有セクションを必須項目としない
- コメント相当履歴: `## 検討経過` セクションへ `### c{NN} {ISO 8601 日時}` 見出し + 本文のエントリとして時系列で保持する。採番なしの旧形式エントリ（`### {ISO 8601 日時}` のみの見出し）は解釈・移行せず Comment 操作を operation-failed で拒否する（移行は `/agentdev/migrate` が単独所有する）

## role: case の条件付きスキーマ（Case Issue）

- `status` 値域: `open`、`ready`、`running`、`blocked`、`review`、`closed`、`cancelled`（Root Case 正規状態の7値。closed と cancelled は終端。Epic 実行構成が所有する子 Issue の blocked、failed を Root の status 値へ重複コピーしない。状態遷移表は `rules/status.yaml` 参照）
- `labels` 値域: `feature`、`bugfix`、`maintenance`、`docs`、`refactor`、`chore`、`epic`
- 本文構成: 目的、対象範囲・対象外、実現方針（条件付き）、実行構成（Epic Root のみ）、完了条件、進行状況、結果（条件付き）を標準とし、`## Design確定候補` と `## Findings / Capture候補` は必須（GitHub 版で PR 本文が担っていた引き継ぎ情報の代替。`rules/headings.yaml` 参照）
- `## マージ結果`: ローカル Git 上の取り込み結果（実行した操作、コミットハッシュ、実行日時、結果 `PASS` / `FAIL`）。失敗・未完了時は理由を `## 残課題` へ記録する（status は実行継続のまま case-close 完了判定で確定する）

## PR 系操作の対象解決

PR 系操作（pr_create、pr_read、pr_merge、pr_changed_files、pr_mergeable、pr_update）の対象は role: case のローカルIssueに限る。Local 実装 Tool は操作の対象解決時に role を検証し、role: tracking への PR 系操作を拒否する。

## コメント読み替えの role 分岐

Comment 操作4種（comment_create、comment_list、comment_update、comment_delete）の読み書きは、対象ローカルIssueの role により読み替え先を分岐する。

- role: tracking → `## 検討経過`（日時エントリの時系列）
- role: case → `## 作業ログ`（Case 実行のコメント相当情報）
- 共通形式: `### c{NN} {ISO 8601 日時}` 見出し、本文、区切り空行 1 行。公開 commentId は `issue-{NNNN}-c{NN}` とする
- role: case では、セクション先頭の無区切り作業ログ本文（見出しのない旧形式領域）がある場合、Comment 操作を operation-failed で拒否する（移行は `/agentdev/migrate` が単独所有する）

## GitHub Issue / PR 置換対応表

| GitHub 版 | ローカル版 |
|---|---|
| GitHub Issue 本文 | ローカルIssue本文 |
| GitHub Issue コメント | role に応じたコメント相当セクション（`## 検討経過` / `## 作業ログ`）。commentId は `issue-{NNNN}-c{NN}` |
| GitHub Issue の状態 | ローカルIssueの `status`（role ごとの値域） |
| GitHub Issue のラベル | ローカルIssueの `labels`（role ごとの値域） |
| GitHub PR 本文 | role: case の `## マージ前確認` / `## Design確定候補` / `## Findings / Capture候補` |
| GitHub PR 取り込み結果 | role: case の `## マージ結果` |
| GitHub Issue のクローズ | 終端 `status` + `closed_at` |
| GitHub PR タイトル・本文更新 | `## マージ前確認` 内の PR タイトル行と、3つの PR 論理セクションの直列化 |

## 関連項目

- `docs/designs/local/local-case-file.md`: 意味仕様の原本 Design
- `rules/frontmatter.yaml`: YAML 前書きスキーマの機械可読定義
- `rules/status.yaml`: role 条件付き status 値域と状態遷移の機械可読定義
- `rules/labels.yaml`: role 条件付き labels 値域の機械可読定義
- `rules/headings.yaml`: role 条件付き見出し一覧の機械可読定義
- `docs/designs/skills/agentdev-issue-management/references/agentdev-issue-tracking.md`: role、kind、状態の意味論の正
