---
id: 2026-12-05-case-close-command-workflow-second-token-failclosed
created_at: 2026-12-05T21:02:37+09:00
source: case-close capture (Root Case #4377、PR #4379 本文「Findings/ Capture候補 / learning」。DEL-4377-13 由来)
status: unreviewed
---

# コマンド本文の workflow 節に第 2 の agentdev-workflow-* トークンを書くと resolveCommandEntry が fail-closed する

- **問題事象**: コマンド本文の `## workflow` 節に第 2 の `agentdev-workflow-*` トークンを書くと resolveCommandEntry が fail-closed する (「workflow 節内トークンは 1 個」契約)。統合起因欠陥 1 の由来
- **発生局面**: 実装 (PR #4379 の DEL-4377-13、統合検証。統合起因欠陥 1 の修正)
- **検知方法**: 統合検証中の観察。DEL-4377-13 実装メモに知見として記録され、PR 本文 learning 候補へ記載
- **根本原因**: `## workflow` 節内の `agentdev-workflow-*` トークンは 1 個契約で解釈されるため、子 workflow への言及を prefix 付きで書くと契約違反になる
- **自律対応内容**: src/common/commands/agentdev/backlog-auto.md の workflow 節に追加された文の第 2 スキルトークンを prefix なしの「inspect-docs スキル」表記へ変更し、再検証 8 pass / 0 fail を確認 (PR 本文記載)
- **ユーザー確認有無**: なし
- **Decision/REQ/spec影響**: なし
- **横展開観点**: コマンド本文の workflow 節を編集する全ての場面
- **再発条件**: `## workflow` 節内に子 workflow への言及を prefix 付きの `agentdev-workflow-*` トークンで書き込む場合
- **予防策候補**: 子 workflow への言及は prefix なしの呼称 (例: 「inspect-docs スキル」) で書くのが現行の安全形
- **想定反映先**: コマンド本文の記述基準 (workflow 節の書き方)
- **関連**: PR #4379、Root Case #4377、(DEL-4377-13)、統合起因欠陥 1 (resolveCommandEntry 契約違反)
- **タグ**: `#case-close` `#PR4379` `#workflow節` `#fail-closed`
