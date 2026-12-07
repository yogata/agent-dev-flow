---
id: 2026-12-07-missing-implementation-verification-count-semantics-ts007-ts010
created_at: 2026-12-07T21:50:00+09:00
source: case-close capture (PR #4386 の Findings/learning。Root Case #4383)
status: unreviewed
---

# traceability check の missing-implementation / missing-verification 件数は TS-007 (基準 HEAD 比較) と TS-010 (指定行欠落確認) で意味が異なる

- **問題事象**: 全行の traceability check の missing-implementation / missing-verification 件数は、基準 HEAD 比較 (TS-007) と 16 行の欠落 0 件要求 (TS-010) で意味が異なる。commit `bfd23e8ca` の元になったツリーでの測定では TS-007 (基準 HEAD (main) と比較) で missing-implementation 48 行 → 43 行・missing-verification 81 行 → 68 行 (ADDED 0 行。REMOVED は RA-015・RA-013 の合意処分どおり)、TS-010 で指定 16 行の欠落 0 件 (summary pass 12 / fail 0) だった
- **発生局面**: 検証（case-run の TS-007・TS-010 traceability 整合確認）
- **検知方法**: PR 本文の記載範囲では未記録
- **根本原因**: TS-007 は基準 HEAD (main) との行集合増減比較であり、TS-010 は基準時点の欠落 18 件に対応する指定 16 行の欠落有無の確認であるため、同じ missing-* 件数でも比較の意味が異なる
- **自律対応内容**: 単位実行時に両方の値と行集合を記録して親の判定に渡した (TS-007 で missing-implementation 43 行・missing-verification 68 行・ADDED 0 行と REMOVED の内訳を記録、TS-010 で summary pass 12 / fail 0 と completenessScope = 指定 16 行との集合一致を記録)
- **ユーザー確認有無**: なし
- **Decision/REQ/spec影響**: なし
- **横展開観点**: traceability check の missing-* 件数を報告する際は、基準比較 (行集合増減) と指定行欠落確認のどちらの意味の値かを区別する
- **再発条件**: missing-implementation / missing-verification の件数を検査の意味を区別せず単一の指標として扱う場合
- **予防策候補**: 単位実行時は両方の値と行集合を記録して親の判定に渡す
- **想定反映先**: PR 本文の記載範囲では未記録
- **関連**: PR #4386、Issue #4383、TS-007、TS-010、`src/common/skills/agentdev-traceability/scripts/src/check.ts`、`units/V-E-TS007-011/ts007-all`、`units/V-E-TS007-011/ts010-16rows`
- **タグ**: `#traceability` `#ts007` `#ts010` `#metrics-semantics`
