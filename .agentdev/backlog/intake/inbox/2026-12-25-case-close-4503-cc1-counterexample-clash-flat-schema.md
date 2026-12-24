---
id: 2026-12-25-case-close-4503-cc1-counterexample-clash-flat-schema
created_at: 2026-12-25T01:27:03+09:00
source: case-close capture (Issue #4503〔Epic #4500 Wave 1〕の case-close。PR #4506 本文の Findings / Capture候補 の intake から回収)
status: unreviewed
---

# 完了条件の反例条件が公開スキーマの flat property table 構造と両立しない

- **課題**: Issue #4503 完了条件 1 の反例条件（公開スキーマと実行時 validator の両方向一致）は、公開スキーマが操作横断の flat な property table である構造と両立しない。Design は runtime validator の厳格化を許しており、`body_out_dir: ""` の空文字列は公開スキーマに受理され、スペック validator（nonempty-string）が拒否する片方向の差が正当に存在する。
- **期待する処分**: 反例条件の書き方と公開スキーマの構造の整合（操作横断の flat property table の下で表現可能な反例条件への修正候補、または schema/validator の差異を前提とした反例条件の書式候補）。選択は intake pipeline の判断対象であり、本 item は現状と候補の列挙のみを行う。
- **出典**: PR #4506 本文 `## Findings / Capture候補` の intake（取りまとめ（case-run）記載）。Issue #4503 完了条件 1、src/common/tools/agentdev-gh/public-schema.ts の構造。
- **実証根拠**: 契約テストの実測（`body_out_dir: ""` は公開スキーマに受理され、スペック validator が invalid-field で拒否する）。PR #4506 本文の検証差分 観測対応表（完了条件 1 行）の「スキーマ側の緩さ・validator 側の厳しさの片方向の差」の記録。
