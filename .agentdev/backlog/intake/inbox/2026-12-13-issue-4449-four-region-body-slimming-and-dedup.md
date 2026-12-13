---
id: 2026-12-13-issue-4449-four-region-body-slimming-and-dedup
created_at: 2026-12-13T23:27:00+09:00
source: case-close capture (PR #4455 本文 Findings/Capture候補/intake。Issue #4449、Epic #4447 Wave 1)
status: unreviewed
---

# skills・integrity・local・quality 配下の本文の簡素化と重複所有の整理

- **課題**: docs/designs/skills・docs/designs/integrity・docs/designs/local・docs/designs/quality 配下の Design 文書の本文簡素化（REQ-128-001 型の対象区分の除去）と、integrity・local・quality を正規所有先・参照元とする重複の解消（REQ-128-002 型）は、REQ-128 の対象 4 領域のうち foundations（Issue #4449・OU-003）の対象外である。foundations との重複のうち skills 配下との正規所有が定まる部分（gram-15）のみ Issue #4449 が解消済みで、残りは分離が必要
- **期待する処分**: Epic #4447 の残単位（#4450〜#4452）が担当しない領域について、次の要件定義時点の候補として review する（領域をまたぐ重複の解消はマージ順序の適用外として本単位の対応表に記録済みの項目を含む）
