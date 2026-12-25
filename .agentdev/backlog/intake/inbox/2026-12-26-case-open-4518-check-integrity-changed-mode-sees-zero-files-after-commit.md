---
id: 2026-12-26-case-open-4518-check-integrity-changed-mode-sees-zero-files-after-commit
created_at: 2026-12-26T05:27:00+09:00
source: case-open capture (Root Case #4518〔RU-0356〕の case-open。STEP-4 機械工程の check_integrity 実行記録と、Root Case 起票前の adversarial review の stream B2 の所見)
status: unreviewed
---

# 機械工程の check_integrity は commit 後の worktree で `--changed` を渡すため変更ファイルが 0 件になり、差分ではなく全ルールを実行する

- **課題**: case-open の機械工程（prepare_definition_pr）は、後段の検査を「検証エンジン cli.ts（--changed）」として commit 済み HEAD へ対して実行する。commit の後では worktree が clean であるため変更ファイルは 0 件になり、検証エンジンは 23 ルールのすべてを実行する。報告のラベルは「実行モード: changed」のままなので、記録を読む側は差分限定の検査と誤読できる。差分に scoped した検査（変更文書に関係するルールだけが合格した、という読み方）はこの手順では成立しない。結果として検査は意図より広くなり、悪化はないが、手順書の表す gate の形と実行の実態が一致していない。
- **期待する処分**: 次のどれかに決める。(a) 機械工程が commit の差分（`git diff --name-only <merge-base>..<HEAD>`）を `--files` で渡して差分限定を成立させる。(b) 手順書と報告の文言を「commit 後は全ルールの実行になる」ことに合わせる。あわせて、差分 0 件のときにラベルを changed から full へ切り替えるかを検証エンジン側で決める。反映先候補は `agentdev-workflow-case-open` の `scripts/src/prepare_definition_pr.ts` と `references/definition-pr-and-idempotency.md`、`repo-agentdev-integrity` の `scripts/cli.ts`。
- **出典**: Root Case #4518（RU-0356）の case-open。機械工程の報告 JSON（check_integrity step の stdout）。adversarial review の stream B2 の所見「B2 risk 4」。
- **実証根拠**: (1) `src/common/skills/agentdev-workflow-case-open/references/definition-pr-and-idempotency.md` の 33 行目は後段 2 検査を「`検証エンジン cli.ts（--changed）`」と記し、commit 済み HEAD に対して実行すると定める。(2) `prepare_definition_pr.ts` の 643〜645 行目のコメントは check_integrity が stage-and-commit の後に実行されると記し、693〜702 行目が commit 成功後の check_integrity の実行である。(3) `src/common/skills/repo-agentdev-integrity/scripts/cli.ts` の 142 行目は `--changed` を「only rules whose targetGlobs match the staged ...」の差分実行と説明し、252 行目は `options.changed ? getChangedFiles(repoRoot) : []` で変更ファイルを取る。(4) 2026-12-26 の実行（HEAD 45cb0595a と f00ac3eb8。root は `.worktrees/4518-definition`）の報告は、いずれも「実行モード: changed」「走査ファイル: 973 件、変更ファイル: 0 件」「実行ルール: 23 件（skip 0 件）」「OK 24 / NG 0 / Warning 0 / Error 0」であった。
