---
id: 2026-12-28-case-auto-4558-record-comments-apply-section-drops-template-comments-in-progress-section
created_at: 2026-12-28T15:06:00+09:00
source: case-auto capture (Root Case #4558〔RU-0360〕stage 3 の取りまとめ。子 Issue 3 件と親の進行状況（開始日時・正規状態）設定時に観測)
status: unreviewed
---

# record-comments.ts の applySection は「## 進行状況」セクションを全面置換するため、見出し直後のテンプレート注記コメント（`<!-- 【必須】 -->` と説明ブロック）が失われる。先例（#4546・#4552）では保持されている

- **課題**: `buildProgressSection` + `applySection` で進行状況セクションを置換すると、`lines.indexOf("## 進行状況")` から次の `## ` までが置換され、見出し直後の `<!-- 【必須】 -->` と Case Issue 工程記録モデルの説明コメントブロックが削除される（trailing comment 保持ロジックは文書末尾のコメントのみ対象）。一方、#4546（親）と #4552（子）のクローズ済み Issue 本文はコメントを保持したまま bullets のみ更新されており、運用と関数の挙動が一致しない。本工程の取りまとめは bullets のみをその場置換して先例に合わせた（関数未使用）。
- **期待する処置**: 次のいずれかに決める。(a) applySection が置換対象セクション内の先頭 HTML コメントブロックを保持する。(b) 取りまとめ手順（case-run references `delegation-and-result.md`「工程記録の取りまとめ反映」節）へ「進行状況の更新は bullets のみをその場置換し、applySection の全面置換を使わない」と明記する。
- **出典**: `src/common/skills/agentdev-workflow-case-run/scripts/record-comments.ts`（applySection）、Issue #4546・#4552 の本文（進行状況セクション）、Root Case #4558 と子 Issue #4560・#4561・#4562 の本文（本工程で bullets のみ更新）
- **実証根拠**: Root Case #4558 の case-auto stage 3（2026-12-28）。applySection 適用結果と編集前本文の差分がコメントブロックの削除を示し、bullets のみ置換では差分 1 行（子）・2 行（親）に収まることを差分比較で確認。
