---
id: 2026-12-25-case-close-4503-cc5-scope-blocks-local-tests-verification-registration
created_at: 2026-12-25T01:27:03+09:00
source: case-close capture (Issue #4503〔Epic #4500 Wave 1〕の case-close。PR #4506 本文の Findings / Capture候補 の intake から回収)
status: unreviewed
---

# 完了条件 5 の範囲が local/tests 配下の verification 登録を阻む

- **課題**: Issue #4503 完了条件 5 の範囲が src/common 全体（追加行への REQ-ID 検索 0 件）であるため、Local 側テスト（src/common/tools/agentdev-gh/local/tests 配下）を REQ-134-008 の verification に登録できない。ADF-COVERS 行へ REQ-ID を足すと完了条件 5 の文字列検索の反例に触れる。
- **期待する処分**: local/tests 配下の検証実体を verification 対応に登録する経路の候補（traceability/policy.yaml の optional 指定、宣言位置の代替等）。選択は intake pipeline の判断対象であり、本 item は制約の列挙のみを行う。
- **出典**: PR #4506 本文 `## Findings / Capture候補` の intake（取りまとめ（case-run）記載）。Issue #4503 完了条件 5、traceability sidecar の宣言位置の制約、src/common/tools/agentdev-gh/local/tests/。
- **実証根拠**: REQ-134-008 の verification 宣言を sidecar へ追加した際の duplicate-inconsistencies 6 件の検出と、既存所属への追加統合による解消の経路（PR #4506 本文のトレーサビリティ check の検証差分行）。
