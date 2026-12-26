---
title: "IR-076: markdown-bracket-quote-pairing"
status: accepted
created: 2026-12-20
updated: "2026-12-27"
detection_method_class: machine-check
implementation_path: [src/common/skills/repo-agentdev-integrity/rules/ir-076.ts, src/common/skills/repo-agentdev-integrity/rules/distribution-md-core.ts]
verification_path: src/common/skills/repo-agentdev-integrity/scripts/rules/rules.test.ts
---

# IR-076: markdown-bracket-quote-pairing

| Field | Value |
|-------|-------|
| rule_id | IR-076 |
| description | 配布対象 Markdown の本文段落・表セル・見出しについて、括弧と引用符の開き・閉じの対応を検証する。コードブロック内部は対象外とする |
| severity | strict |
| category | document-drift |
| detection_method | `checkBracketPairing`（`src/common/skills/repo-agentdev-integrity/rules/distribution-md-core.ts`、`rules/ir-076.ts` から呼び出し）。対照単位は段落（空行区切りで結合）・表セル・見出しの独立単位。開き（`（` `(` `[` `{` `「` `『` `“`）と閉じをスタックで対照し、閉じのない開き・開きのない閉じ・対応不一致を検出する。表セルの分割はエスケープ付きパイプ（`\|`）をセル境界としないため、パイプを含む括弧は分割後のセル本文で対照する。全角の縦棒（`｜`）はセルの区切りにも括弧にもならないため、分割と対照の対象にならない |
| affected_artifacts | [src/common/{commands,skills,tools,guards}/**/*.md, src/{opencode,senpi,codex,antigravity}/**/*.md] |
| related_req | [REQ-010-088] |
| related_design | [../integrity-rule-catalog.md, ../distribution-boundary.md] |
| gate_level | full-audit |
| false_positive_risk | 低。コードブロック内部・段落内の箇条書き英字マーカー（`a)` 等）・Issue 参照 `(Refs #N)` 形式は誤検出しない。`(Refs #N)` の `)` は `#` の直後の英字に続くため箇条書きマーカーとして中立化されず、閉じ括弧として対応する。表セルと見出しは箇条書きマーカーを中立化しないため、これらの単位に現れた `a)` 等は検出され得る。表と見出しは行単位の独立対照のため、複数行跨ぎの誤検出は発生しない。表セル内のエスケープ付きパイプ（`\|`）はセル境界として扱わず、全角の縦棒（`｜`）はセルの区切りにも括弧にもならないため、パイプを含む括弧を誤検出しない |
| regression_test | `scripts/rules/rules.test.ts` describe `IR-076: markdown-bracket-quote-pairing（REQ-010-088）`。正常系（対応する括弧・英字箇条書き・Issue 参照）・違反系（閉じのない開き・対応不一致）・境界系（表セルと見出しの独立対照）・許容系（コードブロック内、表セル内のエスケープ付き ASCII の縦棒を含む括弧、表セル内のエスケープなしの全角の縦棒を含む括弧。対照としてエスケープなしの ASCII の縦棒を含む同形入力が違反 2 件〔閉じのない開きと開きのない閉じ〕となることを固定する。全角の縦棒はエスケープを要しないため対照を持たない）・再現系（全角括弧 + `(Refs #N)` + 箇条書きの複合行）を同一ケースで保持 |
| finding_route | intake |
| triage_action | 対応する閉じ括弧・閉じ引用符を追記するか、過剰な開き括弧を削除する。例示としての意図的な片側表記はコードブロックへ移動する |
| last_verified | 2026-12-27 |

## 検査項目

| # | 検査項目 | 失敗時 |
|---|----------|--------|
| 1 | 段落・表セル・見出しの各対照単位で、開いた括弧・引用符が対応する閉じで閉じていること | strict fail |
| 2 | 閉じ括弧・閉じ引用符に対応する開きが対照単位内に存在すること | strict fail |
| 3 | 開きと閉じの種別対応（`（`↔`)` 等の種別不一致）がないこと | strict fail |

## exemption（許容条件）

| 対象 | 理由 |
|------|------|
| コードブロック内部 | 例示・サンプル出力は本文の散文対照の対象外（検証エンジン共通の走査除外） |
| 段落内の箇条書き英字マーカー（`a)` 等） | リストマーカーは括弧対照の対称形を持たないため、段落の対照前に中立化する。表セルと見出しは行単位の独立対照であり中立化しない |
| Issue 参照 `(Refs #N)` 形式 | `#` 直後の英字に続く `)` は箇条書きマーカーとして中立化されず、開き `(` に対応する閉じ括弧として対照する（コミットメッセージ規約の固定形式） |
| inline code（backtick 囲み） | パス・コード断片の例示は対照対象外 |

## hard governance 追加 gate の充足（DEC-001 決定4 の7条件）

1. 既存統制と重複しない: 既存 IR 群（IR-062 パス参照、IR-064 placeholder、IR-078 名前解決）は括弧・引用符の構文対照を包含しない
2. 既存統制を置換しない: 既存 IR の廃止・変更を伴わない新設である
3. 削除/統合/interface 縮小との関係: 検出器は IR-077 / IR-078 と配布 Markdown 収集・走査基盤を共有するが、対照ロジックは独立関数であり既存 interface を縮小しない
4. 実機能上の制約: 括弧の対応不一致は本文の意味読解を壊し、後続の名前解決（IR-078）の節名抽出も誤らせる
5. 機械的検証可能: スタック対照の走査のみで意味判断を要しない
6. 運用コスト: 検証エンジンの既存実行経路（full-audit / --changed）に乗り、追加の実行基盤を要しない
7. 例外条件と false positive 抑制方式: 本ファイル「exemption（許容条件）」に文書化済み

## See Also

- [integrity-rule-catalog.md](../integrity-rule-catalog.md)
- [rule-ownership.md](../rule-ownership.md)
- [IR-077-distributed-markdown-path-reference.md](IR-077-distributed-markdown-path-reference.md)（同一収集基盤を共有するパス参照実在）
- [IR-078-named-reference-resolution.md](IR-078-named-reference-resolution.md)（同一収集基盤を共有する名前解決参照実在）
