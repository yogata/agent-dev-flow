---
id: 2026-12-05-case-close-reference-table-body-interleave-cross-check
created_at: 2026-12-05T21:02:37+09:00
source: case-close capture (Root Case #4377、PR #4379 本文「Findings/ Capture候補 / intake」。DEL-4377-1 由来)
status: unreviewed
---

# 他の references に「表の途中に本文段落が挿入される」構造不具合がないかの横断チェック

- **課題**: diagnostic-routing.md の旧構造にあった「表の途中に本文段落が挿入される」分断は表統合で解消済みだが、同種の構造不具合が他の references にないかの横断チェックは未実施
- **期待する処分**: references 全体を対象にした同種構造不具合の横断チェックの実施判断
- **出典**: PR #4379 本文「Findings/ Capture候補 / intake」(DEL-4377-1)。Root Case #4377
- **実証根拠**: diagnostic-routing.md の旧構造の分断を表統合で解消済み (DEL-4377-1 の実装記録。PR 本文記載)
