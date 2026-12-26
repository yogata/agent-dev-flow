# Worktree 操作詳細（作成・削除・write guard・検証環境）

## 分岐表（詳細の参照先）

本ファイル: 作成手順・削除手順・worktree 内 merge conflict 対応・検証環境（判定ヘルパー、gitignore 受け渡し不可、junction checker skip）・標準運用と git 操作の前置確認・main root 実体 + --root 指定による読取系 checker 実行手順・書込み規律（guard ブロック事例、退避ファイルの統一配置）。[worktree-remove-fallbacks.md](worktree-remove-fallbacks.md): 削除失敗時のフォールバック。[worktree-stash-procedures.md](worktree-stash-procedures.md): git stash 運用手順。[worktree-bun-test-environment.md](worktree-bun-test-environment.md): bun test 環境前提・依存整備。[git-common-procedures.md](git-common-procedures.md)・[windows-git-procedures.md](windows-git-procedures.md): git 共通手順、Windows git 出力のエンコーディング処理。

## 作成手順

作成元は `origin/main`（リモート最新を起点とする）。`{type}` の定義域は SKILL.md「`{type}` の定義」テーブルを正とする。

```bash
git worktree add ".worktrees/{N}-{type}" -b "{type}/issue-{N}" origin/main
```

- パスには `.worktrees/{N}-{type}/` プレフィクスを必ず含める（プレフィクスなしはメインリポジトリの誤編集リスク）。Windows ではパスをダブルクォートし、作成後は `git worktree list` で検証する
- 衝突時: 同名worktree既存は再利用、ブランチのみ既存は `git worktree add ".worktrees/{N}-{type}" "{type}/issue-{N}"`、ダーティなworktreeは削除禁止（未コミット変更時は停止）

## 検証環境

worktree 内判定ヘルパー（case-run precondition gate と実行担当の自己検証が参照）: 検証A `git worktree list` に当該 worktree が含まれること、検証B `git rev-parse --show-toplevel` がメインリポジトリルートと一致しないこと。両方成立で隔離済み（検証B不成立はメインリポジトリ在住のため停止、検証A不成立は未作成）。

.gitignore 対象ファイル（`.agents/skills/agentdev-*/` ジャンクション配下等）は worktree 側へ受け渡しできない。参照が必要な場合は `git add -f` 強制追加か source 側ツリーへ fallback。

junction 依存 checker の skip 挙動: `.agents/skills/agentdev-*` ジャンクションは worktree へ伝播しないため、junction 前提 checker（`checkSourceProjectionConsistency` 等）は偽陽性を発生させる。worktree 実行時は skip し検査が必要な場合は構造系テスト fallback（commands_e2e / skills_structure / templates_structure の source パス切替）を適用する。

## 標準運用と git 操作の前置確認

- SoT パス起点実行: worktree 内では `.opencode/skills/` の junction が再作成されないため、整合性検査・スキル参照は source 側ツリーを起点とする
- 投影の編集境界（4点）: (1) 利用プロジェクトでは、すべての投影を直接編集しない。(2) ジャンクション投影は自己ホスト開発でも編集せず、原本である `src/` 配下のみを編集する。(3) copy 投影（`.opencode/skills/repo-*`）は、原本を変更する自己ホストの Case だけが、原本と同一内容を同じ変更内で写し取る（全量整合性検査の pre-push が worktree root で copy 投影整合を検査するため）。(4) merge 後の main での同期は逸脱の修復用とする。正はマルチホスト原本モデル Design「投影モデルと installer 対象選択」節
- ツール実行規約: worktree 内作業は `workdir` パラメータに worktree パスを指定し `cd` で移動しない。Edit/Write ツールのパスにも `.worktrees/{N}-{type}/` を含める

git 操作の前置確認: 操作開始前に長形式の `git status` で operation in progress（rebase、merge、cherry-pick 等）が表示されないことを確認し、表示された場合は解除後に再確認する。

commit 前の current branch 確認: main への永続化を含む commit 直前に `git branch --show-current` を実行し current branch が `main` であることを確認する。`main` 以外の場合は main で直接 commit せず対象 worktree を用いる手順へ切り替える。この確認の後も stash 往復前確認・merge 前 clean 確認・push 前 branch 確認は各段階で引き続き実施する。

## main root 実体 + --root 指定による読取系 checker 実行手順

前置確認: checker 起動前に `ls .opencode/skills/` で worktree 内の `.opencode/` 実在構成を確認。

junction 系 skill scripts を用いる skip 不可の読取系 check は、main root 実体から `--root <worktree root>` 指定（必要に応じ `--files` 併用）で実行し検査対象だけを worktree へ向ける。worktree 内からの直接実行ができない成因には、`.agents/skills/` 等 junction の未伝播に加えて、`node_modules` の未伝播による依存の未伝播があり、いずれかまたは両方で Module not found 等の依存解決失敗が発生する（依存の未伝播の詳細と worktree 側での依存整備は [worktree-bun-test-environment.md](worktree-bun-test-environment.md) を参照）。検査対象を `--root` で向けられない script（作業ツリーを `--input` で受け取って作業ツリーへ書き込む機械工程 script など）は、worktree 側で依存を整備してから worktree 内で起動する。

