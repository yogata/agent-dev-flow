# 再開プロトコル（永続状態による再開・backlog-review）

本ファイルは `agentdev-workflow-backlog-auto` SKILL.md「backlog-review 工程」節「再開プロトコル」の分担資料であり、永続状態による current STEP 再構成の優先順位と再構成規則を扱う。

## 再開プロトコル（永続状態による再開）

会話コンテキストを権威情報源とせず、永続状態から current STEP を再構成する（STEP resume point と会話記憶非依存の Decision）。
優先順位は `<foundations/durable-state-and-recovery>` Design に従う。

1. SSoT 再構成: `.agentdev/{intake,learning,inspect}/promoted/` と `.agentdev/backlog/req-units/` の実ファイル状態
2. identifier 保持: 成果物パス、RU-ID（RU frontmatter の `source_type`、`generated_by`、`status`、`depends_on`、`tentative_classification`、`sources`）
3. 最小 scalar: RU 生成数、統合・分割数、矛盾数
4. runtime artifact: RU 構成案、adversarial-review findings（一時成果物ライフサイクル要件）

### current STEP 再構成規則

| 永続状態の観察結果 | 再開 STEP | 承認状態の解釈 |
|---|---|---|
| promoted に成果物残存、req-units に該当 RU なし、docs/knowledge/ に対応知識文書なし | STEP-2（分析から。RU 構成案は promoted 実ファイルから再構築） | 未承認（HITL をやり直す） |
| RU 生成済み（req-units に RU 存在）、対応 promoted が削除済み | STEP-8（git 永続化から） | 承認済み（RU 実ファイルが承認・生成証跡。再承認を求めない） |
| 知識文書保存済み（docs/knowledge/ に知識文書存在）、対応 promoted が削除済み | STEP-8（git 永続化から） | 承認済み（知識文書実ファイルが承認・保存証跡。再承認を求めない） |
| RU 生成済み、対応 promoted が残存 | STEP-7（成果物削除から） | 承認済み |
| 知識文書保存済み、対応 promoted が残存 | STEP-7（成果物削除から） | 承認済み |
| 対象成果物 0 件 | 正常終了（「対象なし」報告のみ） | - |

HITL（STEP-5）の承認状態は単独では永続状態に記録されない。
RU 実ファイルと docs/knowledge/ の知識文書実ファイル（STEP-7 の成果物）を承認証跡として扱い、証跡がない場合は未承認と解釈して STEP-5 をやり直す。
不可逆処理（RU 生成、docs/knowledge/ 知識文書保存、採用済み成果物削除）は承認確定後にのみ実行する。
