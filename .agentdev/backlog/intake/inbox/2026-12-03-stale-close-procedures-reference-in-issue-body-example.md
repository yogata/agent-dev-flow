---
id: 2026-12-03-stale-close-procedures-reference-in-issue-body-example
created_at: 2026-12-03T08:24:00+09:00
source: case-close capture (Epic #4333 / PR #4343 本文「Findings/ Capture候補」stale-reference の回収。intake 系の docs 不整合として後続分類。委譲 DEL-4333-C2)
status: unreviewed
---

# Issue 本文例示の close-procedures.md 参照パスが skill references 配下に存在しない

- **課題**: Issue #4337 本文の変更対象例示 `agentdev-workflow-case-close/references/close-procedures.md` は現行リポジトリの skill references 配下に存在しない（references 17 ファイルの実在確認済み）。case-close 側の反映先は `final-verification.md`（節「最終検証の実行（検証義務に基づく試験範囲選択）」）で実施済み。docs/designs/commands/case-close.md 側の参照記述は docs/designs/commands/case-close/references/close-procedures.md（実在）を指すため有効参照であることが後続検証（E6-2・2026-12-03 実測）で確認済み
- **期待する処分**: skill references 配下の参照パス例示の陳腐化（不存在パス指定）を正規経路で是正対象にする。Issue 本文はクローズ済みのため処置対象は新規起票時の例示慣行とテンプレート側の確認とする
- **出典**: PR #4343 本文「Findings/ Capture候補」stale-reference。Epic #4333 対応記録コメント 7361697851 の stale-reference 1 件（intake 系の docs 不整合として後続分類）
- **実証根拠**: agentdev-workflow-case-close references 17 ファイルの実在確認（close-procedures.md 不存在）・親の作業仮定（判断変更記録コメント 7354487824）・docs/designs/commands/case-close/references/close-procedures.md の実在確認（Epic 完了記録コメント 7361680393 の E6-2 検索分類および 2026-12-03 の git ls-files 実測）
- **関連**: Issue #4333・#4337、PR #4343、判断変更記録コメント 7354487824
