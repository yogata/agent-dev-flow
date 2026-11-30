---
id: 2026-12-01-policy-mandatory-restore-140-list-not-persisted
created_at: 2026-12-01T03:28:00+09:00
source: case-close capture (Epic #4244 Wave-5 #4259/#4264 の case-close、PR #4292/#4293。Issue #4264 完了記録コメント 7287634563 所見 (3)、qg4-4264/00-verification-report.md 節 3 b) 所見)
status: unreviewed
---

# 検証軸で必須へ戻した 140 行の行別リストは policy.yaml に残らない。行別の評価記録 (worksheet 1,627 行) は git 管理外の退避にのみ存在する。恒久台帳の新設は RU-0327 が禁止しており必要性は規範側の判断

- **課題**: Issue #4264 で検証軸 890 行のうち 140 行を必須へ戻したが、その行別リストは policy.yaml には残らない (未登録 = 必須の語義から再構成可能)。行別の評価記録 (worksheet 1,627 行、worksheet-4264.json) は worktree の .agentdev/tmp/ に存在し git 管理外で、worktree クリーンアップ後は退避先 (.agentdev/tmp/case-close-epic4244-w5/ 配下の退避) にのみある。恒久台帳の新設は RU-0327 が禁止する
- **期待する処分**: 必須戻し 140 行の記録の恒久性をどう扱うかの規範側の判断 (恒久台帳は RU-0327 が禁止するため、現行の語義再構成 + 退避記録での運用を続けるかの検討)
- **出典**: Issue #4264 完了記録コメント 7287634563 所見 (3)、qg4-4264/00-verification-report.md 節 3 b) 所見
- **実証根拠**: 独立検証が REQ 単位のブロックコメントで行ごとの処分を一意に再構成できることを確認 (REQ-012-030 準拠)、worksheet tally と申告件数の整合を確認 (検証 890 = 750 keep-optional + 140 mandatory-or-remove)。計測 baseline: 2026-12-01、Issue #4264 head 6938b476a
- **関連**: qg4-4264/00-verification-report.md 節 7 所見 7 (AC-2 の個別照合の実施状況)
