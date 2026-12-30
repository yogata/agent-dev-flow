---
id: 2026-12-30-case-close-4600-body-out-file-resolves-to-main-root-tmp
created_at: 2026-12-30T11:20:00+09:00
source: case-close capture (Epic #4600〔RU-0364〕の case-run で、作業ツリー内のパスを指定した agentdev_gh の body_out_file が main repo root の .agentdev/tmp/ へ解決されたことの観測。監督指示により登録のみで処理は backlog-auto に委ねる)
status: inbox
---

## 2026-12-30: 作業ツリーで実行する子エージェントが `agentdev_gh` の `body_out_file` に作業ツリー内のパスを指定しても main repo root の `.agentdev/tmp/` へ解決されることがある。契約どおり main root 側のパスを明示する

- **問題事象**: `agentdev_gh` の `body_out_file` に作業ツリー内のパスを指定しても、main repo root の `.agentdev/tmp/` 配下へ解決されることがある。Tool の操作契約では、パスは実行コンテキストの worktree root 内、または main repo root の `.agentdev/tmp/` 配下でなければならず、main root 側のパスを指定するのが明示的である。子エージェントは読み取りのみで対処できた。
- **発生局面**: 作業ツリーで実行する子エージェント（Epic #4600 の子 #4602〜#4611）による issue_read / comment_list の本文退避。
- **検知方法**: 応答の `body_out_file` の絶対パスと、指定した作業ツリー内パスの比較。
- **根本原因**: 実行コンテキストの worktree root が main repo root である場合、相対パスは main 側へ解決される。作業ツリー側のパスを指定しても解決先は変わらない。
- **自律対応内容**: 応答の絶対パスを正として読み取り、ファイルを移動させずに対処した。Tool の操作契約は変更していない。
- **ユーザー確認有無**: なし
- **REQ・Decision・Design影響**: なしと判断する（Tool の操作契約は変更しない。委譲時のパス指定に関する運用上の知見）。
- **横展開観点**: 作業ツリーで実行する子エージェントが `body_out_file` / `body_out_dir` を使うすべての工程。
- **再発条件**: 作業ツリー内の相対パスを `body_out_file` に指定する場合。
- **予防策候補**: (1) 子エージェントへの委譲プロンプトで、`body_out_file` / `body_out_dir` には main repo root の `.agentdev/tmp/<Issue 番号>/` 配下のパスを指定することを明記する。(2) 何もしない（応答の絶対パスで対処可能）。
- **想定反映先**: `agentdev-issue-management`（Issue 操作の安全手順）、`agentdev-workflow-case-run` の委譲プロンプト様式。
- **関連**: intake `2026-12-25-case-close-4500-comment-list-body-out-dir-rejected-by-running-server-no-fallback-in-procedure`、learning `2026-12-25-case-close-4500-read-only-gh-api-body-files-when-running-server-rejects-comment-list-output-dir`、Epic #4600 の stage3 記録コメント 8206251017。
- **タグ**: `#agentdev-gh` `#body_out_file` `#worktree` `#case-run`
