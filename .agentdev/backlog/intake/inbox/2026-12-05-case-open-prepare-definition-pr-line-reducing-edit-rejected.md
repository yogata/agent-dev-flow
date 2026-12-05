---
id: 2026-12-05-case-open-prepare-definition-pr-line-reducing-edit-rejected
created_at: 2026-12-05T12:05:00+09:00
source: case-open (Root Case #4377 の case-open STEP-4 での検出)
status: unreviewed
---

# prepare_definition_pr.ts の行構造事前確認が行数の減るセクション置換を拒否する

- **課題**: `prepare_definition_pr.ts` の validateEditLineStructure は newText の行数が oldText を下回る編集を fail-closed で拒否する。Design 節の統合・削除により行が減る artifact_actions（Root Case #4377 では ACT-DESIGN-004 の 12 行 → 10 行）は script で適用できず、手順上の正規の適用経路がない
- **期待する処分**: 別課題化の判断。行構造事前確認の適用範囲を行追加系の編集に限定する、または case-open の reference に行数減少編集の前置適用手順を正規手順として明記する
- **出典**: Root Case #4377 の case-open（設計PR #4378 の検証記録）
- **実証根拠**: draft の全 ACT と現行セクションの行数突合（基準 d58ad9093 = origin/main、2026-12-05）で 43 action 中 1 件が oldText 12 行 / newText 10 行。当該編集を除く 50 編集は --validate-input に合格（exit 0）。当該編集は script 実行前に旧文完全一致・一意置換で適用し、適用後の verbatim 包含突合 43/43 で成立
