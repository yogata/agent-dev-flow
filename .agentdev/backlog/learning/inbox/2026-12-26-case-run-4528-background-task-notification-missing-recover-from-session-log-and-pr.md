---
id: 2026-12-26-case-run-4528-background-task-notification-missing-recover-from-session-log-and-pr
created_at: 2026-12-26T23:36:00+09:00
source: case-run capture (Root Case #4528〔RU-0357〕の第 3 工程における Wave 1 の子 2 件 (子 Issue #4530・#4531) の並列実行と独立検証の委譲の観測から)
status: inbox
---

## 2026-12-26: orchestrator が活動中は委譲先の完了通知が届かないことがある。結果は session_info / session_read と PR 本文・git の状態から復旧できる

- **問題事象**: 子 2 件の実行担当 (deep-low、run_in_background) と独立検証担当 (deep-low、読取専用) の計 4 件の委譲を起動したところ、完了通知 (system-reminder) が orchestrator の活動中には届かず、委譲先の完了を過ぎた時点でも結果を受け取れない状態が続いた。`background_output` は完了通知を受ける前に呼び出せないため、orchestrator は待機ではなく復旧を選んだ。
- **発生局面**: case-auto 第 3 工程の並列 case-run (子 2 件) と各子の独立検証の待ち合わせ。
- **検知方法**: 待ち合わせの途中で通知が届かないことから、委譲先の継続用セッション ID (`ses_...`) を使って `session_info` でメッセージ数と最終時刻を確認し、`session_read(from_end)` で最終報告を読んだ。あわせて PR の実在 (pr_read)、head の SHA (作業ツリーの git rev-parse)、変更ファイル集合 (作業ツリーの git diff --name-only と PR の変更ファイル) を確認した。
- **根本原因**: (推定) 通知は orchestrator が応答を終了して待機状態に入ったときに配信される仕組みで、tool 呼び出しを続けている間は配信が保留される。今回は通知を待たずに作業を進めたため、保留が続いた。4 件とも最終的に通知は到着し、`background_output` でも同一の結果を受領できた。
- **自律対応内容**: 復旧した結果を採用する前に、(1) 委譲先の最終報告の result の種別 (completed-pr) と PR の実在・state、(2) PR の head と作業ツリーの HEAD の一致、(3) 変更ファイル集合が委譲で宣言した対象範囲に含まれること、の 3 点を git と agentdev_gh の読取で突合した。突合できたものだけ結果として採用し、検証は独立検証担当に委譲した。
- **ユーザー確認有無**: なし
- **REQ・Decision・Design影響**: なし
- **横展開観点**: 委譲先の成果は GitHub 上の永続状態 (PR 本文、commit、PR の state) に自己完結する形で残るため、通知を失っても復旧できる。PR 本文には検証のコマンド、終了コード、実測値、head の SHA を書かせる。orchestrator は通知が届かない場合、`session_info` / `session_read(from_end)` と PR・git の読取で復旧し、採用前に上記の 3 点を突合する。
- **再発条件**: orchestrator が複数の委譲を起動した後に通知を待たずに作業を続ける場合。
- **予防策候補**: agentdev-workflow-case-run の references の並列実行と結果の受け取りの手順に、通知未到時の復旧手順 (`session_info` / `session_read(from_end)` による最終報告の読み取り、PR と git による 3 点の突合) を明記する。
- **想定反映先**: `agentdev-workflow-case-run` skill の references/delegation-and-result.md (回復系例外手順)
- **関連**: `2026-12-25-case-run-4508-child-task-result-unrecoverable-recover-from-durable-state` (learning inbox。結果自体が取得不能になった事例。今回は session のログから最終報告を読めた点が異なる)
- **タグ**: `#case-run` `#parallel` `#delegation` `#recovery`

---
