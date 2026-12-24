---
id: 2026-12-25-case-close-4504-issue-operation-recovery-degraded-mode-ambiguous-new-vs-append
created_at: 2026-12-25T02:52:03+09:00
source: case-close capture (Issue #4504〔Epic #4500 Wave 2〕の case-close。PR #4507 本文の Findings / Capture候補 の intake から回収)
status: unreviewed
---

# issue-operation-recovery.md の縮退運用が記録コメントを新規投稿か追記か定めない

- **課題**: agentdev-issue-management/references/issue-operation-recovery.md は縮退運用で各呼出の前に「Issue コメントへの経過記録」を残すとし、新規投稿か追記かを定めない。記録単位ごとの 1 コメント新規投稿運用（本 Issue が配布物へ追加した規定）との整合が読み取れない。
- **期待する処分**: 縮退運用の経過記録の手順と記録単位ごとの運用の整合（新規投稿の明示等）の要否判断。選択は intake pipeline の判断対象であり、本 item は現状の列挙のみを行う。
- **出典**: PR #4507 本文 `## Findings / Capture候補` の intake（取りまとめ（case-run）記載）。src/common/skills/agentdev-issue-management/references/issue-operation-recovery.md。
- **実証根拠**: 独立検証の既出指摘 2 件の 1 件として同じ箇所が報告され、PR 本文の Findings へ登録された（PR #4507 本文の検証差分の既出区分）。
