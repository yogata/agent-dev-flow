---
id: 2026-12-08-agentdev-git-worktree-design-still-describes-pre-consolidation-file-layout
created_at: 2026-12-08T16:56:40+09:00
source: case-close capture (PR #4407 の「## Design確定候補」の全件評価・見送り処分。Epic #4389 Wave 2 #4403)
status: unreviewed
---

# agentdev-git-worktree Design の参照ファイル構成記述が統合前のまま (7 ファイル構成への現行化候補)

- **課題**: `docs/designs/skills/agentdev-git-worktree.md` の参照ファイル構成の記述が、#4403 (PR #4407) の統合前の 12+ ファイル構成のままの可能性がある。実装側 (src/common/skills/agentdev-git-worktree/) は 7 ファイル構成 (SKILL.md + references 6 件) に統合済み。Design の現行化は AG-017 (REQ・Decision・Design は変更しない) により本 Case では実施していない
- **期待する変更**: Design の参照ファイル構成記述を統合後の 7 ファイル構成へ現行化する (PR #4407 本文「Design確定候補」の申告どおり)。実施する工程・Wave は所有判断による
- **出典・実証根拠**: PR #4407 本文 Design確定候補の申告、#4403 完了記録コメント (検証証拠) の見送り処分記録、AG-017
- **スコープ注記**: Epic #4389 (Phase 3b-1) の対象外 (AG-017 により本 Case では Design を変更しない)
- **関連**: #4403・PR #4407、Epic #4389 Wave 3・4 (case-auto・case-close 系統の Design 現行化を含む単位あり)
