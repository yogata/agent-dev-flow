---
id: 2026-12-30-case-close-4600-git-grep-dash-prefixed-pattern-needs-e
created_at: 2026-12-30T11:20:00+09:00
source: case-close capture (Epic #4600〔RU-0364〕の case-run で、run-gate 経由の git grep に - 先頭の pattern を渡して 1 検査が false-fail したことの観測。監督指示により登録のみで処理は backlog-auto に委ねる)
status: inbox
---

## 2026-12-30: run-gate 経由で `git grep` に `-` 先頭の pattern を渡すと git がオプション解釈するため false-fail する。`-e` で pattern を明示する

- **問題事象**: run-gate 経由で `git grep` に `-` 先頭の pattern を渡すと、git がオプションとして解釈するため検査が false-fail する。子 #4607 の検証（TS-007）で 1 チェックが false-fail した（Epic #4600 の stage3 記録コメント 8206251017 の Findings）。
- **発生局面**: case-run の検証で run-gate を使って `git grep` を起動したとき。
- **検知方法**: 検査が不合格となり、pattern の先頭文字と `git grep` の引数解釈の照合により判明。`-e` を付けて再実行して解消した。
- **根本原因**: `git grep` は `-` 先頭の引数をオプションとして解釈する。run-gate はコマンド引数をそのまま渡すため、pattern が `-` で始まるとオプションと区別できない。
- **自律対応内容**: `-e <pattern>` の形式で再実行し、検査を解消した。検証方法の意味は変えていない（同一 pattern のオプション明示）。
- **ユーザー確認有無**: なし
- **REQ・Decision・Design影響**: なしと判断する。
- **横展開観点**: run-gate 経由で `git grep` を起動するすべての検証。Markdown の箇条書き行（`- ` 先頭）を pattern にする検査で発生しやすい。
- **再発条件**: pattern が `-` で始まる場合。
- **予防策候補**: (1) run-gate の `git grep` 起動仕様を `-e` 固定にする、または検証手順に `-e` の明示を明記する。(2) 何もしない（検証者の対応で済む）。
- **想定反映先**: `agentdev-workflow-case-run` の検証手順（run-gate の起動仕様）。
- **関連**: 子 Issue #4607、Epic #4600 の stage3 記録コメント 8206251017。
- **タグ**: `#run-gate` `#git-grep` `#false-fail` `#case-run`
