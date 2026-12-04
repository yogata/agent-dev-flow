---
id: 2026-12-04-definition-edit-line-removal-mismatch
created_at: 2026-12-04T22:10:00+09:00
source: case-open STEP-6 capture (Case #4368 / PR #4369)
status: unreviewed
---

# DefinitionEdit の行構造事前確認が行削除を含む replace を拒否し行削除系アクションが機械工程で適用できなかった

- **問題事象**: prepare_definition_pr.ts の DefinitionEdit 前置検証は newLines.length < oldLines.length（行削除）を fail-closed で拒否するため、合意済み artifact_actions の update（replace）のうち既存行の削除を含む 3 アクション（ACT-DESIGN-010/012/015）が script で適用できなかった。行削除を空行への置換で代行すると合意 content と byte 不一致になる。
- **発生局面**: case-open STEP-4 機械工程（Definition 保存）
- **検知方法**: script 実行時の DefinitionEdit 行構造事前確認による適用不可の早期検出
- **根本原因**: DefinitionEdit 契約（行追加のみ許可・行数減少を一律拒否）と req-define が合意する artifact_actions の content 形状（置換による行削除を含み得る）の不整合。行連結事故防止のための前置検証が行削除も一律拒否している
- **自律対応内容**: 行削除を含む 3 アクションを worktree 内で edit ツールの完全一致置換により前置適用し、残り 23 edit を script で機械適用。適用後の verbatim 包含突合で全 22 action の合意 content 逐語包含を機械検索で確認
- **ユーザー確認有無**: なし（前置適用結果は受入検査で機械確認）
- **Decision/REQ/spec影響**: なし（合意 content は byte 等価で反映）
- **横展開観点**: case-ready / case-revise も同一の DefinitionEdit 契約で Definition 保存するため、行削除を含む合意 content では同様の前置適用が必要になり得る
- **再発条件**: artifact_actions の update（replace）が既存行の削除を含む場合は常に発生
- **予防策候補**: 行削除を含む replace の正規手順の契約化（前置適用手順の明文化）、または DefinitionEdit 契約の行削除許可と別の事故防止検証の設計
- **想定反映先**: agentdev-workflow-case-open の definition-pr-adjacent-procedures reference / DefinitionEdit 契約（prepare_definition_pr.ts 関連 Design）
- **関連**: Case #4368（PR #4369）
- **タグ**: `#DefinitionEdit` `#行削除` `#前置適用` `#case-open`
