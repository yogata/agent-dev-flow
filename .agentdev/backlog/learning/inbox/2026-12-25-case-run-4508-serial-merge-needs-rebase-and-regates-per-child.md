---
id: 2026-12-25-case-run-4508-serial-merge-needs-rebase-and-regates-per-child
created_at: 2026-12-25T20:25:00+09:00
source: case-run capture (Root Case #4508〔RU-0355〕の Wave 1 の子 4 件の case-close を直列に実行した際に親が観測)
status: inbox
---

## 2026-12-25: Wave 内の子 PR を直列に統合するときは、2 件目以降の子は rebase と push 前検証の再実行を要し、子 1 件の case-close に約 45〜55 分を要する

- **問題事象**: 同じ Wave の子 4 件の PR を main へ直列に squash merge したところ、先頭の子 (#4511) は分岐時点の main のまま merge できたが、2 件目以降の子 (#4512、#4513、#4510) は QG-4 の「merge 直前 HEAD 実施」により、最終検証の前に origin/main の取り込み（Level 1 の rebase と `--force-with-lease` による push）が必要になった。rebase 後は pre-push フック（全量整合性チェックと integrity suite）と機械工程 pre-merge（3 cwd 分割の full suite を含む）を新 HEAD で再実行するため、子 1 件の case-close に 45〜55 分を要した（子 Issue #4512: 18:26 〜 19:21、子 Issue #4513: 19:24 〜 20:10、子 Issue #4510: 20:12 〜 21:02、2026-12-25 JST）。4 件の変更ファイルの交差は 0 件で、いずれの rebase にもコンフリクトは発生しなかった。
- **発生局面**: case-auto 工程 4（Wave 内の子の case-close の直列実行）。
- **検知方法**: 各子の case-close 報告の実行記録（rebase の有無、push と pre-push フックの結果、機械工程の実行時刻）。
- **根本原因**: 「merge 直前 HEAD 実施」の規則は、直列統合では直前の子の統合のたびに後続の子の検証を無効化する。重い検証の並行抑制により再実行は直列になる。
- **自律対応内容**: 規則どおり、子ごとに rebase、差分同一性の確認、新 HEAD での最終 gate を実施した。独立検証（Phase V）は統合前の旧 HEAD で 4 件並行に実施済みであり、rebase 後は差分同一性の確認結果を記録して新 HEAD の最終 gate を判定根拠とした。
- **ユーザー確認有無**: なし
- **REQ・Decision・Design影響**: なし
- **横展開観点**: Wave の子数が N の直列統合では、N-1 件について rebase と重い検証の再実行が発生する。独立検証や変更ファイルの交差確認は統合前に並行で済ませ、直列区間は rebase と最終 gate に限定すると所要時間を抑えられる。子の完了報告には rebase の要否と所要時間を記録すると見積もりに使える。
- **再発条件**: 同じ Wave の子 PR を 2 件以上直列に main へ統合するとき。
- **予防策候補**: なし（規則どおりの運用。見積もりの参考として登録）
- **想定反映先**: 該当なし（必要なら `agentdev-workflow-case-close` の references/epic-wave-close.md の所要時間の目安）
- **関連**: Root Case #4508、子 Issue #4510、#4511、#4512、#4513
- **タグ**: `#case-close` `#Epic` `#QG-4`

---
