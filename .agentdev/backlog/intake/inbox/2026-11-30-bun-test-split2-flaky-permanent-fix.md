---
id: 2026-11-30-bun-test-split2-flaky-permanent-fix
created_at: 2026-11-30T14:55:00+09:00
source: case-close capture (Epic #4244 Wave-3 #4253/#4254/#4268 の case-close、PR #4286/#4287/#4285。case-close-4253/post-merge/REPORT.md §3.1・§3.2、Issue #4253/#4254 検証証拠コメント、launch-log.txt 13:40:59・14:16:53)
status: unreviewed
---

# bun test 分割 2 (./src/) の負荷依存 flaky 3 件の恒久対策

- **課題**: bun test ./src/ に負荷依存の flaky がある。(1) agentdev-textlint-guard tests/parallel.test.ts:161「全件実計算 (再利用なし) のワーカー並列は逐次より短縮する」expected completed / received incomplete (31312ms)。(2) tests/runs.test.ts:378「通常再利用は実規則実行数を削減し、実測時間も短縮する」expected 20 / received 0。(3) trusted-distribution-gate/launcher.test.ts:553「rejects a long-line violation hidden past the scan budget (exit 7)」expected 7 / received 9。いずれも個別再実行で pass し、単独実行では fail しない。機械工程の並行実行でも環境依存 fail を誘発した (Wave-3 で 2 系統から観測)
- **期待する処分**: 3 件の恒久対策 (性能測定試験の負荷耐性化、固定入力・複数回測定の閾値緩和の検討、launcher 終了コード試験の隔離または待ち時間の見直し)
- **出典**: case-close-4253/post-merge/REPORT.md §3.1・§3.2、Issue #4253/#4254 検証証拠コメント 7269035785・7269532468、launch-log.txt 13:40:59・14:16:53
- **実証根拠**: post-merge 4253 の分割 2 初回 fail 3 件の試験名・メッセージ・所在。計測 baseline: 2026-11-30、HEAD 69fec0ff3 (main merge 後)、bun 1.3.6、bun test ./src/ (177 files、初回 4046 pass / 3 fail → 再実行 4049 pass / 0 fail / 2 skip、個別再実行 3/3 pass)。post-merge 4254・4268 (単独実行) では不発
- **関連**: learning: 2026-11-30-mechanical-step-not-run-under-parallel-load.md (並行実行時の運用、.agentdev/backlog/learning/inbox/)、2026-11-23-bun-test-fail-origin-classification.md
