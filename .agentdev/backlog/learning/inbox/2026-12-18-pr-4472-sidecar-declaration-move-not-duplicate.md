---
id: 2026-12-18-pr-4472-sidecar-declaration-move-not-duplicate
created_at: 2026-12-18T22:53:00+09:00
source: case-run/case-close (Root Case #4467 Wave 2。PR #4472 本文 Findings / Capture候補 learning から capture)
status: unreviewed
---

## 2026-12-18: traceability sidecar のコンポーネント横断成果物参照は重複登録ではなく移管で行う

- **問題事象**: traceability sidecar の artifact×role 宣言を複数 sidecar へ重複登録すると duplicate-inconsistencies 検査で違反になる。completion-report.md の implementation 宣言（REQ-125-012/016）を context-budget.yaml と case-auto sidecar の両方に置く構成が問題になった
- **発生局面**: 実装（case-run。Epic #4467 Wave 2 Issue #4470 の sidecar 登録）
- **検知方法**: traceability check の duplicate-inconsistencies 検査と単一情報源不変条件の照合
- **根本原因**: artifact×role の宣言の単一情報源不変条件を跨ぐコンポーネント横断の成果物参照の移動手順が整備されていなかった
- **自律対応内容**: 宣言を case-auto sidecar へ移管し、context-budget.yaml 側は削除コメント付きで除去して単一情報源を維持。check で duplicate-inconsistencies 0 件を確認
- **ユーザー確認有無**: なし
- **REQ・Decision・Design影響**: なし（既存の単一情報源不変条件の適用）
- **横展開観点**: ある成果物の宣言を別コンポーネントの sidecar へ移す場合は「移管」（元 sidecar からの削除コメント付き）を用いる。重複登録は検査違反になる
- **再発条件**: コンポーネント横断の成果物参照を sidecar 間で動かす場合、または新規 sidecar に既存成果物の宣言を複製する場合
- **予防策候補**: sidecar 編集前に同一 artifact×role 宣言の既存登録有無を確認する手順の維持（ 既存 learning「same-artifact-role-declaration-check-before-append」と対になる移管パターンの整備）
- **想定反映先**: `agentdev-traceability` スキルの sidecar 規律（references/sidecar-and-policy.md）、case-run の宣言追随手順
- **関連**: PR #4472、Issue #4470、traceability/agentdev-workflow-case-auto.yaml、traceability/context-budget.yaml
- **タグ**: `#トレーサビリティ` `#sidecar` `#単一情報源`
