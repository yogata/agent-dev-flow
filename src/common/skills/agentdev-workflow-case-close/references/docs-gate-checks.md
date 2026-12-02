# docs 検証ゲート群の実行詳細（docs-and-design-promotion STEP-3-1）

> 本 reference は `agentdev-workflow-case-close` references `docs-and-design-promotion.md` STEP-3-1 の詳細資料である。
> extensions 整合性検査、targeted docs guard、knowledge 文書 checker、AUTOGEN 鮮度 gate、配布依存境界 最終 gate、link profile、worktree 実行時の junction 伝播状態確認を扱う。

## extensions 整合性検査

当該 PR が次のいずれかを変更した場合、検証エンジン（`cli.ts`）の extensions 整合性検査を実行し、違反がないことを確認する（`<integrity-skill-root>` は OpenCode 導入時は `.opencode/skills/<integrity-detector-skill>`、OpenCode 非選択の Codex / Antigravity / Senpi 導入時は `.agents/agentdev/common/skills/<integrity-detector-skill>`、本体リポジトリでは `src/common/skills/<integrity-detector-skill>` に解決する）。

- `src/common/commands/agentdev/**/*.md`（または `.opencode/commands/agentdev/**/*.md`）
- `src/common/skills/agentdev-*/SKILL.md`（または `.agents/skills/agentdev-*/SKILL.md`）
- `src/common/skills/agentdev-*/references/**/*.md`（または `.agents/skills/agentdev-*/references/**/*.md`）
- `.agentdev/extensions/**`

違反時はマージを停止し、違反内容と原因分類を報告する。修正の実行は本検査が所有せず、正規所有工程（case-run 差し戻し後の修正）へ任せる。人間判断への引き上げ条件に該当する場合のみユーザー判断へ。

## targeted docs guard

変更ファイルと連動ファイルに対し targeted docs guard を実行（case-close はマージ後 main 環境で実行されるため `--files` を使用）。

- **実行コマンド**: `bun run <integrity-skill-root>/scripts/cli.ts --workflow case-close --files <PR 変更ファイル一覧> --json`（`<integrity-skill-root>` は OpenCode 導入時は `.opencode/skills/<integrity-detector-skill>`、OpenCode 非選択の Codex / Antigravity / Senpi 導入時は `.agents/agentdev/common/skills/<integrity-detector-skill>`、本体リポジトリでは `src/common/skills/<integrity-detector-skill>`）
- **`<PR 変更ファイル一覧>`**: space 区切り推奨、comma 区切り、混在も可
- **PowerShell での複数パス指定**: 配列変数経由（`$files = @('a.md','b.md')` を `--files $files` で渡す）または個別渡しとし、引用符まとめ渡し（`--files "a.md b.md"`）は使用しない
- **モード使い分けの標準**: `--base-ref` によるコミット済み差分ベースの検出はコミット後・push 前の実行に限定し、コミット前の worktree 上での検証は untracked ファイルを含む `--files` による明示指定を標準とする（case-close はマージ後 main 環境で実行されるため `--files` を使用）。Git 列挙失敗は空成功ではなく終了コード 2（error）として表面化する
- **JSON 出力の `failures`**: strict severity が含まれる場合はマージを停止し対象ファイルを修正して再実行
- **`full_docs_check_recommended`**: true の場合は全体監査（self-hosting リポジトリ限定の自己監査コマンド）の実行をユーザーに提案
- **draft → accepted 等の Design status 変更時**: `spec_readme_update_required` を STEP-3-2 Design 確定フローに反映
- **`files_checked` 空時の確認**: targeted docs guard の JSON 出力で `files_checked` が空の場合（TARGET-EMPTY、strict FAILURE）、検査見逃しリスクとして扱い、`warnings` 配列の警告を確認、`--files` 指定の妥当性と検査対象 root の解決（配置先起点の誤リポジトリ検査でないこと）を確認、`files_checked` の内容と PR 変更ファイルの一致および `unchecked_reasons`（not-found・out-of-profile）の内容を確認、必要に応じて再実行または手動確認、空の理由が正当であることを確認してから続行する。検証エンジンの終了コード単独で合格を判定しない

## knowledge 文書・README 列挙整合検査（check_knowledge_docs.ts）

`docs/knowledge/**`（知識文書の追加・本文変更または `docs/knowledge/README.md`）を変更する Case では、targeted docs guard に加えて、knowledge 構造・README 列挙整合 checker（`check_knowledge_docs.ts`）を実行する。知識文書の構造検査（frontmatter・必須5見出し・配置・README 列挙の過不足）は本 checker が正規担当である。

- **実行コマンド**: `bun run <integrity-skill-root>/scripts/check_knowledge_docs.ts --root <検査対象 root> --json`（host 起点で起動し、`--root` で検査対象を指定する。check_knowledge_docs.ts は `--root` による worktree 指定に対応する）
- **判定**: 列挙不整合や構造違反（README 未記載の知識文書ファイル、実在しないエントリ、frontmatter・必須見出し欠落等）の検出時は修正して再実行し、実行結果を Evidence へ記録する

パス引数の絶対パス構成前置規律: checker・機械工程 script のパス引数（--root、gate spec の --input 等の入力パス）の解決基点は checker・script 起動時の作業ディレクトリ（cwd）であり repo root ではない。gate spec のパス引数は絶対パスで構成する標準とし、絶対パスで構成しない場合は gate spec の cwd からの相対解決を意図したパスであることを呼出側が明示的に管理する（repo root 基準の相対パスを渡さない）。gate spec の --input は非空検査のみ・解決基準は呼出側責任の現行 flag 契約を変更しない（規律の明示のみ）。checker 実行記録（検証差分・証跡）には root 等のパス引数の解決先（実測絶対パス）を明記する。恒久契約の正は checker-execution-contracts.md「link profile 実効実行要件」節の一般化規定

