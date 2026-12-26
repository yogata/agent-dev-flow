---
id: 2026-12-26-case-close-4528-bun-cwd-run-script-prints-usage-exit-zero-false-pass
created_at: 2026-12-26T23:36:00+09:00
source: case-close capture (子 Issue #4530〔Epic #4528 / RU-0357〕の QG-4 の gate の実行 (取りまとめ側) での観測から)
status: inbox
---

## 2026-12-26: `bun --cwd <dir> run <script>` は usage を表示して終了コード 0 で終わる (偽の pass)

- **問題事象**: 取りまとめ側が子 Issue #4530 の型検査 (scripts package の `bun run typecheck`) を作業ツリーで実行したとき、`bun --cwd <package の dir> run typecheck` の形で起動したところ、bun は usage を標準出力に表示し、型検査を実行しないまま終了コード 0 で終わった。終了コードだけを見ると pass になる。
- **発生局面**: case-close の QG-4 の gate の実行 (取りまとめ側)。
- **検知方法**: 実行がすぐに終わり、出力に型検査の結果が無いことから、出力を確認して usage であることを特定した。
- **根本原因**: bun 1.3.6 で `--cwd` を `run` の前に置いた形は受け入れられず、bun は usage を表示する。usage の表示は終了コード 0 を返す。
- **自律対応内容**: shell の作業ディレクトリを package のディレクトリへ変えて `bun run typecheck` を実行し直し、終了コード 0 と所要時間 (1114 ms) を証拠として採録した。偽 pass の出力は上書きした。
- **ユーザー確認有無**: なし
- **REQ・Decision・Design影響**: なし
- **横展開観点**: gate は終了コードだけでなく、出力に検査の結果が含まれること (件数、所要時間、対象のファイル名など) を確認する。bun で作業ディレクトリを変えるときは `--cwd` を `bun run` に渡さず、shell の cwd を変える。
- **再発条件**: `bun --cwd` を `run` と組み合わせて起動し、終了コードだけを判定に使う場合。
- **予防策候補**: agentdev-workflow-case-close の references の gate の実行形態に「bun の作業ディレクトリは shell の cwd で指定する。`bun --cwd <dir> run` は usage を表示して終了コード 0 になるため使わない」ことを明記する。
- **想定反映先**: `agentdev-quality-gates` skill (QG-4 の gate の実行形態)、`agentdev-workflow-case-close` skill の references/qg4-and-closing-steps.md
- **関連**: `2026-12-26-case-ready-4518-bash-tool-pwsh-command-silent-no-output-failure` (learning inbox。出力が無い失敗の事例。今回は出力があっても終了コードが 0 の事例)
- **タグ**: `#case-close` `#bun` `#gate` `#false-pass`

---
