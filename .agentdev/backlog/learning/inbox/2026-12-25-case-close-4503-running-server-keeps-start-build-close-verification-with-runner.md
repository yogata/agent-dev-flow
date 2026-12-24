---
id: 2026-12-25-case-close-4503-running-server-keeps-start-build-close-verification-with-runner
created_at: 2026-12-25T01:27:03+09:00
source: case-close capture (Issue #4503〔Epic #4500 Wave 1〕の case-close。PR #4506 本文の Findings / Capture候補 の learning から回収)
status: inbox
---

## 2026-12-25: 稼働中の Custom Tool サーバーは起動時の build のまま動くため新入力の実証は runner とローカル版テストで閉じる

- **問題事象**: 稼働中の Custom Tool サーバーは起動時の build のまま動く。新しい入力を加える変更（comment_list の `body_out_dir` 等の公開スキーマ追従）は、サーバーの再起動ができない状況では稼働中サーバー経由では実証できない
- **発生局面**: case-run の検証（agentdev_gh の新しい入力・操作契約の実装と検証）
- **検知方法**: 稼働中サーバーが古い build のまま動作していることの観測（再起動が禁止された実行境界）。実証は読み戻しを模した runner（FakeRunner）とローカルIssueのテストで実施した
- **根本原因**: サーバープロセスは起動時に build を読み込むため、リポジトリの最新実装と稼働中の実装は常に分離する。再起動ができない実行境界では最新実装の稼働実証が構造的に不可能
- **自律対応内容**: 読み戻しを模した runner とローカルIssueのテストで閉じて検証し、稼働中サーバーでの実証は別の機会に分離した（Issue #4503 の完了条件 7 は変更した .ts を持つ package のテストで完結）
- **ユーザー確認有無**: なし
- **REQ・Decision・Design影響**: なし
- **横展開観点**: Tool の新しい入力・操作を加える変更の検証は、実 GitHub の稼働中サーバー経由ではなく、runner 模擬テストとローカル版テストで完結させる。稼働中サーバーでの実証を検証方法の必須要素に含めない
- **再発条件**: 稼働中サーバーに追加直後の新しい入力を渡して動作確認しようとするとき
- **予防策候補**: Tool 変更の検証手順に「稼働中サーバーでの実証は別の機会に分離する」を明記する
- **想定反映先**: `agentdev-workflow-case-run`（Tool 変更の検証手順）。実現先の選定は learning-promote の判断に委ねる
- **関連**: Issue #4503、PR #4506、Epic #4500
- **タグ**: `#case-run` `#custom-tool` `#検証境界`

---
