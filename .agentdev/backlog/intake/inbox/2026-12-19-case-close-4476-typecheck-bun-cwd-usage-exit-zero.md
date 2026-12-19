---
id: 2026-12-19-case-close-4476-typecheck-bun-cwd-usage-exit-zero
created_at: 2026-12-19T23:43:56+09:00
source: case-close capture (Root Case #4474 Wave-1 #4476 の case-close、PR #4478 本文「Findings/ Capture候補 / intake」)
status: unreviewed
---

# QG-4 の typecheck 実行形態に終了コードでは検出できない失敗形がある

- **課題**: bun --cwd に package ディレクトリを指定した run typecheck は bun run の usage を出力して終了コード 0 で終わり、コンパイラを実行しない。正規形（package ディレクトリを cwd にした bun run typecheck）と、保存ログの先頭行（実行した script の echo）の確認を QG-4 の実行形態へ明示する候補
- **期待する処分**: QG-4 の typecheck 実行形態への正規形と保存ログ先頭行確認の明示
- **出典**: PR #4478 本文「Findings/ Capture候補」の intake。Issue #4476（Root Case #4474 Wave-1）
- **実証根拠**: DEL-4476-8〜10 で保存した typecheck 記録 27 件（redo・redo2・redo3 各 9 件）が該当する。保存ログの先頭行は "Usage: bun run [flags] …" で、全 27 件でコンパイラ未実行を確認した（PR #4478 本文の記録補正）。無効な記録は正規形で再実行した記録に差し替え、最終 HEAD f73568dff6d0256c1f0752e306a5f0da91d88e07（2026-12-19）では 12 package がすべて exit 0。関連: agentdev-quality-gates QG-4・agentdev-workflow-case-run scripts README
