id: 2026-11-29-gh-local-ts6133-parse-issue-unused
created_at: 2026-11-29T17:05:00+09:00
source: case-close capture（PR #4278 本文 Findings/learning・case-run DEL-4263-3 記録の回収。委譲 DEL-4244-W2-CLOSE-2）
status: unreviewed
---
agentdev-gh/local の typecheck が TS6133（runner-local.ts parseIssue 未使用）で exit 2（main 同一の既存欠陥）
**問題事象**: `src/common/tools/agentdev-gh/local` の `bun run typecheck` が TS6133（runner-local.ts:485 の `parseIssue` 未使用）で exit 2。main（13a1116b4 時点）と同一出力であり当該変更起因ではない既存欠陥。対象 Issue の完了条件外のため修正せず記録。
- **発生局面**: QG-4 checker 実測の補完 typecheck（worktree と HOST main の対照実行・2026-11-29）
**検知方法**: typecheck の exit 2 と TS6133 メッセージ
**根本原因**: 未使用識別子の残存（tsc noUnusedLocals 相当検査に引っかかる）。
- **自律対応内容**: 変更起因でないことを main 対照実行で確認し、対象外として記録（本件では修正しない）。
- **ユーザー確認有無**: なし
**Decision/REQ/spec影響**: なし
- **横展開観点**: local 版 Custom Tool の typecheck が導入系検査の前提になっている場合、既存 fail が後続検査を滞留させ得る。
- **再発条件**: runner-local.ts の未使用識別子が残ったまま typecheck を実行した場合。
- **予防策候補**: parseIssue の削除または使用、noUnusedLocals の対象調整のいずれかを整備工程で判断。
- **想定反映先**: `src/common/tools/agentdev-gh/local` の整備
**関連**: なし
**タグ**: `#typecheck` `#ts6133` `#agentdev-gh` `#既知欠陥`
