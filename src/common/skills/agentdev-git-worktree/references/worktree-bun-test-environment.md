# bun test 実行の環境前提と依存整備

## bun test 実行の環境前提

worktree は独立した working tree のため gitignore 対象の `node_modules` は未伝播である。bun test・tsc 型検証に加え、worktree から起動する script が runtime の依存（package.json の `dependencies`）を宣言する package に届く場合（作業ツリーを `--input` で受け取って作業ツリーへ書き込む機械工程 script を含む）も、実行前に依存整備を前置する（未実施時は依存解決失敗で fail）。
成因: 依存は import した module の位置から順に上位の `node_modules` を探索して解決され（`bun run --cwd` の `.bin` 解析と同じ）、worktree へは `node_modules` が伝播しないためである。整備の対象は、起動する script が import または子プロセスで到達する module のうち、`dependencies` を宣言する package に属するものが解決する package の `node_modules` である。`devDependencies` だけの package は script の起動には不要であり（bun は TypeScript を型検査なしで実行する）、bun test や tsc 型検証の規則は次の対象ディレクトリ集合のとおり別に定める。
フル suite の実行形態（3 cwd 分割・`./` prefix・環境ラベル）の正規形は `agentdev-quality-gates`（QG-4 正規形）が所有する。

- **対象ディレクトリ集合**: Project Extensions の scripts ディレクトリ（source 側ツリー配下）と整合性検査 skill の scripts ディレクトリ（配置先配下の worktree 実体。`typescript`・`@types/bun`・`@types/node` の依存解決）の両方。片方のみの整備では未整備側が依存解決失敗で fail する
- tsc 型検証を含む場合は対象パッケージで `bun install` により型定義と `typescript` を復元済みであること

## 依存整備の手段

正規手段は次の 2 つ（QG-4 の依存パッケージ前置と同じ許容手段・適用範囲）:

1. main 側の当該 scripts ディレクトリ配下の `node_modules` への junction を worktree 側に作成する（検証後に junction エントリのみ削除し参照先 `node_modules` は破壊しない）
2. worktree の当該 skill ディレクトリで `bun install` を実行する

junction 作成は node fs.symlinkSync（junction 型、target・dest とも絶対パス指定、main root で実行）、削除は node fs.rmdirSync（junction エントリのみ）で行う。git 管理外の整備実体（`bun install` で作成した `node_modules` の実体など）の再帰削除は node fs.rmSync（recursive）で行う。

処理系差の注意:

- 作成は絶対パス指定を前提とする（node fs.symlinkSync の相対 target は dest 基準で解決。cmd `mklink /J` の cwd 相対指定の転記は誤配置を生む）
- 削除の正規手段は node fs.rmdirSync（Git Bash `rmdir`・PowerShell `Remove-Item` は補記で正規手段ではない）。junction 存在判定は Dirent ベース判定不可（`fs.lstatSync` の `isSymbolicLink()` または `LinkType -eq 'Junction'` を使用）
- junction 列挙・復元系スクリプトでは期待件数突合を実施し、期待件数 1 件以上の手順で 0 件が観測された場合は異常として fail-fast で停止する（期待件数の根拠を環境ラベルへ記録）

## 依存整備の運用規則

- **`bun install` の `--frozen-lockfile` 前置**: lock 変更しない検証では前置する。lock 変更を伴う Case では前置せず bun.lock 差分を変更対象として明示する（規律の正規配置先は本節、QG-4 は依存解決状態の状態契約を所有）
- **`bun run --cwd` の `.bin` 解決要件**: スクリプト実行は `<dir>` の package 直下 `node_modules/.bin` を解決し、親ディレクトリの `.bin` は対象外
- **tsc PATH 解決失敗時のフォールバック**: `./node_modules/.bin/tsc --noEmit` 直接起動へフォールバックする（整備済み package 配下で有効。フォールバックの旨を環境ラベルへ記録）
- **整備後の再実行**: 依存整備後、依存解決失敗で fail したテスト・型検証を同一 worktree で再実行し、fail 解消を確認する。整備実施済みの旨を環境ラベルへ記録し、整備前の fail と混在させない
- **整備手段の選択基準**（判断根拠は環境ラベルへ記録）: main 側 `node_modules` 不在時は `bun install` が唯一の確定的な整備手段。`bun install`: package.json・bun.lock を変更する Case、再現性が依存状態に依存する検証。junction: main 側の整備済み依存で足りる一時検証、実体を残留させたくない場合。切替時は切替後の結果を正とする

## 検証運用の注意

- worktree の `.opencode/` 配下では commands と skills の junction のみが伝播し、plugins およびリポジトリローカル実体は存在しない（無言欠落）。junction 前提の構造系テストは source パス（SoT パス）へ切り替えるか main root 実体から `--root <worktree root>` の読取専用実行で補完する（環境差の詳細は `agentdev-quality-gates` references `qg-4-final-acceptance.md` 参照）
- worktree の構造上の理由でテストスイートが実行できない場合はメインリポジトリからの読取専用実行でエビデンスを採取し、実行環境を環境ラベルとして検証記録に明記、fail 全件の由来分類（既知欠陥・環境依存・当該変更起因）を行う
- **旧 baseline と並行 main merge 追随差の注意**: baseline 以降に origin/main へ他 Case の merge が入った場合、baseline 系 durable state は現行 main より古い状態で検証される。検証開始前に SKILL.md「`{type}` の定義」の main 基準で追随差の有無を確認し、疑似 fail は `agentdev-quality-gates` references `qg-4-final-acceptance.md`「fail 由来分類」節の baseline 追随差3点対照手順で由来分類する（当該変更起因と誤分類しない）
