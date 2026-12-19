---
id: 2026-12-19-case-close-4476-typecheck-exit-zero-usage-output
created_at: 2026-12-19T23:43:56+09:00
source: case-close capture (Root Case #4474 Wave-1 #4476 の case-close、PR #4478 本文「Findings/ Capture候補 / learning」)
status: unreviewed
---

## 2026-12-19: 検証コマンドの終了コード 0 だけを根拠に合格と記録しない

- **問題事象**: bun --cwd に package ディレクトリを指定した run typecheck は bun run の usage を出力して終了コード 0 で終わり、typecheck を実行していないにもかかわらず記録上は pass になっていた（DEL-4476-8〜10 の typecheck 記録 27 件。redo・redo2・redo3 各 9 件）。baseline: 2026-12-19、PR #4478 本文の typecheck 記録と記録補正
- **発生局面**: 検証（case-run の typecheck の実行と PR 本文への記録）
- **検知方法**: 保存ログの先頭行の確認（全 27 件が "Usage: bun run [flags] …" で、コンパイラ未実行）
- **根本原因**: bun --cwd と run script を組合せた引数形式が bun run の usage 表示へ解釈され、コンパイラが起動しないまま終了コード 0 を返すこと。終了コードだけを合格の根拠にしていたこと
- **自律対応内容**: 無効な 27 件を、正規形（package ディレクトリを cwd にした bun run typecheck）で再実行した記録に差し替えた。最終 HEAD f73568dff6d0256c1f0752e306a5f0da91d88e07 では変更 .ts のうち 26 ファイルが属する 12 package がすべて終了コード 0（stderr は bun の実行 echo のみ、diagnostic なし）
- **ユーザー確認有無**: なし
- **REQ・Decision・Design影響**: なし
- **横展開観点**: 検証記録では保存ログの先頭行（実行した script の echo）を確認し、usage・ヘルプ出力と終了コード 0 の組合せを不合格として扱う
- **再発条件**: bun --cwd と run script を組合せた引数形式で typecheck を起動し、終了コードだけを確認する場合
- **予防策候補**: 検証記録の様式へ保存ログの先頭行の確認を必須化する。typecheck の正規形を QG-4 の実行形態へ明示する
- **想定反映先**: agentdev-quality-gates QG-4（typecheck 実行形態）、agentdev-workflow-case-run scripts README
- **関連**: intake: 2026-12-19-case-close-4476-typecheck-bun-cwd-usage-exit-zero.md（.agentdev/backlog/intake/inbox/）、learning: 2026-12-19-case-close-4476-traceability-req-arg-comma-only.md・2026-12-19-case-close-4476-typecheck-package-mechanical-derivation.md（同じ検証記録の別の不備。.agentdev/backlog/learning/inbox/）。PR #4478
- **タグ**: `#typecheck` `#終了コード` `#検証記録`

---
