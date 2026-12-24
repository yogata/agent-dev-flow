---
id: 2026-12-25-case-close-4502-sibling-crossing-rederive-at-integration
created_at: 2026-12-25T08:31:00+09:00
source: case-close capture (Issue #4502〔Epic #4500 Wave 1〕の case-close。PR #4505 本文の Findings / Capture候補 の learning から回収)
status: inbox
---

## 2026-12-24: 兄弟 branch との交差確認は統合時に git merge-tree で再導出する

- **問題事象**: 兄弟 branch との交差確認は兄弟の commit 前だと「commit 済み差分 0 件」と出る。統合の順序と競合は統合時に `git merge-tree --write-tree --merge-base=<base>` で再導出する（取りまとめ（case-run）の観測。本 Wave は 3 ファイルが交差し、traceability/context-budget.yaml に追記の競合 1 件）
- **発生局面**: case-run の commit・push 前置交差確認と case-close の統合
- **検知方法**: 兄弟 commit 前後で交差確認結果が変化することの観測
- **根本原因**: 交差確認は時点のスナップショットであり、兄弟 branch の commit・push で変化する。統合時の実差分は統合時にのみ確定する
- **自律対応内容**: 統合時の競合情報を learning として記録し、後続の統合担当（Issue #4503 の case-close）が merge-tree で再導出する前提を整えた
- **ユーザー確認有無**: なし
- **REQ・Decision・Design影響**: なし
- **横展開観点**: 統合順序が後の branch は merge-tree で先行 branch との競合を再導出する。先行時点の交差確認を統合根拠にしない
- **再発条件**: 並列 Wave の兄弟 Issue を統合するとき
- **予防策候補**: 統合手順に merge-tree による競合再導出を前置する
- **想定反映先**: `agentdev-workflow-case-close`（STEP-4 の統合手順）。実現先の選定は learning-promote の判断に委ねる
- **関連**: Epic #4500、Issue #4503、PR #4506
- **タグ**: `#case-close` `#統合` `#兄弟交差` `#merge-tree`

---
