---
id: 2026-12-05-case-close-flat-move-selfref-scope-separation
created_at: 2026-12-05T21:02:37+09:00
source: case-close capture (Root Case #4377、PR #4379 本文「Findings/ Capture候補 / learning」。DEL-4377-2 由来)
status: deferred
moved_at: 2026-12-21
---

# references のフラット移動では自参照の機械置換対象を移動済みファイルに限定し SKILL.md の接頭辞付き参照は維持する

- **問題事象**: references のフラット移動時に自参照の置換対象を分離しないと、references 間の自参照と SKILL.md からの `references/` 接頭辞付き参照を混同する
- **発生局面**: 実装 (PR #4379 の DEL-4377-2、references 18 ファイルの移動)
- **検知方法**: 統合実装中の観察。DEL-4377-2 実装メモに知見として記録され、PR 本文 learning 候補へ記載
- **根本原因**: 移動後の配置では references 間の相対パスと SKILL.md からの接頭辞付きパスで正しい形が異なるため、単一の置換規則では両方を扱えない
- **自律対応内容**: 移動済みファイルのみを自参照の機械置換対象に限定し、SKILL.md からの `references/` 接頭辞付き参照は維持する対象分離で実施 (PR 本文記載)
- **ユーザー確認有無**: なし
- **Decision/REQ/spec影響**: なし
- **横展開観点**: references を親ディレクトリへフラット移動するスキル統合全般
- **再発条件**: references のフラット移動で自参照と SKILL.md からの接頭辞付き参照を同一の置換対象として扱う場合
- **予防策候補**: 移動済みファイルのみを自参照の機械置換対象に限定し、SKILL.md からの `references/` 接頭辞付き参照は維持する対象分離を行う
- **想定反映先**: スキル統合手順 (references 移設時の置換手順)
- **関連**: PR #4379、Root Case #4377、(DEL-4377-2)
- **タグ**: `#case-close` `#PR4379` `#参照張替え` `#統合`
