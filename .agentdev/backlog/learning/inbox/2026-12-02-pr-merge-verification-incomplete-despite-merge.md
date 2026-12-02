---
id: 2026-12-02-pr-merge-verification-incomplete-despite-merge
created_at: 2026-12-02T14:00:00+09:00
source: case-close capture (RU-0337 / Issue #4321。root 27 最終報告 2026-12-02。旧 case では verification-incomplete が 3 回連続した観測も同一)
status: unreviewed
---

# pr_merge は merge に成功しても検証記録の判定次第で verification-incomplete を返し得る

- **問題事象**: `agentdev_gh` の `pr_merge` が、merge 自体は成功しているのに `verification-incomplete` を返すことがある。戻り値だけを見ると失敗に見える。
- **発生局面**: 統合 / PR の squash merge
- **検知方法**: `pr_merge` の戻り値と GitHub 側の PR state (merged) の突合
- **根本原因**: merge の成否と検証義務の充足判定が同一の戻り値に載っており、後者が未充足なら merge 済みでも incomplete を返す設計
- **自律対応内容**: PR state を読み戻して merged を確認し、incomplete は検証側の残義務として扱う
- **ユーザー確認有無**: なし
- **Decision/REQ/spec影響**: なし
- **横展開観点**: pr_merge の戻り値判定は「merge 成否」と「検証充足」を区別して読む
- **再発条件**: 検証記録が未充足のまま merge を実行する場合
- **予防策候補**: pr_merge の応答に merge 成否と検証充足の区別を明示させる (契約文面の明確化)
- **想定反映先**: agentdev-github skill の pr_merge 契約記述
- **関連**: 2026-12-02-sibling-pr-merge-order-report-conflict-free-only.md。baseline: Issue #4321 の case 実行 2026-12-02
- **タグ**: `#pr_merge` `#agentdev_gh` `#戻り値`
