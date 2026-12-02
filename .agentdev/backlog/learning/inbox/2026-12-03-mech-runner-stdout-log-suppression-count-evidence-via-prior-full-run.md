---
id: 2026-12-03-mech-runner-stdout-log-suppression-count-evidence-via-prior-full-run
created_at: 2026-12-03T08:24:00+09:00
source: case-close capture (Epic #4333 case-close DEL-4333-C1 対応記録コメント 7361697851 の Epic 横断 learning。委譲 DEL-4333-C2 で永続化)
status: unreviewed
---

# 機械工程 runner の gate stdout は生ログ抑止により冒頭のみ保持され、pass 件数は報告に入らない（件数証拠は同一 HEAD の前回全件実測値と機械受理で補完する）

- **問題事象**: 機械工程 runner の gate stdout は生ログ抑止により冒頭のみ保持され、bun test の pass 件数は機械工程の報告に入らない
- **発生局面**: case-close（Epic #4333 最終 close の機械工程）
- **検知方法**: 機械工程報告の gate stdout 冒頭確認
- **根本原因**: runner が gate stdout を生ログ抑止で冒頭のみ保持する設計。bun test の件数サマリーは出力後方に現れるため報告に含まれない
- **自律対応内容**: 件数証拠を同一 HEAD の前回全件実測値（#4339 case-close の 7911 pass / 0 fail / 0 skip・Issue #4339 コメント 7360186103）と機械受理（full integrity suite 4 gate exit 0・violations 0）で補完する運用を採用（2026-12-02〜03・Epic #4333）
- **ユーザー確認有無**: なし
- **Decision/REQ/spec影響**: なし
- **横展開観点**: 生ログ抑止下の機械工程では、件数証拠は「同一 HEAD の前回全件実測値 + 機械受理の exit 0」で補完できる。既存学びの「独立検証との突合」「単独再実行」に次ぐ第 3 の補完経路
- **再発条件**: 生ログ抑止下の runner で機械工程を実行し、後工程で件数突合を要求された場合
- **予防策候補**: 件数補完の運用（同一 HEAD 前回実測値の参照 + 機械受理確認）を機械工程手順に明記する改善候補
- **想定反映先**: case-close workflow（機械工程手順・証跡契約）
- **関連**: `.agentdev/backlog/learning/inbox/2026-11-30-mechanical-gate-keeps-no-test-counts.md`（機械工程が件数を残さない・既存学び）、`.agentdev/backlog/learning/inbox/2026-11-30-mech-gate-stderr-loss-manual-bun-test.md`（stderr 逸失と単独再実行・既存学び）、Issue #4333、Epic 対応記録コメント 7361697851
- **タグ**: `#機械工程` `#生ログ抑止` `#件数証拠` `#証跡`
