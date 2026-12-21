---
id: 2026-12-21-case-close-4480-long-body-readback-verification-methods
created_at: 2026-12-21T20:27:00+09:00
source: case-close capture (Root Case #4480 の case-close〔Epic クローズ〕、実行記録コメント 7881230224 の Capture 候補 1 と case-ready 再入の工程記録コメント 7904601246 の Capture 候補 4)
status: unreviewed
---

## 2026-12-21: 長い本文と長い行の読み戻しは、SHA-256 の先頭 12 桁の識別子と JSON 文字列リテラルの分割表示で照合する（read・grep・glob は 2,000 字を超える行を全文表示しない）

- **問題事象**: 4 万字超の Issue コメント本文と 2,000 字を超える行は、read（1 行を 2,000 字で切り詰める）、grep（長い一致行を Omitted long matching line として省略する）、glob では全文を確認できない。Custom Tool の大きい読み取り応答は折りたたまれることがある。読み取りだけでは書き込みの正しさを証明できない
- **発生局面**: Root Case #4480 の case-close（実行記録コメント 7881230224〔47,863 字〕と Epic #4480 本文〔18,165 字〕の読み戻し）、case-ready 再入（Issue 本文の長行の確認）
- **検知方法**: 読み戻した本文の識別子（GitHub 上の本文そのものの SHA-256 の先頭 12 桁）が、期待の本文から同じ方法で計算した値と一致するかで判定した
- **根本原因**: ツールの出力上限（read の行の切り詰め、grep の省略、Custom Tool 応答の折りたたみ）。仕様の動作であり不具合ではない
- **自律対応内容**: (1) 折りたたまれた Custom Tool の読み取り応答に付く識別子は本文の SHA-256 の先頭 12 桁であり、保存済みの副本から同じ値を計算して byte 一致を確認できる。(2) 今回の `comment_list` は折りたたみなしの全文（約 167k bytes）を返し、出力が tool-output 配下のファイルに保存されたため、その JSON を解析して各コメントの本文の識別子を計算した。(3) `gh api` の `--jq .body` の出力をファイルへ保存し、jq が付ける末尾改行を除いた本文の識別子で照合した（期待ファイルは末尾改行ありのまま、読み戻しは末尾の 1 改行を除いて比べる）。(4) 本文の内容の確認は、JSON 文字列リテラルの形にして 3,600 字ごとに分割表示した（1 回の表示につき 2 chunk まで。bash 出力の 10,000 字の上限に対比）。(5) 差分は行単位の整列比較で示し、割れた行は連結してから比べた
- **ユーザー確認有無**: なし
- **REQ・Decision・Design影響**: なし
- **横展開観点**: 17,000 字を超える本文の書き込みと読み戻し全般（Issue / PR 本文、記録コメント）。書き込み後の読み戻し照合は省略しない
- **再発条件**: 2,000 字を超える行を含む本文を read / grep / glob だけで確認しようとするとき。Custom Tool の読み取り応答が折りたたまれるとき
- **予防策候補**: なし
- **想定反映先**: なし
- **関連**: learning の `2026-12-21-case-close-4483-gh-api-blocked-by-write-guard`（read の 2,000 字の切り詰め）、`2026-12-06-long-issue-body-reemission-chunked-read-single-emission`、`2026-12-21-case-close-4480-long-body-write-transcription-slips-redisplay-before-write`
- **タグ**: `#readback` `#sha256` `#long-body` `#json-string-literal`

---
