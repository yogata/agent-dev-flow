---
id: 2026-11-30-bun-test-ci-true-summary-only
created_at: 2026-11-30T14:55:00+09:00
source: case-close capture (Epic #4244 Wave-3 #4253/#4254/#4268 の case-close、PR #4286/#4287/#4285。取りまとめ工程の観測。読んだ原文に明示記述が見つからなかったため取りまとめリスト内容を記録)
status: unreviewed
---

# bun test は CI=true 環境では test 名の一覧を出さずサマリーのみを出す (test 名の確認は CI を外すか -t で絞る)

- **問題事象**: CI=true の環境変数が設定されたシェルで bun test を実行すると、test 名の一覧 (個別の失敗明細) が出力されずサマリーのみになるため、失敗した試験の特定に追加実行が必要になる (取りまとめ工程の観測。今回読んだ検証証拠・レポート原文に明示的な記述は見つからなかった)
- **発生局面**: case-close (機械工程・検証の bun test 実行)
- **検知方法**: bun test 出力の確認 (サマリーのみで明細が不在)
- **根本原因**: bun test は CI 環境変数でレポーターの出力形式を変える
- **自律対応内容**: test 名を確認するには CI を外すか -t で絞り込む運用に整理した
- **ユーザー確認有無**: なし
- **Decision/REQ/spec影響**: なし
- **横展開観点**: bun test の明細が必要なときは CI=true を解除して実行する、または -t <テスト名> で対象を絞る
- **再発条件**: CI=true が設定された環境で bun test の失敗明細を確認する場合
- **予防策候補**: 検証用スクリプト (run-bun-test.cjs 等) で CI 変数を明示制御する
- **想定反映先**: 検証用ランナースクリプト、docs/knowledge (bun test の環境変数挙動)
- **関連**: 2026-11-29-bun-test-counts-on-stderr.md (bun test の件数サマリーは stderr 側、の既存学び)
- **タグ**: `#bun-test` `#CI環境変数`
