---
id: 2026-12-25-case-run-4508-child-task-result-unrecoverable-recover-from-durable-state
created_at: 2026-12-25T20:25:00+09:00
source: case-run capture (Root Case #4508〔RU-0355〕の Wave 1 の子 4 件を並行委譲した case-auto 工程 3 で親が観測)
status: inbox
---

## 2026-12-25: 委譲した子 task の結果が取得できない場合は PR と worktree の durable state から回収し、判定は親が別に起動した独立検証で行う

- **問題事象**: Wave 1 の子 4 件の実行を case-run から並行委譲したところ、完了した子 task の結果（セッションの出力）を親が取得しようとするとすべて取得エラー（`Error fetching messages: [object Object]`）となり、実行担当の報告（result、L2 タイムスタンプ、検証差分の申し送り）を親が読めなかった。子 Issue #4510 の実装担当は永続成果物（commit と PR）の完成後に、harness の無活動 timeout（30 分）で終了した。
- **発生局面**: case-auto 工程 3（case-run の並行 fan-out と result 受領）。
- **検知方法**: 委譲先 task の完了通知後、親が結果取得を実行してエラーとなった。
- **根本原因**: 委譲結果の受領経路が harness のセッション出力に依存しており、完了済み task の出力取得が harness 側で失敗した（利用者側の確認では子セッションの参照が 404）。原因の特定には至っていない。
- **自律対応内容**: case-run の回復系例外手順「成果物実在の回収」に従い、PR が実在する 4 件を再委譲せず、PR 本文（SSoT）と worktree HEAD を照合して成果物を回収した。独立検証は親が読み取り専用の検証者を別セッションで起動し、報告は親が指定した追跡対象外の報告ファイルへ書かせた。以降の委譲（case-close）でも報告ファイルの作成を指示に含めた。
- **ユーザー確認有無**: あり（利用者が結果取得不能の事実を確認し、再委譲しない方針を指示）
- **REQ・Decision・Design影響**: なし（既存の回復系例外手順の範囲内で解決）
- **横展開観点**: 委譲結果の受領経路が harness に依存している場合、親は委譲時に durable な成果物（PR、worktree HEAD）と、親が読める場所への報告ファイルの書き出しを指示しておく。結果が取得できないときも取得不能を失敗とみなさず、durable state で状態を判定する。
- **再発条件**: 完了した子 task のセッション出力を親が取得できなくなったとき（長時間実行や無活動 timeout の後）。
- **予防策候補**: case-run の委譲指示へ、最終報告を親が読める durable な場所（PR 本文または追跡対象外の報告ファイル）へ書き出す指示を明記する。
- **想定反映先**: `agentdev-workflow-case-run` の references/delegation-prompt-construction.md と references/delegation-and-result.md「回復系例外手順」
- **関連**: Root Case #4508、子 Issue #4510、#4511、#4512、#4513
- **タグ**: `#case-run` `#委譲` `#回復`

---
