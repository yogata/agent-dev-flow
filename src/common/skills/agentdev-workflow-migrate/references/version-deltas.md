# 版別差分仕様

本ファイルは、旧構成から配布版の正規構造（references/target-structure.md）への移行差分を定義する。
適用する差分は、install.ps1 -Mode check の検知結果と .agentdev/ 配下の実在配置の観測から決定する。版ラベルではなく観測事実で差分を選択するため、配布版の版番号（src/common/VERSION の値）に依存しない。

## 差分: 統合構成への移行

適用条件: 次のいずれかを観測した場合。

- `.agentdev/blocked/` の存在
- `.agentdev/phase/` の存在
- `.agentdev/intake/`、`.agentdev/learning/`、`.agentdev/inspect/`、`.agentdev/backlog-auto/` のいずれかの存在

### 対応表

| 旧配置 | 新配置 | 取扱い |
|---|---|---|
| `.agentdev/blocked/` | （廃止） | 保留中の事項は追跡Issueとして登録するか、バックログ入力として扱う。ディレクトリ自体はユーザー確認後に削除する |
| `.agentdev/phase/README.md` | `.agentdev/project/README.md` | 移動 |
| `.agentdev/phase/identity.yaml` | `.agentdev/project/identity.yaml` | 移動。キー `undertaking` は `project` へ改名する（`target_version`・`current_phase` は維持） |
| `.agentdev/phase/pending.md` | `.agentdev/project/issue-log.md` | 移動・改名 |
| `.agentdev/phase/themes.md` | `.agentdev/project/themes.md` | 移動 |
| `.agentdev/phase/received/` | `.agentdev/project/received/` | 移動 |
| `.agentdev/phase/transitions/` | `.agentdev/project/phase-gates/` | 移動・改名 |
| `.agentdev/phase/revisions/` | `.agentdev/project/change-log/` | 移動・改名 |
| `.agentdev/phase/adoptions/` | `.agentdev/project/decision-log/` | 移動・改名 |
| `.agentdev/intake/inbox/` | `.agentdev/backlog/intake/inbox/` | 移動 |
| `.agentdev/intake/promoted/` | `.agentdev/backlog/intake/promoted/` | 移動 |
| `.agentdev/learning/inbox/` | `.agentdev/backlog/learning/inbox/` | 移動 |
| `.agentdev/learning/deferred/` | `.agentdev/backlog/learning/deferred/` | 移動 |
| `.agentdev/learning/promoted/` | `.agentdev/backlog/learning/promoted/` | 移動 |
| `.agentdev/learning/evaluation-report.md` | `.agentdev/backlog/learning/evaluation-report.md` | 移動 |
| `.agentdev/inspect/inbox/` | `.agentdev/backlog/inspect/inbox/` | 移動 |
| `.agentdev/inspect/promoted/` | `.agentdev/backlog/inspect/promoted/` | 移動 |
| `.agentdev/backlog-auto/end-to-end/<一式識別子>/set-state.json`（evidence 配下に検証証跡） | `.agentdev/backlog/runs/<一式識別子>/set-state.json` | 移動（evidence/ を含む）。全体完了・リリース完了済みの一式は、継続保存の要否をユーザーと確認し、不要確認後に削除する |
| 上記の移動・改名の後に空になる旧ディレクトリ | （廃止） | 旧痕跡としてユーザー確認後に削除する |
| `.agentdev/install-state.json`（旧 agentHosts 記録。distributionVersion を持たない） | 現行の記録形式（distributionVersion + selectedAgents） | 記録を現行形式へ書き換える。selectedAgents は旧 agentHosts の値から Codex / Antigravity 選択を引き継ぎ、OpenCode / Senpi 選択はユーザーと確認して決める。distributionVersion は移行後の install.ps1 apply 完了時に記録される（移行操作では書かない）。旧 agentHosts 記録がある環境は install.ps1 の全モードが前置検知で停止し、本差分の適用を案内する |
| `.agentdev/install-state.json`（記録なし） | （新設） | 移行後の install.ps1 apply 完了時に記録される（移行操作では作成しない） |

### 移行で更新されない文書

