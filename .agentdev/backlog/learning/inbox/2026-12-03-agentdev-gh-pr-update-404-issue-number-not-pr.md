---
id: 2026-12-03-agentdev-gh-pr-update-404-issue-number-not-pr
created_at: 2026-12-03T10:56:00+09:00
source: case-run capture (Epic #4333 Wave-3 #4337 の case-run 実行担当の報告 [PR #4343 コメント 7355078545] に対する監督の診断訂正。委譲により永続化。計測 baseline: 2026-12-03 10 時台 +0900、監督の実測 [runner-cli の本体と同じ経路での pr_update 再実行、記録 DB 上の agentdev_gh 実行 24,346 件のうち pr_update 失敗 7 件の内訳、pulls API の 4337 と 4343 の status]、計測時点の origin/main 先端 37a88336c4b34a700874c74ea96433c5a38fc024)
status: unreviewed
---

# agentdev_gh の pr_update が HTTP 404 で失敗するときはインフラ起因と断定せず、存在しない Pull Request 番号の指定 (Issue 番号の誤渡しを含む) をまず疑う

- **問題事象**: 2026-12-03、Epic #4333 の Wave-3 (#4337) の case-run 実行担当が「agentdev_gh の pr_update が対象解決の HTTP 404 で失敗する」と報告し、PR #4343 の補足コメント 7355078545 に記録した。報告本文はインフラ起因のように読める表現で、失敗時に渡した番号は記録されていなかった。監督の実測 (2026-12-03 10 時台、計測時点の origin/main 先端 37a88336c4b34a700874c74ea96433c5a38fc024) では次の 3 点が確認された。(1) runner-cli の本体と同じ経路で PR #4343 へ同一題名での pr_update を実行すると成功した。(2) 記録 DB 上の agentdev_gh の実行 24,346 件のうち pr_update の失敗 7 件はすべて入力の契約違反か gh の exit 66 であり、404 は 0 件だった。(3) API の pulls/4337 (Issue 番号) は 404、pulls/4343 (PR 番号) は 200 を返した。
- **発生局面**: case-run (Epic #4333 Wave-3 #4337 の PR #4343 本文更新)
- **検知方法**: 監督による報告の診断訂正 (同一経路での再実行、記録 DB 上の pr_update 失敗の内訳集計、pulls API の番号別 status 確認の 3 点の実測)
- **根本原因**: pr_update の 404 は Pull Request として存在しない番号を指定したことによるものと推定される。実行担当は pr_read を正しい PR 番号で成功させており (コメント 7355078545 に pr_read による実在確認の記録あり)、Issue 番号を PR 番号の欄へ渡した可能性が高い。失敗時に渡した番号を報告へ残さなかったため、404 がインフラの故障のように読める報告になった
- **自律対応内容**: 監督が 3 点の実測により「インフラ起因」の読みを訂正し、診断訂正の学びとして本エントリに記録した (委譲により永続化)。pr_update の 404 時の文言へ案内を加える改良は要件を変える作業になるため本件では扱わない
- **ユーザー確認有無**: なし
- **Decision/REQ/spec影響**: なし (pr_update の 404 時の文言へ案内を加える改良は要件を変える作業になるため本件の対象外)
- **横展開観点**: 操作対象を番号で指定する agentdev_gh 操作 (pr_update、pr_read、pr_merge、pr_changed_files 等) で 404 が出た場合は、インフラの故障より先に「存在しない番号の指定」を疑う。Issue 番号と PR 番号は別の番号空間であり、head ブランチ名に Issue 番号を含む PR (PR #4343 の head は fix/issue-4337) では混同が起きやすい
- **再発条件**: PR 番号を指定すべき操作へ Issue 番号を渡した場合。失敗報告に使用した番号を残さず status コードだけを報告した場合
- **予防策候補**: 実行時の番号は pr_read で確認した番号を使う。失敗報告には操作名、使用した番号、status を併記する。404 をインフラの故障と断定して経路 (コメントへの代替投稿等) を切り替える前に、まず番号を確認する
- **想定反映先**: agentdev-issue-management (PR 更新手順の VERIFY)、agentdev-workflow-case-run (実行担当への委譲時の失敗報告様式)
- **関連**: PR #4343 コメント 7355078545、Issue #4337、Epic #4333、`.agentdev/backlog/learning/inbox/2026-11-30-pr-update-title-param-overwrites.md` (pr_update の既存学び)
- **タグ**: `#agentdev-gh` `#pr_update` `#HTTP404` `#番号指定` `#診断`
