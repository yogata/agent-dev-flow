---
id: 2026-11-30-dist-scanned-counts-vary-by-env
created_at: 2026-11-30T14:55:00+09:00
source: case-close capture (Epic #4244 Wave-3 #4253/#4254/#4268 の case-close、PR #4286/#4287/#4285。Issue #4253/#4254/#4268 検証証拠コメント、case-close-4253・4254・4268/post-merge/REPORT.md、qg4-4253/00-verification-report.md)
status: unreviewed
---

# 配布依存境界 checker の scanned 件数は実行環境で異なるため、合否は failures の件数と内訳で判定する

- **問題事象**: check_distribution_boundary.ts --profile source の scanned 件数 (519) と integrity-engine cli.ts の走査件数 (worktree 878、host root 1838) は実行環境 (root、投影の実在状態) で異なる。link profile の failures 件数 (1025 = .agents/agentdev/ 配下 1024 + overflow 通知 1) も host root 限定の既知の内訳であり、件数の絶対値の直接比較では合否を判定できない
- **発生局面**: case-close (QG-4 独立検証とマージ後検証の checker 実行)
- **検知方法**: 同一 checker の実行間で scanned/走査件数が異なる観測の突合 (worktree と host root の比較)
- **根本原因**: 走査対象の root と投影の実在状態に依存する計測件数
- **自律対応内容**: 合否は failures の件数と内訳 (配下別・category 別) で判定した。link profile は既知内訳 (1024 + overflow 1) との同値確認と .opencode/skills・.agents/skills 配下 0 件の確認で判定した
- **ユーザー確認有無**: なし
- **Decision/REQ/spec影響**: なし
- **横展開観点**: 件数系の checker 結果は「絶対値の直接比較」でなく「failures の件数と内訳、base との同値性」で判定する
- **再発条件**: 異なる環境 (worktree / host root / copy 投影) 間で件数を直接比較した場合
- **予防策候補**: checker 判定基準を failures 内訳の表現で書く (scanned 件数を合格基準にしない)
- **想定反映先**: case-close workflow (checker 合否基準)、QG-4 の判定基準
- **関連**: 2026-11-24-scan-count-diff-relative-path-set.md (同趣旨の既存学び)、2026-11-30-dist-link-profile-overflow-notice.md (intake、.agentdev/backlog/intake/inbox/)
- **タグ**: `#checker` `#件数突合` `#配布依存境界`
