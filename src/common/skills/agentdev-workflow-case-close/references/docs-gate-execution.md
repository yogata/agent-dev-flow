# STEP-3-1: docs gate 実行手順（docs-gate-execution）

> 本 reference は `agentdev-workflow-case-close` SKILL.md の制御平面 STEP-3 詳細（[docs-and-design-promotion.md](docs-and-design-promotion.md)）の STEP-3-1 における docs gate 実行手順詳細である。
> extensions 整合性検査、targeted docs guard、knowledge 列挙整合、AUTOGEN 鮮度 gate、link profile の各 gate の実行条件・停止条件・処理を提供する。

## extensions 整合性検査

当該 PR が配布物パターン（commands/skills のソース面と投影先）または `.agentdev/extensions/**` を変更した場合、検証エンジン（`cli.ts`）の extensions 整合性検査を実行する。違反時はマージを停止して違反内容と原因分類を報告する（修正は正規所有工程へ、引き上げ条件該当時のみユーザー判断へ）。実行コマンドと解決先の詳細は [docs-gate-checks.md](docs-gate-checks.md) を参照する。

## targeted docs guard

変更ファイルと連動ファイルに対し targeted docs guard を実行（case-close はマージ後 main 環境のため `--files` を使用）。`failures` に strict severity を含む場合はマージを停止し修正して再実行する。`files_checked` 空時は検査見逃しリスクとして扱い、空の理由が正当であることを確認してから続行する。Design status 変更時は `spec_readme_update_required` を STEP-3-2 Design 確定フローに反映する。実行コマンドと判定の詳細は [docs-gate-checks.md](docs-gate-checks.md) を参照する。

## knowledge 文書・README 列挙整合検査（check_knowledge_docs.ts）

`docs/knowledge/**` を変更する Case では、targeted docs guard に加えて knowledge 構造・README 列挙整合 checker（`check_knowledge_docs.ts`）を実行する（知識文書の構造検査の正規担当）。違反検出時は修正して再実行し、実行結果を Evidence へ記録する。実行コマンドとパス引数の絶対パス構成前置規律の詳細は [docs-gate-checks.md](docs-gate-checks.md) を参照する。

## AUTOGEN 鮮度 gate（境界 close 時の再検査）

squash merge を伴う境界 close では、AUTOGEN 計測日の drift 発生を前提として鮮度検出 gate を実行する。drift 検出時は `generate_indexes.ts` で再生成してから green 判定する（放置したまま green 扱いにしない）。green または再生成後 green を Evidence に記録する。実行コマンド、drift 発生機構、再生成不能局面の処置の詳細は [docs-gate-checks.md](docs-gate-checks.md) を参照する。

## link profile と worktree 実行時の junction 伝播状態確認

link profile は worktree 実行では構造的に検証不能である（`.agents/skills/agentdev-*` junction 未伝播で scan 対象 0 件）。worktree 実行結果は無効分類として記録し、main root 実行時点で再実行した結果を採用する。worktree 環境では各 checker 実行前に junction 伝播状態を確認する。実行条件の正は `<integrity/checker-execution-contracts>` Design「link profile 実効実行要件」節、詳細手順は [docs-gate-checks.md](docs-gate-checks.md) を参照する。
