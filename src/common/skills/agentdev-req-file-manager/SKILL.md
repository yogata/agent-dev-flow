---
name: agentdev-req-file-manager
description: Manages REQ numbering and file operations (CREATE/APPEND/UPDATE); use when creating or updating requirement files.
---

# REQ ファイル管理

要件ファイル（REQ）の採番・作成・追記・更新を扱う。

## 基本規約

- **ファイル配置**: 1 REQ グループ = 1 ファイル。ID とファイル名を一致させる。
- **frontmatter**: `id`・`title`・`status`・`updated` 等の必須項目を揃える。
- **操作モード**:
  - **CREATE**: 新規番号を採番してファイルを作成する。
  - **APPEND**: 既存グループの意図に合う場合のみ枝番を追加する。
  - **UPDATE**: 現行契約の変更時は過去経緯を書き残さず現在の姿へ書き換える。
- **境界**: 実装詳細・ファイルパス・作業手順・過去の変更履歴を REQ 本文へ書かない。

## 補助スクリプト

- `scripts/` 配下の採番・検証スクリプトを利用できる場合は決定論的処理を優先する。
- 更新後はトレーサビリティ検査と全量整合性検査を通過させる。
