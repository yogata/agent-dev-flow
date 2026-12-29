---
id: 2026-12-29-case-close-4588-declared-vs-rerun-count-diff-multiset-id-match
created_at: 2026-12-29T21:20:00+09:00
source: case-close capture (Epic #4588〔RU-0363〕の最終 case-close。子 #4597 の case-close で ADF-COVERS のペア数の申告値と再実行値の差について case-run の統括が記録した観察を監督指示により登録)
status: inbox
---

## 2026-12-29: 申告された値と再実行した値で件数が違う場合（#4597 の ADF-COVERS の 23 ペアと 24 ペア）は、ID の列挙と重複を含む集合の一致（多重集合の一致）を機械的に確認できれば内容は同じ。実測値を正として差の由来を記録に併記する

- **問題事象**: 子 #4597 の case-close で、実行担当の検証証拠コメント（SSoT コメント）は ADF-COVERS の要件行 ID × 役割を「23 ペア〔implementation 9〕」と申告したのに対し、case-close の再実行では「24 ペア（design 14 + implementation 10）」となった。
- **発生局面**: case-close（子 #4597 の QG-4 検証。CC-2 ADF-COVERS 対応の多重集合不変）
- **検知方法**: 申告値と再実行値の件数の突合（23 と 24）。
- **根本原因**: 申告側の計数で REQ-002-027 の implementation の宣言が計上漏れになっていた（計数の表記差）。ID の列挙と多重集合は分離の前後で一致していた。
- **自律対応内容**: 分離前（`git show f7078bb39`）と分離後の ID × 役割の多重集合を機械比較し、24 ペア（design 14 + implementation 10）が前後で完全一致・減少 0 であることを確認した。実測値の 24 を正とし、差の由来（REQ-002-027 の implementation の計上漏れ）を case-close 評価記録コメント 8183415551 に併記した。
- **ユーザー確認有無**: なし
- **REQ・Decision・Design影響**: なし
- **横展開観点**: 件数の差は ID の列挙の一致（多重集合としての一致）を機械確認できれば内容面は同じとして扱い、実測値を正として差の由来を記録に併記する。ID の列挙ごと欠落している場合は内容の差になるため区別する。
- **再発条件**: 申告値が手動の計数や別の集計単位（役割別の内訳を除いた合計など）で書かれている場合。
- **予防策候補**: 検証証拠コメントには件数とともに ID の列挙（または多重集合の比較結果と内訳）を書く。
- **想定反映先**: `agentdev-workflow-case-run`（検証証拠コメントの様式）、`agentdev-workflow-case-close` references
- **関連**: Epic #4588、子 #4597（検証証拠コメント 8182864466・case-close 評価記録コメント 8183415551）
- **タグ**: `#adf-covers` `#count-reconciliation` `#multiset` `#case-close`
