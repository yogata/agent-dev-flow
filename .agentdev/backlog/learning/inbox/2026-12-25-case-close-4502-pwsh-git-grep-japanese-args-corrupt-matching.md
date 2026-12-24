---
id: 2026-12-25-case-close-4502-pwsh-git-grep-japanese-args-corrupt-matching
created_at: 2026-12-25T08:32:00+09:00
source: case-close capture (Issue #4502〔Epic #4500 Wave 1〕の case-close。case-close 実行中の実観測)
status: inbox
---

## 2026-12-25: 日本語検索語を含む git grep は node 経由で実行する（pwsh パイプ経由の引数で過小計測する）

- **問題事象**: pwsh（bash tool 経由の PowerShell 7）から `git grep -e '日本語語' -- ':(glob)...'` を実行すると、日本語検索語と pathspec glob magic が正しく git へ渡らず、完了条件の grep 再測定が過小になる（実測: cc2 は 40 行 / 26 ファイル〔正 83 行 / 40 ファイル〕、cc3 は 7 件〔正 22 件〕）。node の execFileSync（引数を配列で直接渡す）で同一検索を再実行すると証拠コメント・PR 本文の実測と完全一致した。また `| Measure-Object -Line` のパイプ計数も不正確だった
- **発生局面**: case-close STEP-2（QG-4 の機械検査再実行。完了条件 1〜5 の git grep）
- **検知方法**: 自分の再実行件数が独立検証コメント・PR 本文の実測（83/40、22）と一致せず、node 経由の再実行で一致が確認されたこと
- **根本原因**: pwsh から外部コマンドへ日本語引数を渡す経路でエンコーディング・引数分割が破綻し、git 側が別の検索語・pathspec として解釈する。既存の知見（checker の stdout 退避は node 経路を標準とする）と同じ問題系の引数渡し版
- **自律対応内容**: 完了条件の grep 再実行を node execFileSync 経由へ切り替え、全 5 検索が証拠と一致することを確認した
- **ユーザー確認有無**: なし
- **REQ・Decision・Design影響**: なし
- **横展開観点**: 完了条件の検証方法に記載された git grep を実行する工程は、日本語検索語・glob pathspec を含む場合に node（execFileSync / spawnSync の引数配列）経由で実行する。PowerShell のパイプ・リダイレクト経由の計数・退避を証跡にしない（qg-4-final-acceptance.md「証跡の stdout・stderr 分離併退避」の既存規律と整合）
- **再発条件**: pwsh の bash tool から日本語検索語を含む git grep を実行し、その件数を証跡として記録するとき
- **予防策候補**: 検証コマンド実行を node スクリプト経由に統一する（qg-4 の「checker の stdout 退避形式」条項の grep への拡張）
- **想定反映先**: `agentdev-quality-gates`（qg-4 reference の実行形態契約）、`repo-agentdev-integrity`（windows 関係の知識）。実現先の選定は learning-promote の判断に委ねる
- **関連**: Issue #4502、PR #4505、知識文書 windows-powershell-bulk-io-corruption.md
- **タグ**: `#case-close` `#git-grep` `#windows` `#エンコーディング`

---
