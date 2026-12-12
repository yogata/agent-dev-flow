---
id: 2026-12-12-req-117-009-stale-reference-integration-judgment
created_at: 2026-12-12T14:20:00+09:00
source: case-close capture (PR #4437 本文 Findings/stale-reference。Epic #4430 Wave-1 Issue #4434)
status: unreviewed
---

# docs/requirements/REQ-117.md:26（REQ-117-009）が統合で廃止された integration-judgment.md を参照している

- **課題**: `docs/requirements/REQ-117.md:26`（REQ-117-009）の検証列が「手続正 integration-judgment.md」を参照している。backlog-auto の references 統合（PR #4437・merge commit 2d8e4e526）で `src/common/skills/agentdev-workflow-backlog-auto/references/integration-judgment.md` は削除され、統合後の実在パスは `references/integration-knowledge.md`（後継は同ファイル「矛盾検出 + ユーザー承認」節）
- **期待する処分**: REQ-117.md の該当参照を実在する統合後の参照先へ修正する（既確定文書のため本 PR では未修正。PR 本文が Epic #4430 最終受入での確認対象として明記。要件ファイルの修正は本 Case 対象外のため intake 候補として記録。REQ 更新経路での処分が想定される）
- **出典**: PR #4437（case #4434・Epic #4430 Wave-1。PR 本文 Findings/stale-reference の記録。代替識別子: REQ-117-009）
- **関連 knowledge**: なし（要件ファイル内の廃止済み参照。docs-check 系の診断対象としても検出可）
