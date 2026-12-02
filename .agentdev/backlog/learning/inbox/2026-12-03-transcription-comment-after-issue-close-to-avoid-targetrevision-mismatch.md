---
id: 2026-12-03-transcription-comment-after-issue-close-to-avoid-targetrevision-mismatch
created_at: 2026-12-03T08:24:00+09:00
source: case-close capture (Epic #4333 case-close DEL-4333-C1 対応記録コメント 7361697851 の Epic 横断 learning。委譲 DEL-4333-C2 で永続化)
status: unreviewed
---

# 転記を含む記録コメントはクローズ後に投稿する（コメント投稿は Issue revision を進め targetRevision 突合と競合する）

- **問題事象**: 完了記録コメントへの終了判定記録転記要件と、issue_close の targetRevision 突合の間に順序制約がある。コメント投稿は Issue revision を進めるため、転記を含む記録コメントをクローズ前に投稿すると targetRevision 突合の前提が崩れる
- **発生局面**: case-close（Epic #4333 の Epic クローズ）
- **検知方法**: 機械工程の受理判定（targetRevision 2026-12-02T22:46:38Z と issueUpdatedAt の突合）と記録コメント投稿の順序検討
- **根本原因**: GitHub のコメント投稿は Issue の revision（更新時刻）を進めるため、targetRevision を Issue 更新時刻と突合する機械工程は投稿順序に敏感
- **自律対応内容**: 転記を含む記録コメントの投稿をクローズ後に配置する順序を採用（Epic #4333 では機械工程 targetRevision 2026-12-02T22:46:38Z → issue_close reason: completed〔closedAt 2026-12-02T23:07:01Z〕→ 完了記録コメント 7361680393・対応記録コメント 7361697851 投稿〔23:11〜23:12〕）
- **ユーザー確認有無**: なし
- **Decision/REQ/spec影響**: なし
- **横展開観点**: 転記を含む記録コメントの投稿タイミングはクローズ後が安全（コメント投稿は Issue revision を進める）
- **再発条件**: 完了記録コメントの転記をクローズ前に投稿した場合
- **予防策候補**: case-close 手順に「終了判定記録転記を含むコメントはクローズ後に投稿」を明記する改善候補
- **想定反映先**: case-close workflow（記録コメント投稿手順）
- **関連**: `.agentdev/backlog/learning/inbox/2026-11-30-powershell-convertfrom-json-iso8601-datetime.md`（targetRevision の扱い・既存学び）、Issue #4333、Epic 対応記録コメント 7361697851
- **タグ**: `#issue-close` `#targetRevision` `#順序制約` `#記録コメント`
