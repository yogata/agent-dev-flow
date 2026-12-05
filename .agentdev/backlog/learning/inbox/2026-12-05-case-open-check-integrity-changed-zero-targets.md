---
id: 2026-12-05-case-open-check-integrity-changed-zero-targets
created_at: 2026-12-05T12:05:00+09:00
source: case-open capture (Root Case #4377 の case-open STEP-4)
status: unreviewed
---

# commit 済み HEAD に対する check_integrity gate は --changed では検査対象 0 件になるため全量を指定する

- **問題事象**: case-open の機械工程は check_integrity を stage-and-commit の後に実行するが、cli.ts の --changed は git diff --cached（なければ git diff --name-only HEAD）を対象とするため、commit 済み HEAD では検査対象 0 件で終了する
- **発生局面**: 実装（case-open STEP-4、品質ゲート入力の組立）
- **検知方法**: cli.ts の usage 確認（--changed の対象定義）と script の工程順序（commit 後実行）の突合
- **根本原因**: Design の script 呼び出し契約が「検証エンジン cli.ts（--changed）」を検証エンジンの呼称として扱い、実行順序（commit 後）と --changed の対象（未 commit 差分）の不整合が手順上解消されていない
- **自律対応内容**: gate に全量実行（cli.ts --root <worktree>）を指定した。script 内で失敗なし（報告の exitCategory は needs-judgment で fail step なし）、push 時の pre-push Step 2 の全量で ok 23 / NG 0 / Warning 0 / Error 0（走査 1299 件、ルール 22 件、skip 0 件）を確認し、PR 本文の検証記録に実行形態を明記した
- **ユーザー確認有無**: なし
- **Decision/REQ/spec影響**: なし
- **横展開観点**: 検査対象が 0 件に解決される実行を clean 扱いにしない規律は、commit 後に実行する微分モード全般に当てはまる。gate spec を組むときは対象解決の条件を確認する
- **再発条件**: commit 後の worktree に対して --changed を指定した場合
- **予防策候補**: case-open の reference と Design の契約で check_integrity gate の正しい実行形態（全量、または merge-base 起点の --base-ref）を明記する
- **想定反映先**: agentdev-workflow-case-open references（prepare-definition-pr-script.md、quality-gates-and-traceability-gate.md）、docs/designs/commands/case-open/references/script-invocation.md
- **関連**: Root Case #4377、設計PR #4378、`.opencode/skills/repo-agentdev-integrity/scripts/cli.ts`
- **タグ**: `#case-open` `#check-integrity` `#zero-targets`
