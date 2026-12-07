---
id: 2026-12-07-bun-test-summary-stderr-and-dynamic-expect-reference-only
created_at: 2026-12-07T21:50:00+09:00
source: case-close capture (PR #4386 の Findings/learning。Root Case #4383)
status: unreviewed
---

# bun test の結果サマリは stderr に出る。expect() 総数は参考値とし前後比較は pass / fail / skip / テスト数 / ファイル数で行う

- **問題事象**: bun test の結果サマリ (`N pass / M fail`、expect 数) は stdout ではなく stderr に出る。expect() 総数はリポジトリ内容に連動する動的 expect を含むため参考値しかない (case-run #2 の再測定では expect() 4772 → 4780 (+8) と変動したが pass / fail / skip とテスト数は不変)
- **発生局面**: 検証（case-run の bun test 結果集計）
- **検知方法**: case-run #2 の再測定差分集計 (前回 `bcdf4fba7` → 今回 `bfd23e8ca`。コマンド `bun test ./src/common/skills/repo-agentdev-integrity/scripts/`) で expect() 4772 → 4780 (+8) の変動に対し pass / fail / skip (1094 / 0 / 2) とテスト数 (1096 tests / 36 files) が不変であったことから連動する動的 expect と確認した (呼び出し元テストの特定は未実施)
- **根本原因**: expect() 総数にリポジトリ内容に連動する動的 expect が含まれるため参考値になる。結果サマリが stderr に出ること自体の原因は PR 本文の記載範囲では未記録
- **自律対応内容**: 前後比較を pass / fail / skip / テスト数 / ファイル数で行い、expect() 総数は参考値として扱った (1094 pass / 0 fail / 2 skip、1096 tests / 36 files を不変値として記録)
- **ユーザー確認有無**: なし
- **Decision/REQ/spec影響**: なし
- **横展開観点**: bun test の結果集計では結果サマリを stderr から読み、expect() 総数を前後比較の指標に使わない
- **再発条件**: bun test の expect() 総数を前後比較の指標に使う場合、または結果サマリを stdout から取り込もうとする場合
- **予防策候補**: bun test の前後比較は pass / fail / skip / テスト数 / ファイル数で行う
- **想定反映先**: PR 本文の記載範囲では未記録
- **関連**: PR #4386、Issue #4383、`bun test ./src/common/skills/repo-agentdev-integrity/scripts/`、TS-005 (3)
- **タグ**: `#bun-test` `#stderr` `#metrics-comparison`
