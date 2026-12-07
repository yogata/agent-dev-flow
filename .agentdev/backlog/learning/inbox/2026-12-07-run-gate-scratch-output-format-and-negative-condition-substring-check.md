---
id: 2026-12-07-run-gate-scratch-output-format-and-negative-condition-substring-check
created_at: 2026-12-07T21:50:00+09:00
source: case-close capture (PR #4386 の Findings/learning。Root Case #4383)
status: unreviewed
---

# run-gate の scratch 出力形式は版ごとに異なるためフォルダを実確認してから参照し、否定条件は不在形の部分文字列直接照合で検査する

- **問題事象**: 本版 run-gate の scratch 出力は `<label>/meta.json` + `stdout.log` / `stderr.log` であり、旧実行の `stdout.txt`・連番フォルダとは形式が異なる。過去証拠のパスやキー名を前提に参照すると誤る。否定条件の検査 (空括弧の不在など) は「不在を見たい形そのもの」を部分文字列で直接照合する必要がある
- **発生局面**: 検証（case-run #2 の run-gate 証拠参照と TS-009 否定条件検査）
- **検知方法**: PR 本文の記載範囲では未記録
- **根本原因**: PR 本文の記載範囲では未記録
- **自律対応内容**: 過去証拠のパスやキー名を前提にせずフォルダを実確認してから参照した。否定条件の検査は「不在を見たい形そのもの」を部分文字列で直接照合した (TS-009 で `git grep -n -F "REQ-053-001/006"` の出力 0 行、L13 に空括弧ペアなしを確認)
- **ユーザー確認有無**: なし
- **Decision/REQ/spec影響**: なし
- **横展開観点**: run-gate 系の証拠参照は実行版ごとの出力形式 (本版は `<label>/meta.json` + `stdout.log` / `stderr.log`) を前提にせず実確認してから行い、否定条件は不在形の部分文字列直接照合で検査する
- **再発条件**: 旧実行の証拠形式 (`stdout.txt`・連番フォルダ) を前提に本版の証拠を参照する場合。否定条件 (不在確認) を間接指標で判定する場合
- **予防策候補**: 証拠のパスやキー名はフォルダを実確認してから参照する。否定条件の検査は「不在を見たい形そのもの」を部分文字列で直接照合する
- **想定反映先**: PR 本文の記載範囲では未記録
- **関連**: PR #4386、Issue #4383、TS-009、`units/V-E-TS007-011/ts009-gate-levels`
- **タグ**: `#run-gate` `#evidence` `#negative-check`
