---
id: 2026-12-05-case-close-case-run-scripts-readme-test-map-completeness
created_at: 2026-12-05T21:02:37+09:00
source: case-close capture (Root Case #4377、PR #4379 本文「Findings/ Capture候補 / intake」。DEL-4377-2 由来)
status: unreviewed
---

# case-run scripts/README.md の構成図が tests/ 配下の試験を 3 本欠落している完全性確認

- **課題**: case-run scripts/README.md の構成図は tests/ 配下のうち 2 試験のみ記載し、process-conformance.test.ts、split-routing-pins.test.ts (既存)、移設した startup-cadence-pins.test.ts を欠落している。廃止スキル言及がないため張替え対象外だったが、構成図の完全性の観点で確認が必要
- **期待する処分**: 構成図と tests/ 実配置の突合と構成図の補完判断
- **出典**: PR #4379 本文「Findings/ Capture候補 / intake」(DEL-4377-2)。Root Case #4377
- **実証根拠**: 構成図記載 2 試験と欠落 3 試験 (process-conformance.test.ts、split-routing-pins.test.ts、startup-cadence-pins.test.ts) の差分 (PR 本文記載)
