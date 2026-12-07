---
id: 2026-12-07-dirname-output-verify-scripts-byte-copy-before-rerun
created_at: 2026-12-07T21:50:00+09:00
source: case-close capture (PR #4386 の Findings/learning。Root Case #4383)
status: unreviewed
---

# __dirname 配下へ出力を書く検証スクリプトの再検証は byte コピー後の証拠フォルダで実行し前回証拠を上書きしない

- **問題事象**: 検証スクリプトが `__dirname` 配下へ出力を書く設計の場合 (`ts001.cjs`、`ts003.cjs`)、元の場所での再実行が前回の証拠を上書きする
- **発生局面**: 検証（case-run #2 の差し戻し再検証）
- **検知方法**: PR 本文の記載範囲では未記録
- **根本原因**: スクリプトの出力先が `__dirname` 配下に固定されているため、同一場所での再実行が前回出力を置き換える
- **自律対応内容**: 再検証の前にスクリプトとパターン一式を証拠フォルダ (`units/V-D-TS003/`、`units/V-F-TS001-TS002/`) へ byte コピーしてから実行した (case-run #2 の TS-001・TS-003 は前回スクリプト・パターンの byte コピーを使用)
- **ユーザー確認有無**: なし
- **Decision/REQ/spec影響**: なし
- **横展開観点**: `__dirname` 配下へ出力を書く検証スクリプトの再実行は、byte コピーした証拠フォルダ側で行う
- **再発条件**: `__dirname` 配下へ出力を書く検証スクリプトを byte コピーせずに元の場所で再実行する場合
- **予防策候補**: 再検証の前にスクリプトとパターン一式を証拠フォルダへ byte コピーしてから実行する
- **想定反映先**: PR 本文の記載範囲では未記録
- **関連**: PR #4386、Issue #4383、`ts001.cjs`、`ts003.cjs`、`units/V-D-TS003/`、`units/V-F-TS001-TS002/`
- **タグ**: `#verification` `#evidence-preservation` `#rerun`
