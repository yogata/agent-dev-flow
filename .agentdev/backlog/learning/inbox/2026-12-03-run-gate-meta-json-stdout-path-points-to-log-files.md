---
id: 2026-12-03-run-gate-meta-json-stdout-path-points-to-log-files
created_at: 2026-12-03T08:24:00+09:00
source: case-close capture (Epic #4333 / PR #4346 本文「Findings/ Capture候補」learning の回収。委譲 DEL-4333-C2)
status: unreviewed
---

# run-gate 退避 meta.json の stdoutPath / stderrPath は *.log ファイルを指す（stdout.txt ではない）

- **問題事象**: run-gate 退避ログ参照時、meta.json の `stdoutPath` / `stderrPath` が指すファイル名を stdout.txt と誤認すると実ファイルが存在しないため 0 バイトに見える。実際は `*.log` ファイルを指す
- **発生局面**: 検証（case-close の run-gate 退避ログ参照・PR #4346）
- **検知方法**: meta.json の実値確認（本件で実測）
- **根本原因**: 退避ファイル名の慣習（*.log）と参照時の推測（stdout.txt）の不一致
- **自律対応内容**: meta.json の実値を確認して正しい参照先（*.log）を特定した（2026-12-02・PR #4346）
- **ユーザー確認有無**: なし
- **Decision/REQ/spec影響**: なし
- **横展開観点**: run-gate 退避ログ参照時は meta.json の実値を確認する（拡張子を推測しない）
- **再発条件**: run-gate 退避ログを参照するとき
- **予防策候補**: 参照手順に「meta.json の stdoutPath / stderrPath 実値を確認」を明記する改善候補
- **想定反映先**: run-gate の退避ログ参照手順
- **関連**: Issue #4333、PR #4346
- **タグ**: `#run-gate` `#meta-json` `#ログ参照`
