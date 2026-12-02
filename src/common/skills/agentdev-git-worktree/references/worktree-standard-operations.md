# worktree 標準運用ガイド・ツール実行規約・git 操作の前置確認

> **文脈**: 本ファイルは `agentdev-git-worktree` の worktree 環境における標準運用ガイド、ツール実行規約、git 操作の共通前置確認を定義する。
> 分岐の入口は [worktree-operations.md](worktree-operations.md) の分岐表である。

## worktree 標準運用ガイド

worktree 環境の運用落とし穴に対する標準運用ガイド（L-003, L-008, L-009, L-013、PR #1036/#1099/#1128 由来）。

### source 側ツリー直接参照（SoT パス）

worktree 内では `.opencode/skills/` の junction が再作成されないため、junction 切断時に `.opencode/` 経由参照が失敗する。
整合性検査、スキル参照は、配置先（`.opencode/`）ではなく source 側ツリー（SoT パス）を直接参照すること。

### git 管理外実体の未投影に起因する運用

worktree へは git 管理外の実体（`node_modules`、`.opencode/skills/` の junction 等）が投影されない。
このため、worktree 内では次の3運用を守る。

1. **SoT パス起点実行**: 構造系テスト、整合性検査、スキル参照等の実行は source 側ツリー（SoT パス）を起点とする。背景と手順は「source 側ツリー直接参照（SoT パス）」を参照する
2. **src 側のみ編集**: 編集対象は git 管理対象の source 側ツリー（`src/` 配下）に限定する。配置先（`.opencode/`）配下の投影実体は git 管理外であり、編集しても main へ反映されず、install による再生成で失われる。gitignore 対象ファイルを参照・編集する場合の扱いは「gitignore 対象ファイル受け渡し不可」を参照する
3. **依存整備**: `node_modules` は gitignore 対象のため worktree へ未伝播である。bun test・tsc 型検証の実行前に依存整備を前置する。整備手段（対象ディレクトリでの `bun install`、または main 側 `node_modules` への junction 作成。検証後は junction エントリのみを削除し、参照先の main 側 `node_modules` は破壊しない）の詳細は「bun test 実行の環境前提」を参照する
4. **textlint guard plugin 依存成果物の再生成**: `agentdev-textlint-guard` plugin の依存実体（`vendor/textlint-engine.bundle.json`、`vendor/kuromoji-dict/`）は版固定情報（`package.json` + `bun.lock`）のみが git 管理対象であり、worktree へは未伝播である。plugin のテスト実行（`tests/engine-bundle.test.ts` を含む）、最終検査（gate.ts）、worktree 内実体からの textlint 文章表層検査の前に、plugin package 配下で `bun install && bun run build:engine` を実行して依存成果物を再生成する（plugin package の配置場所は plugin README「導入時の依存生成手順」の実行場所表を参照する）。再生成はネットワーク取得（bun install）を含む。導入系スクリプトは vendor 欠落を検知した場合に fail-closed で停止し本手順を案内する

### isInsideWorktree 適用

`isInsideWorktree` で worktree 実行を判定し、junction 依存検査（`checkSourceProjectionConsistency` 等）に適用すること。
worktree 内で junction が再作成されない場合の偽陽性を防止するためである。

### isInsideWorktree 適用範囲の拡張候補

`checkSourceProjectionConsistency` 以外の junction 依存検査に対する `isInsideWorktree` 適用を評価対象として明記すること。
junction 依存の整合性検査全般に worktree 実行判定を拡張する候補を個別に評価し、偽陽性の発生する検査から順次適用する。

## ツール実行規約

- worktree 内で作業する場合、`workdir` パラメータに worktree パスを指定する
- `cd` によるディレクトリ移動は行わない
- Edit/Write ツールでもパスに `.worktrees/{N}-{type}/` を含める

## git 操作の前置確認（operation in progress・commit 前 branch 確認）

既存の個別操作前確認（stash 往復前の worktree 状態確認、merge 前の clean 確認、push 前の branch 確認）に先立つ共通の前置確認を行う。これらは既存確認の置換ではなく、次の段階として適用する。

### operation in progress の確認

1. 操作開始前に長形式の `git status` を実行し、rebase、merge、cherry-pick、revert 等の operation in progress が表示されないことを確認する
2. 表示された場合は `git status --porcelain` でも状態を確認し、操作の性質に応じて abort または完了により解除する。解除後に長形式の `git status` を再実行し、進行中操作が消滅したことを確認してから次へ進む

### commit 前の current branch 確認

main への永続化を含む commit の直前に `git branch --show-current` を実行し、current branch が `main` であることを確認する。`main` 以外の場合は main で直接 commit せず、対象 worktree を用いる手順へ切り替える。

この共通前置確認の後も、stash 往復前確認・merge 前 clean 確認・push 前 branch 確認はそれぞれの操作段階で引き続き実施する。
