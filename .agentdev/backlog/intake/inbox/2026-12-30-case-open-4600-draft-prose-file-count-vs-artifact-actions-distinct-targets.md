---
id: 2026-12-30-case-open-4600-draft-prose-file-count-vs-artifact-actions-distinct-targets
created_at: 2026-12-30T02:10:00+09:00
source: case-open capture (Root Case #4600〔RU-0364〕の case-open STEP-3 で、要件ドラフトの頭注と case_open_hints が申告する REQ 編集の対象ファイル数が artifact_actions の実 target 集合と一致しなかったことの観測。監督指示により登録のみで処理は backlog-auto に委ねる)
status: unreviewed
---

# 要件ドラフトの頭注・case_open_hints に散文で書かれた編集対象ファイル数が artifact_actions の target 集合と一致しない（REQ 2 編集を「1 ファイル」と申告、実は 2 ファイル）

- **課題**: req-define が生成する要件ドラフトの YAML 頭注（`# 対象は docs/designs 32 ファイル（Design 編集 83 件）、docs/decisions 2 ファイル（5 件）、docs/requirements 1 ファイル（2 件）…`）と `case_open_hints.decomposition[]` の散文（`…docs/requirements 1 ファイルに跨るが…`）は、編集対象ファイル数を散文で申告するが、`artifact_actions[].target` の distinct 集合と一致しない場合がある。RU-0364 では REQ 編集 2 件（ACT-REQ-001 → docs/requirements/REQ-009.md、ACT-REQ-002 → docs/requirements/REQ-099.md）が 2 ファイルに跨るのに「1 ファイル」と申告した。Design 32 ファイル・Decision 2 ファイルは一致した。
- **実証根拠**: ドラフト commit 52a88aee9 の `artifact_actions` 90 件を解析すると、target の distinct は docs/designs 32・docs/decisions 2・docs/requirements 2 の計 36 ファイル（case-open の適用前検証で実測。設計 PR #4601 の `git diff --name-status origin/main HEAD` も 36 パス）。頭注と decomposition は「requirements 1 ファイル」。監督からの引継ぎ指示は「REQ 2 件〔REQ-099-036 の要約と REQ-009-002 の本数の修正〕」でありファイル数には触れていない。独立レビュー（oracle による忠実性照合）も「本文『REQ 2 編集・2 ファイル』が正しい。ドラフト側 decomposition[0] の『1 ファイル』が誤り」と判定した。
- **影響**: 編集の適用そのものには影響しない（`prepare_definition_pr.ts` は artifact_actions の target を機械的に読む）。影響は、Root Case 本文や PR 本文の件数記載をドラフトの散文から転記した場合に誤記が伝播する点にある。本 Case では適用前検証の実測値を本文に使い、誤記の伝播はなかった。ドラフトは case-ready 完了時に削除されるため永続成果物への残存はない。
- **期待する処置**: backlog-review で、(1) req-define のドラフト生成時に頭注・decomposition の件数を artifact_actions から機械的に導出する、(2) 何もしない（散文は参考情報であり、下流は artifact_actions を正とする運用を case-open の手順へ既に明記済み）、のいずれかを判断する。個別の修正は行っていない。
- **出典**: Root Case #4600 の case-open STEP-3（適用前検証と忠実性照合）。設計 PR #4601。
