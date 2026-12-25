---
id: 2026-12-26-case-close-4520-scripts-stale-file-reference-cross-check
created_at: 2026-12-26T08:20:00+09:00
source: case-close capture (子 Issue #4520〔Epic #4518 / RU-0356〕の case-close。PR #4524 本文の Findings の回収から)
status: unreviewed
---

# scripts/install.ps1 にあった実在しない旧ファイル名の参照は修正されたが、同種の実在しない参照の横断確認は実施されていない

- **課題**: PR #4524 の実行担当が、`scripts/install.ps1` の案内文言にあった実在しない旧ファイル名 `consumer-opencode-common.ps1` への参照を検出し、実際の所有者である `consumer\common.ps1` (dot-source 済み) へ修正した (PR #4524 の取り込み commit 8839ce056、動作変更なし)。同じ種類の実在しない参照 (案内文言、既定 URL の定数、コメントに書かれたファイル名) が `scripts/` 配下のほかの箇所に残っていないかの横断確認は、子 Issue #4520 の対象外のため実施していない。
- **期待する処分**: `scripts/` 配下 (公開入口と `scripts/consumer/`、`scripts/self/`) の本文とコメントに書かれたファイル名の参照を抽出し、実在しない参照を列挙して修正する。参照の抽出は文字列検索で足りるが、ファイル名が変数や template 式で組み立てられる箇所は読み取りでの確認を要する。
- **出典**: PR #4524 本文の `## Findings/ Capture候補` の intake の 1 件目。
- **実証根拠**: 子 Issue #4520 の case-close (2026-12-26)。PR #4524 で修正したのは `scripts/install.ps1` の 1 箇所だけである。独立検証 (読取専用サブエージェント) はこの修正を token 比較で「既知の意図的な変更」の 1 つとして確認したが、ほかの箇所の参照の実在は確認していない。
