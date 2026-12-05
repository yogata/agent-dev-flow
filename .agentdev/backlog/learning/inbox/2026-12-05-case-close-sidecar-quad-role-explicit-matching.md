---
id: 2026-12-05-case-close-sidecar-quad-role-explicit-matching
created_at: 2026-12-05T21:02:37+09:00
source: case-close capture (Root Case #4377、PR #4379 本文「Findings/ Capture候補 / learning」。DEL-4377-11 由来)
status: unreviewed
---

# sidecar 突合は (sidecar, role, artifact, REQ) の 4 つ組で role 一致を明示する

- **問題事象**: sidecar 突合の探索で implementation と verification を混同すると「同一パスの別 role」を誤突合する
- **発生局面**: 実装 (PR #4379 の DEL-4377-11、側車統合の機械突合)
- **検知方法**: 統合実装中の観察。DEL-4377-11 実装メモに知見として記録され、PR 本文 learning 候補へ記載
- **根本原因**: artifact パスだけでは implementation と verification の role を区別できず、同一パスの別 role を同一物と誤判定する
- **自律対応内容**: (sidecar, role, artifact, REQ) の 4 つ組で role 一致を明示した突合を採用 (PR 本文記載)
- **ユーザー確認有無**: なし
- **Decision/REQ/spec影響**: なし
- **横展開観点**: traceability 側車の突合・集計全般
- **再発条件**: sidecar 突合を artifact パス単位で role を明示せずに実施する場合
- **予防策候補**: (sidecar, role, artifact, REQ) の 4 つ組で role 一致を明示する
- **想定反映先**: traceability 側車編集手順・突合スクリプトの照合キー
- **関連**: PR #4379、Root Case #4377、(DEL-4377-11)。既存エントリ `2026-12-05-sidecar-precheck-existing-declarations-duplicate-inconsistency.md` と同主題 (統合は learning-promote の責務)
- **タグ**: `#case-close` `#PR4379` `#traceability` `#sidecar` `#突合`
