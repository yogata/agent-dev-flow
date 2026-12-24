---
id: 2026-12-25-case-close-4504-blocked-detail-ssot-vs-record-comment-double-posting
created_at: 2026-12-25T02:52:03+09:00
source: case-close capture (Issue #4504〔Epic #4500 Wave 2〕の case-close。PR #4507 本文の Findings / Capture候補 の intake から回収)
status: unreviewed
---

# case-run SKILL.md の SSoT コメント記録と記録コメントの投稿主体の規定で 1 回の停止に記録コメントが 2 件になり得る

- **課題**: agentdev-workflow-case-run/SKILL.md は実行担当が blocked / failed の詳細を SSoT コメントへ記録するとし、record-comments-and-criteria.md は記録コメントの投稿主体を取りまとめとする。1 回の停止で記録コメントが 2 件になり得る。
- **期待する処分**: 停止時の SSoT コメントと停止の記録コメントの役割分担の明確化の要否判断。選択は intake pipeline の判断対象であり、本 item は現状の列挙のみを行う。
- **出典**: PR #4507 本文 `## Findings / Capture候補` の intake（取りまとめ（case-run）記載）。src/common/skills/agentdev-workflow-case-run/SKILL.md、record-comments-and-criteria.md。
- **実証根拠**: 完了条件 1 の読み下しで 2 文書の停止時の記録先の規定を照合した際に二重投稿の可能性を確認（PR #4507 本文の検証差分の記録）。
