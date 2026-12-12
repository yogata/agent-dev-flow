---
id: 2026-12-12-req-004-065-stale-reference-draft-generation
created_at: 2026-12-12T13:07:00+09:00
source: case-close capture (PR #4438 本文 Findings/intake。Epic #4430 Wave-1 Issue #4433)
status: unreviewed
---

# docs/requirements/REQ-004.md:81（REQ-004-065）が廃止済み draft-generation.md を参照している

- **課題**: `docs/requirements/REQ-004.md:81`（REQ-004-065）が、req-define の references 統合（PR #4438・merge commit 41a5fce74）で廃止された `references/draft-generation.md` を参照している。統合後の実在パスは `src/common/skills/agentdev-workflow-req-define/references/steps-draft.md`
- **期待する処分**: REQ-004.md の該当参照を実在する統合後の参照先へ修正する（要件ファイルの修正は本 Case 対象外のため intake 候補として記録。REQ-004 は正規要件文書であるため REQ 更新経路での処分が想定される）
- **出典**: PR #4438（case #4433・Epic #4430 Wave-1。PR 本文 Findings/intake の記録。代替識別子: REQ-004-065）
- **関連 knowledge**: なし（要件ファイル内の廃止済み参照。docs-check 系の診断対象としても検出可）
