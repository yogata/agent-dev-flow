---
id: 2026-12-19-case-close-4476-traceability-req-arg-comma-only
created_at: 2026-12-19T23:43:56+09:00
source: case-close capture (Root Case #4474 Wave-1 #4476 の case-close、PR #4478 本文「Findings/ Capture候補 / learning」)
status: unreviewed
---

## 2026-12-19: 検証コマンドの引数形式は実行前提と照合する

- **問題事象**: トレーサビリティの check と coverage の --req はカンマ区切りのみを受理し、半角スペース区切りで複数の要件行を渡すと先頭の 1 行だけを検査して終了コード 0 で終わった（redo4・redo5 の check・coverage の記録 4 件。check は REQ-129-005 のみ、coverage は REQ-131-001 のみで total 2）。baseline: 2026-12-19、613f69321d9921dcf61df3947113ca6173aa38d8（redo4）と c1534dfc69b381013a8435ffbf8e8f743ec32b9d（redo5）時点の PR #4478 本文の記録
- **発生局面**: 検証（case-run のトレーサビリティ check・coverage の実行と記録）
- **検知方法**: 統括の受理確認で出力に含まれる対象 ID を確認して検出
- **根本原因**: コマンドの引数形式（カンマ区切り）を確認せずに半角スペース区切りで渡したこと。終了コード 0 だけで検査対象の全行を検査したと記録したこと
- **自律対応内容**: --req をカンマ区切りで指定して最終 HEAD f73568dff6d0256c1f0752e306a5f0da91d88e07 で再実行し、check は対象 6 行（REQ-129-005・REQ-131-001〜005）で 12 検査 pass / 0 fail、coverage は REQ-131-001〜005 に design 5・implementation 6 を全件返却（truncated: false）であることを確認して PR 本文の記録を修正した
- **ユーザー確認有無**: なし
- **REQ・Decision・Design影響**: なし
- **横展開観点**: 検証記録では出力に含まれる対象 ID の一覧と集計件数（coverage の counts.total）で検査対象の行数を確認し、コマンドの引数形式を実行前提と照合する
- **再発条件**: 複数値を受理する引数の区切り形式を確認せずに検証コマンドを実行する場合
- **予防策候補**: 検証記録の様式へ「出力に含まれる対象 ID の一覧」の記載を必須化する
- **想定反映先**: agentdev-traceability scripts README（引数形式）、agentdev-quality-gates QG-4 の検証記録
- **関連**: learning: 2026-12-19-case-close-4476-typecheck-exit-zero-usage-output.md（終了コード 0 を鵜呑みにした同種の記録。.agentdev/backlog/learning/inbox/）。PR #4478
- **タグ**: `#トレーサビリティ` `#引数形式` `#検証記録`

---
