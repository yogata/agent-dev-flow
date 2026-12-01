---
id: 2026-11-30-install-ps1-stale-package-release-archive-comment
created_at: 2026-11-30T09:01:00+09:00
source: case-close capture (Epic #4244 Wave-2 #4251/#4252/#4257 の case-close、PR #4283/#4282/#4281/#4284。PR #4282 本文検証差分 DEL-4252-6 行、Issue #4252 検証証拠コメント 7264471916 所見 (1))
status: unreviewed
---

# scripts/install.ps1 の 234〜235 行のコメントが廃止済み package-release-archive.ps1 を現行経路として言及している

- **課題**: `scripts/install.ps1` の 234〜235 行のコメントが、#4252 の統合後に廃止済みとなった `scripts/self/release/package-release-archive.ps1` を現行経路として言及している。#4251 所有の文言で、実体依存なし (実装の canon 参照リストは既に scripts/install.ps1 のみで動作に影響なし、試験は pass)。文言修正には install.ps1 (#4251 所有) の変更を要する。
- **期待する処分**: 文言修正 (#4251 所有領域の陳腐化コメントの掃除) を別途判断
- **出典**: PR #4282 本文 (検証差分 DEL-4252-6 の専用 ZIP 依存語 grep 8 語・残存 14 件のうち「陳腐化コメント 1」)、V8 (.agentdev/tmp/case-close-4252/rebase-verify/REBASE-VERIFY-REPORT.md B 節)、Issue #4252 検証証拠コメント所見 (1)
- **実証根拠**: worktree HEAD 8f2824b0e / main 878b3453e で install.ps1:234-235 の文言「配布除外の原本は1箇所に定義され、consumer 配布経路（本入口、package-release-archive.ps1）が…」と現行状態の不整合を確認。package-release-archive.ps1 本体は #4252 の統合で main から廃止済み
