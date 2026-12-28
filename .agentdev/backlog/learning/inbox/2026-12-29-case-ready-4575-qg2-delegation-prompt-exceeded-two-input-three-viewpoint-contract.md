---
id: 2026-12-29-case-ready-4575-qg2-delegation-prompt-exceeded-two-input-three-viewpoint-contract
created_at: 2026-12-29T05:47:02+09:00
source: case-ready capture (Root Case #4575〔RU-0362〕の case-ready。STEP-6 の QG-2 独立検証の委譲 prompt が委譲契約の字面を超えたこと)
status: inbox
---

## 2026-12-29: 読取専用サブエージェントへの委譲は、workflow references の委譲契約（4 key）を先に確認し prompt の骨格としてから書く。観点と入力は契約の限定に合わせ、最終判定は親が確定する

- **問題事象**: case-ready STEP-6 の QG-2 独立検証の委譲で、委譲契約（readiness-and-cleanup.md「委譲の入力（2 点限定）」「委譲先の検証の観点（3 点限定）」「QG-2 全観点の判定と最終の pass / fail の確定は親エージェントが行う」）を確認する前に委譲 prompt を書いた。ドラフトと読み戻し本文以外に、判定基準ファイル（QG-2 reference、case-ready の SKILL.md と references、テンプレート）と補助証拠（残存報告、canonical の REQ 文書、先例 #4566 の本文）を入力へ含め、3 観点以外に 9 観点の適用と最終 verdict の提示を依頼した。委譲先は読取専用で副作用はなく、合意内容の原本はドラフトに限定されていたため判定の正当性は保たれたが、契約の字面から逸脱した。
- **発生局面**: case-ready（STEP-6 の QG-2 独立検証委譲。Epic の子 Issue 分割時のみ発動）。
- **検知方法**: 委譲起動後に readiness-and-cleanup.md の STEP-6 節を読み直し、委譲時最小契約（inputs / side_effect_boundary / output_contract / capture_handoff）と prompt を突合したことで検知。
- **根本原因**: 委譲契約を prompt の骨格として先に固定せず、QG-2 reference の 9 観点をそのまま委譲先の検証観点へ写したこと。委譲先の役割（候補と根拠の返却）と親の役割（全観点の判定と pass / fail の確定）の区分を prompt に明示しなかったこと。
- **自律対応内容**: 委譲先の返却は候補と根拠として扱い、QG-2 全観点の判定と最終判定は親が行い、逸脱とその取扱いを Issue #4575 の QG-2 判定記録コメントに明記した。委譲先は読取専用（side_effect_boundary の allowed は read_files / inspect_content / return_summary / return_evidence のみ）で、契約の side_effect_boundary は守られた。
- **ユーザー確認有無**: なし。
- **REQ・Decision・Design影響**: なし。
- **横展開観点**: 読取専用サブエージェントへの委譲は、対象 workflow の references に委譲契約があるかを先に確認し、契約の 4 key（inputs / side_effect_boundary / output_contract / capture_handoff）を prompt の骨格としてから本文を書く。委託する観点は契約で定められた数に限定し、契約を超える確認は親が直接行う。委譲契約に反する prompt を起動後に検知した場合は、返却を候補・根拠として扱い、最終判定を親が行った旨を記録する。
- **再発条件**: workflow の references に委譲契約が定められている工程（case-ready の QG-2 独立検証、case-close の gate_check など）で委譲 prompt を組むとき。
- **予防策候補**: 委譲契約の 4 key を prompt の例示として references または skill に置く（本 learning のみに記録し、intake は登録しない）。
- **想定反映先**: `agentdev-workflow-case-ready` references（委譲時最小契約の例示）
- **関連**: Root Case #4575、intake `2026-12-27-case-ready-4536-qg2-independent-verification-input-excludes-post-draft-additions`
- **タグ**: `#case-ready` `#委譲` `#QG-2`
