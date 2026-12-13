---
id: 2026-12-14-issue-4452-artifact-actions-target-area-vs-append-operation-mismatch
created_at: 2026-12-14T08:40:00+09:00
source: case-close capture (PR #4456 本文 Findings/Capture候補/intake。Issue 4452、Epic #4447 Wave 1)
status: unreviewed
---

# artifact-actions.md「append の生成契約」の target_area 説明と正規所有先 req-draft-output.md「append operation（Design）」の不一致

`docs/designs/commands/req-define/references/artifact-actions.md` の「append の生成契約」における `target_area` の説明（追加する新規セクションの見出し）が、正規所有先 `docs/designs/responsibilities/references/req-draft-output.md` の「append operation（Design）」（追加対象の見出し行全体、placement tail = target_area セクション末尾）と揃っていない。さらに正規所有先内部でも「同名見出し時スキップ」の記述と矛盾している。

変更起因でない既存の不一致（REQ-047-008。重複対応表 C1、HG#18）。責務境界の付け替え（どちらを正とするかの合意）を要するため、Issue 4452 では両方の記述を保持して分離した。intake triage で target_area 契約の正と矛盾解消を検討する。
