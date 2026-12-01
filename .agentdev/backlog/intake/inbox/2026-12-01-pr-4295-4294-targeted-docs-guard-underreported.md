---
id: 2026-12-01-pr-4295-4294-targeted-docs-guard-underreported
created_at: 2026-12-01T08:54:00+09:00
source: case-close capture (Epic #4244 #4266/#4262 の case-close、PR #4295/#4294。PR #4295/#4294 本文品質メトリクス表、Issue #4266 完了記録コメント 7294979582 所見 (6)、launch-log.txt 07:09〜07:14、qg4-4266/01-checkers-report.md、post-merge-final/00-post-merge-report.md 3 節)
status: unreviewed
---

# Wave-6 の PR 本文の targeted docs guard の申告の不正確さ: PR #4295 は 1 ファイルのみの申告 (過少)、PR #4294 は申告の行なし

- **課題**: (1) PR #4295 本文の targeted docs guard の申告は docs/knowledge の 1 ファイルのみ (files_checked 1)。独立検証 (分担 B) は PR 変更ファイル 24 件全体で targeted docs guard を実行し failures 0 を確認した (申告の過少。結論は不変)。(2) PR #4294 本文には targeted docs guard の申告の行がない (独立検証は 7 ファイルで failures 0 を確認)。マージ後の最終 main HEAD 検証では 2 PR の和集合 31 ファイルで files_checked 31 / failures 0 を確認した
- **期待する処分**: PR 本文テンプレートと case-run の申告手順の修正 (docs guard は対象 files の実行と記録を申告する)。Wave-5 の同種 intake と同一方向の処分
- **出典**: PR #4295/#4294 本文品質メトリクス表、Issue #4266 完了記録コメント 7294979582 所見 (6)、launch-log.txt 07:09 (「PR 本文の targeted docs guard の申告: #4295 は 1 ファイルのみ、#4294 は行なし (B が 24 / 7 ファイルすべてで実施)」)、qg4-4266/01-checkers-report.md、post-merge-final/00-post-merge-report.md 3 節
- **実証根拠**: 独立検証の実行実測 (files_checked 24 / 7 / 31、failures 0、coupled 1)。計測 baseline: 2026-12-01、base main c3dc8c8dd、最終 main 68fcbed11
- **関連**: intake: 2026-12-01-pr-body-docs-guard-declaration-inaccuracies-w5.md (.agentdev/backlog/intake/inbox/、Wave-5 の同種 intake: PR #4292 の申告欠落・PR #4293 の「スキップ」申告)、learning: 2026-11-30-targeted-docs-guard-skip-report-inaccurate.md (.agentdev/backlog/learning/inbox/、docs guard スキップ申告の再発防止知見)
