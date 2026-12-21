---
id: 2026-12-05-case-close-step-list-row-count-invariant
created_at: 2026-12-05T21:02:37+09:00
source: case-close capture (Root Case #4377、PR #4379 本文「Findings/ Capture候補 / learning」。DEL-4377-3 由来)
status: deferred
moved_at: 2026-12-21
---

# SKILL.md の STEP 一覧表の部分表示不整合は表の行数宣言との突合で機械検出できる

- **問題事象**: SKILL.md の STEP 一覧表が詳細 reference 側の対応表と部分表示で不整合な状態でも、行数の突合をしない限り気づかれない
- **発生局面**: 実装 (PR #4379 の DEL-4377-3、backlog-auto の STEP 一覧整合)
- **検知方法**: 統合実装中の観察。DEL-4377-3 実装メモに知見として記録され、PR 本文 learning 候補へ記載
- **根本原因**: 一覧表と対応表の間に機械的な整合検査がなく、部分表示の不整合が静かに残る
- **自律対応内容**: 統合先の STEP 一覧を STEP-1〜11 の全行表示へ整合 (PR 本文 DEL-4377-3 の実装記録)。行数突合を構造不変条件として使う知見を記録
- **ユーザー確認有無**: なし
- **Decision/REQ/spec影響**: なし
- **横展開観点**: STEP 一覧と詳細 reference の対応表を併せ持つ workflow skill 全般
- **再発条件**: STEP 一覧表の部分表示と詳細 reference 側の対応表が並存して更新される場合
- **予防策候補**: 表の行数宣言との突合を構造不変条件の機械検出に使う
- **想定反映先**: workflow skill の構造検査 (既存の決定論的チェッカーへの追加判断は昇格工程で)
- **関連**: PR #4379、Root Case #4377、(DEL-4377-3)
- **タグ**: `#case-close` `#PR4379` `#STEP一覧` `#機械検出`
