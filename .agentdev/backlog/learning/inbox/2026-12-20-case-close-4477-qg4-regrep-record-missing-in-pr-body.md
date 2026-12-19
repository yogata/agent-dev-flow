---
id: 2026-12-20-case-close-4477-qg4-regrep-record-missing-in-pr-body
created_at: 2026-12-20T07:15:35+09:00
source: case-close capture (Root Case #4474 Wave-2 #4477 の case-close、case-close の QG-4 判定と最終検証で検出)
status: unreviewed
---

## 2026-12-20: 機械横断是正を含む PR は PR 本文に再 grep 0 件の記載が要る

- **問題事象**: 機械横断是正（X-7: 4 skill の 15 箇所へ Design 名を補う、U10-V4-01: 5 skill の scripts/README.md 6 file の起動形の置換など）を含む PR #4479 の本文に、QG-4 観点 7 が完了条件とする「再 grep 結果（0 件）」の記載がなかった。文言固定（F5）の grep 記録はあったが、是正前の文言の残存 0 件を確認する記録はなかった。baseline: 2026-12-20、PR #4479 本文（HEAD 5d4d29e92）
- **発生局面**: case-run の PR 本文作成（記録）と case-close の QG-4 判定
- **検知方法**: case-close の QG-4 観点別の照合で観点 7 の記載欠落を検出
- **根本原因**: 機械的置換の是正ごとに是正前文言の再 grep 0 件を PR 本文へ記録する規則が、case-run の記録手順に明示されていなかったこと
- **自律対応内容**: case-close が PR HEAD 5d4d29e92 で 13 検査の再 grep（残存 0 件・終了コード 0）を実行し、PR #4479 本文の検証差分へ 1 行追記してからマージした（証跡 `.agentdev/tmp/4477/close/run-gate/cc-regrep/`）
- **ユーザー確認有無**: なし
- **REQ・Decision・Design影響**: なし（QG-4 観点 7 の適用は緩めていない）
- **横展開観点**: 複数 directory の機械的置換を含む是正では、PR 本文の検証差分に是正前文言の再 grep 0 件の行が必須。case-close は観点 7 の記載の有無をマージ前に照合する
- **再発条件**: 機械的置換を含む是正で PR 本文に再 grep 行を書かない場合
- **予防策候補**: case-run の PR 本文記録規則と PR template の検証差分に再 grep 行を必須化する
- **想定反映先**: agentdev-workflow-case-run SKILL（記録の工程）、agentdev-workflow-templates の PR template、agentdev-quality-gates QG-4
- **関連**: intake: 2026-12-20-case-close-4477-case-run-pr-body-regrep-record-required.md
- **タグ**: `#QG-4` `#再grep` `#PR本文`

---
