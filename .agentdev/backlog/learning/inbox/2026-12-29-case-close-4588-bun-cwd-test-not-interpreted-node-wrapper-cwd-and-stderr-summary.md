---
id: 2026-12-29-case-close-4588-bun-cwd-test-not-interpreted-node-wrapper-cwd-and-stderr-summary
created_at: 2026-12-29T21:20:00+09:00
source: case-close capture (Epic #4588〔RU-0363〕の最終 case-close。子 #4596・#4597 の case-close で、作業ツリー内の bun test の起動形態と結果サマリの出力先について case-run の統括が記録した観察を監督指示により登録)
status: inbox
---

## 2026-12-29: bun 1.3.6 は `bun --cwd <dir> test` を解釈しない。作業ツリー内の `bun test` はカレントディレクトリを固定した node のラッパー（spawnSync の cwd）で起動し、結果の要約は stderr で確認する

- **問題事象**: 子 #4596 の case-close で、作業ツリー（`.worktrees/4596-chore`）内の `close_mechanical_steps.test.ts` を `bun --cwd <作業ツリー> test` の形で起動しようとすると、bun 1.3.6 はこれを test サブコマンドとして解釈せず「Script not found "test"」となった。また、run-gate 経由で起動した bun test の結果サマリ（pass / fail の行）は stdout でなく stderr へ出力され、stdout のログだけでは件数を確認できなかった（stdout.log 27 B、stderr.log に「10 pass」など）。
- **発生局面**: case-close（子 #4596・#4597 の QG-4 検証。作業ツリー内での bun test の起動）
- **検知方法**: 起動時のエラー出力（Script not found "test"）と、run-gate の stdout / stderr ログのサイズ差（stdout.log 27 B）による確認。
- **根本原因**: (1) bun 1.3.x は `--cwd` をサブコマンドの前に置く形を受け付けず、`test` を package.json の script 名として扱う。script が未定義の場合は `Script not found "test"` になる。(2) bun test は結果サマリを stderr へ出力する。既存 learning `2026-12-28-case-run-4560-run-gate-inherits-process-cwd-per-package-tests-need-per-workdir-launch` と `2026-12-26-case-close-4528-bun-cwd-run-script-prints-usage-exit-zero-false-pass` に同根の事象が記録済みで、今回は再発した。
- **自律対応内容**: cwd を worktree root に固定する node のラッパー（spawnSync の cwd 指定）で `bun test` を起動し、通常実行 116 pass / 0 fail / 408 expect() calls を得た。結果の件数は stderr のログで確認した。
- **ユーザー確認有無**: なし
- **REQ・Decision・Design影響**: なし
- **横展開観点**: 作業ツリー内の bun test は `bun --cwd` を使わず、shell の cwd（bash ツールの workdir）か spawnSync の cwd で固定する。bun test の件数の確認は stderr を読む。終了コードだけでは判定しない（usage 表示や script 未定義が終了コード 0 になり得る）。
- **再発条件**: `bun --cwd <dir> test` の形で起動する場合。run-gate 経由の bun test の結果を stdout のログだけで確認する場合。
- **予防策候補**: case-close の references の gate の実行形態へ「作業ツリー内の bun test は cwd を固定した node ラッパーか shell の cwd で起動し、`bun --cwd <dir> test` は使わない。件数は stderr で確認する」ことを、既存 learning 4560・4528 と併記する。
- **想定反映先**: `agentdev-workflow-case-close` references（gate の実行形態）、`agentdev-workflow-case-run` scripts/run-gate.ts の README
- **関連**: Epic #4588、子 #4596（検証証拠コメント 8182836387・case-close 評価記録コメント 8183301371）、learning `2026-12-28-case-run-4560-run-gate-inherits-process-cwd-per-package-tests-need-per-workdir-launch`、learning `2026-12-26-case-close-4528-bun-cwd-run-script-prints-usage-exit-zero-false-pass`、intake `2026-12-27-case-run-4538-run-gate-lacks-cwd-argument`
- **タグ**: `#bun` `#case-close` `#worktree` `#windows`
