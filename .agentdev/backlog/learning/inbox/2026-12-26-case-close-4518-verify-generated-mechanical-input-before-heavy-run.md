---
id: 2026-12-26-case-close-4518-verify-generated-mechanical-input-before-heavy-run
created_at: 2026-12-26T14:35:00+09:00
source: case-close capture (Root Case #4518〔RU-0356、Epic〕の case-close。終了判定の機械工程の 1 回目と 2 回目の失敗から)
status: inbox
---

## 2026-12-26: 生成した機械工程の入力は、生成・内容の確認・実行を別々の操作に分ける。--validate-input の合格は入力契約の検証であって引数の正しさの検証ではない

- **問題事象**: Root Case #4518 の case-close の終了判定の機械工程 (pre-merge、verificationScope は full-repository) を 3 回実行した。1 回目 (2026-12-26 13:55:24〜13:57:05 JST) と 2 回目 (14:01:46〜14:03:28 JST) は、入力の組み立ての誤り (分割③ の gate の位置引数に 2 つの対象パスを連結した 1 引数を渡した) で終了コード 1 だった。各回の実行時間は約 100 秒で、終了判定記録は accepted false として書き出された。3 回目 (14:05:49〜14:10:25 JST) は入力の gate の引数を確認してから実行し、10 step すべて pass で終了コード 0 だった。
- **発生局面**: case-close の終了判定の機械工程 (close_mechanical_steps.ts) の入力を script で生成して実行するとき。
- **検知方法**: 報告の full-integrity-suite step の終了コード (分割③だけが 1)。失敗明細は報告に残らないため、同じ引数での単独の再現 (13:58:29 JST、stderr に `Test filter "./.opencode/plugins/ ./scripts/" had no matches in --cwd=…`) で原因を特定した。
- **根本原因**: (1) 入力を生成する script が、対象パスを 1 つの文字列に連結して gate の args に渡していた。(2) `--validate-input` は入力契約と既知 gate 引数契約を検査するが位置引数の内容は検査せず、その合格を実行可否の確認と誤認した。(3) 「引数を出力して確認する」と「実行する」を同じ操作の中で連続して行い、出力を確認する前に実行が始まった。(4) 1 回目の訂正は対象パスの配列を直したが、gate の引数を組み立てる箇所は分ける前の 1 つの文字列を使ったままで、2 回目は同じ誤りの反復になった。
- **自律対応内容**: gate の引数を対象パスの配列から 1 パス 1 引数で組み立てるように変え、引数に空白を含む場合は入力を書き出さない検査を生成 script に加えた。生成した入力の gate の args を目視で確認してから 3 回目を実行した。最初の失敗 2 回は取り消さず、完了記録コメント (8084957047) に残した。
- **ユーザー確認有無**: なし
- **REQ・Decision・Design影響**: なし
- **横展開観点**: 生成物 (入力 JSON) は「生成する」「内容を確認する」「実行する」を別々の操作に分ける。確認は生成 script の出力した引数そのものを読むことによって行い、`--validate-input` の合格で代替しない。数分を要する重い検証を伴う機械工程の入力は、実行前に gate のコマンドと引数を目視で確認する。失敗の訂正は、誤りの発生箇所 (文字列を連結している箇所) を全部特定してから行い、訂正後は同じ箇所が直ったことを確認してから再実行する。
- **再発条件**: 機械工程の入力を script で生成し、生成と実行を同じ操作の中で行うとき。失敗の訂正で、誤りの箇所をすべて直さずに再実行するとき。
- **予防策候補**: case-close の references の機械工程の手順に「入力の gate のコマンドと引数を実行前に確認する」「`--validate-input` の合格は入力契約の検証のみである旨」を明記する。gate 引数契約に空白を含む位置引数の検査を加えることは intake (2026-12-26-case-close-4518-close-mechanical-gate-joined-path-arg-selects-zero-tests) として起案。
- **想定反映先**: `agentdev-workflow-case-close` skill の references (終了判定記録と機械工程の手順)。`scripts/src/close_mechanical_steps.ts` は intake 経由。
- **関連**: Root Case #4518、learning `2026-12-26-case-close-4523-comment-post-advances-issue-revision-rerun-mechanical-before-close`
- **タグ**: `#case-close` `#close_mechanical_steps` `#機械工程` `#入力検証`

---