## AUTOGEN 鮮度 gate（境界 close 時の再検査）

squash merge を伴う境界 close では、AUTOGEN 計測日の drift 発生を前提として AUTOGEN 鮮度検出 gate を実行する。計測日 drift の発生機構は date rollover、Phase 0 起因、GitHub squash merge による committer date 置換の 3 種である。AUTOGEN 計測日は generate_indexes の最終 commit から git log の committer date（`%cI`）基準で導出され、author date とは区別される。原本は `<integrity/index-auto-generation>` Design「AUTOGEN計測日の導出基準」節と `<integrity/autogen-freshness-gate>` Design「計測日driftの発生機構」節である。

- **実行コマンド**: `bun run <integrity-skill-root>/scripts/check_autogen_freshness.ts`
- **drift 検出時の処置**: `generate_indexes.ts`（`bun run <integrity-skill-root>/scripts/generate_indexes.ts`）で再生成してから green 判定する。drift 検出を放置したまま green 扱いにしない
- **Evidence 記録**: freshness が green、または再生成後 green になったことを Evidence に記録する
- **再生成不能局面**: main への直接 commit 禁止または tag 対象ツリー不変維持が優先される場合、内容差分がなく計測日行だけが反転したことを両方向の増減内訳で完全特定できるときに限り warn とする。再生成処置の実行可否を green 判定の前提として記録し、境界 close 自身は索引を直接編集・commit しない。正規の再生成経路は case-run 成果物 commit または fan-in 時の再生成であり、次回 docs commit で解消する引継ぎを tag 実施側へ記録する。

## 配布依存境界の最終変更経路 gate

PR 変更ファイルが `--profile source` の配布 command/skill ソース面に含まれる場合、PR マージ前に配布依存境界の最終 gate を実行する。
本 gate は共用 detector（`<integrity-skill-root>/trusted-distribution-gate/distribution-boundary.ts`）を経由する adapter（`check_distribution_boundary.ts`）経路であり、配布依存境界 Design の最終 gate 基底を再利用する。
adapter が bypass されても最終 gate で停止する。
trigger 条件は detector の `--profile source` が分類する配布ソース面を基準とする（case-run command STEP-S5 と同一。junction 領域は git 非追跡のため PR 差分に現れず、junction を trigger にすると gate が不発になる）

- **実行コマンド**: `bun run <integrity-skill-root>/trusted-distribution-gate/check_distribution_boundary.ts --profile source --json`
- **検査対象**: PR HEAD の worktree（マージ前の実際の PR ブランチ内容）を検査する。現在の main 状態ではなく、PR で提案されている実際の変更内容を検査対象とする（Oracle finding 5: inspect PR head before merge）
- **`--profile source`**: case-close は PR マージ前に実行され、配布ソース面を検査するため `source` を使用する（junction は原本への鏡像）
- **検査エラーの扱い**: 読込不能、未分類エントリ、adapter 起動失敗は全て gate-not-passed として扱う。clean として通過させない。違反時はマージを停止し、違反内容と原因分類を報告する。修正は正規所有工程へ任せ、人間判断への引き上げ条件に該当する場合のみユーザー判断へ
- **検出結果の記録**: 検出事項（failures）は PR 本文の `## Findings / Capture候補` セクションに `### distribution-boundary` 小見出しで記録する（既に case-run command STEP-S5 で記録済みの場合は上書きせず、case-close で新たに検出された事項のみ追記）

## link profile の worktree 実行時の扱い

link profile（`.opencode/**` 配下の link projection 走査）は、worktree 実行では構造的に検証不能である。worktree には `.agents/skills/agentdev-*` の junction が伝播せず、scan 対象が 0 件になるためである。

- **無効分類の記録**: worktree で link profile を実行した場合、その結果は無効分類として記録する。scan 対象 0 件の実行を clean 扱いや暗黙の検査省略として採用しない。実行環境ラベル（実行環境、junction 伝播状態）を実行記録へ付す
- **main root での再実行採用**: case-close STEP-3 を main root で実行する時点で link profile を再実行し、その結果を採用する
- **実行条件の正**: link profile の実行条件（main root 実行、worktree での無効実行可能性、環境ラベル判定）は `<integrity/checker-execution-contracts>` Design「link profile 実効実行要件」節が正であり、本 reference は case-close STEP-3 と checker 実行との手順接続のみを記述する（実行条件の二重定義をしない）

## worktree 実行時の junction 伝播状態確認（checker 実行の前置）

case-close を worktree 環境で実行する場合、各 checker の実行前に worktree 内 `.opencode/` の実在構成を実測し、junction 伝播状態を確認する。

1. worktree 内 `.opencode/skills/` の実在構成を実測する。git 管理対象の repo 検査基盤実体のみが存在し、`agentdev-*` junction は伝播しない（`.opencode/plugins/` の junction も未伝播）。確認結果は実行記録の環境ラベル（実行環境、junction 伝播状態、依存パッケージ状態）へ記録する
2. junction 系 skill scripts および plugins 系 gate を用いる検査は、`agentdev-git-worktree` references（worktree 構造的制約）「main root 実体 + --root 指定による読取系 checker 実行手順」節の汎用手順に従い、main root 実体から `--root <worktree root>` 指定（必要に応じ `--files` 併用）で実行する
3. 検査対象が 0 件に解決された実行を clean 扱いや暗黙の検査省略として採用しない。checker 側の zero-targets 事前警告を含む出力を確認してから結果を採用し、0 件解決時は上記の無効分類として記録する
