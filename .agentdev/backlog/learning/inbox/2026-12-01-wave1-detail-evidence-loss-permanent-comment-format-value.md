---
id: 2026-12-01-wave1-detail-evidence-loss-permanent-comment-format-value
created_at: 2026-12-01T13:35:00+09:00
source: case-close capture (Epic #4244 Wave-7 #4269 の case-close と横断受入、PR #4296。Epic #4244 横断受入コメント 7300737601「理由・根拠」、epic-acceptance/ac-07-12-report.md §2 AC-07・§4 未達 8)
status: unreviewed
---

# 1 行完了コメントだけの Wave-1 は当時の詳細工程証跡が不可逆に失われた。現行の実装記録・完了記録コメントと PR 本文の検証差分の様式は、後からの横断受入で詳細証跡の欠落を防ぐ実効的な様式である

- **問題事象**: Epic 横断受入 (E-2) で Wave-1 の 7 Issue の当時の詳細工程証跡が 1 行コメントしかなく、PR 本文も存在せず、docs/designs/README.md の status 列からも特定不能だった。経緯の記録としては不可逆に失われていることが判明した
- **発生局面**: case-close (Epic 横断受入の AC-07 Wave-1 機構の現行再実行)
- **検知方法**: Wave-1 完了記録コメントの実読 (1 行のみ) と PR 本文の不在の確認
- **根本原因**: Wave-1 当時は完了記録コメントが 1 行のみで、実装記録コメント・検証証拠コメント・PR 本文の検証差分という様式が未整備だった
- **自律対応内容**: 機構面は現行 HEAD での核試験 3 本の単独再実行 (prepare_definition_pr_git 3 pass・runner-local 64 pass・final-acceptance 44 pass) と Wave-2〜7 の 16 Issue での実運用で補完して AC-07 を pass とした。経緯の欠落は Epic コメントに所見として記録した (機構は以後の工程で実際に使用されたため実運用により立証)
- **ユーザー確認有無**: なし
- **Decision/REQ/spec影響**: なし
- **横展開観点**: 現行の充実した完了記録の様式 (実装記録コメント・完了記録コメント・PR 本文の検証差分・証跡退避先の明記) は、数か月後の横断受入で詳細証跡の欠落を不可逆の損失にしないための実効的な様式である (E-2 が Wave-2〜7 を詳細照合できたのはこの様式のため)
- **再発条件**: 詳細工程証跡を残さず 1 行コメントだけで Issue を完了させる
- **予防策候補**: 実装記録・完了記録コメントと PR 本文の検証差分の様式を維持する (削除しない)
- **想定反映先**: agentdev-workflow-templates (Issue/PR テンプレート)、case-run / case-close workflow (記録コメントの様式維持)
- **関連**: Issue #4244 横断受入コメント 7300737601 (理由・根拠節)、epic-acceptance/ac-07-12-report.md §2 AC-07、intake: 2026-11-28-pr-template-capture-section-lacks-learning-fields.md (.agentdev/backlog/intake/inbox/、記録様式の充実の方向が同じ)
- **タグ**: `#証跡` `#記録様式` `#横断受入` `#Wave-1`
