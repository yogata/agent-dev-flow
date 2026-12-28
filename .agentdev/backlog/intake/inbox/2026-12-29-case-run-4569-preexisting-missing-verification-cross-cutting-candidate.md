---
id: 2026-12-29-case-run-4569-preexisting-missing-verification-cross-cutting-candidate
created_at: 2026-12-29T01:45:00+09:00
source: case-run capture (Epic #4566〔RU-0361〕stage 3 の case-run #4569 の Findings。RU-0361 の範囲外の既存欠落の横断的な対処候補として記録。親の case-close が登録のみ)
status: unreviewed
---

# traceability check の missing-verification に計上され続ける既存欠落（REQ-001/010/011/019/034/044/050/094/103 系）の横断的な対処候補

- **課題**: RU-0361 の統合後（main 2368d26ea）の traceability check は missing-implementation 36 件・missing-verification 27 件を報告する。うち REQ-010-091 の missing-implementation は Epic #4566 の後払い義務として記録済みで、REQ-010-064 は兄弟 RU-0371 の対象である。残る missing-verification は REQ-001/010/011/019/034/044/050/094/103 系の、本 Case の変更前にから計上されている既存欠落であり、単一の Case の完了条件では扱えない横断的な未達として残る。
- **実証根拠**: main 2368d26ea の `bun src/common/skills/agentdev-traceability/scripts/src/check.ts --root .` の missing-verification の ID 一覧（`.agentdev/tmp/case-4569/run-gate/close-4569-traceability-main/stdout.log`。証跡は case-close の後片付けで削除されるため ID 一覧は Issue #4569 の完了記録コメントと PR #4573 本文を参照）。PR #4573 本文「## Findings/ Capture候補」の intake に起因。
- **期待する処置**: backlog-review で、既存の missing-verification を起因 REQ 群ごとに扱う単位（REQ ごとの verification 宣言の整備、policy.yaml の optional 登録の見直し、または REQ 行の縮小・廃止）へ分解できるかを検討する。AG-013 の missing-implementation の目安管理と同趣旨の横断的な対処候補として扱う。
- **出典**: PR #4573 本文、Epic #4566 本文の「後払いされる対応作成義務」節。
