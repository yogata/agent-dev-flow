---
id: 2026-12-04-run-gate-meta-json-key-names-stdout-path
created_at: 2026-12-04T09:10:00+09:00
source: case-close capture (PR #4362 の Findings/learning。Epic #4351 stage 4)
status: unreviewed
---

# run-gate.ts の meta.json のメタキー名は stdoutPath / stderrPath（stdout.txt ではない）

- **問題事象**: run-gate.ts 経由の検証では meta.json に exitCode・stdoutPath・stderrPath が記録され、stdout/stderr は gates/&lt;label&gt;/stdout.log・stderr.log に保存される。メタキー名を stdout.txt 等と誤って想定すると証跡の回収に失敗する
- **発生局面**: case-run 委譲内の検証証跡の退避先確認（QG 検証の出力保全）
- **検知方法**: meta.json の実物を読んで記録キーを確認
- **根本原因**: 証跡配置の実装仕様（meta.json のキー名・gates/&lt;label&gt;/ 配下のログファイル名）が手順側の暗黙想定とずれている
- **自律対応内容**: meta.json 実物の確認に合わせて証跡参照を stdoutPath / stderrPath・stdout.log / stderr.log へ統一
- **ユーザー確認有無**: なし
- **Decision/REQ/spec影響**: なし
- **横展開観点**: スクリプトの出力契約（キー名・パス）を参照する処理は、実物の meta.json・usage 出力での確認を前置する
- **再発条件**: run-gate.ts の検証証跡を機械読み取り・回収する処理
- **予防策候補**: meta.json のキー名を定数共有またはドキュメント化し、参照側でハードコードしない
- **想定反映先**: run-gate.ts 利用側の証跡回収手順、検証証跡の退避・突合処理
- **関連**: なし
- **タグ**: `#run-gate` `#meta.json` `#証跡` `#キー名`
