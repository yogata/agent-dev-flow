---
id: 2026-12-26-case-close-4518-apply-section-drops-required-marker-after-progress-heading
created_at: 2026-12-26T14:35:00+09:00
source: case-close capture (Root Case #4518〔RU-0356、Epic〕の case-close。最終本文の更新の前後での Issue 本文の比較と、子 Issue の本文の確認から)
status: unreviewed
---

# record-comments.ts の applySection はセクションを置換するときに見出し直後の `<!-- 【必須】 -->` を除去する。更新手順は必須セクションのマーカーの維持を求めている

- **課題**: `record-comments.ts` の `applySection` は、既存の同名セクションについて、見出しの行から次の `## ` 見出しまで (文書末尾のセクションでは後続の HTML コメント群の開始まで) を置換対象にする。Epic のテンプレート (`issue_desc_epic.md`) は `## 進行状況` の見出しの直後に `<!-- 【必須】 -->` を置くため、`## 進行状況` を `applySection` で置換すると、このマーカーは旧セクションの本文とともに除去される。関数は文書末尾の後続 HTML コメントは保持するが、見出し直後のコメントは保持しない。一方で `agentdev-issue-management` の更新手順は「テンプレート構造と必須セクション (`【必須】` マーカー付き見出し) を維持する」ことを求め、作成後の確認観点に「`【必須】` マーカー付き見出しの存在」を挙げる。マーカーの除去が仕様かどうかは README にも references にも記載がない。
- **期待する処分**: `applySection` が見出し直後の HTML コメントを置換対象から除外するか、マーカーはセクションの確定時に除去される仕様であることを README と references に明記するかの要否判断。
- **出典**: Root Case #4518 の case-close の最終本文の更新 (2026-12-26 13:53:06 JST)。更新前の本文には `## 進行状況` の直後にマーカーがあり、更新後の本文にはない。
- **実証根拠**: `src/common/skills/agentdev-workflow-case-run/scripts/record-comments.ts` の 296〜328 行 (`applySection`) と 334〜357 行 (`trailingCommentStartIndex` は文書末尾から逆走する)。`src/common/skills/agentdev-workflow-templates/templates/issue_desc_epic.md` の 44〜45 行。`src/common/skills/agentdev-issue-management/references/update-and-reconcile.md` の 53 行、`verification-and-history.md` の 16 行。2026-12-26 の GitHub の Issue 本文: #4521、#4522、#4523 は `## 進行状況` の直後にマーカーがなく、#4520 はある。#4518 は `applySection` による `## 進行状況` の置換で除去された。
