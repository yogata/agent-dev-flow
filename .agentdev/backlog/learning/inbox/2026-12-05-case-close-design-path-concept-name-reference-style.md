---
id: 2026-12-05-case-close-design-path-concept-name-reference-style
created_at: 2026-12-05T21:02:37+09:00
source: case-close capture (Root Case #4377、PR #4379 本文「Findings/ Capture候補 / learning」。DEL-4377-1 由来)
status: unreviewed
---

# 配布物本文の docs/ Design パス直書きは概念名参照の文体へ統一すると配布 gate と AG-003 を同時に満たせる

- **問題事象**: 配布物本文への docs/ Design パス直書きは、配布 gate の concrete-path 検査と AG-003 の Design 言及対象外の判定の両方に跨る記述形態になり得る
- **発生局面**: 実装 (PR #4379 の DEL-4377-1、統合時の参照張り替え)
- **検知方法**: 統合実装中の観察。DEL-4377-1 実装メモに知見として記録され、PR 本文 learning 候補へ記載
- **根本原因**: パス直書きは concrete-path 検査の対象になりつつ、Design 名言及としての解釈も生む二義的な記述形態である
- **自律対応内容**: 「Design 名への言及」の文体で概念名参照に統一する記述形態を知見として記録 (PR 本文記載)
- **ユーザー確認有無**: なし
- **Decision/REQ/spec影響**: なし
- **横展開観点**: 配布物 (src/ 配下の command・skill・template) 本文を書く・直す全ての場面
- **再発条件**: 配布物本文へ docs/ の Design パスを直接書く場合
- **予防策候補**: 「Design 名への言及」の文体で概念名参照に統一すれば、配布 gate の concrete-path 検査と AG-003 の Design 言及対象外の両方を同時に満たせる
- **想定反映先**: 配布物本文の記述基準 (agentdev-authoring 等)
- **関連**: PR #4379、Root Case #4377、(DEL-4377-1)
- **タグ**: `#case-close` `#PR4379` `#配布物` `#記述スタイル`
