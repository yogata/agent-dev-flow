# bun test フル suite 正規形: 証跡解析・環境ラベル・fail 由来分類

QG-4 Final Acceptance Gate の bun test フル suite 正規形のうち、保存済み検証証跡からの解析と再実行条件、環境ラベル、fail 由来分類、baseline 系 durable state の並行追随差に起因する疑似 fail の3点対照手順を記載する。親文書は qg-4-final-acceptance.md である。

### 保存済み検証証跡からの解析と再実行条件

検証の実行と、保存された結果の表示・解析は分離する。

- 件数、失敗明細、サマリーの表示変更は、保存済み証跡（退避ファイル、PR 本文検証差分セクション、SSoT コメント）の読み戻しで行う。同一情報の取得だけを目的としたテスト・検査の再実行をしない
- 再実行は正当理由に該当する場合のみ実行する。正当理由は変更後検証、環境変更、失敗由来分類、非決定的失敗の再現確認、必須独立検査、証跡欠落の6種とし、実行記録へ該当した正当理由を明示する
- 保存出力の欠落、切断、タイムアウト、検査範囲欠落は完全な合格証拠として扱わない。timeout 打ち切り扱い（fail 証跡としない）、件数突合、PowerShell コンソール表示を証跡扱いしない既存規律を維持する
- 必須の版境界における再検証、close の最終検証（origin/main 取り込み済み・マージ直前の branch HEAD での実行）、QG-4 独立再検査、選択された検証範囲の実行義務の省略禁止、および検証義務がリポジトリ全体の試験を要求する対象における full suite 実行の省略禁止は維持する。同一版であることだけを理由に必要な再現確認・独立検査を拒否しない

### 環境ラベル

フル suite の実行記録には環境ラベルを付す。
環境ラベルは次の3要素で構成する。

- **実行環境**: worktree root または main root の別とパス
- **junction 伝播状態**: worktree では `.agents/skills/agentdev-*` junction の未伝播、main では junction 構成の鮮度（未再構築の stale junction 有無）
- **依存パッケージ状態**: gitignore 対象 node_modules の伝播状態と `bun install` の要否・実施済み否か

採取手順（各実行の直前に採取し、実行記録と同じ PR 本文セクションへ記録する）:

1. **実行環境**: `git rev-parse --show-toplevel` で top-level パスを取得し、パスが `.worktrees/` 配下かで worktree / main の別を判定する。ブランチ名（`git branch --show-current`）と HEAD hash を併記する
2. **junction 伝播状態**: 対象 root 直下の `.opencode/skills/` 配下で junction エントリの有無を確認する（main root: junction 構成が存在するか、stale junction（参照先不在）の有無。worktree: 未伝播である旨）
3. **依存パッケージ状態**: integrity scripts ディレクトリと Project Extensions scripts ディレクトリの `node_modules` 存在確認結果と、`bun install` 前置の実施有無を記録する（整備手段と選択根拠は `agentdev-git-worktree` worktree-operations「bun test 実行の環境前提」の選択基準参照）

### fail 由来分類

フル suite の合格判定は、fail 全件の由来分類（変更由来 / pre-existing / 実行形態由来 / 不明）と検証環境の記録を前提とする。
由来分類は fail が 1 件以上ある場合に全 fail へ必須とし、由来不明の fail を合格の根拠にしない。
検証完了基準は由来不明 0 件である。
pre-existing と分類する根拠は、ワークツリー変更ゼロの baseline commit で同一テストを再実行し、同一 fail が再現することの確認とする。
remediation 開始後に作成した commit や base ブランチ比較のみを pre-existing の証拠として採用しない。
由来判定の基準 commit は remediation 開始前の baseline commit とする。
実行形態由来は、起動 cwd、ランナー、パス指定形式等の実行形態に起因する fail として分類し、実装由来（変更由来）と区別して記録する。実行形態由来と判定した fail は、当該実行結果を合格の根拠にせず、実行形態規律（checker 実行契約 Design「実行形態規律（集約）」節）へ適合させて再実行した結果を採用する。規律適合後の再実行でも fail が解消しない場合は、変更由来・pre-existing・不明のいずれかへ改めて由来分類する。実行形態由来の判定根拠は、環境ラベル（実行環境、junction 伝播状態、依存パッケージ状態）と起動コマンドの記録による。
本節の4分類と agentdev-quality-gates Design 機械受理基準の分類語彙の対応は次のとおりとし、機械受理基準の判定は本節の4分類で行う。

| 本節の分類 | 対応する Design 語彙 |
|---|---|
| 変更由来 | 当該変更起因 |
| pre-existing | 既知欠陥、環境依存（baseline commit で再現する fail） |
| 実行形態由来 | 語彙対応なし（本節で新設した分類。対応: 実行形態規律へ適合させて再実行し、その結果を採用） |
| 不明 | いずれにも分類できない fail |

