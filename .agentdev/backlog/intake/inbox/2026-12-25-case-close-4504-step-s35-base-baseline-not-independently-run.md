---
id: 2026-12-25-case-close-4504-step-s35-base-baseline-not-independently-run
created_at: 2026-12-25T02:52:03+09:00
source: case-close capture (Issue #4504〔Epic #4500 Wave 2〕の case-close。PR #4507 本文の Findings / Capture候補 の intake から回収。実行担当の観測 1 件と取りまとめ（case-run）の補完 1 件の同一観察)
status: unreviewed
---

# STEP-S3-5 の base ベースライン取得（配布依存境界 checker の事前実行）を独立に実施しなかった

- **課題**: STEP-S3-5 の base ベースライン取得（check_distribution_boundary.ts の事前実行）を本実行では独立に実施しなかった。base と HEAD の差分が本変更のみであることと最終 gate の違反 0 件から新規違反 0 件を導出したが、手順どおりの事前実測との差異は Findings として記録する。取りまとめの補完として、独立検証が base 79f716c27 で配布依存境界 checker（profile source）を実行し、ok・走査 488 件・違反 0 件だった。HEAD も違反 0 件のため、新規違反 0 件の結論は変わらない。
- **期待する処分**: STEP-S3-5 の base ベースライン取得を省略可能な条件の明確化、または省略時の代替導出（差分の限定と最終 gate の組合せ）の手順化の要否判断。選択は intake pipeline の判断対象であり、本 item は現状の列挙のみを行う。
- **出典**: PR #4507 本文 `## Findings / Capture候補` の intake（実行担当記載 1 件と取りまとめ（case-run）記載 1 件）。PR #4507 本文 品質メトリクスの checker 実行記録行。
- **実証根拠**: 独立検証による base 79f716c27 での checker 実行（ok・走査 488 件・違反 0 件）と、closer が 2026-12-25 に HEAD 369ce96cf で再実行した checker 実行（終了コード 0・ok true・走査 488 件・違反 0 件）。
