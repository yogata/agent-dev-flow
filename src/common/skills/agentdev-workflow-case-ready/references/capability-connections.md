# 主要 Capability Skill 連携

## 主要 Capability Skill 連携


- `agentdev-req-file-manager` / `agentdev-decision-file-manager` / `agentdev-design-file-manager`（保存実体委譲先）、`agentdev-artifact-validation`（frontmatter id↔filename 整合等の公開検証契約）
- `agentdev-issue-management`（Issue 操作）、`agentdev-workflow-templates`（テンプレート選定）、`agentdev-workflow-lifecycle`（work_type・ラベル判定）、`agentdev-workflow-case-run`（capture Split Rule）、`agentdev-traceability`（ゲート判定）、`agentdev-quality-gates`（QG-2 基準）
- `agentdev_gh`: GitHub I/O 境界（issue_read / issue_update / issue_create / pr_read / pr_merge / comment_create）
- `agentdev-workflow-learning-promote` / `agentdev-workflow-intake-promote`（capture 委譲）、`agentdev-git-worktree`（並列安全ステージング）、`agentdev-project-extensions`（共有領域解決、fail-open）
- 横断依存検査エンジン（case-open スキル配下）: 検証ゲート横断比較の単一実装を STEP-5 と共有（重複実装禁止）
