---
name: agentdev-design-file-manager
description: Manages Design file operations (CREATE/APPEND/UPDATE); use when creating or updating Design files.
---

# Design ファイル管理

設計文書（Design）の作成・追記・更新を扱う。

## 基本規約

- **単一原本**: 同一の契約・責務・データ構造を複数 Design に重複定義せず、正本を 1 か所に固定する。
- **frontmatter とパス一致**: Design 文書の ID・種別・パス規約を一致させる。
- **操作モード**:
  - **CREATE**: 新規領域・新規成果物の設計を正本として作成し、インデックスへ登録する。
  - **APPEND**: 既存設計の範囲内で節を追加する。
  - **UPDATE**: 仕様変更時は過去経緯や旧構成との比較を残さず、現在の姿へ直接書き換える。
- **リンク整合**: 相対パスリンクの実在を確認し、更新後は全量整合性検査とトレーサビリティ検査を通過させる。
