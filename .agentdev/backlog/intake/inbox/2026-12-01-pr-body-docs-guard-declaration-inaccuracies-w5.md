---
id: 2026-12-01-pr-body-docs-guard-declaration-inaccuracies-w5
created_at: 2026-12-01T03:28:00+09:00
source: case-close capture (Epic #4244 Wave-5 #4259/#4264 の case-close、PR #4292/#4293。Issue #4259 完了記録コメント 7287549816 所見 (4)(5)、Issue #4264 完了記録コメント 7287634563 所見 (4)、qg4-4259/00-verification-report.md 節 2・節 10、qg4-4264/00-verification-report.md 節 2)
status: unreviewed
---

# PR 本文の申告の不正確さ Wave-5: targeted docs guard の申告欠落 (PR #4292) と「スキップ」申告 (PR #4293)、Findings の狭い表現 (PR #4292)

- **課題**: Wave-5 の PR 本文に 3 種の申告の不正確さがあった。(1) PR #4292 は品質メトリクス表に targeted docs guard の行がない (独立検証で files_checked 15 / failures 0 を実行確認)。(2) PR #4293 は targeted docs guard を「スキップ (docs/ 配下を変更していない)」と申告したが、cli.ts --files は src 配下も検査対象のため申告は不正確 (独立検証で files_checked 11 / failures 0 を実行確認)。(3) PR #4292 の Findings の「後継 DEC-071 による 4 本への置換は DEC-021 側にのみ記録」は狭い表現 (DEC-022 の frontmatter supersede_note にも記録がある)
- **期待する処分**: PR 本文テンプレートと case-run の申告手順の修正 (docs guard は対象 files の実行と記録を申告する、DEC 置換の記録場所は両方を書く)。修正対象は PR テンプレートと委譲書の手順
- **出典**: Issue #4259 完了記録コメント 7287549816 所見 (4)(5)、Issue #4264 完了記録コメント 7287634563 所見 (4)、qg4-4259/00-verification-report.md 節 2・節 10、qg4-4264/00-verification-report.md 節 2
- **実証根拠**: 独立検証の実行実測 (files_checked 15 / 11、failures 0) と DEC-022 frontmatter の実読。計測 baseline: 2026-12-01、base main 6bbf9081c、最終 main 5b1f4cc77
- **関連**: intake: 2026-11-30-pr-body-declaration-inaccuracies-w4.md (.agentdev/backlog/intake/inbox/、Wave-4 の同種 intake。「スキップ」申告を含む)、learning: 2026-11-30-targeted-docs-guard-skip-report-inaccurate.md (.agentdev/backlog/learning/inbox/、docs guard スキップ申告の再発防止知見)、intake: 2026-12-01-dec-066-022-partial-supersede-residue.md
