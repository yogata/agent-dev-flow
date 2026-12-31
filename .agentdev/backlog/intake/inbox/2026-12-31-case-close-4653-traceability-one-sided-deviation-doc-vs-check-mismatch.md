---
id: 2026-12-31-case-close-4653-traceability-one-sided-deviation-doc-vs-check-mismatch
created_at: 2026-12-31T22:52:00+09:00
source: case-close capture (Root Case #4653 の作業 PR #4655 本文「Findings / Capture候補」の intake 候補から。DEL-4653-1 の停止〔Issue コメント 8253838533〕で duplicate-inconsistencies が交差なしの片側逸脱を検出した実観測に由来。文書と実装の該当箇所は case-close が main 6dc5936c4 で読み合わせて確認した)
status: unreviewed
---

# agentdev-traceability の references は「片側逸脱は duplicate-inconsistencies の検出対象外」と記述するが、check.ts の detectDuplicateInconsistencies は交差なしの片側逸脱を含む情報源間の集合不一致を検出する

- **課題**: `agentdev-traceability` の `references/policy-and-update-procedures.md`「inline 宣言と sidecar の集合一致の適用前確認」節は「片側逸脱（一方の宣言のみに存在する論理関係）は重複（双方に存在する整合しない関係）とは区別され、`duplicate-inconsistencies` の検出対象外であるため、本手順がその適用前検出を担う」と記述する。一方、`scripts/lib/check.ts` の `detectDuplicateInconsistencies` は同一論理関係（artifact パス × role）を複数情報源が保持する場合、情報源ごとの要件行 ID 集合がすべて和集合と同じサイズでなければ検出する。2 情報源の集合が交差しない片側逸脱でも両方のサイズは和集合と一致しないため検出対象になる。文書の記述は実装の検出範囲と食い違っている。
- **実証根拠**: main 6dc5936c4 の `src/common/skills/agentdev-traceability/references/policy-and-update-procedures.md` 73 行目（検出対象外の記述）と `src/common/skills/agentdev-traceability/scripts/lib/check.ts` 332〜371 行目（artifact × role を鍵に情報源ごとの reqIds 集合を組み、`sets.every((s) => s.size === union.size)` でなければ findings を返す実装）。実観測: Issue #4653 の DEL-4653-1 停止（Issue コメント 8253838533）で、`docs/requirements/REQ-003.md` × implementation の inline 側 {REQ-003-029} と sidecar `traceability/japanese-terminology-correction.yaml` 側 {REQ-094-001, REQ-094-003, REQ-094-010, REQ-094-011} が交差しない片側逸脱でありながら duplicate-inconsistencies 1 findings として検出された
- **検知方法**: case-run の停止報告（完了条件 [13] の 9 検査 findings 0 件が不成立）と、PR 本文「Findings / Capture候補」の記録。case-close が文書と実装の該当箇所を読み合わせて確認した
- **根本原因**: 実装は情報源ごとの要件行 ID 集合の完全一致を要求し、交差の有無を問わず不一致を検出する。references の手順説明は check の検出対象を「重複（双方に存在する整合しない関係）」に限定して記述している。references と実装の検出条件を突合せる試験や相互参照がない
- **自律対応内容**: 本 Case では監督決定（Issue コメント 8254050174）により sidecar の REQ-003.md ブロックを撤去して inline へ移行し、check を 0 件へ解消した。文書と実装のどちらを正とするかは本 Case の対象外のため修正していない
- **ユーザー確認有無**: なし（食い違い自体の解消方向は本 Case では判断していない。停止の解消は監督決定による）
- **REQ・Decision・Design影響**: あり（checker 実行契約 Design と agentdev-traceability references の整合。解消方向が「文書を実装に合わせる」なら references と Design の文言修正、「実装を文書に合わせる」なら check.ts の検出条件変更と試験更新。判断は backlog-review で行う）
- **横展開観点**: 参照文書が checker の検出範囲を自然言語で要約している箇所は、実装の判定条件（集合比較・しきい値・除外）と突合せる。検出条件が「重複」と「不一致」のどちらを意味するかは実装の比較式で確定する
- **再発条件**: inline 宣言と sidecar 宣言が同一 artifact × role に交差なく併存するとき（片側だけに追加・残存したとき）。references の記述を信頼して「check では検出されない」と判断して適用を進めた場合に停止として顕在化する
- **予防策候補**: references の記述を実装の検出条件（情報源間の要件行 ID 集合の完全一致）に合わせて改める。適用前確認手順は「機械検出前の予防」として維持した上で、検出範囲の記述を「重複」から「集合不一致」へ訂正し、片側逸脱も check が検出することを明記する
- **想定反映先**: `agentdev-traceability` の `references/policy-and-update-procedures.md`（73 行目の検出対象の記述）、または `scripts/lib/check.ts` の `detectDuplicateInconsistencies`。判断は backlog-auto 経路で行う
- **関連**: Issue #4653、PR #4655、Issue コメント 8253838533（停止）、8254050174（判断変更）、learning inbox `2026-12-31-case-close-4653-inline-declaration-addition-must-pair-with-sidecar-removal-in-definition`
- **タグ**: `#traceability` `#duplicate-inconsistencies` `#doc-implementation-mismatch` `#case-close`
