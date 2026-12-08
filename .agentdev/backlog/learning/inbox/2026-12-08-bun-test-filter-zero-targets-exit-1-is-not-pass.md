---
id: 2026-12-08-bun-test-filter-zero-targets-exit-1-is-not-pass
created_at: 2026-12-08T16:46:33+09:00
source: case-close capture (PR #4407 の Findings/learning。Epic #4389 Wave 2 #4403)
status: unreviewed
---

# bun test はフィルタ対象ディレクトリにテストファイルが無いと exit 1 (zero-targets は pass と扱えない)

- **問題事象**: `bun test <filter>` はフィルタに一致するテストファイルが 0 件のとき "filters did not match any test files" を出して exit 1 で終了する。0 件実行は静かに成功しない
- **発生局面**: PR #4407 (#4403) の case-run 検証 (分割① `bun test ./.opencode/skills/repo-agentdev-integrity/scripts/` が投影にテスト実体なく zero-targets で exit 1)
- **検知方法**: run-gate の label ごと exit コード観測と終了コードの機械受理 (0 件実行の成功扱いは検証方法の弱化)
- **根本原因**: bun test の filter は存在しない対象に対して静的な pass を返す設計ではなく、明示的な失敗を返す。テスト実体の所在と filter パスの整合を検証側が保証する必要がある
- **自律対応内容**: zero-targets の exit 1 を fail として記録し、正規形 (src パス・1101 pass) で検証義務を充足した (intake 候補としてパス修正も記録)
- **ユーザー確認有無**: なし
- **Decision/REQ/spec影響**: なし
- **横展開観点**: 分割実行・選択範囲実行の機械受理では「0 件実行の成功扱いなし」を exit コード含めて確認する。filter パスは実体の所在を確認してから使う
- **再発条件**: bun test の filter に投影・コピー構成上テスト実体が存在しないパスを指定した場合
- **予防策候補**: 検証手順に filter パスの実体存在確認 (ls / glob) を前置する。または正規形コマンドをテスト実体の所在パスに統一する
- **想定反映先**: learning-promote workflow、final-verification.md の bun test 実行形態契約周辺
- **関連**: #4403、PR #4407、同一観測の intake 1 件 (filter パスの正規形修正候補)
- **タグ**: `#bun-test` `#zero-targets` `#machine-acceptance`
