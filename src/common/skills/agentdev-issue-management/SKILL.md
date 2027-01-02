---
name: agentdev-issue-management
description: GitHub Issue の作成・更新・リンク・確認の安全手順と、追跡Issue の論理スキーマ・状態遷移・Comment 規律を扱う運用 skill。Issue 操作と VERIFY、追跡Issue の Comment 判断時に参照する。
---

# agentdev-issue-management

GitHub Issue の作成・更新・リンク・確認を安全に行うための運用規律を提供する。書き込みはカスタムツール `agentdev_gh` を経由する。

## `agentdev_gh` 連携規律

- **新規作成 4 操作**（`issue_create` / `pr_create` / `comment_create` / `release_create`）: 文字列 `body` または `body_file` を排他指定する（両方あり・両方なしは拒否）。ツール内部で読み戻し照合と `bodySha256` 返却を行う。
- **更新 3 操作**（`issue_update` / `pr_update` / `comment_update`）: `body_file` のみを使用する。既存本文を `body_out_file` / `body_out_dir` で読み出して機械編集し、原本ファイルからの独立 sha256 照合と BOM・UTF-8 検証を通す。
- **読み取りと検索**: 検索 0 件は条件の誤りや偽陰性を疑い、別観点（state・label・keyword）で二重確認する。取得失敗を 0 件（`empty`）と混同しない。

## Issue 更新・親子リンクの安全手順

- **前後比較**: 本文を更新する前に最新本文を読み出し、対象セクション以外を破壊していないことを確認する。
- **部分成功の回復**: 複数操作（作成＋ラベル＋親リンク等）が途中で失敗した場合、重複作成せず既存番号を読み戻して不足分のみ再試行する。
- **Epic 実行構成表**: 親 Epic の状態表は単一表（`| Wave | Issue | 前提 | 状態 |`）を維持し、更新前後に整合を照合する。
- **整合検証スクリプト**: 必要時は `scripts/src/reconcile.ts` で状態整合を検査する。

## Comment 規律

- 工程記録コメントは **停止・判断変更・検証証拠** の 3 契機で、記録単位ごとに 1 コメントで投稿する。
- 基本項目（記録種別・対象工程・事実/結果・理由/根拠・次の行動・関連合意/成果物）を欠かさず、非該当でも種別別必須項目を空にしない。
