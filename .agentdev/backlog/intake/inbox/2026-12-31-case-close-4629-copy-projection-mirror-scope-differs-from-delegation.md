---
id: 2026-12-31-case-close-4629-copy-projection-mirror-scope-differs-from-delegation
created_at: 2026-12-31T03:15:00+09:00
source: case-close capture (Epic #4629 子 #4635 の PR #4640 本文 `Findings / Capture候補` intake。case-close で inbox へ追記)
status: unreviewed
---

# copy 投影へのミラー範囲は委譲指示の「3 source files」ではなく IR-016 の copy 投影除外契約に従い 2 ファイルとした（投影側 `scripts/rules/` 不在が既存構成）

- **課題**: 委譲プロンプトが「3 source files を投影へ同一内容でミラー」を指示したが、IR-016 `isCopyExcludedTestAsset` 契約（`scripts/tests/` 配下・`*.test.ts` は copy 投影突合対象外）により投影側 `scripts/rules/` は不在が既存構成であった。実行担当はミラーを ir-079.ts・index.ts の 2 ファイルのみとし、sha256 突合 MATCH と IR-016 突合を含む cli 全量 NG 0 で実証した。
- **期待する処分**: copy 投影のミラー範囲の決定は委譲指示のファイル数ではなく IR-016 の投影除外契約を優先する運用（実行担当の判断として正しい）を、委譲プロンプトの指示文面の改善候補として評価する。既存構成の把握を委譲前に要求するか、指示文に「IR-016 契約に従う」前置を添える。
- **出典**: Epic #4629 子 #4635（IR-079 実装）の PR #4640 本文。
- **実証根拠**: PR #4640 本文の intake 記載（委譲指示との差分の親側での確認用記録）。投影突合 cli 全量 OK 25 / NG 0（merge 後 main root 実測）。