1. host repo root を cwd として `bun <path>` 形式で起動する
2. 検査対象の worktree root を `--root` で指定する（絶対パス推奨）
3. `--root` のパス形式は forward slash 形式の Windows 形式パス（`C:/Users/...`）に統一する。**MSYS 形式パス（`/c/Users/...`）は禁止する** — 実在しない root として扱われ、fail-closed 契約により検査対象が見かけ上全件 missing となる
4. 変更ファイル限定検査では `--files` を併用する（`--base-ref` とは排他。コミット前検証では untracked を含む `--files` 明示指定を標準。docs/** を含まない PR の文書品質 targeted 検査は `--workflow docs-check`）

制約: main root での実行は読取系 check のみに限定（書込み・状態変更を main root から実行しない）。worktree 内と main root の検査結果を混在させず、実行記録には環境ラベル（実行環境、検査対象 root、ブランチ名・HEAD hash、junction 伝播状態）を付す。`--root` を取らない契約テストの main root 実行は main root 実体側が検査対象となる（worktree 内の変更を検査する契約テストは構造系テスト fallback）。

## 書込み規律（Windows エンコーディング破壊回避の集約）

worktree 内で実行禁止の操作: PowerShell cmdlet（`Get-Content` / `Set-Content` / `Out-File`）による既存 UTF-8（BOM なし）/LF ファイルの一括読み書き、リダイレクト演算子（`>` / `>>` / `*>`）やパイプによるファイル出力（証跡退避含む）、Write ツールによる既存 UTF-8 ファイルの全面上書き（新規作成に限定）。

### 標準手段

- 既存ファイルの部分編集: edit ツール（per-line string replace）
- プログラム経由の一括読み書き: node `readFileSync` / `writeFileSync`（エンコーディング明示）または `[System.IO.File]` 明示エンコーディング指定
- 証跡退避: `spawnSync` + `fs.writeFileSync`（UTF-8 明示）
- shell inline・heredoc 破損の回避: 一時スクリプトファイル経由を標準とし、単発の短い解析は PowerShell 単一引用符ヒアドキュメント、バックスラッシュを含む内容はバックスラッシュフリー実装または base64 等の中間エンコードで伝達する（quoted heredoc でもバックスラッシュは転送層で消費される）

edit の規律: oldString 不一致時は再読取して再試行する。同一ファイルへの複数 edit は相互非依存の oldString 選択または後続 edit の順次実行とする。並行委譲では編集着手前に durable state 帰属確認を行い、同一ファイルへの編集は担当を一方へ寄せる。

gh 書込み guard のブロック事例と標準検証構成: 読取のみを意図したコマンドの文字列リテラルが WRITE 系 guard に誤検出された事例がある。誤検出時も guard の解除・迂回は行わない（fail-closed 維持）。検証対象の値は regex 抽出＋定数比較の標準検証構成で取得し、guard 判定の入力と検証対象の分離で対処する。

### 退避ファイルの統一配置（.agentdev/tmp/）

一時資材は確定済みの設計「一時資材の 3 層と一時ファイルの回収」節の 3 層（実行内一時資材、工程間引継ぎ資材、恒久証跡）に従って配置する。層は資材の役割で判定し、拡張子、置かれた場所、git 追跡の有無では判定しない。

- 実行内で使い終わる一時ファイル（検査入力の一時複製、検査専用の本文ファイル等。Tool の読取操作が出力する本文ファイルを除く）は、リポジトリ外の一時領域に作成できる
- 実行をまたいで参照する退避ファイル（checker stdout / stderr 分離退避等の検証証跡の素材、本文候補のファイル）は `.agentdev/tmp/`（worktree root 相対。workspace 外へ出力しない）に作成する。作業ツリーをまたぐ場合は、メイン repo root の `.agentdev/tmp/` 配下の、当該 Case の Issue 番号に基づく名前のディレクトリ（後述の「remove 前退避ファイル掃除」の回収の対象になる名前）に作成する。main root 実体から `--root` 指定で実行する checker の退避は main root 配下の `.agentdev/tmp/` を用いる
- 作業ツリー内で Tool が入出力するファイル（呼出側が body_file に渡す本文ファイル、Tool の読取操作が出力する本文ファイル）は、作業ツリーの `.agentdev/tmp/` 配下に置く
- 恒久証跡は Issue/PR の本文とコメント（Local 版はローカルIssue）に記録する。`.agentdev/integrity/reports/` に保存する検証レポートは docs-check の非永続のローカル出力であり、恒久証跡に含めない。Case の終了時に削除対象とせず、参照が終わった時点で任意に削除できる
- 退避対象は証跡に限定し、ドメイン状態（tmp/ 以外）を含めない。実行内一時資材は当該実行の終了までに回収する。実行をまたいで参照する退避ファイルは worktree remove 前に回収する（削除手順は case-close SKILL.md STEP-6 の「remove 前退避ファイル掃除」を参照する）

## 削除手順（クリーンアップ・ブランチ削除）

設計側 worktree（`.worktrees/{N}-definition`）と設計系ブランチ（`definition/issue-{N}`）の削除も本手順に従う。

**追跡済みファイル削除禁止**: クリーンアップ操作中は追跡済みファイルを削除しない（対象は未追跡のみ）。untracked 削除判定は「内容確認 → 中止判断 → 削除実行」を別コマンドに分離し、並行 case-auto 環境では観測メタデータで所有 run を照合して自 run 由来のみ削除する。削除は具体ファイル名の個別指定とし wildcard を使用しない。

### remove 前退避ファイル掃除

`git worktree remove` の実行前に、確定済みの設計「一時資材の 3 層と一時ファイルの回収」節の回収の対象（3 種類）を列挙し削除する（明示パス指定。削除の手段は、junction のエントリは node fs.rmdirSync でエントリのみ削除し参照先 `node_modules` は破壊しない、git 管理外のディレクトリの実体の再帰削除は node fs.rmSync（recursive）で行う）:

- 作業ツリーのルートがメイン repo root と異なる場合の、作業ツリーの `.agentdev/tmp/` 配下の資材。作業ツリーのルートがメイン repo root と同じ場合は対象としない
- 依存整備の結果生じた git 管理外の整備実体と junction のエントリ。整備の記録（環境ラベル）に基づき、整備したすべてのディレクトリ（原本側と copy 投影側の双方を整備した場合は双方）について、`bun install` で作成した `node_modules` の実体、ignore 対象の `bun.lock`、main 側の `node_modules` への junction のエントリを掃除の対象とする。追跡済みの `bun.lock` は削除対象にしない
- メイン repo root の `.agentdev/tmp/` 配下で、ディレクトリ名が当該 Case の Issue 番号に基づく名前（`N`、`N-` で始まる名前、`case-N`、`case-N-` で始まる名前のいずれか）のディレクトリ。Epic の番号を名前に持つディレクトリの寿命は Epic の終了までであり、中間 Wave では削除しない
- 終了判定記録（`.agentdev/close-acceptance/issue-{NNNN}.json`）

対象の判別は番号の完全一致または区切り文字 `-` による前方一致で行い、大文字小文字を区別する（番号 4480 は 44800 に一致しない）。該当しない資材は削除せず、観測された残存として完了報告へ含める。対象の一時ファイルは削除を試み、削除できなかったものは未処理事項として完了報告の一覧へ含め、一時ファイルの残存と削除失敗を完了扱いの拒否の理由にしない（一覧のパスは Issue/PR の本文とコメントへ転記しない）。削除直前に具体対象の同一性・範囲を確認する。

1. `ls .agentdev/tmp/`（worktree root 相対）で列挙し件数を記録する
2. 列挙した退避ファイルを削除する（ドメイン状態は対象外）
3. worktree remove は `--force` を付けずに実行する。退避ファイル残存で失敗した場合は掃除してから再試行する

```bash
git worktree remove ".worktrees/{N}-{type}"
```

remove が終了コード 0 で完了した後は、作業ツリーのディレクトリが存在しないことを確認する。終了コード 0 の後に残存するのは gitignore 対象のパスに作られた junction のエントリとその親ディレクトリである（junction の参照先は生存している）。残存の掃除は、junction のエントリを再帰なしで削除してから（node fs.rmdirSync）ディレクトリを削除する（node fs.rmSync、recursive）。junction を通じて参照先を再帰削除しない。この手順は remove が終了コード 0 で完了した場合にだけ適用し、0 以外で終わった場合は適用せず、現行の失敗経路（「掃除してから再試行」、Permission denied 時の待機と再試行、全経路失敗後のフォールバック）に従う。

- 削除セッションの `workdir` が削除対象を指す場合はリポジトリルートへ変更してから削除する。解放不能な他セッションがある場合は物理削除を断念し、`git worktree list` 消滅とローカルブランチ削除で削除完了を判定する
- Permission denied 時のみ待機を挟みリトライする（リトライ前に追跡済みファイルの変更があれば `git checkout .` で復元）。上限到達時は警告して停止

```bash
git worktree prune
git branch -d "{type}/issue-{N}"
```

`prune` は無効な worktree 管理情報のみを削除する。全経路失敗後のフォールバックは [worktree-remove-fallbacks.md](worktree-remove-fallbacks.md)。

squash merge 後の条件付き `-D` 許可: PR が `state: MERGED` かつ squash merge 済みの判定済みが条件。単一コミット構成は `git cherry origin/main {branch}` の出力に `+` で始まる行がないことで判定する。行頭が `-` の行は upstream に同等コミットがあることを表すため統合済みとして扱う（squash merge 済みの単一コミットは `-` 行として現れるため、出力が空であることは要求しない）。複数コミット構成は `git log --oneline origin/main..{branch}` の範囲限定確認と `git diff origin/main {branch}` が空の双方で判定。不満足時は `-D` 実行せず警告して停止。


