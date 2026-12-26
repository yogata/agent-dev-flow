---
id: 2026-12-26-case-open-4528-integrity-report-environment-label-main-in-linked-worktree
created_at: 2026-12-26T20:20:00+09:00
source: case-open capture (Root Case #4528〔RU-0357〕の case-open。Root Case 起票前の独立レビュー (実行可能性) の所見と、機械工程の check_integrity 報告と orchestrator による実測)
status: unreviewed
---

# 検証エンジンのレポートの環境ラベルは linked worktree を --root に指定しても environment=main と表示する

- **課題**: 検証エンジン (scripts/cli.ts) の報告のルートのラベルは `environment=` の値を isInsideWorktree(repoRoot) で決める。isInsideWorktree は `<root>/.git` が存在しないことを worktree の条件としており、`git worktree add` で作った linked worktree では `.git` がディレクトリではなく gitdir を指すファイルとして存在するため false を返す。結果として worktree を --root に指定した実行でも `environment=main` と表示され、ラベルだけでは main root での実行と worktree での実行を区別できない (ラベルの絶対パスを見れば判別できる)。
- **期待する処分**: 次のどれかに決める。(a) 判定を `.git` がファイルであること、または `git rev-parse --git-dir` と `--git-common-dir` の比較で行う。(b) ラベルを廃止しルートの絶対パスだけを出す。変更する場合は copy 投影 (`.opencode/skills/repo-agentdev-integrity/lib/builtin-checks.ts`) へ同じ変更を同じ変更内で写し取る。反映先候補は `repo-agentdev-integrity` の `lib/builtin-checks.ts`、`scripts/cli.ts` とその Design。
- **出典**: Root Case #4528 (RU-0357) の case-open。Root Case 起票前の独立レビュー (実行可能性) の所見、機械工程 (prepare_definition_pr) の check_integrity 報告、orchestrator による実測。第 3 工程では、子 #4530 (PR #4532) の case-run の Findings と、子 #4531 (PR #4533) の統合前の push 時の pre-push の出力。
- **実証根拠**: (1) `src/common/skills/repo-agentdev-integrity/lib/builtin-checks.ts` の 133〜134 行目の isInsideWorktree は `return !fs.existsSync(join(repoRoot, ".git"));` を返す。(2) `src/common/skills/repo-agentdev-integrity/scripts/cli.ts` の 287 行目は repoRootLabel を `${repoRoot} (environment=${isInsideWorktree(repoRoot) ? "worktree" : "main"})` で組み立てる。(3) 2026-12-26 の実測で `.worktrees/4414-feature/.git` はファイル (72 バイト。ディレクトリでない)、main root の `.git` はディレクトリである。(4) 同日に `bun src/common/skills/repo-agentdev-integrity/scripts/cli.ts --root .worktrees/4414-feature --json` を実行すると、報告 JSON の repoRootLabel は `C:\Users\ogatay\work\agent-dev-flow\.worktrees\4414-feature (environment=main)` であった。(5) Root Case #4528 の機械工程の check_integrity 報告 (HEAD 6243470、root は `.worktrees/4528-definition`) も「ルート: C:\Users\ogatay\work\agent-dev-flow\.worktrees\4528-definition (environment=main)」と表示した。(6) 2026-12-26 23:22 JST、`.worktrees/4531-chore` (HEAD 3db4018eb、PR #4532 の変更を含む main 2ee7170b2 の上) での `git push --force-with-lease` の pre-push Step 1 の出力も `C:\Users\ogatay\work\agent-dev-flow\.worktrees\4531-chore (environment=main)` と表示した。PR #4532 (子 #4530) はこの表示を修正していない (対象外)。
