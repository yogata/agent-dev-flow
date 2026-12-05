# ドラフト保存時永続化（draft-persistence）

STEP-9 のドラフト保存における永続化手順の詳細である。


全 work_type（feature/bugfix/maintenance/docs_chore）で `.agentdev/drafts/req-draft-{topic-slug}.md` に保存する。
STEP-6 の構造化 `draft-data` 形式（`# draft-data` fenced YAML block）で保存する。
標準データモデル fields を保持する。
`workflow_route` は派生値として保存しない。
後続工程の分岐は `artifact_actions` の存在で決定する（`artifact: req`/`adr` → REQ 保存、`artifact: design` → Design 保存。いずれも case-ready / case-revise の Definition 保存内部責務で実行）。
`summary` 等の人間可読セクションは補助的であり下流処理の正として扱われない。

保存は実行基盤が提供する安全な書込み手段を優先して行い、長大なシェル入力による切断を避ける（手段の具体は実行基盤側の操作規律に委譲）。書込み後は保存ファイルを読み戻し、`# draft-data` fenced YAML block の閉包、全 fields の到達、文字化けの有無を確認して内容の完結性を検証する。切断、欠落、文字化けを検出した場合は完全な保存として扱わず、書込みをやり直す。

保存完了後、保存した draft ファイルを明示パス指定の commit で git 永続化する。commit は対象 draft ファイルの明示パス指定（`git add -- <draft-path>` および `git commit --only -m <message> -- <draft-path>`）のみとし、一括スコープ・スイープ操作（`git add -A` 等のスイープ stage およびパス指定なしの `git commit` を含む）を行わない。ステージングは並列実行安全の手順（共有 working tree のステージ確認を含む）に従い、`git status --porcelain -z` により非対象ファイルが事前ステージされていないか確認し、ステージ済みの他者の変更を含めずに commit する（事前ステージ済みの対象外変更は保護・維持する）。この保存時永続化は case-ready の draft 削除（Form Zero の git rm と同一ステップの commit）と対であり、untracked draft の削除により draft 原本の git 履歴が欠落することを防ぐ。case-revise は commit 済み（tracked）draft の受入確認を行うため、未 commit の draft は後続工程の受入を妨げる。

各副ステップ（実装詳細の分離、auto_gate 完了ゲート、未確定内容の auto_ready 抑止）の詳細、stop_reasons 記録形式、代表 fixture、引用誤検知除外パターンは req-define command Design（extension 経由）「未確定内容の auto_ready 抑止」節、および [req-define-detailed-gates.md](req-define-detailed-gates.md) を参照。

