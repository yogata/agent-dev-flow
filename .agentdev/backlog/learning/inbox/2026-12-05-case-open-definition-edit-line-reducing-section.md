---
id: 2026-12-05-case-open-definition-edit-line-reducing-section
created_at: 2026-12-05T12:05:00+09:00
source: case-open capture (Root Case #4377 の case-open STEP-4)
status: unreviewed
---

# 行数が減るセクション置換を含む artifact_actions は機械工程 script の実行前に旧文完全一致で前置適用する

- **問題事象**: 要件doc の ACT-DESIGN-004（Design の 1 節の置換。12 行 → 10 行）が、prepare_definition_pr.ts の行構造事前確認（newText の行数が oldText を下回る編集の拒否）で受理されない
- **発生局面**: 実装（case-open STEP-4、Definition 適用の機械工程）
- **検知方法**: script に入力する前の実測（draft の artifact_actions を現行セクションの行数と突合する事前確認）
- **根本原因**: 行構造事前確認は REQ 行の追記（行の追加のみ）を前提にした検証であり、統合・廃止によって行が減る Design 節の置換は編集単位では表現できない（edit の適用では行を減らせないため、oldText/newText の選び方では回避不能）
- **自律対応内容**: 当該 1 編集を script 実行前に同一の旧文完全一致・一意確認の置換で worktree へ適用し、script には残る 50 編集を渡した。適用後の verbatim 包含突合（43 action 全件）で成立を確認し、PR 本文の検証記録に明記した
- **ユーザー確認有無**: なし
- **Decision/REQ/spec影響**: なし（合意済み content は変更していない）
- **横展開観点**: 行数が減る置換（統合・削除を伴う Design 節の更新）を含む Definition では、script 入力の組立前に全 ACT の oldText/newText の行数を突合し、該当編集を前置適用として扱う
- **再発条件**: artifact_actions に既存セクションより行数が少ない置換を含む場合
- **予防策候補**: case-open の reference に行数減少編集の前置適用手順を明記する、または script の行構造事前確認を行追加系の編集に限定して適用する
- **想定反映先**: agentdev-workflow-case-open references（prepare-definition-pr-script.md）、prepare_definition_pr.ts の入力検証
- **関連**: Root Case #4377、設計PR #4378、`src/common/skills/agentdev-workflow-case-open/scripts/src/prepare_definition_pr.ts`（validateEditLineStructure）
- **タグ**: `#case-open` `#definition-edit` `#prepare-definition-pr`
