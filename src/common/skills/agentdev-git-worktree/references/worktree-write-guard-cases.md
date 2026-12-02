# 書込み guard のブロック事例と退避ファイルの統一配置

> **文脈**: 本ファイルは `agentdev-git-worktree` の書込み guard のブロック事例（コマンドリテラル誤検出・workspace 外書込み）、退避ファイルの統一配置（.agentdev/tmp/）を定義する。guard 対象操作と標準手段は [worktree-write-guard.md](worktree-write-guard.md) を参照する。
> 分岐の入口は [worktree-operations.md](worktree-operations.md) の分岐表である。

## コマンドリテラル誤検出の事例と標準検証構成

- **誤検出事例**: 読取のみを意図したコマンドの文字列リテラルが、WRITE 系 guard の判定に抵触して誤検出された事例がある（例: gh CLI の READ 系コマンド呼び出し文字列を確認する検証コードや出力処理において、`rule=` + WRITE 系コマンド名 等のコマンド文字列を対象とする WRITE 系 guard の判定パターンに、コマンド文字列自体が一致してブロック対象と誤判定された）
- **標準検証構成**: コマンド実行結果の検証は、出力の自然言語解釈に依存する構成ではなく、コマンド出力から regex で対象値を抽出し、期待する定数との比較で判定する構成（regex 抽出＋定数比較）を標準とする。機械比較により判定を決定化し、guard 誤検出や曖昧判定が発生した場合も判定根拠の再現を可能にする
- **誤検出時の扱い**: guard の判定にコマンドリテラルが誤検出した場合も、guard の解除・迂回は行わない（fail-closed の維持）。検証対象の値そのものは本項の標準検証構成（regex 抽出＋定数比較）で取得し、guard 判定の入力と検証対象の分離で対処する

## workspace 外書込みのブロック事例と切替（fail-closed 維持）

- **ブロック事例**: 検査入力 JSON 等の一時ファイルを OS の一時ディレクトリ等、workspace の外へ出力しようとした操作は、workspace 外書込み guard によりブロックされ得る。guard は fail-closed で動作し、ブロックされた操作自体は成功しない
- **標準手段への切替**: ブロックされた場合は、一時ファイルの置き場所を workspace 外から project root 内（リポジトリ配下の実行時作業領域）へ変更する。置き場所指針は横断依存検査エンジンの scripts README（`agentdev-workflow-case-open` scripts「検査入力 JSON」）と「退避ファイルの統一配置（.agentdev/tmp/）」節の分類規律に従う。書込み手段自体は [worktree-write-guard.md](worktree-write-guard.md)「標準手段（guard ブロック時の切替先）」のとおりとする
- **別 API 経路による迂回の不採用**: guard にブロックされた操作を、別の API・ツール経路（リダイレクト先の変更、出力手段の差し替え等）で workspace 外へ迂回書込みしない。guard の fail-closed 動作自体を維持対象とし、迂回ではなく置き場所の変更（標準手段切替）で対処する

## 退避ファイルの統一配置（.agentdev/tmp/）

worktree 内で checker・検証コマンドを実行する際に作成する一時ファイルは、証跡性に応じて次の分類のいずれかに分類し、対応する配置先へ作成する。
本節が配置規律の正であり、「workspace 外書込みのブロック事例と切替（fail-closed 維持）」節の切替指針は本節の分類規律に従う。

| 分類 | 対象 | 配置先 |
|---|---|---|
| (a) 検査専用本文ファイル | 検査後の即時削除が可能な検査入力の一時複製（Issue 本文の検査用複製等）。証跡として退避・保持しないもの | リポジトリ外の一時領域に作成できる。workspace 外書込み guard にブロックされた場合は「workspace 外書込みのブロック事例と切替（fail-closed 維持）」節の切替指針に従い、project root 内の実行時作業領域へ置き場所を変更する |
| (b) 証跡性退避ファイル | checker stdout / stderr の分離退避等、検証証跡として退避が要求される一時ファイル | `.agentdev/tmp/`（worktree root 相対）。OS の一時ディレクトリ等 workspace 外へ出力しない |
| (c) 恒久証跡 | 恒久証跡として保持が要求される検証レポート | `.agentdev/integrity/reports/`（恒久証跡チャネル） |

- **(b) の適用範囲限定**: `.agentdev/tmp/` は worktree root 相対のパスであり、worktree 内で実行する検証の退避先である。main root 実体から `--root` 指定で実行する読取系 checker 等の退避は、実行環境の root 基準で解決するため main root 配下の `.agentdev/tmp/` を用いる。退避対象は (b) 分類のファイルに限定し、ドメイン状態（`.agentdev/` 配下の tmp/ 以外）を退避対象に含めない
- **(c) と (b) の使い分け**: 検証完了後も恒久保持が要求される検証レポートは (c) の恒久証跡チャネルへ保存する。保持が要求されない証跡は (b) の退避ファイルであり、(c) へ保存しない。(c) の配置先は一時退避と別の恒久チャネルであり、後始末の対象外である
- **後始末**: (a) は検査後に即時削除する。(b) は検証完了後、worktree remove 前に削除する。削除手順は case-close references `cleanup-and-capture.md` STEP-6-1 の「remove 前退避ファイル掃除」を参照する。(c) は保持対象であり削除しない

git 出力のエンコーディング処理の詳細は [windows-git-procedures.md](windows-git-procedures.md)「Windows git 出力のエンコーディング処理」を参照する。
