---
id: 2026-12-31-case-open-4648-draft-artifact-action-content-listing-transcription-drift-ir055-line
created_at: 2026-12-31T09:25:00+09:00
source: case-open capture (Root Case #4648〔RU-0372・RU-0375〕の case-open STEP-3 手順 1.5 content 完全性検証で実観測した deviation。assembly_evidence の sha256 と action 本文の意図表明に合わせて適用済み。処理は backlog-auto に委ねる)
status: unreviewed
---

# 要件doc の artifact_actions content 掲載（節全体の置換後全文）が現行原文と 1 文字転記逸脱していた（IR-055 行「検出」→「検査」）。assembly_evidence new_text_sha256 は正しい方を指していた

- **課題**: ACT-DESIGN-003（docs/designs/integrity/integrity-rule-catalog.md「ルールインデックス」節の一括置換）の content に掲載された 27 行のうち、IR-055 のインデックス行が「導入先未解決参照**検査**」と 1 文字転記逸脱していた（現行原文と action 本文「相違は 2 点のみ、他は現行原文のまま」は「**検出**」）。content 掲載をそのまま適用すると ACT-DESIGN-003 の宣言範囲外の変更（IR-055 行の 1 文字変更）が混入する。
- **実証根拠**: draft の content 27 行の sha256 は `6a16be8e…`（行連結 + 末尾改行）で assembly_evidence `new_text_sha256: 899abf66…` と不一致。現行原文 26 行に「現行24件→現行25件」と「IR-080 行追加」の 2 点のみを適用した 27 行は `899abf66…` と一致（`.agentdev/tmp/4648/build-input.mjs` の出力）。old_text_sha256 `2092efd8…` は現行 85〜110 行と一致。適用後セグメントの sha256 が `899abf66…` と一致することを `verify-applied.mjs` で確認（設計PR #4649 の verbatim 突合）。
- **検知方法**: case-open 手順 1.5 の content 完全性検証（assembly_evidence の old_text/new_text sha256 と content の突合）。
- **根本原因**: req-define の artifact_actions 組立時に、節全体の置換後全文を現行原文から機械的に生成せず手動で再記述したため転記 drift が生じた。assembly_evidence は assemble-draft-section.ts の検証時に正しい方（現行原文 + 宣言変更）を計測しており、content 掲載と assembly_evidence が別々の文字列を参照していた。
- **自律対応内容**: action 本文の宣言（「相違は 2 点のみ、他は現行原文のまま」）と assembly_evidence new_text_sha256 に合わせて適用した（現行原文 + 2 変更）。content の誤記 1 行は適用していない。合意内容の変更はない。
- **ユーザー確認有無**: なし（sha256 と action 本文の意図表明が一意に正しい方を指していたため）
- **REQ・Decision・Design影響**: なし（適用結果は action の宣言どおり）
- **横展開観点**: case-open の content 完全性検証では、content 掲載の全文をそのまま oldText/newText に使わず、assembly_evidence の sha256 と突合してから使う。不一致時は action 本文の宣言範囲と sha256 が一致する方を採用し、content 掲載の逸脱を capture する。
- **再発条件**: req-define が節全体の置換を artifact_actions へ投影し、content に置換後全文を手動で再記述する場合。
- **予防策候補**: req-define の artifact_actions 組立で、節全体置換の content を現行原文からの機械的生成（宣言変更の適用）とし、assembly_evidence の new_text と同一文字列を content へ掲載する。または case-open の手順 1.5 に「content と assembly_evidence sha256 の突合不一致時は sha256 側を採用し逸脱を capture する」手順を明文化する。
- **想定反映先**: req-define Design（artifact_actions の content 生成規約）または agentdev-workflow-case-open references（root-case-and-definition-package.md 手順 1.5）。
- **関連**: `.agentdev/drafts/req-draft-integrity-frontmatter-id-path-rule.md` ACT-DESIGN-003、Root Case #4648、設計PR #4649、`.agentdev/tmp/4648/build-input.mjs`
- **タグ**: `#case-open` `#req-define` `#artifact_actions` `#content-completeness`
