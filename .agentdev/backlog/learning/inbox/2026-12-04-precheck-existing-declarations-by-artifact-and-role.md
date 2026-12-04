---
id: 2026-12-04-precheck-existing-declarations-by-artifact-and-role
created_at: 2026-12-04T09:10:00+09:00
source: case-close capture (PR #4364 の Findings/learning。Epic #4351 stage 4)
status: unreviewed
---

# traceability sidecar への対応宣言追加前には、artifact パス × role 単位の既存登録事前突合を前置する

- **問題事象**: 新規要件行の implementation 宣言を新規 sidecar に作成すると、同一 artifact × role が既存 task sidecar（japanese-prose-correction.yaml 等）に登録済みの場合に duplicate-inconsistencies で手戻りとなる
- **発生局面**: case-run 委譲での traceability sidecar 編集（learning-capture 原則4 の宣言追加）
- **検知方法**: traceability check の duplicate-inconsistencies findings
- **根本原因**: 既存宣言の検索キーが component 名中心で、同一 artifact の既存登録を発見しにくい（`agentdev-traceability` references/sidecar-and-policy.md「対応宣言追加前の事前確認」節は存在するが発見性が低い）
- **自律対応内容**: 既存登録の確認後に宣言の配置を確定して手戻りを解消
- **ユーザー確認有無**: なし
- **Decision/REQ/spec影響**: なし
- **横展開観点**: 対応宣言追加前の事前突合（artifact パス × role 単位の既存登録確認）を、traceability sidecar 編集を含む case-run 委譲の標準手順として前置する
- **再発条件**: 新規 sidecar への宣言追加が既存 sidecar と同じ artifact を参照する場合
- **予防策候補**: 委譲プロンプトの標準手順に artifact × role での事前突合を明記し、検索手順の発見性を上げる
- **想定反映先**: agentdev-traceability の sidecar 編集手順・case-run 委譲プロンプトの標準手順
- **関連**: なし
- **タグ**: `#traceability` `#sidecar` `#duplicate` `#事前突合`
