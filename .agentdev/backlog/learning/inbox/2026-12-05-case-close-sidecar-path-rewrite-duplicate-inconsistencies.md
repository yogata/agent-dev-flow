---
id: 2026-12-05-case-close-sidecar-path-rewrite-duplicate-inconsistencies
created_at: 2026-12-05T21:02:37+09:00
source: case-close capture (Root Case #4377、PR #4379 本文「Findings/ Capture候補 / learning」。DEL-4377-11 由来)
status: unreviewed
---

# 記録系側車のパス張替え前に置換後パスが他 sidecar に存在するかの突合を前置する

- **問題事象**: 記録系側車 (traceability/*.yaml) のパス張替えは、複数 sidecar 間の duplicate-inconsistencies (同一 artifact × role × 不一致 REQ 集合) を引き起こし得る
- **発生局面**: 実装 (PR #4379 の DEL-4377-11、側車統合)
- **検知方法**: 統合実装中の観察。DEL-4377-11 実装メモに知見として記録され、PR 本文 learning 候補へ記載
- **根本原因**: 張替え後のパスが他 sidecar が既に宣言している artifact パスと重複したまま REQ 集合が不一致になると、duplicate-inconsistencies として検出される
- **自律対応内容**: 張替え前に「置換後パスが他 sidecar に存在するか」を突合しておく運用を知見として記録 (PR 本文記載)
- **ユーザー確認有無**: なし
- **Decision/REQ/spec影響**: なし
- **横展開観点**: traceability 側車のパス張替え・統合を伴う変更全般
- **再発条件**: 記録系側車のパス張替えを他 sidecar との artifact × role 突合なしで実施する場合
- **予防策候補**: 張替え前に「置換後パスが他 sidecar に存在するか」を突合しておくと往復を防げる
- **想定反映先**: traceability 側車編集手順
- **関連**: PR #4379、Root Case #4377、(DEL-4377-11)。既存エントリ `2026-12-05-sidecar-precheck-existing-declarations-duplicate-inconsistency.md` と同主題 (統合は learning-promote の責務)
- **タグ**: `#case-close` `#PR4379` `#traceability` `#sidecar` `#duplicate-inconsistencies`
