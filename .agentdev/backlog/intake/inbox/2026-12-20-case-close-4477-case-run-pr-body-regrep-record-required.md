---
id: 2026-12-20-case-close-4477-case-run-pr-body-regrep-record-required
created_at: 2026-12-20T07:15:35+09:00
source: case-close capture (Root Case #4474 Wave-2 #4477 の case-close、case-close の QG-4 判定と最終検証で検出)
status: unreviewed
---

# 機械横断是正を含む PR の PR 本文に再 grep 0 件の記載を必須化する候補（case-run の記録規則）

- **課題**: case-run が PR 本文へ検証記録をまとめる時点で、機械的置換による是正の是正前文言の再 grep 結果（0 件）を記載する規則がなく、QG-4 観点 7 の完了条件を case-close 側で補う形になった（Issue #4477・PR #4479 では case-close が再 grep を実行して PR 本文へ追記した）。
- **期待する処分**: case-run の PR 本文記録規則と PR template の検証差分に、機械横断是正がある場合の再 grep 行（対象・使用した grep・残存件数・証跡）を必須化する。
- **出典**: case-close の QG-4 判定（Issue #4477 の検証証拠の記録コメント）。
- **実証根拠**: baseline: 2026-12-20、PR #4479 本文（追記前）の検証差分に再 grep の行がなく、追記後の PR 本文の検証差分に case-close の行「機械横断是正の再 grep（…計 13 検査・PR HEAD 5d4d29e92）残存 0 件・終了コード 0」がある（証跡 `.agentdev/tmp/4477/close/run-gate/cc-regrep/`）。