証跡手順（fail 発見時にこの順序で実行し、記録を PR 本文の検証差分セクションへ残す）:

1. **単独再実行**: fail したテストファイルを単独で再実行し、再現性（同一 fail の再現 / 非再現）を確認する。単独実行結果（起動コマンド、pass/ fail 件数）を記録する。単独実行で再現しない fail は、同一環境ラベル下でのフル suite 再実行により状態依存性を確認する
2. **フル再実行**: 単独再実行の後にフル suite（同一 cwd 分割）を再実行し、fail 件数の変化を確認する。単独→フルの順序で得られた両記録は、fail が個別テストの問題か suite 実行の相互作用かを区別する証拠となる
3. **同一環境件数比較**: 単独再実行とフル再実行の pass/ fail 件数を、同一環境ラベル（実行環境、junction 伝播状態、依存パッケージ状態の3要素が一致する実行）の間でのみ比較する。環境ラベルが異なる実行結果の件数差を由来判定の根拠にしない。件数比較の結果（fail 件数の一致・不一致と、その解釈）を記録する
4. **baseline 再現確認**: pre-existing と分類する場合は、ワークツリー変更ゼロの baseline commit で同一テストを再実行した再現確認を記録する。baseline 再現確認の実施手順は、stash による退避を行わない detached worktree による baseline 比較（`agentdev-git-worktree` worktree-operations「git stash 運用手順（一時退避）」の detached worktree 標準手順）を用いる

#### baseline 系 durable state の並行追随差に起因する疑似 fail の3点対照手順

baseline 系 durable state（baseline commit、baseline 期待値・許容リスト等、並行 Case の merge で更新される基準状態）は、worktree 作成元の分岐点（baseline）と origin/main の現行状態との間に追随差を持ち得る。分岐点以降に origin/main へ他 Case の merge が入った状況では、当該変更と無関係なテストが baseline の陳腐化により疑似 fail することがある。この疑似 fail の由来分類は、次の3点対照手順で確定する。

| 対照 | 手順 | 判定への寄与 |
|---|---|---|
| ① 単独再実行 | fail したテストを同一環境ラベル下で単独に再実行し、再現の有無を確認する | 再現しない場合は状態依存・相互作用由来として本節証跡手順 1〜2 へ分岐する |
| ② 分岐点 main root 再現 | 分岐点 baseline での同一テスト再現を確認する。detached worktree による baseline 比較（`agentdev-git-worktree` worktree-operations「git stash 運用手順（一時退避）」の detached worktree 標準手順、stash を使わない）または分岐点 commit 指定の main root 読取系実行で行う | ② の再現有無だけで由来を確定せず、③の現行 baseline 差し替え再実行と併せて分類する |
| ③ 現行 baseline 差し替え再実行（検証後に旧状態へ復元） | baseline 系 durable state を現行（origin/main 追随後）の状態へ一時差し替えし、同一テストを再実行する。検証完了後、旧状態へ復元する | ③ で fail が解消する場合、fail は baseline 追随差（baseline の陳腐化）起因の疑似 fail と分類する |

由来分類への写像:

- ② で同一 fail が再現し ③ で解消する場合、かつ分岐点と現行 baseline 系 durable state の追随差が確認できる場合は **pre-existing（baseline 追随差起因）** と分類し、当該変更由来としては扱わない
- ② で同一 fail が再現し ③ でも解消しない場合は、ワークツリー変更ゼロの分岐点 baseline で同一 fail が再現するという既存基準に基づき **pre-existing** と分類する。baseline 系 durable state の追随差起因とは分類しない
- ② で再現しない場合、または②と③の結果が一致せず由来を説明できない場合は **不明** とし、同一環境ラベル下の再検証と追加調査を行う。別途、当該変更との因果関係を確認できた場合のみ **変更由来** と確定する

差し替え・復元の取扱い:

- ③ の baseline 差し替えは検証用の一時操作とし、差し替え対象のパスと旧状態を事前に記録した上で、検証完了後に同一の旧状態へ復元することを必須とする。復元後、`git status --porcelain` で baseline 系 durable state の差分が残留していないことを確認し、復元漏れを残留変更として扱わない
- 3点対照の実行記録（各対照の起動コマンド、pass/ fail 件数、判定、復元確認）を PR 本文の検証差分セクションへ残す。証跡は本節「証跡の stdout・stderr 分離併退避（`2>` 常時付与）」の形式に従う
- 分岐点以降の追随差の有無は、検証開始前に `git fetch origin` 後の `git log --oneline origin/main -1` と worktree 作成元 baseline commit の比較で確認できる（`agentdev-git-worktree`「main の鮮度確認」参照）
