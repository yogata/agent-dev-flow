---
id: 2026-12-26-case-close-4522-commit-message-dollar-sign-escaped-by-powershell
created_at: 2026-12-26T12:52:00+09:00
source: case-close capture (子 Issue #4522〔Epic #4518 / RU-0356〕の case-close。PR #4527 本文の Findings の回収から)
status: unreviewed
---

# PowerShell から渡した commit message の `$targets.Add` が `\.Add` に化けた (文字列のエスケープ由来)

- **課題**: 子 Issue #4522 の修正 commit (910484474) の commit message で、PowerShell の識別子 `$targets.Add` の表記が `\.Add` に化けた。PowerShell の文字列のエスケープの取り扱いに由来する (PowerShell はダブルクォート内で `$` を変数展開し、バッククォートをエスケープ文字として扱う。`\` はエスケープ文字ではない)。amend による既存 commit の書き換えは禁止のため、PR #4527 本文に正確な内容を記録して補正した。
- **期待する処分**: commit message に `$` やバッククォートを含む識別子を書く場合は、single quote の here-string または message ファイル (`git commit -F`) を使う。case-run の委譲 prompt の作法 (commit message の組立て) に注意事項として明記する。
- **出典**: PR #4527 本文の `## Findings/ Capture候補` の intake (3)。
- **実証根拠**: 子 Issue #4522 の case-close (2026-12-26)。親が 2026-12-26 12:50 JST に commit 910484474 の message を読み込み、「fix(distribution): installer の一致規則を \.Add 配置記録行に限定し source 記述の偽陽性を排除 (Refs: #4522)」であることを確認した (`\.Add` が 1 件、`$targets` は 0 件)。merge 後の取り込み commit は 6799fcc37 (squash。message は PR タイトルを使用)。
