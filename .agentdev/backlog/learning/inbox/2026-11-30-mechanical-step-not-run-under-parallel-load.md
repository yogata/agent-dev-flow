---
id: 2026-11-30-mechanical-step-not-run-under-parallel-load
created_at: 2026-11-30T14:55:00+09:00
source: case-close capture (Epic #4244 Wave-3 #4253/#4254/#4268 の case-close、PR #4286/#4287/#4285。case-close-4254/mech-premerge-run1/mech-premerge-summary.json (初回 fail) と mech-premerge/mech-premerge-summary.json (再実行 pass)、case-close-4253/post-merge/REPORT.md §3、Issue #4254 検証証拠コメント 7269532468、launch-log.txt 13:40:59・14:16:53)
status: unreviewed
---

# case-close の機械工程 (full integrity suite) は重い bun test と並行実行すると負荷依存で失敗する (直列実行と失敗由来分類を前置する)

- **問題事象**: #4254 の機械工程 (close_mechanical_steps pre-merge) の初回が、マージ後検証 (P1) の bun test と並行実行された負荷により tests-src の gate が exit 1 となり、verification-scope-selection と full-integrity-suite の 2 step が fail、終了判定記録 accepted false となった。同一 HEAD の bun test ./src/ 単独実行は 0 fail で、post-merge 検証の分割 2 初回も負荷依存 flaky 3 fail (textlint guard の並列短縮の性能測定 2 件: parallel.test.ts・runs.test.ts、launcher.test.ts の終了コード 1 件: expected 7 / received 9) を出した後、単独再実行で 0 fail。計測 baseline: 機械工程初回 = HEAD 9ceca29ca (PR #4287 head)、2026-11-30 13:25:25〜13:33:31 JST、close_mechanical_steps pre-merge。bun test 分割 2 = HEAD 69fec0ff3 (main merge 後)、2026-11-30、bun 1.3.6、bun test ./src/ (177 files、初回 4046 pass / 3 fail → 再実行 4049 pass / 0 fail / 2 skip)、単独確認 4077 pass / 0 fail / 2 skip (HEAD 9ceca29ca)
- **発生局面**: case-close (機械工程 STEP-3 とマージ後検証 STEP-5 の並行運用)
- **検知方法**: 機械工程の summary JSON の step status fail と accepted false、bun test の件数突合
- **根本原因**: 性能測定試験と終了コード試験が負荷依存で flaky であり、機械工程と重い検証が同一マシンの CPU/IO を競合する
- **自律対応内容**: 同一 HEAD で bun test ./src/ を単独実行して 0 fail を確認し、失敗由来を環境依存と分類してから機械工程を単独で再実行した (run2: 13/13 pass、accepted true)。失敗を合格へ変換していない
- **ユーザー確認有無**: なし
- **Decision/REQ/spec影響**: なし
- **横展開観点**: 機械工程と重い検証 (post-merge 検証・分割 bun test) は直列で実行する。失敗時は同一 HEAD の単独再実行で失敗由来を環境依存と分類してから機械工程を再実行する
- **再発条件**: 機械工程の bun test と別の重い検証が同一マシンで並行した場合
- **予防策候補**: case-close の工程設計で機械工程を排他的スロット (単独実行) に置く。bun test 分割 2 の flaky 3 件の恒久対策は intake に記録 (対応要否は別途判断)
- **想定反映先**: case-close workflow (STEP-3 機械工程と STEP-5 マージ後検証のスケジューリング)
- **関連**: 2026-11-23-bun-test-fail-origin-classification.md、2026-11-30-mechanical-gate-keeps-no-test-counts.md、2026-11-30-bun-test-split2-flaky-permanent-fix.md (恒久対策の intake、.agentdev/backlog/intake/inbox/)、mech-premerge-run1/mech-premerge-summary.json
- **タグ**: `#機械工程` `#flaky` `#bun-test` `#並行実行`
