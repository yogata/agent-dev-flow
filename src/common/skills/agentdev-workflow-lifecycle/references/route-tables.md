# コマンド経路テーブルと inspect 系診断の選択（route-tables）

> 本 reference は `agentdev-workflow-lifecycle` SKILL.md「work_type とコマンド経路」節の経路一覧・docs_chore 経路の要素、および inspect 系診断の選択（routing）の詳細である。

### 経路一覧

実行経路の一次表現は Definition 構成（artifact_actions の有無等）である。work_type と scale は Definition 構成決定の入力情報であり、経路を直接決定しない。

| Definition 構成（artifact_actions の有無等） | 導出結果ラベル（workflow_route） | 実行経路（内部 lifecycle 段階） | 典型的な work_type / scale |
|---|---|---|---|
| REQ 保存なし・設計PRなし（Issue 本文で要件管理） | direct_case | req-define → case-open → case-run → case-close | bugfix、maintenance、docs_chore 等 |
| REQ 保存あり・設計PRあり・Epic 構成なし | req_backed_case | req-define → case-open → case-ready → case-run → case-close | feature standard 等・Epic 構成なしの REQ 保存構成 |
| REQ 保存あり・Epic 構成あり | epic_case | req-define → case-open → case-ready → case-run → case-close（OU/ 子Issue 構成） | feature large・大規模 bugfix・maintenance 等 |

req-define は公開コマンド（`/agentdev/req-define`）である。case-* は内部 lifecycle 段階であり、起動入口は標準実行コマンド `/agentdev/case-auto` である。
一覧は command README 参照。

`artifact_actions` の Definition action は req_draft から case-ready に渡して動的適用する。
該当 entry がない場合も case-ready で Definition readiness を確定する。
Epic 構成の OU/ 子Issue 構成は `agentdev-workflow-case-run`（case-auto orchestration stage）参照。

### docs_chore 経路の要素

docs_chore は bugfix, maintenance と同一経路をとる。
本節は docs_chore に特有の要素を明記する。

- 入力: ユーザー要件、修正対象ドキュメント
- SSoT 遷移: req_draft → Issue 本文 → PR 本文 → マージ済み PR + クローズ済み Issue
- 承認: req-define の要件合意、case-close の完了前検証
- 完了証拠: マージ済み PR + クローズ済み Issue
- 停止条件: `agentdev_handoff: true` 検出時、req-define 合意要件からの逸脱、リポジトリ外操作の必要性

docs_chore は REQ, Decision, Design を生成しないことが多いが、Case 実行では case-open, case-ready, case-run, case-close を経由する。
docs 更新責務は全 work_type 共通である。

### inspect 系診断の選択 routing

変更ファイル種別に基づき、実行する診断を選ぶ。docs の意味診断は inspect-docs workflow（backlog-auto stage 1）が、配布物（`.opencode/commands/agentdev/`、`.agents/skills/agentdev-*/`）の構文健全性・責務整合は docs-check・検証エンジンの機械検査が担う（`agentdev-workflow-inspect-docs` 公開知識節の skill 構造診断〔inspect-skills 診断単位〕の診断観点は機械検査を補完する知識源）。変更範囲に応じて振り分けることで重複検出を防ぐ。

| 変更ファイル種別 | 実行診断 |
|------|------|
| docs の requirements・decisions 配下の文書 | inspect-docs |
| docs の designs 配下の Design（command Design・skill Design 配下を除く） | inspect-docs |
| docs の guides 配下の文書、README.md | inspect-docs |
| `.opencode/commands/**/*.md`、`.opencode/skills/**/*.md` | docs-check・検証エンジンの機械検査 |
| `.opencode/commands/**/*.md`、`.opencode/skills/**/*.md`（実行時プロジェクション） | docs-check・検証エンジンの機械検査 |
| docs の designs 配下の command Design・skill Design 配下 | inspect-docs |
| 上記両方（docs と command/skill にまたがる変更） | 両方（inspect-docs と docs-check）を実行 |

振り分けは診断選択の目安であり、各診断の検出対象（既定のスキャン範囲）は変更しない。
配布物のみの変更時は docs-check を優先する。

