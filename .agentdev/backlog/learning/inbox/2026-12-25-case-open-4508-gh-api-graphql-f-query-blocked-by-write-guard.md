---
id: 2026-12-25-case-open-4508-gh-api-graphql-f-query-blocked-by-write-guard
created_at: 2026-12-25T13:40:00+09:00
source: case-open capture (Root Case #4508〔RU-0355〕の case-open。冪等確認時に GitHub Issue の編集履歴を読み取ろうとした際の観測)
status: inbox
---

## 2026-12-25: gh api graphql -f query= は読取用途でも write guard に block される。GitHub の読取は agentdev_gh の契約操作か gh の読取サブコマンドを使う

- **問題事象**: case-open の冪等確認で Issue の編集履歴を確認するため `gh api graphql -f query=...` を実行したところ、GitHub 書込みの迂回を検出する guard（agentdev-gh-write-guard）に implicit POST として block された。編集履歴は取得しなかった。冪等確認は Custom Tool agentdev_gh の読取操作（issue_list、pr_list）で完了した。
- **発生局面**: case-open の冪等検出（既存 Root Case・既存設計PR の検出）の補足確認。
- **検知方法**: bash ツールの実行が guard により拒否されたことによる。
- **根本原因**: `gh api` は `-f` でフィールドを渡すと暗黙に POST になる。guard の判定は正当であり、読取用途かどうかはコマンドから区別できない。
- **自律対応内容**: guard を迂回せず、編集履歴の取得を取りやめた。冪等確認は agentdev_gh の読取操作で行った。
- **ユーザー確認有無**: なし
- **REQ・Decision・Design影響**: なし（正規成果物は変更していない）
- **横展開観点**: GitHub から契約にない情報（編集履歴等）を読み取りたいすべての工程。
- **再発条件**: agentdev_gh の操作契約にない GitHub の情報を gh api で読み取ろうとするとき。
- **予防策候補**: GitHub の読取は agentdev_gh の契約操作を使う。契約にない読取は、gh の読取サブコマンド（gh issue view、gh pr view 等）で代替できるかを確認し、できなければ「取得しない」ことを記録して先へ進む。`gh api graphql` は使わない。
- **想定反映先**: `agentdev-issue-management`、`agentdev-workflow-case-open` の冪等検出の読取規律。実現先の選定は learning-promote の判断に委ねる
- **関連**: Issue #4508
- **タグ**: `#case-open` `#GitHub` `#agentdev_gh` `#読取`

---
