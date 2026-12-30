---
id: 2026-12-31-explicit-unit-for-count-thresholds
created_at: 2026-12-31T00:30:00+09:00
source: case-ready capture (Root Case #4629〔RU-0366〕の QG-2 独立検証 round 1 findings 2〜5 から一般化した学び)
status: inbox
---

# 件数閾値の「件」の単位（行/呼出元/ファイル/規則/レポート OK）を閾値ごとに明示する

- **学び（一般化）**: 「節見出し 8 件」「リンク 0 件」「OK 24 件」のような件数閾値は、「件」の単位が異なると全部成立する。行数なのか呼出元数なのかファイル数なのか、レポートの OK 件数なのか実行ルール件数なのかを、閾値ごとに単位付きで書かないと、実行担当が読み取れる閾値にならず、QG-2 観点 6 の到達可能性検証で必ず不一致が見つかる。単位を明示する。
- **発生局面**: case-ready STEP-6〔QG-2 観点 6 事前実行〕。TS-006〔8 件 vs 実測 12 行/12 ファイル〕・TS-009〔12 ファイル vs 実在 11 ファイル/18 編集〕・TS-007〔OK 24 vs 実行ルール 23〕の突合で 3 件連続して不一致を検出した。
- **検知方法**: 完了条件の件数を、確定済み成果物に対する機械実行〔grep -c・bun test・レポート出力〕で実測して突合する（QG-2 観点 6）。
- **根本原因**: req-define の test_strategy が人間語の「件」を単位確定なしで draft に書き、成果物の機械実行結果と突合していなかった。
- **自律対応内容**: Epic #4629・child-2 #4633・child-4 #4635 本文の件数記述を単位明示へ修正済み〔行/呼出元数/ファイル/規則/レポート OK 総数・11 ファイル/18 編集・17 ファイル〔うち新規 3〕〕（issue_update・sha256 照合済み）。
- **ユーザー確認有無**: なし（orchestrator 処置決定に基づく検証手段の機械的修正のみ）
- **横展開観点**: 件数を含む完了条件はすべて「N 件（単位）」形式で書く。単位の候補は grep 行数・呼出元数・ファイル数・規則数・レポート OK 件数・編集箇所数で、grep と機械実行で自然に数えられる単位を選ぶ。
- **再発条件**: test_strategy に件数閾値を単位なしで書く場合全般。
- **予防策候補**: req-define の test_strategy 策定契約に「件数は単位付きで記述する」形式制約を追加する検討。
- **想定反映先**: req-define Design（test_strategy 策定契約）への反映候補。判断は backlog-auto 経路で行う。
- **関連**: intake 2026-12-31-case-ready-ru0366-ts-threshold-grep-mismatch、learning 2026-12-31-self-title-hit-exclusion-for-grep、Root Case #4629。
- **タグ**: `#count-threshold` `#unit-explicit` `#verification-design`
