---
id: 2026-12-05-sidecar-precheck-existing-declarations-duplicate-inconsistency
created_at: 2026-12-05T03:50:00+09:00
source: case-close capture (PR #4373 の Findings/learning。Epic #4368 最終 Wave)
status: unreviewed
---

# 複数 component の sidecar が同一 artifact パス × role を宣言し得る構成では、sidecar 新設前に既存 sidecar 全体の artifact × role 突合を前置する

- **問題事象**: 複数 component の sidecar が同一 artifact パス × role を宣言し得る構成で、sidecar 新設前に既存 sidecar 全体の artifact パス × role 突合を欠くと traceability check の duplicate-inconsistencies で手戻りが発生する。本ケースでは新設 sidecar が既存 japanese-prose-correction.yaml と同一論理関係（learning-capture SKILL.md × implementation）で矛盾した
- **発生局面**: 実装（case-run 委譲での traceability sidecar 編集）
- **検知方法**: traceability check（初回）の duplicate-inconsistencies findings
- **根本原因**: sidecar-and-policy.md の所属事前確認（component 単位と artifact パス × role 単位の突合）の遵守不足。再現性のある手順上の注意点である（構造的欠陥ではなく手順遵守事象）
- **自律対応内容**: 撤回対象として新設 sidecar traceability/agentdev-learning-capture.yaml を削除し REQ-038-008 を既存 sidecar へ統合（所属訂正）。traceability check 再検証で pass（12 検査全 pass・missing-implementation なし）
- **ユーザー確認有無**: なし
- **Decision/REQ/spec影響**: なし
- **横展開観点**: sidecar 新設前に既存 sidecar 全体の artifact パス × role 突合を手順として前置する
- **再発条件**: sidecar 新設時に既存 sidecar と同一 artifact パス × role を宣言する場合
- **予防策候補**: sidecar-and-policy.md「対応宣言追加前の事前確認」の遵守（component 単位と artifact パス × role 単位の突合）を委譲手順で明示する
- **想定反映先**: agentdev-traceability の sidecar 編集手順・case-run 委譲プロンプトの標準手順
- **関連**: PR #4373（Epic #4368）、REQ-038-008、traceability/agentdev-learning-capture.yaml（撤回削除済み）。既存エントリ 2026-12-04-precheck-existing-declarations-by-artifact-and-role.md と同主題（統合は learning-promote の責務）
- **タグ**: `#traceability` `#sidecar` `#duplicate-inconsistencies`
