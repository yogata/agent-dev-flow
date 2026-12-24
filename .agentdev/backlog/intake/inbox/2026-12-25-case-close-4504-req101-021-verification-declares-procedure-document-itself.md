---
id: 2026-12-25-case-close-4504-req101-021-verification-declares-procedure-document-itself
created_at: 2026-12-25T02:52:03+09:00
source: case-close capture (Issue #4504〔Epic #4500 Wave 2〕の case-close。PR #4507 本文の Findings / Capture候補 の intake から回収。既存の同問題系 entry への REQ-101-021 インスタンスの追加)
status: unreviewed
---

# REQ-101-021 の verification 宣言が手順文書自身で恒常的な検証手段を持たない

- **課題**: 配布手順の突合系（TS 群・記録規律系）の verification 対応は手順文書自身へ付ける既存規律（REQ-134-007・REQ-134-009 と同型）では、手順が退行しても落ちる自動検査が存在しない。本 PR の REQ-101-021 も同様に手順文書への対応宣言となった（自動退行検出は無い既存構造の維持）。同問題系の既存 entry が列挙した REQ 行（REQ-118-010、REQ-018-008、REQ-007-015、REQ-118-011、REQ-134-009）に REQ-101-021 が加わる。
- **期待する処分**: 自己参照の verification 宣言に対する退行検出の要否判断と機械検査の新設候補。同問題系 REQ 行の統合判断（既存 2 entry と本 item の REQ-101-021 を含む）は intake pipeline の判断対象であり、本 item は現状の列挙のみを行う。
- **出典**: PR #4507 本文 `## Findings / Capture候補` の intake（実行担当記載）。traceability/agentdev-workflow-templates.yaml の REQ-101-021 verification 宣言、record-comments-and-criteria.md。
- **実証根拠**: トレーサビリティ検査（pass 12 / fail 0・findings 0）が行単位の構造のみを検証する実測（PR #4507、機械工程の traceability-check gate で live 実行）。既存 entry: 2026-12-24-case-close-4502-self-referential-verification-declarations-no-durable-check、2026-12-25-case-close-4503-req134-009-verification-declares-procedure-document-itself。
