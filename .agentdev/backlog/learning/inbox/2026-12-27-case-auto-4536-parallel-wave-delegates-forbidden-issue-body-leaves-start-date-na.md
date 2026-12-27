---
id: 2026-12-27-case-auto-4536-parallel-wave-delegates-forbidden-issue-body-leaves-start-date-na
created_at: 2026-12-27T17:40:00+09:00
source: case-auto capture (Epic #4536 / RU-0358 の case-auto stage 3 の取りまとめでの観測から)
status: inbox
---

## 2026-12-27: 並列 Wave で実行担当に Issue 本文書込みを禁止すると子 Issue の開始日時が N/A のまま close まで残る

- **問題事象**: Epic #4536 の Wave 1 (3 子を並列委譲) で、実行担当サブエージェントに Issue 本文の書込みを禁止した (並列書込み競合回避のため) 結果、子 Issue #4538・#4540 の進行状況の開始日時が N/A のまま case-close (QG-4 合格→merge→close) を完了した。#4539 の case-close 担当は PR 本文に L2 開始時刻の記載が無いため、ブランチ初回コミットの author date (16:04:42) を開始日時の根拠として採用した (実行担当が取りまとめ側へ報告した着手時刻は 16:01:02)。取りまとめ側は close 後に #4538・#4540 へ実行担当の報告時刻 (PR 本文/checkpoint の L2 開始時刻) を補記したが、3 子で根拠の時刻源が揃った状態にはならなかった。
- **発生局面**: case-auto stage 3 (case-run 並列委譲 → case-close 直列) の取りまとめ。
- **検知方法**: close 済み子 Issue の本文を読み戻した際に 開始日時 N/A を確認。
- **根本原因**: Issue テンプレートは「開始日時: N/A (case-run での初回実装・検証着手時に設定)」とするが、並列 Wave で誰がいつ設定するかを取りまとめ側が割り当てていなかった。実行担当の構造化 result にある L2 開始時刻は PR 本文に必ずしも記載されず、close 担当が参照できる根拠が揺れる。
- **自律対応内容**: 取りまとめ側が close 後に実行担当の報告時刻で補記 (読み戻し sha 照合)。Wave 2 (#4541) では close 担当に開始日時の記録を指示。
- **ユーザー確認有無**: なし
- **REQ・Decision・Design影響**: なし
- **横展開観点**: 並列 Wave では 開始日時 の設定者を取りまとめ側 (委譲結果受領時) に固定するか、実行担当の PR 本文への L2 開始時刻の記載を必須欄にする。子 Issue の進行状況 (開始日時・終了日時) は Epic の完了条件の照合対象になるため、close 前に揃える。
- **再発条件**: 複数子 Issue を並列委譲し、実行担当に Issue 本文書込みを禁止した場合。
- **予防策候補**: case-run の実行担当委譲契約で「PR 本文 補足記録への L2 開始/終了時刻 (JST) の記載を必須」にする。または case-auto の並列 Wave で取りまとめ側が委譲結果受領後に子 Issue の開始日時を設定する手順を設ける。
- **想定反映先**: `agentdev-workflow-case-run` skill (実行担当委譲契約)、`agentdev-workflow-case-auto` skill (Wave 並列実行の取りまとめ)
- **関連**: intake item `2026-12-25-case-close-4508-child-start-date-left-na-after-close` (intake inbox。同現象〔子 Issue の開始日時が close 後も N/A〕の intake item。本項は並列 Wave での発生原因と予防策を担う)、Issue #4538、#4539、#4540、Epic #4536、Issue #4539 の完了記録コメント 8115760271
- **タグ**: `#case-auto` `#case-run` `#Issue記録` `#並列Wave`

---
