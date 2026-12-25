---
id: 2026-12-25-case-close-4508-post-merge-reclamation-normal-path-exits-1
created_at: 2026-12-25T23:07:00+09:00
source: case-close capture (Issue #4508〔Root Case、Epic〕の case-close。終了判定の機械工程 post-merge の報告の読取から回収)
status: unreviewed
---

# post-merge 機械工程の正常系（reclamation 指定）が終了コード 1 の failure で終わり、失敗と区別できない

- **課題**: `close_mechanical_steps.ts` の post-merge で `reclamation.closeAcceptanceRecord` を指定すると、CLI runner が deleteFile を提供しないため `close-acceptance-reclamation` が fail となり、報告の exitCategory は failure、終了コードは 1 になる。scripts/README はこの報告を正常系（fail-closed）と定め、手動回収経路を正としている。そのため正常系でも終了コードが失敗と同じになり、終了コードや run-gate の結果だけでは、回収を要する正常系と実際の失敗を区別できない。
- **期待する処分**: post-merge で reclamation を指定した場合の終了コードと exitCategory の扱い（手動回収を要する状態を要判断とする等）、または CLI runner への削除能力の付与による機械回収の実現の要否判断。判断は backlog-review に委ねる。
- **出典**: Issue #4508 の case-close の post-merge 機械工程の報告。
- **実証根拠**: `src/common/skills/agentdev-workflow-case-close/scripts/src/close_mechanical_steps.ts` の 1617〜1624 行（deleteFile 未提供時に fail を返す）と 2043〜2052 行（post-merge の reclamation step）。`src/common/skills/agentdev-workflow-case-close/scripts/README.md` の「reclamation（終了判定記録回収）の標準手順」（fail-closed 報告が正である旨の記載）。2026-12-25 22:58 JST の実行で exitCategory failure、終了コード 1、`close-acceptance-reclamation` は fail、`post-merge-local-state-check` と `cleanup-worktree-branch` は pass だったこと。
