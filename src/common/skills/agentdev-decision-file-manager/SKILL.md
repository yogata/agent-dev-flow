---
name: agentdev-decision-file-manager
description: Manages Decision numbering and file operations; use when creating, updating, or judging whether a Decision is needed.
---

# Decision ファイル管理

意思決定記録（Decision）ファイルの採否判定・採番・作成・更新を扱う。

## 採否判定

- **必要**: 複数の妥当な選択肢があり、アーキテクチャ・公開契約・責務境界・運用原則に長期的な影響を与える判断。
- **不要**: 既存規約から一意に導ける軽微な実装修正・単純なバグ修正・文書typo修正。

## 基本規約

- **単一原本**: 決定事項の正本は 1 ファイルに集約し、インデックスと整合を保つ。
- **現在の姿**: 過去の試行錯誤や撤回理由の長文履歴を蓄積せず、現行の決定内容・理由・影響範囲を簡潔に保つ。
- **操作モード**: 新規採番（CREATE）と既存更新（UPDATE）を使い分け、廃止時は参照元を現行の決定へ付け替える。
- 更新後はトレーサビリティ検査と全量整合性検査を通過させる。
