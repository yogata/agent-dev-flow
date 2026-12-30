---
id: 2026-12-29-case-close-4566-pwsh-pipeline-decodes-git-grep-output-as-cp932-and-merges-lines
created_at: 2026-12-29T02:58:00+09:00
source: case-close capture (Epic #4566〔RU-0361〕の close 後監査。完了記録コメント内の件数を再集計した際に、pwsh のパイプライン経由の git grep の行数が実数より少なく数えられたことから)
status: inbox
---

## 2026-12-29: pwsh のパイプラインはネイティブコマンドの出力を `[Console]::OutputEncoding`（当該環境では shift_jis）で復号するため、UTF-8 の日本語を含む `git grep` の出力は行が連結されて実数より少なく数えられる。件数と行の列挙は node の spawnSync（utf8）で数える

- **問題事象**: `git grep -n REQ-010-091 66c095e92 -- .` は 20 行（`.agentdev/` 配下 5 行を含む）を返すのに、pwsh 7.6.11 で `@(git grep ...)`・`Measure-Object`・`ForEach-Object` で数えると 9 行になった。復号後の各行に出現する `<path>:<行番号>:` の接頭辞を数えると 20 個で、復号後 4 行が 15 個の接頭辞を持ち（1 行に最大 7 件）、行区切りが失われて次のマッチ行と連結していた。完了記録コメントの正しい件数（`.agentdev/` を除く 15 件）を「9 件へ訂正すべき」と誤認する直前まで進んだ。
- **発生局面**: case-close の close 後監査（記録コメント内の件数の再集計）。
- **検知方法**: 同一コマンドを node の `spawnSync("git", [...], { encoding: "utf8" })` で実行して行数を比較した（20 行）。`[Console]::OutputEncoding.WebName` が shift_jis であることを確認した。表示のために `Substring` で切り詰めていたため、連結行の後半は表示上からも見えていなかった。
- **根本原因**: pwsh はネイティブコマンドの stdout を `[Console]::OutputEncoding`（日本語 Windows では cp932 / shift_jis）で復号してからパイプラインへ渡す。UTF-8 の日本語を含む出力では復号の結果行区切りが失われ、次の行と連結される（バイト単位の機構は未検証。学習 `2026-12-24-case-close-4502-pwsh-git-grep-japanese-args-corrupt-matching` が扱う引数側の破壊と同じ成因の出力側の発現とみられる）。
- **自律対応内容**: 件数と行の列挙をすべて node の spawnSync で実行し直した。記録コメントの件数は訂正不要と確認した。pwsh での表示は確認用に留め、件数の根拠にしない。
- **ユーザー確認有無**: なし。
- **REQ・Decision・Design影響**: なし。
- **横展開観点**: 日本語を含む追跡ファイルへの `git grep`・`git log`・`git diff` の出力を pwsh のパイプラインで数える・切り出す・切り詰める処理は、行連結と切り詰めによって過小計数と見落としを生む。件数・識別子集合の抽出は node（`spawnSync` と `encoding: "utf8"`）で行う。学習 4502 の引数側の規律と対で運用する。
- **再発条件**: 日本語を含む出力を返す git コマンドを pwsh のパイプラインで処理し、その結果を件数の根拠にする場合。
- **予防策候補**: case-close の reference に「件数の再集計を pwsh のパイプラインで行わない」ことを学習 4502 と併記。
- **想定反映先**: `agentdev-workflow-case-close` references（検証証拠の集計規律）
- **関連**: Issue #4566 の完了記録コメント 8158658926・8158834285、learning `2026-12-24-case-close-4502-pwsh-git-grep-japanese-args-corrupt-matching`
- **タグ**: `#case-close` `#pwsh` `#cp932` `#git-grep`

## 2026-12-31 追補: `git diff` のパイプ解析でも同型の静かな欠落が実測された（case-close #4628 capture）

- **問題事象**: PR #4642 のゼロ汚染 grep で `git diff` 出力を pwsh パイプ + Select-String で処理したところ、マルチバイト文字（〜等）を含む PLUS 行が静かに欠落し、REQ 一致 1 本と計測された。UTF-8 直読みでの再確認では PLUS 行 2 本（欠落 1 本を検出）。本エントリ（2026-12-29）の `git grep` 行連結とは別形態で、行そのものの欠落として発現した。
- **検知方法**: git の `--output=<file>` による UTF-8 直書きへ切り替え、node の readFileSync で解析し直して差を検出した。
- **予防策候補の追補**: `git diff` の解析は `git diff --output=<file>` で UTF-8 直書きさせ、node の readFileSync で読むのが安全。`docs/knowledge/windows-powershell-bulk-io-corruption.md` の知見を git diff パイプ解析へ拡張する候補。
- **関連**: Issue #4628 の完了記録コメント、PR #4642 本文の Findings（learning）
- **タグ**: `#git-diff`
