---
id: 2026-11-30-pwsh-test-stdout-cp932-mojibake
created_at: 2026-11-30T14:55:00+09:00
source: case-close capture (Epic #4244 Wave-3 #4253/#4254/#4268 の case-close、PR #4286/#4287/#4285。Issue #4254 検証証拠コメント 7269532468 の所見 (5)、qg4-4254/00-verification-report.md 所見 3・注記)
status: unreviewed
---

# PowerShell 試験 (.Tests.ps1) の stdout は cp932 で出力され utf8 退避で日本語が文字化けする (PASS/FAIL 行数と exit code は読める)

- **問題事象**: pwsh -NoProfile -File による PowerShell 試験の stdout を spawnSync の utf8 で退避すると、pwsh の cp932 出力と不一致で日本語部が文字化けする。#4254 の検証 (PowerShell 試験 4 本、合計 245 PASS / 0 FAIL) で観測された
- **発生局面**: case-close (QG-4 独立検証と機械工程の PowerShell 試験実行)
- **検知方法**: 退避ファイルの読み取りで日本語部の文字化けを確認
- **根本原因**: pwsh の標準出力エンコーディング (cp932) と spawnSync の utf8 解読の不一致
- **自律対応内容**: PASS / FAIL の行数と exit code は ASCII で正しく読めるため証拠性に影響せず合否判定に使用した。日本語の詳細明細は文字化け前提で不要と判断した
- **ユーザー確認有無**: なし
- **Decision/REQ/spec影響**: なし
- **横展開観点**: PowerShell 試験の stdout 証跡は PASS / FAIL の件数と exit code を判定根拠にする (日本語明細は文字化け前提)
- **再発条件**: pwsh 試験の stdout を utf8 で退避した場合
- **予防策候補**: pwsh 側で出力エンコーディングを UTF-8 に統一する ([Console]::OutputEncoding 等の設定)、または ASCII アサーション運用
- **想定反映先**: docs/knowledge (Windows PowerShell 入出力)、検証用ランナー
- **関連**: 2026-11-25-pwsh-pipe-stdout-cp932-mojibake-ascii-assertion.md (同趣旨の既存学び)、2026-11-30-manual-powershell-tests-escape-gates.md
- **タグ**: `#PowerShell` `#cp932` `#文字化け`