対応表の移動・改名と identity.yaml のキー改名以外に、文書の内容は更新しない。次の文書は移行後も旧配置・旧名称の記述を保持するため、ユーザーの更新が必要な範囲として結果報告で案内する。

| 文書 | 移行後に残る記述 | 現行の名称 |
|---|---|---|
| `.agentdev/README.md` の状態表とディレクトリ構成 | 旧配置 `intake/`、`learning/`、`inspect/`、`phase/`、`backlog-auto/`、`blocked/` | 対応表の新配置（`blocked/` は廃止） |
| `.agentdev/project/README.md` の見出し | `phase/` | `project/` |
| 同「identity.yaml の様式」 | キー `undertaking` | `project` |
| 同「保存モデル」・各様式の節・別セッション再開 | `pending.md`、`adoptions/`、`revisions/`、`transitions/` | `issue-log.md`、`decision-log/`、`change-log/`、`phase-gates/` |
| `.agentdev/project/themes.md` の様式と更新規律の参照先 | `.agentdev/phase/README.md` | `.agentdev/project/README.md` |
| `.agentdev/project/issue-log.md` の様式と更新規律の参照先 | `.agentdev/phase/README.md` | `.agentdev/project/README.md` |

`.agentdev/project/README.md` の現行様式の原本は `agentdev-phase-theme-collaboration` の `.agents/skills/agentdev-phase-theme-collaboration/templates/project-readme.md` である。

### 引き継ぎの規律

- 移動する情報は内容・処理状態を維持する。ファイルの中身を解釈変換しない
- 廃止対象の内容は移行せず、継続先（追跡Issue・バックログ入力）の扱いをユーザーと確認する
- 対応表にない旧配置は移行せず、観測結果を報告する

## 差分: 旧 Local コメント形式から現行形式への移行

適用条件: 次のいずれかを観測した場合。

- ローカル Issue ファイルのコメント相当セクション（role: tracking は `## 検討経過`、role: case は `## 作業ログ`）内に、採番なしの旧形式エントリ（`### {語}` 形式の見出し。現行形式の `### c{NN} {ISO 8601 日時}` と一致しない）が存在する
- role: case の `## 作業ログ` セクション内で、最初のエントリより前に見出しのない作業ログ本文（無区切り領域）が存在する

検知は install.ps1 -Mode check が決定論的に行う（正規表現の一致のみ。コードフェンス内の行は対象外）。旧形式が残る限り、通常処理の Comment 操作（comment_create、comment_list、comment_update、comment_delete）は operation-failed で拒否する（旧形式の解釈・採番・移行は本スキルが単独所有する）。

### 対応表

| 旧構造 | 新構造 | 取扱い |
|---|---|---|
| 採番なしの旧形式エントリ（`### {ISO 8601 日時}` 見出し + 本文） | 現行形式エントリ（`### c{NN} {ISO 8601 日時}` 見出し + 本文 + 区切り空行 1 行） | 見出しの形式を現行形式へ正規化する。本文・順序・日時を維持する |
| role: case の無区切り作業ログ本文（セクション見出し直後、最初のエントリより前の領域） | 先頭エントリとしての現行形式エントリ 1 件（本文の束ね。エントリ見出しの日時は frontmatter `updated_at` を使う） | 内容・順序を維持したまま 1 件のエントリへ束ねる |

### 採番と意味保存の規律

- 採番は frontmatter `comment_seq`（最高水位標。記録がない場合は 0）と現行形式エントリ採番の最大を水位標とし、旧形式エントリを文書順で `c{NN}` 採番する。既存エントリの採番は変更しない（欠番の再利用もしない）
- 無区切り作業ログの束ねエントリの採番は、水位標 + 1（束ねを最後に処理する）
- 旧形式エントリの本文は、見出し直後と本文末尾の区切り空行を除いて現行書込規約（本文 + 区切り空行 1 行）へ正規化する。本文そのものは変更しない
- 移行後、frontmatter の `comment_seq` を採番の最高値で追記または更新する
- コメント本文・順序・著者情報（日時）を維持する。内容の要約・再構成を行わない

移行後は install.ps1 -Mode check が旧形式不在と版一致を決定論的に検証し、検証が成立した場合だけ移行完了を示す。
