---
id: 2026-12-29-case-ready-4588-wave-hints-recommended-order-vs-longest-path-depth
created_at: 2026-12-29T15:20:00+09:00
source: case-ready capture (Epic #4588〔RU-0363〕の case-ready STEP-5 で、要件ドラフトの wave_hints が recommended_order の group として生成され、case-ready の Wave 割当規則（必須依存 DAG の最長経路深さ）と体系的に乖離したことの観測。監督指示により登録のみで処理は backlog-auto に委ねる)
status: unreviewed
---

# 要件ドラフトの case_open_hints.wave_hints が recommended_order の group として生成され、case-ready の最長経路深さによる Wave 割当と体系的に乖離する

- **課題**: 要件ドラフトの `case_open_hints.wave_hints` は `operation_units` の `recommended_order` の値ごとの group として生成される。case-ready STEP-5 の Wave 割当規則は「必須依存 DAG の最長経路深さと一致し、必須依存エッジが存在しない集合はすべて同一 Wave へ割り当てる」であるため、recommended_order が depends_on にない順序の偏好を含む場合、wave_hints は必ず最終構成から乖離し、すべての Epic で Epic 本文への「case_open_hints との乖離」の記録が必須となる。
- **実証根拠**: RU-0363 の要件ドラフト（commit f7078bb39）の wave_hints は 4 段（Wave 1 = OU-001〜008、Wave 2 = OU-009、Wave 3 = OU-010〜013、Wave 4 = OU-014）で、recommended_order 1 / 2 / 3 / 4 の group と完全に一致する。operation_units の depends_on は OU-010〜013 → OU-009 の 4 辺のみで、OU-009 は `depends_on: []` である。case-ready の規則では OU-009 は最長経路深さ 0 で Wave 1 に割り当てられ、最終構成は 2 段（Wave 1 = OU-001〜009 を担う 6 子、Wave 2 = OU-010〜013 を担う 4 子、前提 = #4595）となった。乖離の内容と理由は Epic #4588 本文「実行構成」の「case_open_hints との乖離」に記録した。
- **期待する処置**: backlog-review で、(1) req-define の wave_hints の生成を case-ready と同じ最長経路深さの規則に揃える、(2) wave_hints を「推奨順序であって Wave の指定ではない」旨を field 名か README で明記し、乖離記録の前提を整理する、のいずれかを判断する。個別の修正は行っていない。
- **出典**: Epic #4588 本文「実行構成」、要件ドラフト（git 履歴 f7078bb39）の operation_units と case_open_hints、`agentdev-workflow-case-ready` SKILL.md STEP-5「Wave 割当の決定的導出と最小性検査」。
