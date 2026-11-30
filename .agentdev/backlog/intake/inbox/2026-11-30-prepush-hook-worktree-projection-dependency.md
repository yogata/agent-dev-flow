---
id: 2026-11-30-prepush-hook-worktree-projection-dependency
created_at: 2026-11-30T09:01:00+09:00
source: case-close capture (Epic #4244 Wave-2 #4251/#4252/#4257 の case-close、PR #4283/#4282/#4281/#4284。PR #4281 本文 Findings/intake 2 件目、.agentdev/tmp/case-close-epic4244-w2/trace-fix-pr/REPORT.md pre-push 相当 3 検査)
status: unreviewed
---

# pre-push hook は worktree からの push を対象に動くが worktree には .opencode/skills 投影がなく IR-068 で fail する

- **課題**: pre-push hook (REQ-122) は `git rev-parse --show-toplevel` で worktree からの push も worktree root を対象に動く実装だが、worktree には `.opencode/skills` 投影が 1 skill 程度しか存在せず IR-068 で fail する。worktree からの push を正規手順とする現行記述と hook の worktree 構造依存の間に環境前提のずれがある。
- **期待する処分**: hook の環境前提と正規 push 手順の整合 (一時 junction 手順の正規化、または hook の worktree 対応) の判断
- **出典**: PR #4281 本文 Findings/intake (2 件目、発見元 case-run DEL-4257-3)
- **実証根拠**: #4257 では一時 junction 57 件の作成で hook を通過 (push 完了後に 57 件すべて削除、git status 空を確認)。場外修正 PR #4284 の pre-push 相当検証でも junction 54 件作成後に p1/p2 が exit 0 (作成前は module 解決失敗で exit 1)。計測 baseline: 2026-11-30
- **関連**: 2026-11-30-worktree-dependency-junction-provisioning.md (整備手段の learning)
