---
id: 2026-12-05-worktree-buninstall-ir016-projection-pollution
created_at: 2026-12-05T03:50:00+09:00
source: case-close capture (PR #4373 の Findings/learning。Epic #4368 最終 Wave)
status: unreviewed
---

# worktree での bun install 依存整備は、検証後の生成物（node_modules・bun.lock）削除を後片付けとして明示運用する

- **問題事象**: worktree で `.opencode/skills/repo-*/scripts` へ bun install による依存整備を行うと、生成された node_modules・bun.lock が copy projection として IR-016（projection↔source 差分）検出対象になり pre-push が失敗する
- **発生局面**: 実装（case-run 委譲、worktree での bun test 依存整備）
- **検知方法**: pre-push hook（初回）の IR-016 大量検出（自変更起因の環境汚染）
- **根本原因**: bun install が worktree の .opencode projection 配下にも node_modules を作成し、copy projection の差分検出対象になった（vendored bundle 未生成の環境差への依存整備が projection を汚染）
- **自律対応内容**: 原因除去（生成物の削除）の上で pre-push を 1 回再試行し合格（鮮度 0 違反・整合性 OK 23 / NG 0・テスト 1207 pass / 2 skip / 0 fail）
- **ユーザー確認有無**: なし
- **Decision/REQ/spec影響**: なし
- **横展開観点**: worktree での依存整備は、検証後の依存エントリ削除を依存整備手順の後片付けとして明示運用する
- **再発条件**: worktree 内で bun install を実行し、生成物を除去せずに push する場合（再現性のある環境差）
- **予防策候補**: 依存整備手順に検証後の生成物（node_modules・bun.lock）削除を後片付け手順として明記する
- **想定反映先**: agentdev-git-worktree の worktree bun test 環境手順（worktree-bun-test-environment.md）・委譲プロンプトの標準手順
- **関連**: PR #4373（Epic #4368）、IR-016、`.opencode/skills/repo-agentdev-integrity/scripts`
- **タグ**: `#worktree` `#bun-install` `#ir016` `#projection`
