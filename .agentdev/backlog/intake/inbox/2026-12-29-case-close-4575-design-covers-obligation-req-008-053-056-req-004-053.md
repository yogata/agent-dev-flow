---
id: 2026-12-29-case-close-4575-design-covers-obligation-req-008-053-056-req-004-053
created_at: 2026-12-29T08:36:00+09:00
source: case-close capture (Root Case #4575〔RU-0362〕Epic の最終 case-close。Issue 本文の「後払いされる対応作成義務」と完了条件 8 に保持された未達の引継ぎ)
status: unreviewed
---

# REQ-008-053〜056 と REQ-004-053 の design 対応 0 件（traceability/policy.yaml の design.optional 登録による既知の未達）。covers 宣言の作成義務が後払いされている

- **課題**: RU-0362 の Definition（AG-003・AG-009、設計PR #4576）は REQ-008-051・053・054・055・056 と REQ-004-053 から session 由来 RU の frontmatter スキーマ詳細と作業履歴を除去し、Design（docs/designs/responsibilities/artifact-contracts.md「RU アーティファクト契約（session由来RU）」、case-open 実行契約 REQ の該当行）への参照へ置き換えた。最終 main a8acd2c57 で agentdev-traceability の coverage を実行すると、REQ-008-053・054・055・056 と REQ-004-053 の 5 行は design 0 件・implementation 1 件・verification 0 件のままである。5 行は traceability/policy.yaml の design 軸 optional（1839 行・2021〜2027 行）に登録されており、check は missing-design を計上しないため完了阻止にはならないが、covers 宣言の追加は合意済み Definition にない Definition 変更のため RU-0362 では行われず、後払いの対応作成義務として Issue 本文（「後払いされる対応作成義務」「完了条件」8）に未達として記録されていた。同様の design 0 件は REQ-008-052・057 など近接行にも存在する（policy.yaml 2018〜2029 行）。
- **期待する処分**: 5 行（および同一の設計対応が存在すると判定できる近接行）への covers 宣言の追加を Definition 変更として要件化するか、design.optional 登録を維持したまま対応不要と確定するかを backlog-review で判断する。参照先の Design 節が既に全規定を所有する（子 #4578 の検証証拠 8164910617 が機械確認）ため、covers 宣言は Design 側の既存節への ADF-COVERS(design) 追加で済む可能性がある。policy.yaml の optional 登録の解除は REQ-021-028 に従い当該要件行の変更と同一の Definition 変更として扱う。処置は backlog-auto の判断に委ねる（RU-0362 の合意済み Definition を本 item で変更しない）。
- **出典**: Issue #4575 本文「後払いされる対応作成義務（未達。合格としては扱わない）」と「後続への引継ぎ事項」、子 Issue #4578・#4583 の検証証拠コメント（8164910617・8165388336）と完了記録コメント（8166352028・8166263581）、Issue #4575 の case-close 完了記録コメント。traceability/policy.yaml の design 軸（1517 行〜）。
- **実証根拠**: 最終 main a8acd2c57d0c32d532d95ee0f1c67bc8193d1b30 で `bun src/common/skills/agentdev-traceability/scripts/src/coverage.ts --root C:/Users/ogatay/work/agent-dev-flow --req <各行>` を実行し、REQ-008-053・054・055・056・REQ-004-053 の 5 行とも counts が decision 0 / design 0 / implementation 1 / verification 0 であることを確認（case-close 2026-12-29 08:30 JST 頃）。`git diff --name-only fcc3246b4..main -- traceability/policy.yaml docs/designs docs/decisions src` は空で、policy.yaml の design 軸 optional 登録と Design は要件定義時点から変更がない。作業 PR #4587 の差分に covers 宣言は含まれない。
