---
title: `agentdev-issue-management` Design
status: accepted
created: 2026-06-21
updated: 2026-12-23
---
<!-- ADF-COVERS(implementation): REQ-030-001, REQ-049-005 -->
<!-- ADF-COVERS(implementation): REQ-127-005 -->
<!-- ADF-COVERS(design): REQ-134-001, REQ-134-005, REQ-134-007 -->

# `agentdev-issue-management` Design

## 目的

GitHub Issue の作成、更新、リンク、確認を安全に行うための操作手順を提供する。対象は Case Issue と追跡Issueの双方であり、Issue 操作安全性の共通能力として機能する。I/O は GitHub I/O を担う Custom Tool（agentdev_gh）の操作契約経由で行う（REQ-011）。

## 適用対象

- case-open、case-ready、case-revise、case-close、追跡Issue操作での Issue 操作後の VERIFY 手順
- Parent/Child リンク確認（`親Epic: #{N}` パターン検証）
- Epic 実行構成表更新の安全手順
- 追跡Issueと Case Issue の関連参照の整合確認

## 提供する判断、操作

- Issue 操作の安全性手順（各書き込み操作ごとに個別 VERIFY。Tool は VERIFY を完了してから成功を返す）
- Parent/Child リンク確認（正規表現パターン）
- Epic 実行構成表更新手順
- Issue 本文生成（REQ 読解、テンプレート充足検査、完了条件候補抽出）
- 子 Issue 作成、Epic Issue 本文更新の前後比較

## 参照する references

- `references/issue-operation-safety.md`

## 現在の動作

- 各書き込み操作ごとに個別に読み戻し検証（VERIFY）を実行する。VERIFY は Tool 操作契約内で完結する
- 子 Issue 本文先頭行に `親Epic: #{epic_number}` を必ず含める（Epic/child 専用形式）
- 全子 Issue 作成完了後に Epic 本文の実行構成表を更新する（部分更新禁止）

## 委譲接続点と本文受け渡し

case-open がサブエージェントへ本文生成を委譲する接続点では、本文候補をメッセージ本文ではなくファイルパスで受け渡す。Tool の書き込み操作（issue_create、issue_update、pr_create、pr_update、comment_create、comment_update、release_create）の本文はファイルパス（body_file）でのみ受け取る（REQ-134-001）。

- サブエージェントは生成した本文候補を UTF-8（BOM なし）の一時ファイルへ保存し、親エージェントへはファイルパスを返す
- 親エージェントは受領したファイルパスを Tool 操作契約の本文指定（body_file）に渡す。本文テキストをメッセージ本文で再送、再構成しない。ファイルは Tool のパス境界（作業ツリー配下または許可された一時領域。GitHub I/O 操作契約 Design「本文のファイル入出力と sha256 照合」節）の内側に置く
- これにより、サブエージェントと親エージェント間のメッセージ本文圧縮、Markdown レンダリング正規化による LF・空行欠損を構造的に排除する
- 親エージェントが本文修正（変数置換漏れの解消等、現行の本文構造契約（REQ-101-002）に整合する修正）を行う場合も、修正後の本文を改めてファイル保存し、そのファイルを Tool 操作契約へ渡す
- Tool は書き込みの成功結果に正規化後の本文の sha256 を返す。呼出側は原本ファイルに同一の正規化（CRLF を LF へ置換し、末尾の改行を除く）を施して計算した sha256 と機械的に比較し、目視による一致判断を行わない（REQ-134-005）
- Issue と Pull Request の更新（issue_update、pr_update）は、読取操作の本文ファイル出力（issue_read、pr_read の出力先ファイル指定）で得た本文ファイルを機械的な置換・追記で編集し、そのファイルを body_file として渡す。読み取った本文をメッセージ本文や引数文字列として再構成しない
- 本文の文字列引数を前提とする手順（引用符の回避のための本文の短縮、確認不一致時の本文の再生成）は行わない。本文が読み戻しで一致しない場合は Tool が成功を返さないため、呼出側は失敗の種類に応じて処理する

## case-open Design との連動

Case Issue 本文から元追跡Issueへの参照形式は、Epic/child 専用の `親Epic: #N` 形式とは別形式として case-open Design 側で定義する。本 Design は参照形式の定義を所有せず、定義された形式のリンク整合確認のみを担う。

## 対象外

- Epic/child Issue の作成順序（case-open 責務）
- Issue 本文の構造、テンプレート（`agentdev-workflow-templates` 担当）
- RU 削除（case-open 責務）
- work_type 判定（`agentdev-workflow-lifecycle` 担当）

## 検証観点

- リンク整合性（Parent/Child、追跡Issueと Case Issue の関連）
- テーブル構造の維持
- プレースホルダー残存の非検証

## See Also

- [issue-tracking.md](./agentdev-issue-management/references/issue-tracking.md)
- [custom-tool-contracts.md](../responsibilities/custom-tool-contracts.md)（GitHub I/O の Custom Tool 操作契約）
- [agentdev-workflow-templates.md](agentdev-workflow-templates.md)
- [agentdev-epic-tracker.md](agentdev-epic-tracker.md)
- [commands/case-open.md](../commands/case-open.md)
- [commands/case-ready.md](../commands/case-ready.md)
- [commands/case-revise.md](../commands/case-revise.md)
- [commands/case-close.md](../commands/case-close.md)

## v4 責務分類

ADF v4 の責務分類（正典: DEC-048、foundations/responsibility-boundaries Design「v4 責務分類語彙の後継」節）における本 Design の 3 区分（意味判断担当〔閉じた意味評価・開いた推論を所有〕/ 決定的処理委譲先 / 知識提供）。語彙の原本は foundations/responsibility-boundaries Design「v4 責務分類語彙の後継」節であり、本節はその確定値を記録する。

- **意味判断担当**: 0 件
- **決定的処理委譲先**: API I/O → Custom Tool agentdev_gh
- **知識提供**: Issue 操作の安全手続き・VERIFY 手順
