---
id: 2026-11-30-bun-test-unhandled-error-skips-remaining-tests
created_at: 2026-11-30T09:01:00+09:00
source: case-close capture (Epic #4244 Wave-2 #4251/#4252/#4257 の case-close、PR #4283/#4282/#4281/#4284。PR #4283 本文 Findings/learning と検証差分 split2 行)
status: unreviewed
---

# bun test は unhandled error 発生時に当該ファイルの以後の test を集計から除外する

- **問題事象**: bun test は unhandled error 発生時に当該ファイルの以後の test を集計から除外するため、集計の test 数が本来より少なくなる (#4251 の split2 初回 4014 tests → 依存解消後再実行 4034 tests)。fail/error の由来分類を集計差だけで行うと誤分類する。
- **発生局面**: 検証 (case-run の bun test 正規 3 分割)
- **検知方法**: Ran の test 数の集計差 (4014 と 4034 の不一致) の観測
- **根本原因**: bun test の集計設計 (unhandled error 以降を集計から除外)
- **自律対応内容**: fail/error の由来分類を集計差だけでなくエラー本文で行い、依存解消後に再実行して件数を確定した
- **ユーザー確認有無**: なし
- **Decision/REQ/spec影響**: なし
- **横展開観点**: 件数の変化はエラー本文を根拠に分類する。Ran の test 数の一致も突合対象に含める
- **再発条件**: unhandled error を含む suite を実行し、集計差だけで由来を分類する場合
- **予防策候補**: 件数突合の基準に「Ran の test 数の一致」を含める
- **想定反映先**: bun test 件数突合の基準、検証手順
- **関連**: 2026-11-29-bun-test-counts-on-stderr.md、2026-11-23-bun-test-fail-origin-classification.md。baseline: PR #4283 検証差分 (DEL-4251-4、2026-11-30)、bun test ./src/ 初回 4013 pass / 1 fail / 1 error (Ran 4014 tests) → 依存解消後 4034 pass / 0 fail (Ran 4034 tests)
- **タグ**: `#bun-test` `#集計` `#件数突合`
