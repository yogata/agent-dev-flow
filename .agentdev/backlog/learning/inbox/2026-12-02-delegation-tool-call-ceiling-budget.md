---
id: 2026-12-02-delegation-tool-call-ceiling-budget
created_at: 2026-12-02T19:05:00+09:00
source: case-close capture (Issue #4302 / PR #4332 Findings の learning 候補。root 25 最終報告)
status: unreviewed
---

# 委譲が per-session の tool-call 天井 (150) に達すると未 commit の成果物が残る

- **問題事象**: 委譲が per-session の tool-call 天井 (150) に達すると、実装済みでも検証・commit・PR 作成が残ったまま中断する
- **発生局面**: 実行 / case-run の実装委譲 (長大な一括委譲)
- **検知方法**: 委譲セッションの最終報告 (天井到達の申し送り) と worktree の未コミット差分
- **根本原因**: 1 委譲に実装・検証・commit・push・PR 作成までを含めた場合、工程の長さに対して tool-call 予算が不足する
- **自律対応内容**: 回復委譲 (DEL-4302-3) を起動し、`git diff HEAD` の sha256 による成果物同一性の機械確認を経て commit・PR まで回収した
- **ユーザー確認有無**: なし
- **Decision/REQ/spec影響**: なし
- **横展開観点**: 長い委譲では実装完了時点で一度 commit させて恒久状態に置くと、以降の中断から回復しやすい
- **再発条件**: 1 委譲に複数工程を詰める場合
- **予防策候補**: 委譲プロンプトに tool-call 予算を明示し、実装完了時点での commit を指示に含める
- **想定反映先**: 委譲プロンプトの作成手順
- **関連**: Issue #4302、PR #4332
- **タグ**: `#delegation` `#tool-call` `#ceiling` `#recovery`
