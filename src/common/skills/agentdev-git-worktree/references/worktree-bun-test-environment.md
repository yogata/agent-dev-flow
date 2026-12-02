# bun test 実行の環境前提

> **文脈**: 本ファイルは `agentdev-git-worktree` の worktree 構造的制約のうち、bun test 実行の環境前提と依存整備の手順を定義する（agentdev-git-worktree-test-fallback Design 由来）。
> 分岐の入口は [worktree-operations.md](worktree-operations.md) の分岐表である。依存整備後の運用規則は [worktree-bun-test-dependency-rules.md](worktree-bun-test-dependency-rules.md) を参照する。

## bun test 実行の環境前提

bun test によるフル suite 実行は、次の環境前提を踏まえて実行する。
フル suite の実行形態（3 cwd 分割実行・./ prefix・環境ラベル）の正規形は `agentdev-quality-gates`（QG-4 bun test フル suite 正規形）が品質統制側として所有する。

- worktree は独立した working tree のため、gitignore 対象の `node_modules` は worktree へ未伝播である。bun test（フル suite 正規形、bun test 単独実行の別を問わない）および tsc 型検証の実行前に依存整備を前置する。未実施の場合、integrity suite の一部テスト・tsc 型検証が依存解決失敗で fail する。依存整備の対象ディレクトリ集合と前置の実行形態は正規形（`agentdev-quality-gates` QG-4 の依存パッケージ前置）を参照する。worktree における依存整備前提は次のとおり:
  - **対象ディレクトリ集合**: Project Extensions の scripts ディレクトリ（source 側ツリー配下。zod 等の依存解決。integrity suite からの相対 import 参照の前提を含む）と、本体リポジトリ専用の整合性検査 skill の scripts ディレクトリ（配置先配下の worktree 実体。`typescript`・`@types/bun`・`@types/node` の依存解決）の両方。片方のみ整備した場合、未整備側を参照するテスト・型検証が依存解決失敗で fail する
  - **tsc 型検証の型解決前提**: tsc 型検証（`tsc --noEmit`）を含む場合は、対象パッケージでの `bun install` により `@types/bun` 等の型定義と `typescript` を復元済みであること。node_modules 未整備の状態では tsc の型解決が失敗する
  - **依存整備の正規手段（フル suite 正規形を含む全 bun test 実行形態で共通）**: 依存解決が必要な場合は、次のいずれかの手段で整備する（QG-4 の依存パッケージ前置と同じ許容手段・適用範囲）
    1. main 側の当該 scripts ディレクトリ配下の `node_modules` への junction を worktree 側に作成する。検証後に junction を削除する（junction エントリのみの削除とし、参照先の main 側 `node_modules` は破壊しない）
    2. worktree の当該 skill ディレクトリで `bun install` を実行し、worktree 内に `node_modules` を生成する

       junction 作成・削除の手順例（node 経由で bash から転記可能。main root で実行し、`{N}-{type}` は対象 worktree 名に置換、`<main root 絶対パス>` はメインリポジトリルートの絶対パスに置換する。パスは forward slash 形式で与える）:

       ```bash
       # 作成（node fs.symlinkSync、junction 型。リンク先（target）・作成先（dest）とも絶対パス指定）
       node -e "const fs=require('fs'); fs.symlinkSync('<main root 絶対パス>/src/common/skills/agentdev-project-extensions/scripts/node_modules', '<main root 絶対パス>/.worktrees/{N}-{type}/src/common/skills/agentdev-project-extensions/scripts/node_modules', 'junction')"
       # 検証後の削除（junction エントリのみ。node fs.rmdirSync が正規手段。参照先の main 側 node_modules は破壊しない）
       node -e "const fs=require('fs'); fs.rmdirSync('<main root 絶対パス>/.worktrees/{N}-{type}/src/common/skills/agentdev-project-extensions/scripts/node_modules')"
       ```

       処理系差の注意:

       - 作成は絶対パス指定を前提とする。node fs.symlinkSync の相対 target は cwd ではなく dest（作成先）ディレクトリ基準で解決される。cmd `mklink /J` は target を cwd 基準で解決するため、その cwd 相対指定をそのまま fs.symlinkSync へ転記すると意図しない場所へ junction が張られる
       - 削除の正規手段は node fs.rmdirSync。junction エントリのみを削除し、参照先実体を破壊しない
       - Git Bash の `rmdir` は junction を空でないディレクトリとして扱い削除を拒否する。補記であり正規手段ではない
       - PowerShell の `Remove-Item` は環境・対象の内容により確認プロンプトが出ることがあり、手順転記では応答待ちの停止要因になる。補記であり正規手段ではない
       - junction 存在判定は Dirent ベース判定（`fs.readdirSync` のエントリ種別・`dirent.isSymbolicLink()` 等）では使用不可（Windows の junction は Dirent 種別で symlink として報告されない実装差がある）。判定には `fs.lstatSync` の `isSymbolicLink()` または PowerShell `Get-Item` の `LinkType -eq 'Junction'` を使用する（出典: docs/knowledge/windows-junction-detection-not-symlink-in-dirent.md）
       - junction 列挙・復元系スクリプト手順では、列挙結果の期待件数突合を実施し、期待件数が 1 件以上である手順で 0 件が観測された場合は異常として fail-fast で停止する（判定方法の欠陥や参照先不在を 0 件の正常とみなさない）。期待件数の根拠（対象の実在・手順の前提）を環境ラベルへ記録する
