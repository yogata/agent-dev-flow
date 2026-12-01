---
id: 2026-12-01-evacuation-script-output-prefix-absolute-path-del4269-int
created_at: 2026-12-01T13:35:00+09:00
source: case-close capture (Epic #4244 Wave-7 #4269 の case-close と横断受入、PR #4296。PR #4296 本文 Findings / Capture候補 learning 4 件目 (統合委譲 DEL-4269-INT の実体験))
status: unreviewed
---

# bun test の退避スクリプト (spawnSync 形式) に出力接頭辞を渡すときは絶対パスを渡す。相対パスは process cwd に書かれ、専用 cwd で起動した場合に退避先がずれて証跡が見つからなくなる

- **問題事象**: 統合委譲の検証で、bun test・checker の退避スクリプトに出力接頭辞 (証跡ファイル名の接頭辞パス) を相対パスで渡した場合、checker を専用 cwd で起動すると証跡が別の cwd 配下に書かれて退避先から見つからなくなる事象が起きた
- **発生局面**: 実装 (case-run DEL-4269-INT の検証証跡の退避)
- **検知方法**: 証跡ファイルの実在確認 (退避先に書かれていないことに気づく)
- **根本原因**: 相対パスは process cwd を基準に解決されるため、spawnSync で起動した子プロセスの cwd が退避先を指す保証がない
- **自律対応内容**: 出力接頭辞に絶対パスを渡す運用に統一した (退避スクリプト run-bun-test.cjs・run-check.cjs 系の呼び出し)
- **ユーザー確認有無**: なし
- **Decision/REQ/spec影響**: なし
- **横展開観点**: spawnSync 系の退避スクリプトへのパス引数 (接頭辞・退避先・対象パス) はすべて絶対パスで渡す。専用 cwd を使う検証ほど cwd の基準を明示する
- **再発条件**: 相対パスの出力接頭辞を、専用 cwd で起動する検証の退避スクリプトへ渡したとき
- **予防策候補**: 退避スクリプトの引数検査で相対パスを拒否するか、絶対パスへの正規化を実装側で行う
- **想定反映先**: 検証退避スクリプト (run-bun-test.cjs・run-check.cjs 系)、委譲書の証跡退避の指示様式
- **関連**: PR #4296 本文 Findings / Capture候補 (恒久記録)、learning: 2026-12-01-resume-from-usage-limit-reuse-evidence-not-rerun.md (.agentdev/backlog/learning/inbox/、証跡の退避が再開の前提になる点で関連)
- **タグ**: `#退避スクリプト` `#spawnSync` `#絶対パス` `#証跡`
