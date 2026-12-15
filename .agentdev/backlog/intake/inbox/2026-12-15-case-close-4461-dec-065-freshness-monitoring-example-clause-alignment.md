---
id: 2026-12-15-case-close-4461-dec-065-freshness-monitoring-example-clause-alignment
created_at: 2026-12-15T23:17:00+09:00
source: case-close capture (Root Case #4461、PR #4463 本文「Findings/ Capture候補 / intake」。発見元: stage 2 finding・REQ-129-006 対象)
status: unreviewed
---

# docs/decisions/DEC-065.md の「鮮度・残骸監視」の例示条項が、機構除去後の現行体制と整合するかの確認候補

- **課題**: docs/decisions/DEC-065.md に、旧監視削減カテゴリの例示として鮮度監視（索引類自動生成の AUTOGEN 鮮度検出）に言及する条項が残る。REQ-129-006 の改訂範囲は「上位の契約によって無効となった条項の整理と非意味修正」に限められており、例示の取扱いは確定していない
- **期待する処分**: DEC-065 当該条項の整合確認と、必要なら agentdev-decision-file-manager の承認済み Decision 直接編集チェックリスト（references/validation-and-consistency.md）に従う改訂の判断
- **出典**: PR #4463 本文「Findings/ Capture候補 / intake」。Root Case #4461（承認記録コメント 7725885283）
- **実証根拠**: stage 2 の独立検証が Decision 6 件の差分 20 hunk を承認記録コメント 7725885283 と照合し、差分は承認記録と一致した。当該例示条項は改訂対象外として残置された（実装 PR #4463 は docs/decisions/** のレコード本体を未変更）
