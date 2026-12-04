---
id: 2026-12-04-ir016-manifest-regen-date-unconverged
created_at: 2026-12-04T22:10:00+09:00
source: case-open STEP-6 capture (Case #4368 / PR #4369)
status: unreviewed
---

# generate_indexes 再実行で投影先 manifest の generated_at のみ更新され IR-016 が計測日収束 step の対象外となった

- **問題事象**: generate_indexes が REQ 行追加で canonical（src 側）skill-projection-manifest.yaml を書換せず投影先（.opencode 側）の generated_at のみ本日へ更新し、IR-016（canonical と投影先の内容不一致）が NG。script の計測日収束 step の trigger は req-updated-freshness NG に限定されており IR-016 は自動補正されず手動 contingency になった
- **発生局面**: case-open STEP-4 機械工程（check_integrity 前置検査）
- **検知方法**: check_integrity（--changed）の IR-016 NG
- **根本原因**: generated_at は REQ 変更に無関係に再生成日を反映するが、計測日収束 step の trigger に IR-016 が含まれず収束対象外
- **自律対応内容**: canonical を投影先と同一変更（generated_at 追随）で更新し補正 commit（b40a8a6d6）。commit 後は script の --changed 検査が 0 対象になるため、main root 実体から --root 指定の全量 check_integrity を再実行し ok 23 / violations 0 を確認
- **ユーザー確認有無**: なし
- **Decision/REQ/spec影響**: なし
- **横展開観点**: case-ready / case-revise も generate_indexes と check_integrity の組み合わせは共通のため同様の補正が必要になり得る
- **再発条件**: generate_indexes が canonical を書換せず投影先 generated_at のみ更新する場合に再現
- **予防策候補**: 計測日収束 step の trigger へ IR-016 NG の追加（計測日収束対象の拡大）
- **想定反映先**: prepare_definition_pr.ts の計測日収束 step / integrity-engine の IR-016 収束契約
- **関連**: Case #4368（PR #4369）
- **タグ**: `#IR-016` `#計測日収束` `#generate_indexes` `#case-open`
