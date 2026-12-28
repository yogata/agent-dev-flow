---
id: 2026-12-29-case-close-4575-pre-existing-policy-optional-zero-coverage-rows
created_at: 2026-12-29T08:36:00+09:00
source: case-close capture (Root Case #4575〔RU-0362〕の case-run の統括が Phase A の独立 QG-4 検証で観測し、case-close が最終 main で再確認。RU-0362 の編集対象行ではない既存状態の記録)
status: unreviewed
---

# 既存の policy.optional 登録行のうち対応 0 件の行: design 軸は REQ-048-005・007・016 と REQ-009-044、verification 軸は REQ-034-024 と REQ-004-065・076（RU-0362 の編集対象行ではない）

- **課題**: RU-0362 の Wave 1 の独立 QG-4 検証（V1・V2）と最終 case-close の coverage 実測で、traceability/policy.yaml の optional 登録行のうち対応宣言が 0 件の行が観測された。design 軸: REQ-048-005・REQ-048-007・REQ-048-016（design 0。policy.yaml 2476・2480・2498 行が verification 軸の登録）、REQ-009-044（design 0・implementation 2。policy.yaml 2093 行が design 軸 optional、433 行が verification 軸 optional）。verification 軸: REQ-034-024（verification 0。724 行）、REQ-004-065・REQ-004-076（verification 0。210・212 行）。いずれも RU-0362 の 38 編集の対象行（REQ-034-024 は AG-002 の対象行だが verification 軸は編集の対象外）ではなく、Epic #4536 / Issue #4541 の corpus completeness 棚卸し (AG-004) による行ごと再評価で任意維持と登録された既存状態である。check は optional 行を missing 系に計上しないため check の fail には現れない（corpus 診断としては coverage の実測でのみ観測できる）。
- **期待する処分**: これらの行が「恒続的な検証手段・対応の宣言を持たない」（policy.yaml 記録規約 5 行）という登録根拠のままか、宣言を追加できる状態に変わっているかを backlog-review で再評価する。REQ-009-044 は RU-0362 の AG-007 で安定契約（公開入口）として維持された行であり、Design（docs/designs/local/install-script-usability.md）が当該行の文言を引用するため covers 宣言の追加可能性がある。処置は backlog-auto の判断に委ねる。
- **出典**: case-run 統括の記録（`.agentdev/tmp/4575/close/final-state.json` followUpObservations、case-close 後に削除。Issue #4575 の case-close 完了記録コメントに転記）。traceability/policy.yaml の design 軸（1517 行〜）と verification 軸（14 行〜）。
- **実証根拠**: 最終 main a8acd2c57 で coverage を実行: REQ-009-044 は design 0 / implementation 2 / verification 0（case-close 2026-12-29 08:30 JST 頃、再確認）。ほかの行は Phase A の V1・V2 の qg4-{N}.json の unmetKnown 記録（REQ-048-005・007・016 design 0、REQ-034-024 verification 0、REQ-004-065・076 verification 0）。`git diff --name-only fcc3246b4..main -- traceability/policy.yaml` は空。
