---
id: 2026-12-25-case-close-4502-design-verification-evidence-elements-missing-stdout-stderr
created_at: 2026-12-25T08:30:00+09:00
source: case-close capture (Issue #4502〔Epic #4500 Wave 1〕の case-close。PR #4505 本文の Findings / Capture候補 の intake から回収)
status: unreviewed
---

# Design の検証証跡の必須要素が REQ が求める標準出力・標準エラーを欠く

- **課題**: Design（docs/designs/workflows/verification-resource-lifecycle.md の「一時資材の 3 層と一時ファイルの回収」における検証証跡の必須要素）は終了コード、版、検査範囲、実行環境を挙げ、REQ-007-015 が保持を求める標準出力・標準エラーを欠く。実装は REQ に合わせて標準出力・標準エラーの要点を記録させる手順とした。Design は Issue #4502 の対象外のため変更していない。
- **期待する処分**: Design の検証証跡必須要素への標準出力・標準エラー要点の追加候補。Design 変更は正規経路（req-define からの要件化と Design 更新）での判断対象であり、本 item は差分の列挙のみを行う。
- **出典**: PR #4505 本文 `## Findings / Capture候補` の intake（取りまとめ（case-run）記載）。docs/designs/workflows/verification-resource-lifecycle.md、REQ-007-015。
- **実証根拠**: PR #4505（HEAD 76de2c0d8）実装の検証証跡必須要素の記録（pr_desc.md 検証行、verification-diff-section.md）は「stdout と stderr の要点、終了コード、checker の版、検査範囲、実行環境」で REQ-007-015 と整合。Design 側の必須要素列挙には標準出力・標準エラーがない。
