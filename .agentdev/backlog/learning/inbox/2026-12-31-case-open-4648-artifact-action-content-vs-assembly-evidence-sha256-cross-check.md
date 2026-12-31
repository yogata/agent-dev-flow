---
id: 2026-12-31-case-open-4648-artifact-action-content-vs-assembly-evidence-sha256-cross-check
created_at: 2026-12-31T09:25:00+09:00
source: case-open capture (Root Case #4648〔RU-0372・RU-0375〕の case-open STEP-3 手順 1.5 で、draft の content 掲載と assembly_evidence の sha256 が不一致したことによる)
status: inbox
---

## 2026-12-31: artifact_actions の content 掲載は assembly_evidence の old_text/new_text sha256 と突合してから DefinitionEdit に使う（content の手動再記述は転記 drift を含み得る）

- **問題事象**: ACT-DESIGN-003（integrity-rule-catalog.md ルールインデックス節の一括置換）の content 掲載 27 行のうち IR-055 行が現行原文と 1 文字異なっていた（「検出」→「検査」）。baseline: draft commit cf753c05b、2026-12-31、`.agentdev/tmp/4648/build-input.mjs` による content 27 行の sha256（`6a16be8e…`）と assembly_evidence `new_text_sha256`（`899abf66…`）の突合で検出
- **発生局面**: Definition 変更（case-open の artifact_actions 適用前検証）
- **検知方法**: assembly_evidence の old_text_sha256 / new_text_sha256 と、content から組み立てた oldText/newText の sha256 の双方突合（行連結 + 末尾改行の有無の 2 形式で計算）
- **根本原因**: artifact_actions の content に節全体の置換後全文を掲載する様式では、req-define 側で現行原文を手動で再記述するため転記 drift が入り得る。assembly_evidence は checker が意図する置換結果（現行原文 + 宣言変更）を計測しており、content 掲載と別の文字列を参照していた
- **自律対応内容**: action 本文の宣言（「相違は 2 点のみ、他は現行原文のまま」）と assembly_evidence new_text_sha256 に一致する方（現行原文 + 2 変更）を適用し、content の誤記行は適用しなかった。適用後セグメントの sha256 が assembly_evidence と一致することで受入検査を成立させた。逸脱自体は intake として別保存
- **ユーザー確認有無**: なし（sha256 と宣言が一意に同じ側を指していた）
- **REQ・Decision・Design影響**: なし
- **横展開観点**: assembly_evidence がある update 系 action では、content 掲載をそのまま信頼せず、(1) 現行原文から oldText を取り出し old_text_sha256 と突合、(2) 宣言された変更を現行原文へ適用して new_text_sha256 と突合、の 2 段で content を検証する。不一致時は content 掲載ではなく sha256 側を採用し、逸脱を capture する（合意内容の変更ではないため差し戻し不要）
- **再発条件**: artifact_actions の content が節全体の置換後全文を含み、req-define 側で手動再記述された場合
- **予防策候補**: case-open の手順 1.5 content 完全性検証に「assembly_evidence sha256 との双方突合（行連結と末尾改行の両形式）」を明文化し、不一致時の扱い（sha256 側採用 + capture）を定める
- **想定反映先**: `agentdev-workflow-case-open` references（root-case-and-definition-package.md 手順 1.5）
- **関連**: intake `2026-12-31-case-open-4648-draft-artifact-action-content-listing-transcription-drift-ir055-line`、Root Case #4648、設計PR #4649
- **タグ**: `#case-open` `#artifact_actions` `#sha256` `#content-completeness`
