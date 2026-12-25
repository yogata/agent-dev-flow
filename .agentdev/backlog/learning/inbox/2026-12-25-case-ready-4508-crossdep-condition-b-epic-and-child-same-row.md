---
id: 2026-12-25-case-ready-4508-crossdep-condition-b-epic-and-child-same-row
created_at: 2026-12-25T14:40:00+09:00
source: case-ready capture (Root Case #4508〔RU-0355〕の case-ready。STEP-6 の横断依存検査で条件 (b) の報告を親判断で解決した際の観測)
status: inbox
---

## 2026-12-25: 横断依存検査の条件 (b) で Epic と配下子 Issue が同一行で検出されたときは登録責務の割り当てで解決する

- **問題事象**: case-ready の横断依存検査で、Epic #4508 と子 Issue #4510 が同じ新規要件行 REQ-060-008 を対象とし、その行がトレーサビリティ sidecar に未登録のため、条件 (b) の重複需要として 2 Case で報告された。独立した Case 間の重複ではなく、Epic の対象要件行に配下子の行が含まれる構成に起因する。実装側の対処（対応宣言の作成）は子 Issue #4510 の完了条件に割り当て済みだった。
- **発生局面**: case-ready の STEP-6（横断依存検査）
- **検知方法**: エンジンの報告 JSON の `condition_b[].demand_cases` を読み、`case_ref` が Epic 本体とその配下子であること、`unregistered_rows` が同一行であることを確認した。
- **根本原因**: エンジンは条件 (a) の同一パス重複についてだけ同一 Epic 配下を `wave_internal_delegated_paths` へ委譲し、条件 (b) の対象行の重複需要には同一 Epic 配下の区別がない。新規要件行は case-ready 時点で sidecar に未登録であるのが通例のため、新規要件行を持つ Epic では常態的に報告される。
- **自律対応内容**: 警告はゲート遷移に影響しない旨に従い、3 選択肢のうち「既存 Case への登録責務の割り当て」を選び、割り当て先が子 Issue #4510 の完了条件と Epic #4508 の完了条件に明記済みであることを確認したうえで、QG-2 判定の記録に警告の提示と解決内容を残す。HITL には上げなかった。構造的な側面は intake item（2026-12-25-case-ready-4508-crossdep-condition-b-counts-epic-and-own-children）として分離した。
- **ユーザー確認有無**: なし
- **REQ・Decision・Design影響**: なし（既存の手順「警告時の挙動」の範囲内で解決）
- **横展開観点**: Epic 構成の case-ready では、条件 (b) の `demand_cases` をまず Epic 本体と配下子に分けて読み、独立 Case 間の重複だけを実質的な警告として扱う。同じ行が親子で出るだけなら、登録責務が子 Issue の完了条件に割り当て済みかを確認して終わる。
- **再発条件**: 新規要件行を持ち、その行の対応宣言を作成する完了条件を子 Issue が持つ Epic を case-ready で扱うとき。
- **予防策候補**: case-ready の横断依存検査手順に、同一 Epic 配下の重複需要は登録責務の割り当てで解決する旨の読み方を明記する。
- **想定反映先**: `agentdev-workflow-case-ready` の references/readiness-and-cleanup.md（STEP-6 横断依存検査）
- **関連**: Root Case #4508、子 Issue #4510、intake item 2026-12-25-case-ready-4508-crossdep-condition-b-counts-epic-and-own-children
- **タグ**: `#case-ready` `#横断依存検査` `#Epic`

---
