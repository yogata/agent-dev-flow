---
id: 2026-11-30-opencode-run-cwd-project-resolution
created_at: 2026-11-30T09:01:00+09:00
source: case-close capture (Epic #4244 Wave-2 #4251/#4252/#4257 の case-close、PR #4283/#4282/#4281/#4284。.agentdev/tmp/case-close-4251/opencode-loadcheck/99-summary.json notes、Issue #4251 検証証拠コメント 7263632965)
status: unreviewed
---

# opencode run はプロセスの cwd では project を解決しない (--dir の明示指定が必要)

- **問題事象**: OpenCode 1.19.5 の `opencode run` は spawnSync の cwd 指定だけでは導入先を project として解決せず、directory=C:\Windows\System32 に落ちて projectID=global、skill 未広告となる。`--dir` の明示指定で解決した。
- **発生局面**: 検証 (OpenCode 実機読込確認)
- **検知方法**: 隔離導入先での OpenCode 実機読込確認 (loadcheck) で sessionDirectory が導入先と一致しないことを観測
- **根本原因**: opencode run の project 解決が子プロセスの cwd に依存しない実装
- **自律対応内容**: 実在の `--dir` option で導入先を明示指定し、agentdev-* の skill 54 件の読込を確認 (配置済み 54 ディレクトリと完全一致、読込経路 .agents/skills/)
- **ユーザー確認有無**: なし
- **Decision/REQ/spec影響**: なし
- **横展開観点**: OpenCode を子プロセス起動して検証するときは `--dir` を必ず明示する
- **再発条件**: cwd 指定のみで opencode run を起動した場合
- **予防策候補**: OpenCode 実機検証の手順テンプレートに `--dir` 明示を固定トークンとして含める
- **想定反映先**: OpenCode 実機検証の実行手順
- **関連**: .agentdev/tmp/case-close-4251/opencode-loadcheck/99-summary.json (証跡 04/05/07/09/10)
- **タグ**: `#opencode` `#実機検証` `#cwd`
