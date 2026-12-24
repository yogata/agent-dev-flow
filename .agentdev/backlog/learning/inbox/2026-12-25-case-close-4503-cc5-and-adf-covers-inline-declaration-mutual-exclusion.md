---
id: 2026-12-25-case-close-4503-cc5-and-adf-covers-inline-declaration-mutual-exclusion
created_at: 2026-12-25T01:27:03+09:00
source: case-close capture (Issue #4503〔Epic #4500 Wave 1〕の case-close。PR #4506 本文の Findings / Capture候補 の learning から回収)
status: inbox
---

## 2026-12-25: 配布物ゼロ汚染の REQ-ID 0 件条件と ADF-COVERS inline 宣言は相互に排他的に観測される

- **問題事象**: REQ-134-008 の完了条件 5（src/common 配下の追加行への REQ-ID 検索で 0 件）と、verification 対応宣言の inline 宣言（ADF-COVERS 行）は相互に排他的に観測された。REQ-134-008 を local/tests 配下の既存 ADF-COVERS 行へ追加すると完了条件 5 の文字列検索に該当行が現れ、sidecar へ追加すると inline 宣言との同一論理関係の矛盾（duplicate-inconsistencies）が検出される
- **発生局面**: case-run のトレーサビリティ対応登録（REQ-134-008・REQ-134-009 の implementation/verification 対応）
- **検知方法**: トレーサビリティ check の duplicate-inconsistencies 6 件の検出（1 回目の実行）と、完了条件 5 の文字列検索の組み合わせ
- **根本原因**: 配布物ゼロ汚染の文字列検索と inline 宣言（ADF-COVERS 行の REQ-ID 記載）は同じ配布物本文を対象とするため、inline 宣言を残す配布物には sidecar 宣言との排他が生じる
- **自律対応内容**: 既存 inline 宣言のある artifact への verification 対応追加は、該当 REQ 行の verification が他の既存宣言で解消される場合には対応宣言を追加しない（coverage の充実度は advisory であり、check の解消は要件行単位）。REQ-134-009 の配布手順突合（TS-009・TS-010 系）の verification 対応は手順を含む配布参照文書へ付ける既存規律（REQ-134-007 と同型）を踏襲した
- **ユーザー確認有無**: なし
- **REQ・Decision・Design影響**: なし（既存規律の踏襲。配布物の変更に起因しない運用知見）
- **横展開観点**: verification 対応の追加位置を決めるとき、対象配布物本文への REQ-ID 記載を伴う inline 宣言（ADF-COVERS 行）の有無を先に確認する。inline 宣言と sidecar 宣言の重複は duplicate-inconsistencies として機械検出される
- **再発条件**: 完了条件に配布物本文の REQ-ID 0 件条件を含む Issue で、verification 対応を inline 宣言へ追加するとき
- **予防策候補**: verification 対応の追加位置の判断基準（inline 宣言の有無確認と、解消済み要件行への対応宣言追加の回避）をトレーサビリティ対応の手順に明記する
- **想定反映先**: `agentdev-traceability` スキル（対応宣言の手順）、`repo-agentdev-integrity`（duplicate-inconsistencies 検出の知識）。実現先の選定は learning-promote の判断に委ねる
- **関連**: Issue #4503、PR #4506、既存 entry 2026-12-24-case-close-4502-empty-check-findings-proves-structure-only、intake item 2026-12-25-case-close-4503-cc5-scope-blocks-local-tests-verification-registration
- **タグ**: `#case-run` `#traceability` `#配布物ゼロ汚染` `#ADF-COVERS`

---
