# 主要 Capability Skill 連携

## 主要 Capability Skill 連携


本スキルは次の Capability Skill を名レベルで参照する。

- `agentdev-req-file-manager` / `agentdev-decision-file-manager` / `agentdev-design-file-manager`: 設計修正PRに含める REQ / Decision / Design 変更の保存実体の委譲先。case-revise 自身は意味判断をしない
- `agentdev-artifact-validation`: REQ / Decision frontmatter id↔filename 整合、REQ エントリ存在（check-entry-existence）、変更範囲検証の公開検証契約
- `agentdev-issue-management`: Issue 操作の安全手続き、Issue 更新時の前後内容比較、テンプレート構造維持の確認
- `agentdev-workflow-templates`: Issue 本文 / PR 本文 / 完了報告テンプレート選定、実行識別情報セクション形式、【必須】セクション維持
- `agentdev-workflow-lifecycle`: work_type 判定基準
- `agentdev-workflow-case-run`: capture 境界の Split Rule、deviation capture 委譲
- `agentdev-traceability`: coverage / impact による Definition 変更の影響再評価候補の確認（fail-open。候補提供であり最終判断ではない）
- Custom Tool `agentdev_gh`: GitHub I/O 境界（issue_read、issue_update、issue_create、pr_read、pr_create、comment_create。VERIFY は Tool 内部）
- `agentdev-workflow-learning-promote` / `agentdev-workflow-intake-promote`: deviation capture 委譲（実観測時）
