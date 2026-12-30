---
id: 2026-12-31-case-run-4635-ir-079-traceability-sidecar-unregistered
created_at: 2026-12-31T02:15:00+09:00
source: case-run capture (Issue #4635〔Epic #4629 / RU-0366〕の QG-4 独立検証で、新規配布物 ir-079.ts が traceability sidecar に登録されず `check --req REQ-010-073` の missing-implementation 1 件として残ったことから。Epic 横断完了条件「traceability sidecar 不改変」の範囲外のため本 Case では修正していない)
status: unreviewed
---

# 新規 integrity rule 実装（ir-079.ts）が traceability sidecar に登録されず REQ-010-073 の missing-implementation 1 件として残る

- **課題**: Issue #4635 で integrity rule IR-079 の実装 `src/common/skills/repo-agentdev-integrity/scripts/src/rules/ir-079.ts`（rules 23→24、cli OK 25/NG 0）が追加されたが、traceability sidecar には実装行が登録されないままである。`check --req REQ-010-073` は missing-implementation 1 件を返す（全体 baseline 36 に元々含まれ、増分なし）。Epic #4629 の横断完了条件は「traceability sidecar 不改変」を要求するため、本 Case 内では修正できない構造的な未達である。
- **実証根拠**: QG-4 独立検証（読取専用サブエージェント）の `check --req REQ-010-073` 実行結果と、merge 後 main での traceability 全体 baseline 一致（missing-implementation 36 / missing-verification 27 / missing-design 0）。PR #4640 本文の検証差分。
- **検知方法**: case-run の QG-4 独立検証で、対象 REQ 行を `check --req` に渡して実装・検証の両側が揃うかを確認する手順。
- **根本原因**: Design の operation_unit が「rule 実装の追加」と「sidecar への実装登録」を別単位に分割し、Epic 側で sidecar 不改変を横断条件に置いたため、実装追加単独では traceability が閉じない。新規配布物を追加する単位には、その実装を sidecarへ登録する義務を同単位に含めるか、Epic 横断側で「新規実装の sidecar 登録」を完了条件に含める必要がある。
- **自律対応内容**: QG-4 判定に「既知ギャップ・増分なし」と記録し merge を進めた（Epic 条件との整合）。sidecar の変更は行っていない。本 item で後続修正を要請する。
- **ユーザー確認有無**: なし（orchestrator の運用判断。Epic 完了条件どおりの範囲遵守）。
- **REQ・Decision・Design影響**: あり（REQ-010-073 の実装登録。traceability sidecar の 1 行追加で missing-implementation が 36→35 になる見込み。Design 変更不要）。
- **横展開観点**: 新規配布物（rule・script・skill）を追加する Issue では、完了条件に「traceability sidecar への実装登録」を含めるか、Epic 側で sidecar 登録専用の単位を用意する。「sidecar 不改変」を横断条件にする場合は、新規実装を追加する単位を同一 Epic に含めない。
- **再発条件**: 新規実装を追加する Issue が、sidecar 不改変の Epic に含まれるとき。
- **予防策候補**: case-ready の Epic 構成時に「新規配布物を追加する unit」と「sidecar 不改変」の併存を検出する precheck、または IR 実装 unit の定義テンプレートへ sidecar 登録を標準手段として明記。
- **想定反映先**: traceability sidecar（REQ-010-073 の implementation 行へ ir-079.ts 登録）。判断は backlog-auto 経路で行う。
- **関連**: Issue #4635、PR #4640、Epic #4629、intake `2026-12-31-case-ready-ru0366-zero-pollution-vs-rule-metadata-tension`
- **タグ**: `#traceability` `#integrity-rule` `#case-run` `#sidecar`
