---
id: 2026-12-04-complex-inline-node-e-scripts-break-in-powershell-quoting
created_at: 2026-12-04T09:10:00+09:00
source: case-close capture (PR #4363 の Findings/learning。Epic #4351 stage 4)
status: unreviewed
---

# PowerShell から node -e への正規表現を含む複雑なスクリプトのインライン渡しは quoting 衝突で壊れる

- **問題事象**: 正規表現を含む複雑な補助処理を node -e のインライン文字列で渡すと、PowerShell の quoting 衝突（引用符・エスケープ・展開の解釈差）で壊れる
- **発生局面**: 検証補助処理のインライン実行
- **検知方法**: スクリプトの構文エラー・意図しない展開の観察
- **根本原因**: pwsh と node の文字列解釈の差（引用符・エスケープ規則）がインライン渡しで衝突する
- **自律対応内容**: 正規表現を含む補助処理は .mjs ファイルへ分離してから bun/node で実行する方式へ統一
- **ユーザー確認有無**: なし
- **Decision/REQ/spec影響**: なし
- **横展開観点**: 複雑な補助処理はインラインで渡さずファイル化する（UTF-8 BOM なし・LF）。PowerShell の cmdlet・リダイレクトでの既存 UTF-8 ファイル読み書き規律と併せて遵守する
- **再発条件**: pwsh から node -e / bun -e へ複雑な文字列を渡す場合
- **予防策候補**: 補助処理の .mjs ファイル化を既定とする規約化
- **想定反映先**: 検証補助スクリプト手順・Windows 環境の実行手順（AGENTS.md の I/O 規律）
- **関連**: 2026-12-04-bun-e-relative-paths-resolve-against-cwd.md（インライン実行クラス）
- **タグ**: `#PowerShell` `#quoting` `#node-e` `#インライン実行`
