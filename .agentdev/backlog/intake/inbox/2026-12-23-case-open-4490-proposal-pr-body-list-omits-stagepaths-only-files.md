---
id: 2026-12-23-case-open-4490-proposal-pr-body-list-omits-stagepaths-only-files
created_at: 2026-12-23T23:55:53+09:00
source: case-open capture (Root Case #4490〔RU-0353〕の case-open。script 報告 proposal.pr_body と commit 差分の突合で検出)
status: unreviewed
---

# prepare_definition_pr.ts の提案 PR 本文の変更内容リストが stagePaths のみのファイルを欠く

- **課題**: `prepare_definition_pr.ts` が proposal.pr_body の `## 変更内容` リストを DefinitionEdit 1 件につき 1 パスで構築し（`editedPaths` は definitionEdits からのみ蓄積）、`stagePaths` にのみ存在するファイルを列挙しない。今回の実行では提案本文の `## 変更内容` は DefinitionEdit 分の 19 行（docs/designs/commands/case-ready.md 3 件、docs/designs/local/local-case-file.md 4 件、docs/designs/responsibilities/custom-tool-contracts.md 5 件、docs/designs/skills/agentdev-issue-management.md 3 件、docs/requirements/REQ-011.md 4 件）で、呼出前に worktree に置かれた新規ファイル docs/requirements/REQ-134.md と手動 2 行削除の traceability/policy.yaml が欠落した。両者は stagePaths にも commit 差分（合計 7 ファイル）にも含まれていた。影響は提案本文をそのまま使えないことで、呼出側が重複排除と補完を手動で行う必要があった（orchestrator は PR 本文のリストを stagePaths から書き直した）。
- **期待する処分**: 修正対象の候補は、`## 変更内容` リストの構築源を `stagePaths`（unique）または commit の変更ファイルへ変更すること。判断は intake pipeline に従い、本 item は候補の列挙のみを行う。
- **出典**: Root Case #4490（RU-0353）の case-open。script 報告 `proposal.pr_body`（2026-12-23 実行。branch `definition/issue-4490` の結果 commit 38e033ac441f3d5f4ca2f31fc93251bb6ea72a35、design PR #4491）。
- **実証根拠**: baseline main a3eb9583a31773ee6493ef1184cb3d2eaeb786f0（2026-12-23）。`src/common/skills/agentdev-workflow-case-open/scripts/src/prepare_definition_pr.ts` の 755-772 行（`## 変更内容` 見出しが 760 行、リスト構築が 762 行 `...editedPaths.map((p) => ...)`、`editedPaths` への push が 621 行で definitionEdits 由来のみ）。commit 38e033ac441f3d5f4ca2f31fc93251bb6ea72a35 の変更ファイルは 7 ファイル（case-ready.md、local-case-file.md、custom-tool-contracts.md、agentdev-issue-management.md、REQ-011.md、REQ-134.md、policy.yaml）を `git log --name-only` で確認。
