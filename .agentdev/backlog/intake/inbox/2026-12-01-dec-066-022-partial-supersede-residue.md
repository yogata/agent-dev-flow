---
id: 2026-12-01-dec-066-022-partial-supersede-residue
created_at: 2026-12-01T03:28:00+09:00
source: case-close capture (Epic #4244 Wave-5 #4259/#4264 の case-close、PR #4292/#4293。PR #4292 本文 Findings/intake、Issue #4259 完了記録コメント 7287549816 所見 (1)、qg4-4259/00-verification-report.md 節 6 所見 1-2)
status: unreviewed
---

# DEC-066 決定 2「3本へ拡張」と DEC-022 決定 9「2本に固定」の記載が残存 (DEC-066 の frontmatter に supersede_note がなく後継への到達経路を持たない)。統合整理の別要件

- **課題**: 複数 Decision にまたがる部分置換の残存が確認された。DEC-066 決定 2 の「DEC-021 を 3 本へ拡張」(DEC-066.md 23-24 行) と DEC-022 決定 9 の「公開入口を 2 本に固定」(DEC-022.md 52-53 行) の記載が残り、後継 DEC-071 による 4 本への置換の記録は DEC-021 本文冒頭の部分置換記録と DEC-022 frontmatter supersede_note にある。DEC-066 の frontmatter には supersede_note がなく (id/title/status/created/updated/related_reqs のみ)、DEC-066 単体から後継への到達経路を持たない。正規所有は Decision 健全性評価 (AG-017、REQ-001-064)
- **期待する処分**: 統合整理 (後継 Decision + 利用者の明示承認を要する) の対象としての棚卸しと処置。Issue #4259 の完了条件 TS-009 が名指す「DEC-066 の pre-commit 規定」は現行本文に不在で解消済みであり、本項目はそれとは別の残存である
- **出典**: PR #4292 本文 Findings/intake、Issue #4259 完了記録コメント 7287549816 所見 (1)、qg4-4259/00-verification-report.md 節 6 所見 1-2
- **実証根拠**: 独立検証が DEC-066.md・DEC-022.md・DEC-021.md を実読し記載位置 (23-24 行・52-53 行) と frontmatter を確認。docs/decisions/ は PR #4292 で変更していない。計測 baseline: 2026-12-01、base main 6bbf9081c (docs/decisions の現行状態)
- **関連**: PR #4292 本文 Findings の「置換は DEC-021 側にのみ記録」の申告は狭い表現 (intake: 2026-12-01-pr-body-docs-guard-declaration-inaccuracies-w5.md に記録)、intake: 2026-11-30-dec-073-to-077-proposed.md (.agentdev/backlog/intake/inbox/、Decision 受理側の既知課題)
