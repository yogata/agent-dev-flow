---
id: 2026-12-07-cli-rule-requires-ir-id-unknown-logical-name-rulesrun-zero
created_at: 2026-12-07T21:50:00+09:00
source: case-close capture (PR #4386 の Findings/learning。Root Case #4383)
status: unreviewed
---

# cli.ts --rule は IR-XXX 形式の正規 ID を要求し未知の論理名はエラーなく rulesRun=0 で終わる

- **問題事象**: `cli.ts --rule` は IR-XXX 形式の正規 ID を要求し、未知の ID (`extensions-integrity` など論理名) を渡すとエラーなく rulesRun=0 で終わる (extensions-integrity = IR-056)
- **発生局面**: 検証（case-run #2 の追加検証 extensions-integrity 実行）
- **検知方法**: case-run #2 の追加検証で論理名 `--rule extensions-integrity` が rulesRun 0 で終わった記録 (証跡 `units/V-H-TS006-TS008/11-extensions-integrity`) と、`--rule IR-056` では rulesRun 1 / violations 0 / warnings 0 となった記録 (証跡 `units/V-H-TS006-TS008/11-extensions-integrity-ir056`)
- **根本原因**: PR 本文の記載範囲では未記録
- **自律対応内容**: 論理名 `--rule extensions-integrity` を不使用とし、正規 ID 形式の `--rule IR-056` を使用した。ルール名は `rules/ir-*.ts` の定義で正規 ID に解決して確認した
- **ユーザー確認有無**: なし
- **Decision/REQ/spec影響**: なし
- **横展開観点**: `cli.ts --rule` には IR-XXX 形式の正規 ID を渡す。論理名はエラーにならず rulesRun=0 で終わるため、実行の成否判定には rulesRun の値を確認する
- **再発条件**: `cli.ts --rule` に IR-XXX 形式以外の論理名 (`extensions-integrity` など) を渡す場合
- **予防策候補**: `--rule` に渡すルール名は `rules/ir-*.ts` の定義で正規 IR-ID に解決してから指定する
- **想定反映先**: PR 本文の記載範囲では未記録
- **関連**: PR #4386、Issue #4383、IR-056、`src/common/skills/repo-agentdev-integrity/scripts/cli.ts`、`rules/ir-*.ts`、`units/V-H-TS006-TS008/11-extensions-integrity-ir056`
- **タグ**: `#integrity-check` `#ir-id` `#rule-id`
