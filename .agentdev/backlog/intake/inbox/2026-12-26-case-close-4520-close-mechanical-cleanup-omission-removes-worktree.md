---
id: 2026-12-26-case-close-4520-close-mechanical-cleanup-omission-removes-worktree
created_at: 2026-12-26T08:20:00+09:00
source: case-close capture (子 Issue #4520〔Epic #4518 / RU-0356〕の case-close。post-merge 機械工程の実行から)
status: unreviewed
---

# close_mechanical_steps.ts の post-merge は cleanup の指定を省略すると worktree の削除を実行する。README の I/O 契約にこの既定の挙動が書かれていない

- **課題**: `src/common/skills/agentdev-workflow-case-close/scripts/src/close_mechanical_steps.ts` の post-merge phase は、入力の `cleanup` を省略すると `git worktree remove` を起動する。削除をスキップするには `cleanup: { removeWorktree: false, removeBranch: null }` を明示する必要がある (実装は `worktreeRemovalSkipped = mainWorktreeClose || input.cleanup?.removeWorktree === false`)。同 skill の `scripts/README.md` の I/O 契約は `cleanup` を「等」の中に含めるだけで、省略時の既定の挙動 (worktree の削除を実行、branch は削除しない) を書いていない。呼出し側が「cleanup を指定しなければ何も起きない」と読むと、Capture の回収や退避ファイルの掃除の前に作業ツリーが削除される恐れがある。
- **期待する処分**: README の I/O 契約に、`cleanup` 省略時の既定の挙動 (worktree の削除を実行し、branch は削除しないこと) と、削除を機械工程の外で管理する場合の明示指定 (`removeWorktree: false` と `removeBranch: null`) を記載する。あるいは省略時は何も削除しないへ既定を変えることが妥当かを検討する (case-close の STEP-6 は Capture 回収の後に worktree を削除する手順であり、post-merge 機械工程の呼出し時点では削除できない場合が多い)。
- **出典**: `src/common/skills/agentdev-workflow-case-close/scripts/README.md`「I/O 契約」と `close_mechanical_steps.ts` の cleanup-worktree-branch step。
- **実証根拠**: 子 Issue #4520 の case-close (2026-12-26)。post-merge 機械工程を `cleanup` 省略で実行すると worktree が削除される契約であることを機械担当の読取で確認し、`cleanup: { removeWorktree: false, removeBranch: null }` を明示して実行した。その結果、cleanup-worktree-branch step は warn (worktree 削除スキップ、branch 残存の報告) となり、worktree と branch は削除されなかった。
