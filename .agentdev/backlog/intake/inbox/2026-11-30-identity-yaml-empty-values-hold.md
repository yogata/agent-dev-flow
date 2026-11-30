---
id: 2026-11-30-identity-yaml-empty-values-hold
created_at: 2026-11-30T23:35:00+09:00
source: case-close capture (Epic #4244 Wave-4 #4258/#4260/#4261/#4265 の case-close、PR #4290/#4289/#4291/#4288。Issue #4260 完了記録コメント 7280643882 所見 (1)、PR #4289 本文 (identity.ts の空値保留))
status: unreviewed
---

# dogfood 実体の .agentdev/project/identity.yaml は 3 フィールドすべて空値で、遷移記録との照合は新実装では保留になる (工程駆動の保存状態が未使用のため影響なし)

- **課題**: Issue #4260 (PR #4289) の新実装では identity.yaml の対象版 (target_version) の空値・不一致は矛盾として保留されるが、dogfood 実体の `.agentdev/project/identity.yaml` は 3 フィールドすべて空値のため、遷移記録との照合は保留になる。工程駆動の保存状態が未使用のため現時点での実害はない。実装規律どおりの挙動
- **期待する処分**: dogfood 実体の identity.yaml に実値を設定するタイミングの判断 (工程駆動の採用時)。または空値のままの運用を明示的に文書化する判断
- **出典**: Issue #4260 完了記録コメント 7280643882 の所見 (1)、PR #4289 本文
- **実証根拠**: identity.yaml の 3 フィールド空値の実測 (Issue #4260 完了記録)。新規 8 試験のうち identity 対象版の不一致・空値の保留を固定する試験が合格。計測 baseline: 2026-11-30、HEAD 85ec0209d
- **関連**: intake: 2026-11-30-targetversion-same-key-rejection-no-test.md (.agentdev/backlog/intake/inbox/、対象版照合の試験補強)
