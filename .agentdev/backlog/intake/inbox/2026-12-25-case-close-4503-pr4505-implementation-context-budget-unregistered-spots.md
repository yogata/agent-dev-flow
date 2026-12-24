---
id: 2026-12-25-case-close-4503-pr4505-implementation-context-budget-unregistered-spots
created_at: 2026-12-25T01:27:03+09:00
source: case-close capture (Issue #4503〔Epic #4500 Wave 1〕の case-close。PR #4506 本文の Findings / Capture候補 の intake から回収。独立検証コメントの R2 と同一観察)
status: unreviewed
---

# PR #4505 が実装した規定のうち traceability/context-budget.yaml に未登録の箇所がある

- **課題**: 統合時の対応づけの確認で、PR #4505 が実装した規定のうち traceability/context-budget.yaml に登録されていない箇所があった（case-close の close-acceptance-evidence.md の恒久証跡の保存先、completion-report.md と epic-wave-close.md の一覧のパスの非転記、case-run の SKILL.md の資材の区別、case-open と case-ready の README の検査入力 JSON の配置、delegation-and-result.md の検証証跡の必須要素）。トレーサビリティ検査は行単位の構造しか検証しないため、登録の充実度は検出されない。該当要件行は他の成果物で登録が解消されているため、check の結果は不変。
- **期待する処分**: 未登録箇所の補完の要否と、登録の充実度を検出する手段の要否判断。選択は intake pipeline の判断対象であり、本 item は現状の列挙のみを行う。
- **出典**: PR #4506 本文 `## Findings / Capture候補` の intake（取りまとめ（case-run）記載）。Issue #4503 の独立検証コメント（対象 HEAD a3e46bc4e）の R2、traceability/context-budget.yaml。
- **実証根拠**: 独立検証（対象 HEAD a3e46bc4e・2026-12-25 実施）の理由・根拠節の R2 記録（未登録箇所の列挙と「行単位の構造検査では充実度は検出されない」の確認）。
