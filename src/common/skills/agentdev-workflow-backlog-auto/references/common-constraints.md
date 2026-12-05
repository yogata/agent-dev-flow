# 共通制約（backlog-review）

本ファイルは `agentdev-workflow-backlog-auto` SKILL.md「backlog-review 工程」節「共通制約」の分担資料であり、RU フォーマット、session由来RU、docs/knowledge/ 知識文書保存、削除条件、git 永続化、完了報告等の共通制約を扱う。

## 共通制約

- **RU フォーマット**: RU-*.md の構造（frontmatter: `source_type`, `generated_by`, `generated_at`, `status`, `depends_on`, `tentative_classification`, `sources` / 本文: Sources, Source Summary, 統合理由, 要件化の方向）は `agentdev-workflow-backlog-auto` の公開知識節「バックログレビュー統合知識」を正とする。`tentative_classification` は document-model Design（extension 経由）の文書7分類モデル（REQ、挙動Design、カタログDesign、guide、learning維持、作業記録、対象外）のいずれかを記録する。暫定分類は後続 `/agentdev/req-define` で最終確定される候補であり、本 workflow は確定しない
- **session由来RU**: `source_type: chat` かつ `generated_by: session` の RU は、一時成果物ライフサイクル要件と artifact-contracts Design「RU アーティファクト契約（session由来RU）」セクションを正規原本とする（frontmatter 必須フィールド、二段階承認、`agreement_confirmed_at`、session 論理URI、RU 本文必須8セクション、永続ID 採番）。本 workflow は再定義しない
- **単純コピー禁止**: 採用済み成果物のパススルー（単純コピー）を生成しない。`depends_on` に採用済み成果物パスを指定しない（RU-ID のみ許容）
- **docs/knowledge/ 知識文書保存と backlog 自体の処置**: backlog-review が docs/knowledge/ への知識文書保存へ処置すると判定した採用済み成果物（source type は問わない）は、利用者承認後に docs/knowledge/ へ直接保存され、RU 化を経ない。docs/knowledge/ への書き込みは git 永続化対象の副作用である。docs/knowledge/ 直接保存の手順は次のとおりである（正規原本は backlog-review Design「learning 由来プロジェクト知識の docs/knowledge/ 直接保存」節。実行詳細は [contradiction-ru-and-persistence.md](contradiction-ru-and-persistence.md) の STEP-7、操作種別判定は `agentdev-workflow-backlog-auto` の公開知識節「バックログレビュー統合知識」の docs/knowledge/ 知識文書保存と backlog 自体の処置の契約参照）:
  1. 知識候補の内容を知識文書契約（1知識1ファイル、kebab-case slug、必須内容5項目）へ整形する
  2. 既存 docs/knowledge/ 配下ファイルとの重複・陳腐化を確認し、新規、更新、置換、削除の操作種別を判定する
  3. 操作種別ごとの変更内容を利用者へ提示し、承認を得る。承認なしの書き込みは行わない（docs/knowledge/ 知識文書契約の利用者承認要件）
  4. 承認後、docs/knowledge/ へファイルを書き込み、保存に成功した採用済み成果物を promoted から削除する
  REQ / Decision / Design 反映、ガードレール移管、Project Extension 接続、通常の Issue による修正等の具体的実現先へのルーティングは learning 由来を含めて行わず、システム変更を必要とするものは RU として req-define へ渡す。RU 以外への昇華を含む全処置はユーザー承認を経る。ADF リポジトリ外の project-local 資産（Project Extension の接続定義）は直接書き換えず、書き込み先の実行前提（git 管理境界）を明示した指示を完了報告に含める
- **削除条件**: RU 生成が成功した採用済み成果物、docs/knowledge/ への知識文書保存に成功した採用済み成果物を削除する（当該成果物が RU に取り込まれ、RU ファイルの生成が確認できた場合、または知識文書の保存が確認できた場合）。RU 化・保存に失敗した成果物、矛盾により除外された成果物は残置する。docs/knowledge/ 知識の削除処置と判定された成果物のみ、ユーザーの明示承認を経た上で例外として削除する
- **非更新対象**: `.agentdev/backlog/intake/inbox/`、`.agentdev/backlog/learning/inbox/`、`.agentdev/backlog/learning/deferred/` を更新しない
- **矛盾検出時**: 正規情報源間の未解決規範矛盾に該当するため人間判断へ移行する（バックログ統合要件の矛盾解決をユーザーへ委ねる規定）。ユーザーの指示を待ち、自動的に解決しない。矛盾する artifact を RU 化せずユーザーに確認する。矛盾しない artifact は通常通り RU 化する（partial success）
- **破壊的変更の明示承認**: 矛盾解消、要件仕様スコープ変更、大量成果物削除等は明示承認を維持する
- **git 永続化**: 並列実行安全ステージングプロシージャに従い明示パスでステージする。生成した RU は `.agentdev/backlog/req-units/` 配下、保存・更新・置換・削除した知識文書は `docs/knowledge/` 配下、削除した採用済み成果物は `.agentdev/{intake,learning,inspect}/promoted/` 配下の各パスを `git add <path>`/ `git rm <path>` で明示的にステージする。`.agentdev/` 全体の一括 `git add` は禁止。commit message は `chore(agentdev): generate requirement units via backlog-review`。`git commit -- <paths>`（--only pathspec 形式）を実行し `git push` を行う。失敗時は構造化エラーメッセージを表示して停止する
- **完了報告**: 全て成功時は `.opencode/commands/agentdev/templates/backlog-review/standard.md`、partial success（矛盾あり）時は `partial.md`、採用済み成果物なし時は `zero-promoted.md` に従う。RU 生成結果、知識文書保存結果、backlog 自体の処置結果（知識の削除、保留）、git 永続化結果を含め、次のコマンド（`/agentdev/req-define`）を提示する
