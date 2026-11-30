---
id: 2026-12-01-policy-content-test-scanner-empty-fallback
created_at: 2026-12-01T03:28:00+09:00
source: case-close capture (Epic #4244 Wave-5 #4259/#4264 の case-close、PR #4292/#4293。qg4-4264/00-verification-report.md 節 4 (d) 新規試験の検証)
status: unreviewed
---

# traceability_policy_content.test.ts の試験 3 (手動宣言実在行は optional 未登録) は scanner が空を返す場合 overlap 空で pass する経路がある (scanner の破壊は既存試験群が検査する)

- **課題**: Issue #4264 で新設された traceability_policy_content.test.ts の試験 3 (手動宣言実在行は optional 未登録 3 軸) は、scanner が空を返す場合に overlap 空で pass する経路がある。scanner の破壊は traceability_core.test.ts の既存試験群が検査するため、試験 3 単体での過剰要求には当たらないが、検出力が既存試験群の健全性に依存する
- **期待する処分**: 試験 3 が scanner 依存で検出力を失う経路を pin する強化の要否の検討 (既存試験群が scanner を検査しているため必要性は低い。判断は下流)
- **出典**: qg4-4264/00-verification-report.md 節 4 (d)
- **実証根拠**: 独立検証が新規試験 4 件の構造を読解し、試験 3 の pass 条件 (overlap 空) と scanner 依存を確認。計測 baseline: 2026-12-01、Issue #4264 head 6938b476a
