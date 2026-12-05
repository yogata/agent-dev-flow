---
id: 2026-12-06-long-issue-body-reemission-chunked-read-single-emission
created_at: 2026-12-06T00:33:40+09:00
source: case-close capture (Root Case #4377 の Issue 本文更新、2026-12-06)
status: unreviewed
---

# 長い Issue 本文の再送は、送信の直前に正本を切り詰めなく読んで 1 回の tool 呼出しで送り、行単位の読み戻し比較で差分 0 を確認する

- **問題事象**: `agentdev_gh` の `issue_update` は本文全文を引数で再送するため、読み取りの切り詰めと再送時の文字の置き換えの 2 種類の破損がある。Read ツールは 1 行 2,000 字を超える部分と 1 回あたり約 15K 字を超える出力を切り詰める。切り詰めに気づかずに再送すると本文の欠落が起きる
- **発生局面**: case-close (Root Case #4377 の Issue 本文更新。更新前は 60,001 バイト、163 行)
- **検知方法**: 読み戻した本文とローカルの確定案を行単位で比較する (`lines-diff-readback.mjs`。equal と差分行数を出力)
- **根本原因**: 読み取りツールの出力上限と、モデルによる長文の再生成の両方が本文の正確さに影響する。確定内容はローカルのファイルで持ち、送信の直前に読む必要がある
- **自律対応内容**: (1) 更新後の本文はローカルのファイルとして確定させる (更新前の本文副本へ変更を関数で適用し、二重引用符、バックスラッシュ、CR、BOM、行末の空白が無いことを機械的に確認する)。(2) 送信の直前に正本を読む。1 回あたり約 12K 字以下の行範囲に分け、2,000 字を超える行は node で分割して読む。切り詰められた出力を再送に使わず、記憶からの再生成で送らない。(3) 再送は 1 回の tool 呼出しで行い、Tool の VERIFY の後に `issue_read` の保存出力とローカルの確定案を行単位で比較して差分 0 を確認する。本 Case では 35,657 字 (168 行、最長行 2,165 字) を 1 回で再送して差分 0 だった (更新前の 163 行から 168 行へ。変化は完了条件のチェックボックス 12 行、進行状況 2 行、結果セクションの追加)。(4) 補足。自ら書く script 内の日本語の正規表現にも文字の置き換えが起き得る (本 Case では見出し語の 1 字が置き換わり、検証が fail-closed で停止した)。正規表現は数字や記号だけのパターンにするか、必ず実行して一致を確認する
- **ユーザー確認有無**: なし
- **Decision/REQ/spec影響**: なし
- **横展開観点**: 長い本文を再送する操作 (`issue_update`、`comment_update`、`pr_update`) で共通に使える。1 回で差分 0 になった事例は 1 件で、確実な方法ではないため読み戻し比較は省略しない
- **再発条件**: Read ツールの出力を確認せずに再送に使う場合。以前の読み取りの記憶から本文を再生成する場合
- **予防策候補**: `agentdev_gh` の body をファイルパスで渡せるようにする改善候補 (learning `2026-12-05-case-ready-issue-body-reemission-cjk-corruption.md` と共通)
- **想定反映先**: agentdev-issue-management (Issue 本文更新手順の読み取りと読み戻し比較の規律)
- **関連**: learning `2026-12-05-case-ready-issue-body-reemission-cjk-corruption.md` (再送時の文字の置き換え。差異 10 行と 3 行の事例)、learning `2026-12-02-long-issue-body-hand-transfer-byte-exact.md`、learning `2026-12-01-long-jp-transcription-byte-verify-w5.md`
- **タグ**: `#agentdev_gh` `#issue_update` `#readback-verify` `#case-close`
