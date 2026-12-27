---
id: 2026-12-27-case-run-4541-corpus-inventory-distinguish-declaration-existence-from-check-implementation
created_at: 2026-12-27T18:05:00+09:00
source: case-close capture (Issue #4541〔Epic #4536 / RU-0358 Wave 2〕の case-run (PR #4545) での観測から)
status: inbox
---

## 2026-12-27: corpus 欠落行の再評価では宣言実在 (scanCorpus) と検査実装実在 (IR relatedReqs・builtin-checks) を区別して確認する

- **問題事象**: corpus completeness の棚卸し (Issue #4541。基線 main bb7a6ef40 の missing-implementation 43 / missing-verification 68) で行ごと再評価する際、policy.yaml の記録規約「宣言が実在する行は登録しない」の「宣言」と、IR ルールの relatedReqs や builtin-checks の REQ 参照 (検査の実装実体) を混同すると、部分検査しか存在しない行を行全体の対応ありと誤計上し、optional 登録可否を誤る恐れがあった。
- **発生局面**: case-run (PR #4545) の行ごと再評価 (111 行単位)。
- **検知方法**: 欠落行の宣言実在を scanCorpus 解析コアの直接実行で実測 (manual・derived とも 0 件) し、検査実装の実在は IR ルール (rules/ir-*.ts) の relatedReqs フィールドと builtin-checks の REQ 参照から別途確認する手順を取り、両者を evidence として分けて記録した。
- **根本原因**: トレーサビリティの対応宣言 (ADF-COVERS / sidecar) と integrity チェッカーのルール実装は別の機構であり、前者が不在でも後者が実在する行 (宣言陳腐化) と、どちらも不在の行 (旧要件行 / 実欠落) が同じ missing finding に現れる。
- **自律対応内容**: 宣言実在 (scanCorpus) と検査実装実在 (IR relatedReqs・builtin-checks 参照) を別々に確認する手順で 111 行を区分し、検査実装が実在する行は optional 登録せず達成義務行 (RU-0371〜0376) へ、宣言も検査実装もない旧要件行 41 行のみ verification.optional へ登録した (68 → 27)。
- **ユーザー確認有無**: なし
- **REQ・Decision・Design影響**: なし
- **横展開観点**: coverage・欠落行の再評価では、宣言の有無と検査実装の有無を別の evidence として確認し、部分検査 (ir-001 等) を行全体の対応としない。optional 登録の判定は宣言不在のみを基準にし、検査実装が実在する行は宣言付与義務として残す。
- **再発条件**: policy optional 登録の可否を欠落行ごとに判定するときに、IR ルール等の検査実装を「宣言」と誤って数える場合。
- **予防策候補**: agentdev-traceability 運用文書の棚卸し手順に「宣言実在は scanCorpus で、検査実装実在は IR relatedReqs・builtin-checks 参照で確認する」ことを明記する。
- **想定反映先**: `agentdev-traceability` skill (references/policy-and-update-procedures.md)、`agentdev-quality-gates` skill (QG-4 の棚卸し評価)
- **関連**: PR #4545 (HEAD 056c6ce0e)、Issue #4541、Epic #4536 (AG-004)、traceability/policy.yaml の記録規約コメント
- **タグ**: `#case-run` `#traceability` `#棚卸し` `#policy`

---
