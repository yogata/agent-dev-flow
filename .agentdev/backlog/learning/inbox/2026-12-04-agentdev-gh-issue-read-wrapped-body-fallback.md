---
id: 2026-12-04-agentdev-gh-issue-read-wrapped-body-fallback
created_at: 2026-12-04T09:10:00+09:00
source: case-close capture (PR #4365 の Findings/learning。Epic #4351 stage 4)
status: unreviewed
---

# Windows worktree で agentdev_gh issue_read の本文が折り返される場合、gh issue view + UTF-8 ファイル退避で回収できる

- **問題事象**: Windows worktree での GitHub Issue 本文取得で、`agentdev_gh` issue_read が `&lt;&lt;ccr:...&gt;&gt;` 形式で本文を折り返して返す場合がある
- **発生局面**: 子 Issue 本文の取得（チェックボックス評価・本文更新の前処理）
- **検知方法**: issue_read の応答形式の異常（折り返しマーカーの混入）を目視確認
- **根本原因**: agentdev_gh の応答経路（Windows 環境・大きい本文）での形式変換
- **自律対応内容**: 読取専用の `gh issue view --json body --jq .body` + UTF-8 ファイル退避で本文を回収した（gh の読取は許容経路）
- **ユーザー確認有無**: なし
- **Decision/REQ/spec影響**: なし
- **横展開観点**: Issue 本文の機械処理（本文更新・比較）は gh-body.mjs のような fetch→加工→compare の経路に統一し、折り返しの影響を受けない UTF-8 ファイル経由にする
- **再発条件**: Windows 環境で大きい Issue 本文を agentdev_gh で取得する場合
- **予防策候補**: 本文取得は UTF-8 ファイル退避を既定とし、tool 応答を直接パースしない
- **想定反映先**: case-open/case-close の Issue 本文更新手順（gh-body.mjs 経路）、issue-management スキルのエンコーディング対策節
- **関連**: なし
- **タグ**: `#agentdev_gh` `#issue本文` `#Windows` `#gh issue view`
