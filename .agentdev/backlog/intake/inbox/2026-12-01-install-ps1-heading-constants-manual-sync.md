---
id: 2026-12-01-install-ps1-heading-constants-manual-sync
created_at: 2026-12-01T13:35:00+09:00
source: case-close capture (Epic #4244 Wave-7 #4269 の case-close と横断受入、PR #4296。PR #4296 本文 Findings / Capture候補 intake 2 件目、Issue #4269 完了記録コメント 7300679850 所見 (6)、qg4-4269/a-installps-diff.txt)
status: unreviewed
---

# install.ps1 の旧 Local コメント形式検知の見出し定数と見出し原本 (case-schema/rules/headings.yaml) の同期が手動 (機械同期または schema 読み取りへの統合の改善候補)

- **課題**: install.ps1 の旧 Local コメント形式検知はコメント相当セクション見出し (`## 検討経過` / `## 作業ログ`) を定数として保持しており、見出しの原本 (case-schema/rules/headings.yaml) との同期は手動である。見出し定義が変わった場合に検知定数の追随漏れが起こりうる構造
- **期待する処分**: 機械同期または schema 読み取りへの統合 (検知定数が headings.yaml を単一の原本として参照する構造への改善)
- **出典**: PR #4296 本文 Findings / Capture候補 intake 2 件目 (恒久記録)、Issue #4269 完了記録コメント 7300679850 所見 (6)、qg4-4269/00-verification-report.md 節 7 所見 6
- **実証根拠**: install.ps1 差分の実読 (qg4-4269/a-installps-diff.txt、387 行) で検知が check モード「2e. Legacy local state detection (REQ-126-003)」の正規表現として実装されていることを確認。計測 baseline: 2026-12-01、worktree HEAD e46454d27 / main HEAD 6fae6173c
- **関連**: Issue #4269・Epic #4244、REQ-126-003 (install.ps1 の検知・案内・-Mode check の決定論的判定)
