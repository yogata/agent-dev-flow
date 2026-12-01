---
id: 2026-11-30-ir-068-launch-path-difference
created_at: 2026-11-30T09:01:00+09:00
source: case-close capture (Epic #4244 Wave-2 #4251/#4252/#4257 の case-close、PR #4283/#4282/#4281/#4284。PR #4281 本文 Findings/intake 3 件目、.agentdev/tmp/case-close-4257/qg4/00-record-summary.md 手順 B)
status: unreviewed
---

# 検証エンジン cli.ts の IR-068 は起動経路で挙動が異なる (src 側では検出せず .opencode 投影側で検出)

- **課題**: 検証エンジン cli.ts の IR-068 は起動経路で挙動が異なる観測がある: src 側原本 (`src/common/skills/.../cli.ts`) からの `--root <worktree>` 実行では worktree の投影欠落を IR-068 として検出せず、`.opencode` 投影側 (pre-push hook と同経路) からの起動では検出した。意図した挙動かを後続確認する価値がある。
- **期待する処分**: IR-068 の起動経路差異が意図した挙動かの確認 (意図しない場合は src 側起動でも検出する修正または投影側限定の契約明示)
- **出典**: PR #4281 本文 Findings/intake (3 件目、発見元 case-run DEL-4257-3)
- **実証根拠**: #4257 QG-4 (V5) 手順 B の実測: B2 (src 側原本・--root worktree) exit 0 / B3 (copy 投影) exit 1 (`Cannot find module '../../agentdev-artifact-validation/scripts/lib/markdown-structure.ts'`、ir-067.ts から)。worktree に `.opencode/skills/agentdev-artifact-validation/` 投影不在。ir-067.ts は base と HEAD で diff 0 行 (base から既存の投影不完全性)。計測 baseline: 2026-11-30、bun 1.3.6
- **関連**: 2026-11-30-opencode-verification-cwd-and-launch-path-matter.md (起動経路差異の learning)
