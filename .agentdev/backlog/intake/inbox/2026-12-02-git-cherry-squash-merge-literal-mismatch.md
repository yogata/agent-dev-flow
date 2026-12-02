---
id: 2026-12-02-git-cherry-squash-merge-literal-mismatch
created_at: 2026-12-02T14:00:00+09:00
source: case-close capture (RU-0337 / Issue #4321 の後片付けで観測。root 27 最終報告 2026-12-02 の intake 候補)
status: unreviewed
---

# worktree-cleanup-procedures.md の git cherry 判定は squash merge 済みだと字義どおり成立しない

- **課題**: `src/common/skills/agentdev-git-worktree/references/worktree-cleanup-procedures.md` 88 行目の単一 commit 構成の判定が「`git cherry` の出力が空」となっている。squash merge 済み branch では `- <sha>` の 1 行が出力される (`-` は main 側に等価 commit があることを示す) ため、字義どおりでは判定が成立せず、括弧書きの意図で解釈する必要がある
- **期待する処分**: 88 行目の判定条件を merge 形態を区別した文言 (例: 「`git cherry` の出力が空、または行頭 `-` の行のみ」) へ正規経路で修正する
- **出典**: Issue #4321 の後片付け (branch `refactor/issue-4321` は squash merge 済みで削除。root 27 最終報告)
- **実証根拠**: squash merge 済み branch で `git cherry` を実行すると出力が空ではなく `- <sha>` の 1 行になることの観測 (2026-12-02、Issue #4321 の後片付け)
- **関連**: Issue #4321、PR #4327
