---
id: 2026-12-31-case-close-4628-bun-test-junit-filtered-out-recorded-as-skipped
created_at: 2026-12-31T02:40:00+09:00
source: case-close capture (#4628 の QG-4 独立検証 capture handoff。bun 1.3.6 で `bun test -t <pattern> --reporter=junit` の filtered out が junit 上 `<skipped>` として記録される実測から)
status: inbox
---

## 2026-12-31: bun 1.3.6 で `bun test -t <pattern> --reporter=junit` の filtered out が junit 上 `<skipped>` として記録される。junit を名前レベル証跡として読む場合、`<skipped>` を実 skip と誤読しない

- **問題事象**: `bun test ./scripts/self/release/scripts-behavior.test.ts -t selection --reporter=junit` の実行で、junit XML は 45 testcase のうち 28 PASS / 0 FAIL / 17 を `<skipped>` として記録した。17 件は `-t selection` のフィルタで実行されなかったテスト（filtered out）であり、実 skip ではない。
- **発生局面**: #4628 の QG-4 独立検証（checkout 版 15 通り選択試験の名前レベル pass 確認）。
- **検知方法**: bun test の stderr サマリ（28 pass / 17 filtered out / 0 fail）と junit の testcase 数（45）を突合して filtered out 相当数が一致することを確認した。
- **根本原因**: bun の junit reporter はフィルタで除外されたテストを `<skipped>` 形式で出力する（bun 1.3.6 実測。版により挙動変更の可能性があるため版併記が重要）。
- **自律対応内容**: junit を読む際は「Ran N tests across M files」系の stderr サマリと testcase 数の突合を行い、`<skipped>` を実 skip の根拠にしない。件数の根拠は stderr 側とする。
- **ユーザー確認有無**: なし。
- **REQ・Decision・Design影響**: なし。
- **横展開観点**: junit reporter を名前レベル証跡として使う場合、`<skipped>` の意味（実 skip か filtered out か）をランナー版と起動引数で判別してから読む。件数突合は stderr サマリを根拠にする（qg-4-final-acceptance の件数突合規律と整合）。
- **再発条件**: bun test に `-t` フィルタを付けて `--reporter=junit` で実行し、junit の `<skipped>` を件数・状態の根拠に使う場合。
- **予防策候補**: junit の `<skipped>` 読取時に起動引数のフィルタ有無を併記する運用。
- **想定反映先**: `agentdev-quality-gates` references（bun test 正規形の証跡読取規律）
- **関連**: Issue #4628 の QG-4 判定記録コメント（merge 後正規形検証）
- **タグ**: `#bun-test` `#junit` `#case-close`
