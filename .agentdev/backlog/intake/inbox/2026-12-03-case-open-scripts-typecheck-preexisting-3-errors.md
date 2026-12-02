---
id: 2026-12-03-case-open-scripts-typecheck-preexisting-3-errors
created_at: 2026-12-03T03:55:00+09:00
source: case-close capture (CC-4273-A: Issue #4273 / Epic #4271 Wave-1 の case-close、PR #4342 本文「Findings/ Capture候補」B-3)
status: unreviewed
---

# src/common/skills/agentdev-workflow-case-open/scripts の型検査に 3 件の既存エラーがある（base で再現済み・本変更と無関係）

- **課題**: `src/common/skills/agentdev-workflow-case-open/scripts` の typecheck に 3 件の既存エラーがある。エラー箇所: `lib/status_summary.ts(310)` TS2304、`src/collect_status_summary.ts(125,126)` TS2345。本変更（PR #4342）対象外ファイルで、base detached worktree で同一 3 エラー（stdout 完全一致）を再現済み。修正対象は case-open scripts の型エラー 3 箇所の別要求切り出し
- **期待する処分**: case-open scripts の型エラー修正の評価（型解決の正しい依存整備か型修正かの判断を含む）
- **出典**: PR #4342 本文「Findings/ Capture候補」B-3・検証差分（typecheck 行・分類 3）、`b-typecheck-base-case-open` 証跡
- **実証根拠**: PR HEAD 90f204b0 と base 4e9d4b68 の detached worktree で同一 3 エラーを再現（2026-12-03 実測）。計測 baseline: 2026-12-03、bun 1.3.6
- **関連**: Issue #4273 完了記録コメント 7354599025（既出 3 件の 1 つとして記録）
