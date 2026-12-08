---
id: 2026-12-09-sidecar-covers-duplicate-across-sidecars-detected-as-duplicate-inconsistencies
created_at: 2026-12-09T00:52:00+09:00
source: case-close capture (PR #4409 の Findings/learning。Epic #4389 Wave 3 #4400)
status: unreviewed
---

# sidecar の covers を複数 sidecar で重複させると duplicate-inconsistencies が必ず検出される。統合による対応移設では移設先で既に成立している論理関係は重複追加ではなく整理（削除）が正

- **問題事象**: case-auto の 4 ファイル統合（PR #4409、#4400）で traceability/context-budget.yaml に統合先 SKILL.md への covers エントリを追加したところ、同一論理関係（artifact × role）の covers が複数 sidecar で部分集合として重複し、integrity checker の duplicate-inconsistencies（同一 artifact × role の複数情報源矛盾）が検出された
- **発生局面**: 実装（スキル本文統合に伴う traceability sidecar の対応移設）
- **検知方法**: traceability check（agentdev-traceability scripts/src/check.ts）の実行で duplicate-inconsistencies が検出された（実行担当 DEL-4400-3 が検知し、対応整理で解消後 pass=12 fail=0 を case-close が独立再現）
- **根本原因**: artifact × role の covers は単一情報源を正とすべき論理関係であるのに対し、統合元ファイルのエントリを消さずに統合先のエントリを追加したため、同一 covers が 2 sidecar に二重登録された
- **自律対応内容**: 統合先へのエントリ追加を撤回し、REQ-125-012/013/016 の implementation 対応が agentdev-workflow-case-auto.yaml の SKILL.md エントリで既に成立していることを確認した上で、context-budget.yaml は case-auto.yaml 単一情報源に整理した
- **ユーザー確認有無**: なし
- **Decision/REQ/spec影響**: なし
- **横展開観点**: 他スキル統合 Wave（#4401・#4402・#4403 は完了済みだが同種の sidecar 整理を含む）と将来の documents 統合作業で同じ誤りが再現し得る
- **再発条件**: スキル本文のファイル統合・改名で covers エントリの移設を行うとき、移設先の論理関係が別 sidecar で既に成立しているかの確認を省いた場合
- **予防策候補**: 統合による sidecar 対応移設の前に、移設先の論理関係（artifact × role）が既に別 sidecar で成立していないかを確認し、成立している場合は重複追加ではなく元 sidecar の整理（削除）を行う手順を checker 実行の remediation に併記する
- **想定反映先**: agentdev-traceability の checker remediation 文言、スキル統合を行う workflow（case-auto の統合手順参照）の注意書き
- **関連**: PR #4409、Issue #4400、traceability/context-budget.yaml、traceability/agentdev-workflow-case-auto.yaml
- **タグ**: `#traceability` `#sidecar` `#統合`
