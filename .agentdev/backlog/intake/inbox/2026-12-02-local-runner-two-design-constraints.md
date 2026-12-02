---
id: 2026-12-02-local-runner-two-design-constraints
created_at: 2026-12-02T14:00:00+09:00
source: Epic #4244 横断受入 AC-10 の残処置 (root 17 報告の監督判断事項 5、RU-0338 / Issue #4320 の対象外事項)
status: unreviewed
---

# Local 実装の設計判断 2 件 (pr_merge の 1 Issue = 1 マージ結果制約、pr_read の state 判定)

- **課題**: Local 採用形態の実装に設計判断が 2 件残っている。(1) `pr_merge` が「1 Issue = 1 マージ結果」を制約として持つため、1 つの Issue に設計PR と実装PR の 2 つの PR が紐づく運用では 2 番目のマージ結果を扱えない。(2) `pr_read` の state 判定が「マージ結果セクションの存在 → merged」であるため、マージ済み Issue (設計PR のマージ結果が本文にある) で実装PR の `pr_create` の VERIFY が構造的に常に失敗する
- **期待する処分**: 2 件の制約を設計判断として明示的に受理するか、`pr_merge`・`pr_read` の契約を見直すかを正規経路 (Design 更新または新規 RU) で決める
- **出典**: root 17 の最終報告 (監督判断事項 5: AC-10 の残処置)、root 25 の最終報告 (Issue #4320 の対象外)
- **実証根拠**: AC-10 の評価 (L2 検証) で 9 命題の E2E を実測した際の観測 (2026-12-01〜02)。設計PR 付き Case で `pr_create` の VERIFY 失敗が構造的制約として記録された
- **関連**: RU-0333 (AC-10)、Issue #4320・#4321
