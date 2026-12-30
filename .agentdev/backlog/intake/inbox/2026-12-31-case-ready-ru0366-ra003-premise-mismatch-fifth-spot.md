---
id: 2026-12-31-case-ready-ru0366-ra003-premise-mismatch-fifth-spot
created_at: 2026-12-31T00:30:00+09:00
source: case-ready capture (Root Case #4629〔RU-0366〕の QG-2 独立検証で実観測した前提不整合。本 Case 内で Issue 本文は両分岐対応へ修正済みであり、機構の恒久修正の処理は backlog-auto に委ねる)
status: unreviewed
---

# RA-003 前提の不整合 — SKILL.md:68 使用例は旧呼称を含まない（draft 5 箇所想定、実 4 箇所）

- **課題**: RU-0366 の draft AG-004〔RA-003〕は agentdev-artifact-validation SKILL.md の「検証契約一覧と使用例」の修正を 5 箇所想定したが、現行 main 実測では旧呼称「README エントリ存在」「README entry 存在」は 4 箇所のみ（SKILL.md:54・scripts/README.md:20・definition-revision.md:28・capability-connections.md:9）。SKILL.md:68 の使用例（`echo '{"id":"REQ-{NNNN}","files":["docs/requirements/INDEX.md"]}' | bun … check-entry-existence.ts`）は旧呼称を含まない。第 5 箇所の目標状態が未定義だった。
- **実証根拠**: 現行 main での grep 実測（QG-2 独立検証 round 1 finding 6）と check-entry-existence.ts:5-12・:83-111 の入力契約読取（stdin JSON { id, files } または argv〔id、インデックスファイルパス群〕でインデックスファイル本文への ID 出現を確認する契約）。
- **検知方法**: 合意済み義務の箇所数を現行成果物に対して実測する QG-2 観点 9〔投影完全性〕の確認。
- **根本原因**: req-define の draft が「SKILL.md の検証契約一覧と使用例」を 2 箇所の修正前提で集計したが、使用例の現状を本文読取で確認していなかった。
- **自律対応内容**: child-2 #4633 の実現方針を「旧呼称 4 箇所を機械置換。SKILL.md:68 使用例は check-entry-existence.ts の現行入力契約に一致しない場合に限り契約整合の更新対象。使用例が既に一致する場合は変更せず Findings へ記録」へ修正し、完了条件 1 に両分岐の検証手段を追記済み。
- **ユーザー確認有無**: なし（orchestrator 処置決定に基づく検証手段の機械的修正のみ。分岐の確定は case-run の実行担当が行う）
- **REQ・Decision・Design影響**: なし（義務・受入基準〔TS-004 pass_criteria: 旧呼称 0 件・委譲記述残存〕は不変）
- **横展開観点**: 箇所数を前提とする義務は、確定済み成果物への実測（grep 件数）を伴って確定すべき。使用例等「呼称以外の要素」は契約整合の条件付き対象として記載し、実測結果で分岐する完了条件を持たせる。
- **再発条件**: req-define が Design 適用箇所をファイル名のみで計数し、行レベルの本文確認を省略する場合。
- **予防策候補**: req-define の artifact_actions 組立時に target_area・箇所数の本文実測を前置する手順の検討。
- **想定反映先**: req-define Design（合意箇所数の確定契約）または agentdev-workflow-req-define references。
- **関連**: src/common/skills/agentdev-artifact-validation/SKILL.md、src/common/skills/agentdev-artifact-validation/scripts/src/check-entry-existence.ts、child Issue #4633、Root Case #4629、.agentdev/tmp/case-ready-4629/qg2-independent-verification.md。
- **タグ**: `#ra003` `#premise-mismatch` `#case-ready`
