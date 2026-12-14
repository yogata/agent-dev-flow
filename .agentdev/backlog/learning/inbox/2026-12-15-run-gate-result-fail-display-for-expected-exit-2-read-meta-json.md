---
id: 2026-12-15-run-gate-result-fail-display-for-expected-exit-2-read-meta-json
created_at: 2026-12-15T05:25:10+09:00
source: case-close capture (Root Case #4458、PR #4460 本文「Findings/ Capture候補」learning。DEL-4458-1 report §8 由来)
status: unreviewed
---

# run-gate の 1 行表示は終了コード 0 以外を一律 result=fail と分類する（期待終了コード 2 の検査の合否は meta.json の exitCode と stdout.log の報告 JSON で読む）

- **問題事象**: 要判断（終了コード 2）を期待する検査を `run-gate.ts` で実行すると、1 行サマリは `result=fail` と分類して表示する（0 以外を一律 fail 扱いの表示）
- **発生局面**: case-run 検証（draft-id-residue-report の報告専用呼び出しの終了コード確認。PR #4460）
- **検知方法**: meta.json の `exitCode` と stdout.log の報告 JSON を実読した時点
- **根本原因**: run-gate の 1 行表示の result 分類は期待終了コードの概念を持たず、0 以外を一律 fail 表示する仕様である
- **自律対応内容**: 期待終了コードが 2 の証跡読み取りは meta.json の `exitCode` と stdout.log の報告 JSON で行い、1 行表示の result 分類を合否判断に使わなかった
- **ユーザー確認有無**: なし
- **Decision/REQ/spec影響**: なし
- **横展開観点**: run-gate 経由の検証全般。終了コードの値域が 0 / 1 / 2 の検査（報告専用呼び出し等）は 1 行表示を合否に使わず meta.json を一次情報にする
- **再発条件**: 期待終了コード 2（要判断）の検査を run-gate でラップして実行し、1 行表示を読んで合否を判断した場合
- **予防策候補**: 要判断系検査は meta.json・報告 JSON で合否判定する手順を明記し、1 行表示の result を参照しない
- **想定反映先**: case-run の検証手順、run-gate 利用側の証跡読み取り手順
- **関連**: PR #4460、Root Case #4458（DEL-4458-1 report §8）、learning: 2026-12-03-run-gate-meta-json-stdout-path-points-to-log-files.md、2026-12-04-run-gate-meta-json-key-names-stdout-path.md（meta.json 読み取りの手がかり）
- **タグ**: `#run-gate` `#終了コード` `#証跡読み取り`
