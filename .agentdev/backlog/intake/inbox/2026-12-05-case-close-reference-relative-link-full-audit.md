---
id: 2026-12-05-case-close-reference-relative-link-full-audit
created_at: 2026-12-05T21:02:37+09:00
source: case-close capture (Root Case #4377、PR #4379 本文「Findings/ Capture候補 / intake」。DEL-4377-3 由来)
status: unreviewed
---

# references/ 内の references/references/… と解決される壊れた相対リンクの全量点検

- **課題**: references/ 内から `references/…` を指す (references/references/… と解決される) 壊れた相対リンクが common-constraints.md にあり、本変更で修正済みだが、同種の壊れたリンクの全量点検は未実施
- **期待する処分**: references 配下の同種壊れた相対リンクの全量点検と修正
- **出典**: PR #4379 本文「Findings/ Capture候補 / intake」(DEL-4377-3)。Root Case #4377
- **実証根拠**: common-constraints.md の references/references/… と解決される壊れた相対リンクを DEL-4377-3 で修正済み (PR 本文記載)
