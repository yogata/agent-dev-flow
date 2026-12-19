---
id: 2026-12-19-case-close-4476-bun-afterall-hook-timeout-unnamed-count
created_at: 2026-12-19T23:43:56+09:00
source: case-close capture (Root Case #4474 Wave-1 #4476 の case-close、PR #4478 本文「Findings/ Capture候補 / intake」)
status: unreviewed
---

# bun 1.3.6 でタイムアウトした afterAll hook が (unnamed) として 1 件計上されテストの総件数が +1 になる

- **課題**: bun 1.3.6 では、タイムアウトした afterAll hook が (unnamed) として 1 件計上され、テストの総件数が +1 になる。総件数の突合だけでは fail の由来を分類できないため、件数差の説明に hook の成否を含める候補
- **期待する処分**: 総件数を突合せる際の件数差の説明に hook の成否を含める規定
- **出典**: PR #4478 本文「Findings/ Capture候補」の intake。Issue #4476（Root Case #4474 Wave-1）
- **実証根拠**: c1534dfc69b381013a8435ffbf8e8f743ec32b9d（2026-12-19 11:17〜11:21 JST）の bun test ./src/ で 3056 pass / 2 fail・総数 3058（健全時は 3057 pass・131 files）。総数の +1 はタイムアウトした afterAll hook が (unnamed) として 1 件計上される bun 1.3.6 の挙動で、同じ構成の hook で再現した。記録: Issue #4476 の判断変更の記録コメント 7866662433、PR #4478 本文「bun test の初回失敗と原因（記録）」
