---
id: 2026-12-03-old-readme-path-mentions-in-definition-docs
created_at: 2026-12-03T03:55:00+09:00
source: case-close capture (CC-4273-A: Issue #4273 / Epic #4271 Wave-1 の case-close、PR #4342 本文「Findings/ Capture候補」A-4)
status: unreviewed
---

# 旧 README 索引パスへの言及が Definition 文書 5 件に残っている（Definition 変更が必要なため本 PR では未編集）

- **課題**: `docs/requirements/REQ-010.md`、`docs/requirements/REQ-030.md`、`docs/requirements/REQ-091.md`、`docs/requirements/REQ-124.md`、`docs/decisions/DEC-009.md` に旧索引パス（`docs/README.md`・`docs/{designs,decisions,requirements,guides}/README.md`）への言及が残っている。INDEX.md 統一（PR #4342）後の現行パスへは未更新。Definition 文書の変更は要件変更経路（req-define / case-revise）を要するため実装 PR では編集しない方針を維持した結果の残存
- **期待する処分**: 当該 5 文書の旧パス言及の現行化（INDEX.md 参照へ更新）を REQ/DEC 変更として評価。REQ-010-078・REQ-030-029・REQ-091 列挙・REQ-124-007・DEC-009 の該当行の特定と反映経路の判断
- **出典**: PR #4342 本文「Findings/ Capture候補」A-4、adversarial-review 審議記録（REQ 行・DEC-009 の旧パス言及は Definition 変更として findings 報告する合意）
- **実証根拠**: PR HEAD 90f204b0 の `git grep` 実測: docs 配下 16 ファイル 61 行が旧パス言及に一致（うち reports 11 ファイルは歴史記録として現状維持、Definition 5 件が本 item の対象）。計測 baseline: 2026-12-03、merge 8f7ef6ec8
- **関連**: intake: 2026-12-03-design-docs-20kb-plus-out-of-split-scope-9.md（同 PR の対象外判定）、Issue #4273 完了記録コメント 7354599025
