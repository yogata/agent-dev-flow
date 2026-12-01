---
id: 2026-12-01-cli-scan-count-fluctuation-w7
created_at: 2026-12-01T13:35:00+09:00
source: case-close capture (Epic #4244 Wave-7 #4269 の case-close と横断受入、PR #4296。Issue #4269 完了記録コメント 7300679850 所見 (9)・(10)、qg4-4269/00-verification-report.md §7 所見 9・§10、post-merge-final/summary.json、launch-log.txt 13:20:18)
status: unreviewed
---

# integrity-engine (cli.ts) の走査数が実行時点で変動した (base 957 → HEAD 976 → マージ後 main HEAD 1935)。NG 0 で判定に影響しないが、走査数の比較・申告の基準化の検討候補

- **課題**: 全量整合性検査 (cli.ts) の走査対象ファイル数が実行時点ごとに変動した: base (cbdb3da0a) 実測 957 → worktree HEAD 再実行 976 → マージ後 main HEAD (6fae6173c) 1935。また PR 本文の申告「src 側走査 975」に対し独立検証の再実行は 976 で 1 件の申告差があり (OK/NG 判定は不変、判定に影響しないとして記録)、PR 申告「targeted docs guard files_checked 12」は docs 12 ファイルのみ指定の母集団で、162 件全指定の実行が補完した。走査数の変動要因 (file 状態・junction 等) は明示されていない
- **期待する処分**: 走査対象数の変動要因 (実行時点の file 状態・junction・走査モードの差) の記録と、走査数を申告・検証で比較するときの基準 (実行 cwd・時点・モードの明示) の検討
- **出典**: Issue #4269 完了記録コメント 7300679850 所見 (9)・(10)、qg4-4269/00-verification-report.md §7 所見 9・§10「PR 申告との不一致の記録」、qg4-4269/01-checkers-report.md §6・§7 所見 6、post-merge-final/summary.json (cli scanned 1935)、PR #4296 本文
- **実証根拠**: 3 時点の実測値 (base 957・HEAD 976〔A と B の二重の独立再実行で一致〕・マージ後 1935) と、全時点で OK 24 / NG 0 / Warning 0 / Error 0 が不変であること。計測 baseline: 2026-12-01、bun 1.3.6、base cbdb3da0a / HEAD e46454d27 / main 6fae6173c
- **関連**: learning: 2026-11-30-dist-scanned-counts-vary-by-env.md (.agentdev/backlog/learning/inbox/、配布走査数の環境差の同種所見)
