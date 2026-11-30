---
id: 2026-11-30-gh-json-comma-separated-single-arg
created_at: 2026-11-30T23:35:00+09:00
source: case-close capture (Epic #4244 Wave-4 #4258/#4260/#4261/#4265 の case-close、PR #4290/#4289/#4291/#4288。取りまとめの工程で観測した所見、Issue コメント取得 (gh api repos/.../issues/<N>/comments))
status: unreviewed
---

# gh CLI の --json フィールドはカンマ区切りの 1 引数で渡す ('title,body')。スペース区切りは "accepts at most 1 arg(s)" で失敗する

- **問題事象**: gh CLI の `--json` に複数フィールドをスペース区切り (`--json title body`) で渡すと、引数個数制限 ("accepts at most 1 arg(s)") で失敗する
- **発生局面**: case-close (Issue/PR 状態取得)
- **検知方法**: gh コマンドのエラー出力
- **根本原因**: `--json` はフラグではなく位置引数 (1 引数) としてフィールド列を受け取る設計
- **自律対応内容**: `--json 'title,body'` のカンマ区切り 1 引数形式に統一して取得した
- **ユーザー確認有無**: なし
- **Decision/REQ/spec影響**: なし
- **横展開観点**: gh の `--json` を使う取得は必ずカンマ区切り 1 引数で書く (shell のクォート内で 'title,body')
- **再発条件**: gh CLI の --json に複数フィールドを渡す場合
- **予防策候補**: 取得コマンドの実例を操作手順に置く
- **想定反映先**: agentdev-issue-management (gh 操作手順)、agentdev-host-github-guidance
- **関連**: learning: 2026-11-30-powershell-utf8-io-corruption.md (gh 出力の UTF-8 退避の規律と併用)
- **タグ**: `#gh-cli` `#GitHub` `#コマンドライン`
