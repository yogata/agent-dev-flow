---
id: 2026-12-31-case-ready-ru0366-ts-threshold-grep-mismatch
created_at: 2026-12-31T00:30:00+09:00
source: case-ready capture (Root Case #4629〔RU-0366〕の QG-2 独立検証で実観測。draft test_strategy の件数閾値が grep の自然な結果と不一致だった 4 件の事実記録。機構の恒久修正の処理は backlog-auto に委ねる)
status: unreviewed
---

# test_strategy の件数閾値と grep の自然な結果の不一致 4 件（TS-006・TS-009・TS-007）

- **課題**: req-define の draft `test_strategy` に記載された件数閾値・件数前提のうち 4 件が、現行成果物に対する grep / 機械実行の自然な結果と一致しなかった。TS-006「挿入境界の節見出し 8 件」に対する実測は `^## adversarial-review (挿入境界|由来の停止伝播)（` で 12 行・12 ファイル（H1 含む 16）。TS-009「agentdev-adversarial-review Design の参照 0 件（申し送り 2 箇所以外）」の grep は Design 自身の題名（docs/designs/skills/agentdev-adversarial-review.md:2・:15）で自己ヒットし 4 件。TS-007「全量整合性チェック OK 24 / NG 0（IR-079 追加時は規則 24 件で維持）」は OK 件数（24）と実行ルール件数（23）の異なる単位の併記。TS-009「ACT-DESIGN-012〜029 適用 12 ファイル」の実在 target は 11 ファイル/18 編集。
- **実証根拠**: QG-2 観点 6 の事前実行（.agentdev/tmp/case-ready-4629/step6-qg2-prerun.json）と verifier 独立検証 2 ラウンド（Root Case #4629 コメント）の実測。main 実測値: 節見出し 12 行/12 ファイル、リンク形式 grep 2 件（自身除外後）、integrity 実行ルール 23 件 / OK 24、ACT-DESIGN-012〜029 target 11 ファイル/18 編集。
- **検知方法**: 完了条件に記載した grep・件数閾値を、確定済み成果物（merge 後 main）に対して事前実行して突合する QG-2 観点 6 の手順。
- **根本原因**: req-define の test_strategy 策定時点で、件数閾値の「件」の単位（行/呼出元/ファイル/規則/レポート OK）と grep の自然な結果（文書自身の題名ヒット・複数形式リンク）が機械実行で検証されていない。
- **自律対応内容**: QG-2 処置として Issue 本文の検証手段を単位明示〔行/ファイル〕・自己ヒット除外・増分表記〔OK 総数は実測で記録〕・実在ファイル数〔17 ファイル〔うち新規 3〕・11 ファイル/18 編集〕へ修正済み（#4629・#4633・#4635 issue_update）。
- **ユーザー確認有無**: なし（case-auto 内部 lifecycle の case-ready として実行。orchestrator の処置決定〔1〜8 採用・9 notify-only・R1〜R3 採用・R4 notification only〕に基づく検証手段の機械的修正のみ）
- **REQ・Decision・Design影響**: なし（検証手段・件数記述の正確化であり、義務・対象範囲・受入基準・REQ/Decision/Design は不変）
- **横展開観点**: test_strategy の件数閾値は、確定済み成果物への事前実行結果（grep 件数・実測値）を draft に残す運用、または「件」の単位を閾値ごとに明示する運用で再発防止できる（learning 2026-12-31-explicit-unit-for-count-thresholds も参照）。
- **再発条件**: req-define が件数閾値を含む test_strategy を作成し、成果物の実測なしで閾値を確定する場合。
- **予防策候補**: req-define の test_strategy 策定時に、grep 系検証手段を確定済み成果物に対して事前実行し結果を draft に残す手順の検討。QG-2 観点 6 の事前実行を req-define 側へ前倒しする検討。
- **想定反映先**: req-define Design（test_strategy 策定契約）または agentdev-workflow-req-define references。
- **関連**: Root Case #4629、.agentdev/tmp/case-ready-4629/qg2-independent-verification.md、.agentdev/tmp/case-ready-4629/step6-qg2-prerun.json、docs/designs/integrity/references/docs-check-scope.md。
- **タグ**: `#test-strategy` `#qg2` `#case-ready`
