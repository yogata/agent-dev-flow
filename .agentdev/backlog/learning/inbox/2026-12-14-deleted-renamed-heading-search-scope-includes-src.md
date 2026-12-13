---
id: 2026-12-14-deleted-renamed-heading-search-scope-includes-src
created_at: 2026-12-14T08:40:00+09:00
source: case-close capture (PR #4456 本文 Findings/Capture候補/learning。Issue 4452、Epic #4447 Wave 1)
status: unreviewed
---

# 削除・改名見出しの残存検索は src 配下を含む全体範囲で実施する

Design の references 統合による見出しの削除・改名では、docs/designs 配下以外の参照元に残存が生じた実例がある。配布物の PR テンプレート `src/common/skills/agentdev-workflow-templates/templates/pr_desc.md` が Design 名と節名で参照しており、Issue 4452 の記録時点で見出し名ではなく節内容の称呼になっていた（現行の見出しは case-close.md「targeted docs guard」）。

削除・改名した見出し名の残存検索は、Issue の検索範囲（src 配下を含む）の全体で実施する有効性の候補。
