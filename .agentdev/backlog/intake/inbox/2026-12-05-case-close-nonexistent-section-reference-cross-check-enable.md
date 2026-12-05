---
id: 2026-12-05-case-close-nonexistent-section-reference-cross-check-enable
created_at: 2026-12-05T21:02:37+09:00
source: case-close capture (Root Case #4377、PR #4379 本文「Findings/ Capture候補 / intake」。DEL-4377-2 由来)
status: unreviewed
---

# 「実在しない節名への言及」の横断チェックを docs 横断診断の診断単位として有効化する

- **課題**: 吸収元に「実在しない節名への言及」(launch-environment.md、capture-boundaries.md) があり、本変更で実在節へ張り替え済みだが、同種の横断チェックを docs 横断診断の診断単位の観点として有効化する仕組みがない
- **期待する処分**: docs 横断診断の診断単位への「実在しない節名への言及」検査の有効化判断
- **出典**: PR #4379 本文「Findings/ Capture候補 / intake」(DEL-4377-2)。Root Case #4377
- **実証根拠**: launch-environment.md、capture-boundaries.md で実在しない節名への言及を検出し、本変更 (PR #4379) で実在節へ張り替え済み (PR 本文記載)
