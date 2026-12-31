---
id: 2027-01-01-case-ready-4656-wave-hints-overlap-should-derive-from-ra-ownership-hints
created_at: 2027-01-01T02:30:00+09:00
source: case-ready capture (Root Case #4656〔RU-0369・RU-0370・RU-0377〕の case-ready STEP-5。要件ドラフトの case_open_hints.wave_hints と realization_actions の ownership_hints の突合で検出)
status: unreviewed
---

# 要件ドラフトの wave_hints が記す OU 間の変更対象重複が realization_actions の ownership_hints の対象ファイルと乖離していても、突合する仕組みがない

- **課題**: 要件ドラフトの `case_open_hints.wave_hints` は「OU-002 と OU-003 は src/common/skills/agentdev-workflow-case-run の SKILL.md と references/delegation-and-result.md を異なる節で修正するため、直列実行（OU-002 → OU-003）を推奨する」と記していた。一方、`realization_actions` の RA-004〜RA-006 の ownership_hints が列挙する対象ファイルで OU-002 と OU-003 が重複するのは `references/delegation-and-result.md` の 1 ファイルだけで、case-run の SKILL.md は RA-004（OU-002）のみが編集する。wave_hints の重複ファイルの記述が RA の対象ファイルと乖離していた。
- **実証根拠**: 要件ドラフト（main 1f06bc8be、`.agentdev/drafts/req-draft-cross-skill-reference-and-case-run-procedures.md`）の wave_hints と、RA-004（L798〜801: case-run SKILL.md「委譲結果と停止」節、delegation-and-result.md「工程記録の取りまとめ反映」節、record-comments.ts は変更しない）、RA-005（L811〜813: delegation-and-result.md「STEP-S4」節、delegation-prompt-construction.md、harness-delegation.md）、RA-006（L823〜825: case-auto SKILL.md、delegation-and-result.md「回復系例外手順」の状態表 (a)、real-state.ts は変更しない）を突合すると、重複は delegation-and-result.md のみ。case-ready の横断依存検査（`inspect_cross_dependencies.ts`）は Case 間の比較であり、同一 Case 内の OU 間の wave_hints と RA の突合は対象外だった
- **検知方法**: case-ready STEP-5 の構成判断で RA の対象ファイルから重複を確認した際に検出した（要件ドラフトの wave_hints をそのまま Root Case の競合リスク情報へ写す前に突合した）
- **根本原因**: req-define の wave_hints の立案が OU 単位の主題（OU-003 = case-run の委譲手順の更新）から「case-run の SKILL.md と references/…」と概略で書かれ、realization_actions の ownership_hints のパス集合との突合を経ていない。wave_hints と RA は同じ要件ドラフト内にあるが、両者の対応を検証する検査がない
- **自律対応内容**: Root Case #4656 の「実行構成」で RA の対象ファイルを正として重複（delegation-and-result.md の 1 ファイル、節は異なる）を記載し、要件ドラフトの wave_hints との乖離を明記した。子 Issue #4659・#4660 の拘束も同じ内容にした。要件ドラフトや req-define の手順は修正していない
- **ユーザー確認有無**: なし
- **REQ・Decision・Design影響**: なし（req-define の case_open_hints 策定と case-ready の実行構造確定の手順の課題）
- **横展開観点**: wave_hints の重複の記述が RA と乖離すると、case-ready の競合リスク情報・Wave 分離の判断・直列実行の推奨の入力が誤る。重複ファイルは RA の ownership_hints のパス集合の交差から機械的に導出できる情報であり、概略で書く必要がない
- **再発条件**: req-define が wave_hints を RA の対象ファイルと突合せずに記述し、case-ready が wave_hints をそのまま競合リスク情報へ写すとき
- **予防策候補**: (a) req-define の case_open_hints 策定時に、realization_actions の ownership_hints のパス集合から OU 間の重複ファイルを機械的に導出して wave_hints へ記述する、(b) case-ready の STEP-5（実行構造確定）に wave_hints と RA の対象ファイルの突合を確認する手順を加え、乖離時は RA を正として記録する
- **想定反映先**: `agentdev-workflow-req-define` references（case_open_hints 策定）、`agentdev-workflow-case-ready` references（実行構造確定）
- **関連**: Root Case #4656、子 Issue #4659・#4660、learning `2027-01-01-case-ready-4656-pr-diff-file-count-must-use-distinct-files-not-ra-sum`、既存 learning `2026-12-27-case-ready-4546-ownership-hint-annotation-distinguishes-reference-from-edit-target`
- **タグ**: `#req-define` `#case-ready` `#wave_hints` `#overlap` `#ownership_hints`
