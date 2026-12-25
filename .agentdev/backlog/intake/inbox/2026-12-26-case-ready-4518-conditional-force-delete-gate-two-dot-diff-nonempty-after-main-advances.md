---
id: 2026-12-26-case-ready-4518-conditional-force-delete-gate-two-dot-diff-nonempty-after-main-advances
created_at: 2026-12-26T06:52:00+09:00
source: case-ready capture (Root Case #4518〔RU-0356〕の case-ready。STEP-7 の設計側 worktree とローカル設計系ブランチの削除で、squash merge 後の条件付き -D の判定条件を確認した際の観測)
status: unreviewed
---

# squash merge 後の条件付き `-D` の判定条件 (2 点差分が空) が main の後続 commit で成立せず、`-d` は残存する upstream 基準で警告つきの削除に成功する

- **課題**: 設計側ローカルブランチの削除手順 (`agentdev-git-worktree` references `worktree-operations.md`「削除手順（クリーンアップ・ブランチ削除）」) は、`git branch -d` が拒否した場合の squash merge 後の条件付き `-D` を、PR が merge 済みであることに加えて、複数 commit 構成では `git log --oneline origin/main..{branch}` の範囲限定確認と `git diff origin/main {branch}` が空の双方で判定し、不満足時は `-D` を実行せず警告して停止する。Root Case #4518 の設計枝 `definition/issue-4518` (2 commit) では、merge-base (4b3995fb2) 以降に main が capture の commit と draft / RU の削除で進んでいたため、2 点差分は空にならなかった (17 ファイル。枝が変更した 6 パスは origin/main と同一で、差分は main 側の後続変更だけ)。この条件は merge-base 以降に main が 1 つでも commit を重ねると成立しないため、capture を main へ commit する運用では通常成立しない。一方、`git branch -d` はこの状況で拒否しなかった。枝の upstream である remote-tracking ref (`refs/remotes/origin/definition/issue-4518`) が merge 後も残っていて枝と同じ commit を指していたため、git は「upstream へは merge 済み、HEAD へは未 merge」の警告を出して削除した。この経路では条件付き `-D` の判定 (merge 済み、範囲、差分) は実行されない。`git fetch --prune` のあとは upstream がなくなるため `-d` は拒否し、次は上記の成立しない条件で停止すると考えられる。
- **期待する処分**: 複数 commit 構成の squash merge 済み枝の削除判定を、(1) 枝が変更したパスに限定した差分 (`git diff origin/main {branch} -- <merge-base から枝で変更したパス>` が空) で判定するか、(2) squash commit との比較で判定するかを決める。`-d` が upstream 基準で警告つきの削除に成功した場合の扱い (削除の成立として扱い、警告と「枝の変更が main に含まれること」の根拠を記録する) もあわせて定める。選択は backlog-review に委ねる。
- **出典**: `src/common/skills/agentdev-git-worktree/references/worktree-operations.md` の「削除手順（クリーンアップ・ブランチ削除）」節、`src/common/skills/agentdev-workflow-case-ready/references/readiness-and-cleanup.md` の「設計側 worktree・ローカル設計系ブランチの削除」節。
- **実証根拠**: Root Case #4518 の case-ready (2026-12-26)。PR #4519 は merge 済み (squash commit d1ca99b11)。`git cherry origin/main definition/issue-4518` は 2 行の `+`。`git log --oneline origin/main..definition/issue-4518` は PR の 2 commit (45cb0595a、f00ac3eb8)。`git diff --stat origin/main definition/issue-4518` は 17 ファイル (capture 15 ファイルと draft / RU の 2 ファイル)。枝が変更した 6 パスに限定した `git diff --stat` は空。`git branch -d definition/issue-4518` は「merged to 'refs/remotes/origin/definition/issue-4518', but not yet merged to HEAD」の警告つきで成功した。`-D` は使っていない。`git fetch --prune origin` で `origin/definition/issue-4518` が削除された。
