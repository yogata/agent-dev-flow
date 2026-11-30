---
id: 2026-12-01-policy-yaml-derived-source-comment-enum-mismatches
created_at: 2026-12-01T03:28:00+09:00
source: case-close capture (Epic #4244 Wave-5 #4259/#4264 の case-close、PR #4292/#4293。Issue #4264 完了記録コメント 7287634563 所見 (2)、qg4-4264/00-verification-report.md 節 3 c)・節 7 所見 2-3)
status: unreviewed
---

# policy.yaml の 36 行の導出元コメントの列挙差 3 件 (REQ-012-053・REQ-012-055 は過少、REQ-012-061 は過剰列挙) と REQ-047(010) の配置表記の不正確さ

- **課題**: Issue #4264 で policy.yaml 検証軸任意登録に追加した 36 行の導出元試験のコメントに列挙差がある。(1) REQ-012-053: 実測に req-id-roundtrip.test.ts が含まれるが記載なし。(2) REQ-012-055: 実測に stage_gate_verification_classification.test.ts が含まれるが記載なし。(3) REQ-012-061: traceability_policy_content.test.ts を記載しているが実測の導出元に含まれない (過剰列挙)。さらに REQ-047(010) のコメントの配置表記が不正確 (minimal_yaml_drift.test.ts は scripts/tests/ 配下)。いずれも導出元試験は実在し「範囲外に宣言できる検証手段が実在しない」という根拠の成立には影響しない
- **期待する処分**: policy.yaml の当該 3 行のコメントを HEAD 実測に揃える軽微な修正と、REQ-047(010) の配置表記の修正
- **出典**: Issue #4264 完了記録コメント 7287634563 所見 (2)、qg4-4264/00-verification-report.md 節 3 c)・節 7 所見 2-3
- **実証根拠**: 独立検証が scanCorpus を bun で HEAD に再実行し derivedDeclarations 17 件を取得、23 行の突合で 20 行一致・列挙差 3 件。計測 baseline: 2026-12-01、Issue #4264 head 6938b476a (merge commit 5b1f4cc77)
