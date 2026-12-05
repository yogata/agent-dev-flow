# 主要 Capability Skill 連携

## 主要 Capability Skill 連携


backlog-review 工程は次の Capability Skill を名レベルで参照する（配布成果物の skill 名レベル参照契約）。

- `agentdev-adversarial-review`: backlog-review の review 呼出（共通契約の正規所有者は共通配布 Skill `agentdev-adversarial-review`、caller integration 共通契約）
- `agentdev-git-worktree`: ドメイン状態永続化プロシージャ（並列実行安全ステージング、構造化エラー形式）
- `agentdev-project-extensions`: project extension 読込（5セクション、fail-open。document-model Design の文書7分類モデルは extension 経由で参照）
- 定型状態確認集約（case-open スキル配下の読取専用の単一実装。実行時パス `.agents/skills/agentdev-workflow-case-open/scripts/src/collect_status_summary.ts`）: git 作業状態・対象ファイル整合・滞留キュー・GitHub 状態の定型確認の機械的集約。本スキルは複製実装を持たない（重複実装禁止）

採用済み成果物の読込、分析、統合・分割判定、depends_on 依存解決、矛盾検出、RU 生成ルール（frontmatter、セクション構成、採番、前工程からの引き継ぎ（upstream handoff）転記）、docs/knowledge/ 知識文書保存・知識の削除・保留の処置判定、review 候補判断と内部手続きは Capability Skill ではなく、`agentdev-workflow-backlog-auto` の公開知識節「バックログレビュー統合知識」が所有する。
