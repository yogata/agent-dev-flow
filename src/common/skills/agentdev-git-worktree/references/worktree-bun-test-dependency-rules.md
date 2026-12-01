# bun test 実行の依存整備・検証運用規則

> **文脈**: 本ファイルは `agentdev-git-worktree` の bun test 実行に付随する依存整備後の運用規則（--frozen-lockfile、整備手段の選択基準、構造的伝播差、baseline 追随差）を定義する（agentdev-git-worktree-test-fallback Design 由来）。
> 依存整備の手順は [worktree-bun-test-environment.md](worktree-bun-test-environment.md)、分岐の入口は [worktree-operations.md](worktree-operations.md) の分岐表である。

- **bun install の --frozen-lockfile 前置（Case #4083）**: worktree 内で `bun install` を実行する場合、lock ファイルを変更しない検証では `--frozen-lockfile` を前置する（bun.lock を検証によって意図せず書き換えない）。lock 変更を伴う実装 Case では `--frozen-lockfile` を前置せず、bun.lock 差分を変更対象として明示する。--frozen-lockfile 規律の正規配置先は本節（worktree 運用手順の管轄）であり、QG-4 は依存解決状態の状態契約を所有する（配置判断の記録は Case #4083 の検証差分を参照）
- **bun run --cwd の .bin 解決要件**: `bun run --cwd <dir>` のスクリプト実行は `<dir>` の package 直下 `node_modules/.bin` を解決する。親ディレクトリの `.bin` は解決対象外であるため、実行対象 package の配下に依存整備（対象ディレクトリ集合の両方・前述）が適用済みであることを前置で確認する
- **tsc PATH 解決失敗時のフォールバック**: `tsc` が PATH から解決できない場合、対象 package 配下の `./node_modules/.bin/tsc --noEmit` 直接起動へフォールバックする（整備済み package 配下で有効。フォールバック実行の旨を環境ラベルへ記録する）
- **整備後の再実行手順**: 依存整備実施後、依存解決失敗で fail したテスト・型検証を同一 worktree で再実行し、当該 fail が解消したことを確認する。再実行結果には依存整備実施済みの旨を環境ラベル（依存パッケージ状態）へ記録し、整備前の fail と整備後の結果を混在させない
- **textlint guard plugin 依存成果物の前提**: plugin 配下のテスト（engine-bundle 系を含む）と最終検査は、plugin package 配下での依存成果物再生成（`bun install && bun run build:engine`。ネットワーク取得を含む）を前置する。`vendor/` 配下の依存成果物は版固定情報のみが git 管理対象のため worktree へ未伝播であり、欠落のまま実行すると導入系スクリプト・検査が fail-closed で停止する
- **整備手段の選択基準（junction 作成と bun install の使い分け）**: 上記2手段は次の判断基準で使い分ける。判断根拠は検証記録の環境ラベルへ記録する
  - **node_modules 伝播状態の確認手順（手段選択の前置）**: 手段を選択する前に、次の2点を確認し、結果を環境ラベルへ記録する
    1. **main 側 `node_modules` の存否**: 対象ディレクトリの main 側実体（SoT パス）配下に `node_modules` が存在するかを確認する。存在しない場合は main 側未整備の状態である
    2. **worktree 側 junction の成立有無**: worktree 側の当該パスに `node_modules`（junction）が既に存在し、参照先が main 側の `node_modules` へ向いているかを確認する（worktree への伝播は発生しないため、基本は「未成立」が初期状態）
  - **main 側 `node_modules` 不在時の一意決定**: main 側の当該ディレクトリ配下に `node_modules` が存在しない場合、junction 作成は参照先不在で成立しないため、worktree 内での `bun install` が唯一の確定的な整備手段となる。この条件下では junction 選択肢は採らず、`bun install` を実行する（判断に迷う余地なし）
  - **`bun install` を選択する**: (a) worktree 内で `package.json`・`bun.lock` を変更する Case（依存定義の変更を伴う実装）。(b) 検証結果の再現性が依存状態そのものに依存する検証（依存状態を実験条件の一部として扱う場合）。junction 経由では依存実体が main 側の現在状態に依存し、main 側の整備操作が worktree 側の検証結果へ干渉するため、この条件では junction を使わない
  - **junction 作成を選択する**: (a) 依存定義の変更がなく、main 側の整備済み依存と同一の状態で足りる一時的な検証。(b) 検証後に worktree へ `node_modules` 実体を残したくない場合（junction エントリ削除のみでクリーンアップが完結し、gitignore 対象の実体が worktree に残留しない）。(c) `bun install` による復元時間を要しない速い前置が有利な場合
  - **共通制約**: いずれの手段でも、選択根拠と依存パッケージ状態を環境ラベルとして検証記録に残す。整備手段の切替（junction → bun install 等）を行った場合は切替後の結果を正とし、切替前の結果を再利用しない
- **package rename 時の bun.lock 確認**: package rename を伴う変更で `bun install` を実行した場合は、bun.lock の root workspace name が新パッケージ名へ追従していることを確認する（確認手順は runtime-package-boundary Design「本体リポジトリ sync」節参照）
- worktree の `.opencode/` 配下では commands と skills の junction のみが伝播し、plugins およびリポジトリローカル実体は worktree 側に存在しない（無言欠落）。junction を前提とする構造系テストは source パス（SoT パス）へ切り替えるか、main root 実体から `--root <worktree root>` を指定した読取専用実行で補完する。QG-4「3 cwd 分割実行」の分割③（plugins）の環境差と補完時の記録要件は `agentdev-quality-gates` references `qg-4-final-acceptance.md`「worktree での分割③ 対象欠落の環境差」を参照する
- worktree の構造上の理由でテストスイートが実行できない場合は、メインリポジトリからの読取専用実行でエビデンスを採取できる。この場合は実行環境（worktree または main、junction 伝播状態、依存パッケージ状態）を環境ラベルとして検証記録に明記し、fail 全件の由来分類（既知欠陥・環境依存・当該変更起因）を行う
- **旧 baseline と並行 main merge 追随差の注意**: worktree 作成元の分岐点 baseline 以降に origin/main へ他 Case の merge が入った場合、baseline 系 durable state（baseline commit、baseline 期待値・許容リスト等）は現行 main より古い状態で検証が行われる。この追随差により、当該変更と無関係なテストが baseline の陳腐化で疑似 fail することがある。検証開始前に `git fetch origin` 後の main 鮮度確認（SKILL.md「main の鮮度確認」参照）で追随差の有無を確認し、追随差下の疑似 fail については `agentdev-quality-gates` QG-4「fail 由来分類」節の baseline 追随差3点対照手順（単独再実行・分岐点 main root 再現・現行 baseline 差し替え再実行（検証後に旧状態へ復元））で由来分類する。疑似 fail を当該変更起因と誤分類しないこと
