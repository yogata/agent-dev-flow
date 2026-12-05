---
id: 2026-12-05-case-close-projection-manifest-dual-side-sync
created_at: 2026-12-05T21:02:37+09:00
source: case-close capture (Root Case #4377、PR #4379 本文「Findings/ Capture候補 / learning」。DEL-4377-13 由来)
status: unreviewed
---

# skill-projection-manifest.yaml は投影側のみ自動再生成のため src 側との両側突合を前提にする

- **問題事象**: `generate_indexes.ts` が再生成する skill-projection-manifest.yaml は投影側 (`.opencode/skills/repo-agentdev-integrity/data/`) のみで、src 側 (`src/common/skills/repo-agentdev-integrity/data/`) は手動同期が前提のため、スキル集合の変更時に src 側の取りこぼしが起こり得る
- **発生局面**: 実装 (PR #4379 の DEL-4377-13、統合検証。統合起因欠陥 2 の由来)
- **検知方法**: 統合検証中の観察。DEL-4377-13 実装メモに知見として記録され、PR 本文 learning 候補へ記載
- **根本原因**: 自動再生成の対象が投影側のみで、src 側は手動同期という非対称な更新構造になっている
- **自律対応内容**: DEL-4377-13 で src 側 skill-projection-manifest.yaml を 50 → 35 件へ (投影側の再生成内容を複写) し、再検証で IR-016 違反 0 を確認 (PR 本文記載)
- **ユーザー確認有無**: なし
- **Decision/REQ/spec影響**: なし
- **横展開観点**: スキル集合の変更 (追加・廃止・統合) を伴う変更全般
- **再発条件**: スキル集合の変更時に src 側と投影側の manifest を突合せずに完了する場合
- **予防策候補**: スキル集合の変更では両側の manifest を突合する
- **想定反映先**: repo-agentdev-integrity の manifest 同期手順
- **関連**: PR #4379、Root Case #4377、(DEL-4377-13)、統合起因欠陥 2 (src 側 manifest の手動同期漏れ)
- **タグ**: `#case-close` `#PR4379` `#投影同期` `#manifest`
