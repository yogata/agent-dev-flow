---
id: 2026-12-26-case-open-4518-stale-remote-tracking-refs-false-unmerged-after-squash-merge
created_at: 2026-12-26T05:27:00+09:00
source: case-open capture (Root Case #4518〔RU-0356〕の case-open。Root Case 起票前の競合の事前走査と、その後の orchestrator による検証で観測)
status: inbox
---

## 2026-12-26: remote-tracking ref が残っていると `git branch -r --no-merged` は merge 済みの定義枝を未統合として出す。競合走査の前に `git fetch --prune` と `git ls-remote` で鮮度を確認する

- **問題事象**: case-open の競合の事前走査で `git branch -r --no-merged origin/main` を使ったところ、2026-12-25 に PR #4509 として merge 済みの `origin/definition/issue-4508` と、Case #4500 の定義枝 `origin/definition/issue-4500` が未統合枝として検出され、前者は「最終 gate の契約」節の競合（blocking）と判定された。remote には両枝とも存在せず、local の remote-tracking ref だけが残っていた。baseline は main 4b3995fb2、2026-12-26 05:20 JST、`git branch -r --no-merged origin/main`。
- **発生局面**: case-open の Root Case 起票前の adversarial review（stream B2: 実行可能性の確認）と、その後の orchestrator による検証。
- **検知方法**: `git ls-remote --heads origin "definition/issue-45*"` の結果に当該枝がないこと。続く `git fetch --prune origin` で 9 件の remote-tracking ref が削除されたこと（`[deleted] origin/definition/issue-4500`、`origin/definition/issue-4508`、`origin/feature/issue-4502` 〜 `origin/feature/issue-4513`）。prune 後の `--no-merged` は `origin/correct/issue-3928-scope`、`origin/definition-amend/issue-4214`、`origin/definition/issue-4518` の 3 枝になった。
- **根本原因**: squash merge では枝の commit が main の履歴に取り込まれないため、`--no-merged` による統合判定は使えない。加えて、prune のない `git fetch origin` は remote で削除された枝の remote-tracking ref を削除しない。case-open 手順の「`git fetch origin` 後の origin/main HEAD を作成元とする」は ref の鮮度を保たない。
- **自律対応内容**: blocking を棄却し、PR の merge 状態（PR #4509 の merge commit 49dc8432b）と `git ls-remote` の結果を根拠として review 記録へ残した。`git fetch --prune origin` を実行して以後の走査の基盤を正した。
- **ユーザー確認有無**: なし
- **REQ・Decision・Design影響**: なし（正規成果物は変更していない）
- **横展開観点**: remote-tracking ref や `--no-merged` に依存して競合やスタック構造を走査するすべての工程（case-open、case-ready、case-run の横断確認）。
- **再発条件**: squash merge が既定で、`git fetch` を prune なしで行う repository で、remote-tracking ref から未統合枝を列挙するとき。
- **予防策候補**: 競合走査の前に `git fetch --prune origin` を実行する。未統合枝の判定は `--no-merged` だけに頼らず、`git ls-remote --heads` と PR の状態で確認する。
- **想定反映先**: `agentdev-git-worktree`、`agentdev-workflow-case-open` の references（root-case-and-definition-package.md）。実現先の選定は learning-promote の判断に委ねる
- **関連**: Issue #4518
- **タグ**: `#case-open` `#git` `#競合走査`

---
