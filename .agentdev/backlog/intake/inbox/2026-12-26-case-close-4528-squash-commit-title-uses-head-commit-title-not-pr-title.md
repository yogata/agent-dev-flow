---
id: 2026-12-26-case-close-4528-squash-commit-title-uses-head-commit-title-not-pr-title
created_at: 2026-12-26T23:36:00+09:00
source: case-close capture (Root Case #4528〔RU-0357〕の第 3 工程の子 2 件 (PR #4532・PR #4533) の squash merge の観測から)
status: unreviewed
---

# squash merge で main に着く commit の title は PR の title でなく head commit の title になる

- **課題**: PR #4532 と PR #4533 は、PR の title が日本語 (例: 「chore(worktree): pre-push と policy.yaml の宣言の是正と worktree 手順の更新 (Refs #4531)」)、head commit の title が英文 (例: `chore(worktree): fix stale declarations and worktree procedures (Refs: #4531)`) と異なっていた。squash merge の結果、main の commit (2ee7170b2、0ad52079e) の title は head commit の英文の title に `(#4532)` `(#4533)` を付したものになり、main の履歴では PR の一覧と commit の一覧で同じ変更が異なる名前で現れる。あわせて、main の commit の author は GitHub のアカウント (yogata) で、trailer に `Co-authored-by: test <test@example.invalid>` が付く。`test <test@example.invalid>` はこの repository の local の設定 (`.git/config` の user.name と user.email) に由来し、作業ツリーで実行担当が作る commit の author はすべてこの値になる (第 3 工程より前の commit も同じ)。
- **期待する処分**: 次のいずれかに決める。(a) 実行担当が PR を作るときは PR の title を head commit の title と同じにする (または commit の title を PR の title に合わせる) ことを case-run の手順に定める。(b) repository の squash merge の既定の commit message の設定 (PR の title を使う) を見直す (repository の設定は配布物の外)。(c) 現状 (commit は英文、PR は日本語) を維持する。author の記名は環境の設定であるため、本項の対象外とするか、委譲時の commit の author の扱いとして分けて定める。
- **出典**: Root Case #4528 (RU-0357) の第 3 工程の子 2 件の統合 (PR #4532 と PR #4533 の squash merge)。
- **実証根拠**: (1) main 0ad52079e の title は `chore(worktree): fix stale declarations and worktree procedures (Refs: #4531) (#4533)` で、PR #4533 の title は「chore(worktree): pre-push と policy.yaml の宣言の是正と worktree 手順の更新 (Refs #4531)」である (2ee7170b2 と PR #4532 も同様)。`git log -1 --format=%B` の body は `Co-authored-by: test <test@example.invalid>` の 1 行である。(2) head commit (dc3f7d362、467312a40、3db4018eb) は author と committer がともに `test <test@example.invalid>` である。(3) `git config --show-origin --get-all user.name` は `file:.git/config test` と `file:C:/Users/<user>/.gitconfig Ogata Yasuhiko` を返す。
