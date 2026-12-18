---
id: 2026-12-18-req-018-projection-boundary-stale-wording
created_at: 2026-12-18T19:52:53+09:00
source: case-run capture (PR #4471 本文 Findings / stale-reference。Wave 1 の横串再検査で検出)
status: unreviewed
---

# REQ-018 と workflow-orchestration.md、docs/reports/** に投影境界の旧表現が残存している

- **課題**: docs/requirements/REQ-018.md、docs/designs/commands/case-run/references/workflow-orchestration.md、docs/reports/** に投影境界の旧表現が残存している（旧「両辺編集」系・copy 投影全面禁止系の表現）。配布物外のため Issue #4469 の 0 件化対象外として残留が合意されている
- **期待する処分**: 次回 REQ-018 関連 Case で、multi-host-canonical-model.md の投影モデル節に一致した現行 4 点境界の表現へ是正するかの判断
- **出典**: PR #4471 本文 Findings / stale-reference（case-run Wave 1 の横串再検査）
- **実証根拠**: PR #4471 検証差分「既知・対象外残留」3 件。Issue #4469 完了条件 7 の合格条件は配布物内（case-run・git-worktree skill 配下）のみを対象とする合意
