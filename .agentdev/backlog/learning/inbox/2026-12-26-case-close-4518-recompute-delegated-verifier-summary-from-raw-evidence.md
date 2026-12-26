---
id: 2026-12-26-case-close-4518-recompute-delegated-verifier-summary-from-raw-evidence
created_at: 2026-12-26T14:35:00+09:00
source: case-close capture (Root Case #4518〔RU-0356、Epic〕の case-close。重い検証の委譲先の報告と素の証跡の突合から)
status: inbox
---

## 2026-12-26: 委譲先の検証報告の要約の件数と時刻は、完了記録へ転記する前に素の証跡から機械的に再集計して使う

- **問題事象**: 重い検証の委譲先 (書き込み禁止) の要約は、bun test 分割② の stderr の `fatal:` の行を 18 行と記載したが、stderr の実測は 34 行だった (2 種のメッセージ、いずれも fixture の OID に対する `git` の出力で、fail は 0 件)。同じ委譲先の進行記録は step0 (前提確認) の時刻を「2026-12-26 10:00 JST付近」と記載したが、最初の実行記録 (meta.json) の開始時刻は 13:19:30 JST で、10:00 JST に対応する実行記録はない。検証の判定 (3 分割とも終了コード 0、fail 0) と試験の件数 (1001 / 3093 / 264、32 / 133 / 16 ファイル) は素の証跡と一致していた。
- **発生局面**: case-close の QG-4 の検証を 3 つの検証担当へ委譲し、case-close が報告と素の証跡を突合するとき。
- **検知方法**: case-close が要約の件数と時刻を、stderr の行の機械的な集計 (2026-12-26 13:46 JST) と meta.json の開始時刻と突合した。完了記録コメントには再集計した値 (34 行) を書いた。
- **根本原因**: 委譲先の要約は証跡を読んでまとめた文章であり、件数と時刻は機械的な集計によらずに書かれていた。委譲先の報告は判定と証跡の所在を伝えることを主な目的としており、報告に書く数値を生ログから集計する指示になかった。
- **自律対応内容**: case-close が stderr の `fatal:` の行数を機械的に数え (34 行)、実行記録の時刻を meta.json から採って、完了記録コメントには再集計した値を書いた。要約の値は使わなかった。
- **ユーザー確認有無**: なし
- **REQ・Decision・Design影響**: なし
- **横展開観点**: 委譲先の報告のうち、完了記録に転記する数値 (件数、時刻、終了コード、sha) は、case-close が素の証跡 (stdout、stderr、meta.json) から機械的に再集計した値を使う。委譲先の要約は判定の方向付けと証跡の所在の索引として使う。委譲先の prompt には、報告に書く件数と時刻は meta.json と生ログから機械的に集計した値であることを必須指示として含める。
- **再発条件**: 委譲先の要約の数値を確認せずに完了記録へ転記するとき。
- **予防策候補**: case-close の委譲 prompt の必須指示に「報告の件数と時刻は meta.json と生ログから機械的に集計した値を添える」ことを加える。case-close の親の突合手順に「要約の数値は再集計して使う」ことを明記する。
- **想定反映先**: `agentdev-workflow-case-close` skill の references (独立検証の委譲と報告の突合の手順)
- **関連**: Root Case #4518、learning `2026-12-26-case-close-4520-run-gate-revision-and-prepush-record-in-delegation` (委譲 prompt の必須指示)、learning `2026-12-26-case-run-4522-delta-verification-starts-on-pushed-head-pr-body-reconciled-after` (申告値は実測の出力から転記)
- **タグ**: `#case-close` `#委譲` `#検証` `#突合`

---
