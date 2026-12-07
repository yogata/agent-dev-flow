---
id: 2026-12-07-abolished-plugin-ignored-artifacts-surface-after-merge
created_at: 2026-12-07T22:15:00+09:00
source: case-close capture (Root Case #4383 の case-close STEP-6-3 での観測)
status: unreviewed
---

# plugin 同梱の .gitignore ごと廃止する PR を main へ merge すると、main に残る生成物が untracked-residue として露出し全量整合性チェックが不合格になる

- **問題事象**: PR #4386 (廃止 3 plugin のディレクトリを同梱の `.gitignore` ごと削除) をローカル main へ merge した後、main の `src/opencode/plugins/agentdev-textlint-guard/vendor/` 配下の生成物 13 ファイル (約 19 MB) が gitignore 管理外の untracked として露出した (`git status --porcelain --untracked-files=all` が merge 前 0 行、merge 後 13 行)。main の全量整合性チェックが `untracked-residue` 13 件で exit 1 となり (NG 13 件はすべて当該 vendor 配下)、pre-push hook の Step 2 と同じコマンドが合格しない状態になった。同じ merge 後の main でインデックス鮮度チェックは違反 0 件、検証エンジンのテストスイートは 1096 pass / 0 fail (36 files) で合格した。計測 baseline: 2026-12-07、merge commit `f711827c9` (ローカル main)、コマンド `bun run .opencode/skills/repo-agentdev-integrity/scripts/cli.ts --root <repo>` と `bun run .opencode/skills/repo-agentdev-integrity/scripts/check_autogen_freshness.ts --root <repo>`、`bun test ./src/common/skills/repo-agentdev-integrity/scripts/`
- **発生局面**: 運用（case-close STEP-6-3、main への merge 後）
- **検知方法**: merge 後の `git status` の行数変化 (0 行から 13 行) と、pre-push hook と同一の 3 step を main で再実行したことによる Step 2 の exit 1
- **根本原因**: vendor/ は plugin ディレクトリ内の `.gitignore` で管理されていた生成物であり、PR はディレクトリごと `.gitignore` を削除するが、merge は main の作業ツリーに残る生成物を削除しない。受入条件は vendor を生成していない worktree で検証されたため、生成物が実在する main の状態が検証範囲外だった。あわせて `scripts/self-sync.ps1 -Mode check` の対象は `Get-SelectiveJunctionTargets` が正規側ディレクトリから動的に列挙し、stale shim 判定はその期待物との差集合で行うため (L433、L449)、原本ディレクトリが生成物のみで残存する間は当該 plugin の junction と loader shim が期待物として扱われる。merge 後の main での検出は廃止 3 系統のうち 1 系統分 (orphan junction 1 件と stale shim 1 件) のみで、`agentdev-textlint-guard` と `agentdev-third-party-tool` の shim は期待物として OK と表示された
- **自律対応内容**: 削除は実施していない (生成物は自 run 由来ではないため)。件数、サイズ、gate への影響と `.opencode/` の残存状況を計測し、利用者へ申し送いだ
- **ユーザー確認有無**: なし
- **Decision/REQ/spec影響**: なし
- **横展開観点**: ディレクトリ単位の `.gitignore` で生成物を管理する plugin や tool を廃止する PR は、merge 後の main (生成物が実在する環境) で残存生成物の確認と除去を工程に含める必要がある。残存生成物があると `self-sync -Mode check` の乖離検出も実態より少なくなる
- **再発条件**: ディレクトリ単位の `.gitignore` で生成物 (vendor/、node_modules 等) を管理している構成を PR がディレクトリごと削除し、merge 先の作業ツリーに生成物が残っている場合
- **予防策候補**: 廃止系 PR の case-close で merge 後の main に対象ディレクトリの残存ファイルを確認し、除去を STEP-6 の申し送りに明記する。申し送りには `self-sync` (apply) の前に残存ディレクトリを除く順序を含める
- **想定反映先**: `agentdev-workflow-case-close` の `references/step6-sync-and-capture.md` (STEP-6-3 実行前同期の merge 後確認)
- **関連**: PR #4386、Issue #4383、`src/opencode/plugins/agentdev-textlint-guard/vendor/`、`src/opencode/plugins/agentdev-third-party-tool/node_modules/`、`src/common/tools/agentdev-third-party/node_modules/`、`scripts/self-sync.ps1`、`scripts/git-hooks/pre-push`
- **タグ**: `#case-close` `#merge` `#untracked-residue` `#self-sync`
