---
id: 2026-12-15-case-close-4461-targeted-docs-guard-adjacent-tests-5s-timeouts
created_at: 2026-12-15T23:17:00+09:00
source: case-close capture (Root Case #4461 の case-close 機械工程 1 回目・2 回目の失敗と切り分け実験。オーケストレーターの自律解決の記録)
status: unreviewed
---

# targeted docs guard の直後に実行した試験 gate が bun の既定 5 秒 timeout で失敗する（gate の実行順で回避可能、原因未特定）

- **課題**: case-close 機械工程で、`targeted docs guard`（cli.ts --workflow case-close --files ...）の直後に実行した試験 gate が bun の既定 5 秒 timeout で失敗した（case-ready 試験 2 件、release 試験 `distribution-exclusion-consistency.test.ts` 1 件）。失敗時のシステム負荷は 5〜29% で高負荷はなく、CPU を占めるプロセスも見つからなかった（ウイルス対策は ESET Security）。前段に別の gate を置くか、targeted docs guard を最後に実行すると発生しない。原因は未特定
- **期待する処分**: (1) gate の実行順に依存しない仕組み（実 git 操作やファイル生成を伴う試験への明示 timeout の設定等）による恒久対応の検討、(2) 原因調査（cli.ts の --workflow 実行が、後続の bun test の起動やファイル生成を遅延させる要因の有無）。現行は case-close の gate 実行順を「試験 gate 先・targeted docs guard 最後」とする運用で回避している
- **出典**: Root Case #4461 の case-close 機械工程（1 回目・2 回目は exit 1、3 回目と再発行実行は全面合格）
- **実証根拠**: 切り分け実験で、targeted docs guard 以外の前段 gate、tsc、case-open 試験、integrity suite、機械工程の文脈、nested wrapper のいずれも後続試験を失敗させず、targeted docs guard の直後のみが trigger だった。guard 実行後の `git --version` の起動は正常。単独 loop 実行は branch と base で各 20 / 20 合格。gate ログと切り分け実験の記録は case-close の tmp 掃除で削除
