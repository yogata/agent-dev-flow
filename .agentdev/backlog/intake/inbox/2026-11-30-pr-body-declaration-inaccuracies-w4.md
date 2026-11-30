---
id: 2026-11-30-pr-body-declaration-inaccuracies-w4
created_at: 2026-11-30T23:35:00+09:00
source: case-close capture (Epic #4244 Wave-4 #4258/#4260/#4261/#4265 の case-close、PR #4290/#4289/#4291/#4288。Issue #4260 完了記録コメント 7280643882 所見 (4)(5)、Issue #4265 完了記録コメント 7281328830 所見 (4)、Issue #4258 完了記録コメント 7280072136 所見 (3)、Issue #4261 完了記録コメント 7281242347 所見 (3))
status: unreviewed
---

# PR 本文の申告の不正確さ 3 種: targeted docs guard の「スキップ」、新規試験の内訳の数え方、完了条件にない独自追加項目の未チェックの行

- **課題**: Wave-4 の PR 本文の申告に 3 種の不正確さがあった。(1) targeted docs guard の「スキップ (docs 配下の変更なし)」申告 (PR #4289 と #4288): 実行すると files_checked 10〜12 / failures 0 となるためスキップ申告は不正確。(2) 新規試験の内訳の数え方 (PR #4288): 「空文字列 4」の申告は実差分 5 行 (表全体 20 行は一致)。(3) 完了条件 3 項目目「契約テスト期待値の更新と固定トークン確認」の未チェックの行 (PR #4289 と #4290): PR 本文が独自に追加した項目で Issue 本文の完了条件には含まれず、母集団外として参考照合された (チェックボックスが空のまま残る)
- **期待する処分**: PR 本文テンプレートと case-run の申告手順の修正 (docs guard は実行して記録、内訳は実差分と突合、完了条件は Issue 本文の項目に限定)。修正対象は PR テンプレートと委譲書の手順
- **出典**: Issue #4260 完了記録コメント 7280643882 の所見 (4)(5)、Issue #4265 完了記録コメント 7281328830 の所見 (4)、Issue #4258 完了記録コメント 7280072136 の所見 (3)、Issue #4261 完了記録コメント 7281242347 の所見 (3)
- **実証根拠**: 独立検証による実測値との突合 (files_checked 10 / 12、空文字列の実差分 5 行、Issue 本文と PR 本文の完了条件の比較)。計測 baseline: 2026-11-30、main 79d769d53
- **関連**: learning: 2026-11-30-targeted-docs-guard-skip-report-inaccurate.md (.agentdev/backlog/learning/inbox/、docs guard スキップ申告の再発防止知見)、intake: 2026-11-28-pr-template-findings-heading-spelling-mismatch.md (PR テンプレート由来の既知所見)
