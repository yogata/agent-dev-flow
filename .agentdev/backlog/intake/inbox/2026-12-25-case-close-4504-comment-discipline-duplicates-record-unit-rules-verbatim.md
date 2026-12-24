---
id: 2026-12-25-case-close-4504-comment-discipline-duplicates-record-unit-rules-verbatim
created_at: 2026-12-25T02:52:03+09:00
source: case-close capture (Issue #4504〔Epic #4500 Wave 2〕の case-close。PR #4507 本文の Findings / Capture候補 の intake から回収)
status: unreviewed
---

# comment-discipline.md が record-comments-and-criteria.md の記録単位の規則をほぼ逐語で複製している

- **課題**: agentdev-issue-management/references/comment-discipline.md が、agentdev-workflow-templates の記録コメントの規律（record-comments-and-criteria.md）の記録単位の規則をほぼ逐語で複製している（正の帰属の明示あり）。片方だけが更新される drift の要因になる。
- **期待する処分**: 記録単位の規則の参照への集約（複製の削除と参照の追加）の要否判断。両文書へ規定を置いた経緯は Comment 利用規律を参照する経路からの到達性の確保（PR #4507 本文の対論型レビュー実施記録の緩和案却下）。選択は intake pipeline の判断対象であり、本 item は現状の列挙のみを行う。
- **出典**: PR #4507 本文 `## Findings / Capture候補` の intake（取りまとめ（case-run）記載）。src/common/skills/agentdev-issue-management/references/comment-discipline.md、src/common/skills/agentdev-workflow-templates/references/record-comments-and-criteria.md。
- **実証根拠**: PR #4507 の変更差分で comment-discipline.md（4 行追加）と record-comments-and-criteria.md（4 行追加）に同じ記録単位の規則が並行して追加された実差分。
