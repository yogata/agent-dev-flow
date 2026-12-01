---
id: 2026-12-01-qg4-4-split-parallel-verification-w6
created_at: 2026-12-01T08:54:00+09:00
source: case-close capture (Epic #4244 #4266/#4262 の case-close、PR #4295/#4294。launch-log.txt 07:09〜08:35、qg4-4266/ 各レポート、qg4-4262/ 各レポート)
status: unreviewed
---

# QG-4 独立検証を 1 Issue あたり 4 分担 (A 評価統括・B checker 群・C トレーサビリティ・D bun test) に分けて並行起動すると約 8 分で完了する (Wave-5 までの 1 本 21〜23 分より短い)

- **問題事象**: QG-4 独立検証を 1 本の委譲で行うと 21〜23 分を要していた (Wave-5 までの実績)。1 Issue の完了条件評価・checker 群・トレーサビリティ・bun test 3 分割を単一の子が直列に実行するため、壁時間が長く並行起動の待ち合わせも長くなる
- **発生局面**: case-close (QG-4 独立検証の委譲構成)
- **検知方法**: launch-log.txt の起動時刻と受領時刻の記録
- **根本原因**: 単一の子に多種の検証を直列で課すと壁時間が加算される
- **自律対応内容**: #4266 の 4 分担の所要実測: A (評価統括・verdicts 作成) 約 8 分 (07:09:25 起動 → 07:14 報告受領待ち)、B (checker 群) 約 5〜6 分 (07:09:45 起動 → 07:14 受領)、C (トレーサビリティ) 約 6 分 (07:10:06 起動 → 07:16 受領)、D (bun test 3 分割) 約 8 分相当 (07:10:27 起動、分割 3 実行中に中断したが 07:14〜07:19 の単独証跡で完了しており、実行窓の合計は約 9 分)。#4262 も再開後は同構成で 08:07〜08:27 に収束。役割の区分: A は verdicts.json を書き (判定)、B・C・D は事実の報告だけを書き、親が突合する。機械工程 (close_mechanical_steps pre-merge) と同一 worktree の bun test を重ねないため、D の完了後に機械工程を起動した (M1 は 08:07:30、D-4266 の分割 3 証跡確認は 08:07)
- **ユーザー確認有無**: なし
- **Decision/REQ/spec影響**: なし
- **横展開観点**: 計測前提の baseline: 2026-12-01 07:09〜08:35 +0900、#4266 worktree 39af7a1c5、#4262 70f4f2ccd → rebase 後 c40fef6ce、bun test 正規 3 分割 (14.10s / 134.17s / 300.89s)。4 分担では bun test を D の 1 本に集約し、機械工程との重複を避けられる
- **再発条件**: 1 本の委譲で完了条件評価から bun test までを直列に実行する構成のとき
- **予防策候補**: QG-4 は 4 分担 (A 判定・B checker・C トレーサビリティ・D bun test) で並行起動し、bun test は D に集約する。機械工程は D 完了後に起動する
- **想定反映先**: case-close workflow (QG-4 独立検証の委譲構成)
- **関連**: learning: 2026-12-01-parallel-qg4-verification-buntest-split3-overlap.md (2 本並行の分割 3 の重なりの実測。4 分担は重なりの解消も兼ねる)、2026-11-30-case-close-step-duration-baseline-w4.md、2026-12-01-case-close-step-duration-baseline-w5.md (.agentdev/backlog/learning/inbox/)、launch-log.txt 07:09〜08:35
- **タグ**: `#QG-4` `#独立検証` `#並行実行` `#所要時間`
