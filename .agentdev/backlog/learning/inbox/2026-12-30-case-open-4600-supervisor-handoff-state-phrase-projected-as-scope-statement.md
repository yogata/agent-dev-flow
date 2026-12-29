---
id: 2026-12-30-case-open-4600-supervisor-handoff-state-phrase-projected-as-scope-statement
created_at: 2026-12-30T02:10:00+09:00
source: case-open capture (Root Case #4600〔RU-0364〕の case-open で、監督の引継ぎ指示にあった工程状態の語「RU の切り出しはありません」を Root Case 本文の目的へ範囲の申告として転記し、同じ本文の対象外「監督が別の RU として切り出す」と反転することを独立レビューが検出したこと)
status: inbox
---

## 2026-12-30: 監督の引継ぎ指示に含まれる工程状態の語（例: 「RU の切り出しはありません」）は Root Case 本文の範囲の申告として転記しない。範囲は agreed_items と指示の対象外列挙だけから投影する

- **問題事象**: 監督からの case-open 指示の冒頭に「RU の切り出しはありません」という工程状態の語があった。これは req-define の段階で当該 RU から兄弟 RU を切り出さなかった（RU-0363 の INDEX.md 軽量化のような後送がない）ことを述べたものである。case-open の実行者はこれを Root Case 本文の目的へ「RU の切り出しはない。」と転記した。ところが同じドラフトの AG-015・CR-009（Q2=2a）と指示の対象外列挙は「DEC-001 決定 6-4 と 3 文書の記述は後継 Decision を要する別 RU として切り出す」「INDEX.md の軽量化は完了後に監督が別の RU として切り出す」と定めており、同じ本文の対象外節もそのとおりに書いていたため、目的と対象外が相互に反転する本文になった。
- **発生局面**: Root Case 本文候補の生成（case-open STEP-2）。
- **検知方法**: Root Case 本文候補と Definition Package 構成案への独立レビュー（oracle による受け入れ義務の忠実性照合。合意済み入力起点）が「反転 1 件」として検出し、当該文の削除を提案した。単一 Case であることは「Epic は不要（Standard Case 1 Issue）」で既に表明されていたため、削除で情報は失われない。adversarial-review は本文候補が draft-data の機械的投影のみであるとして skip しており、skip 時の代替自己反証として実施した忠実性照合が検出した。
- **根本原因**: 監督の引継ぎ指示を「範囲の指示」と「工程状態の報告」に区分けせず、指示文を逐語的に本文へ投影した。指示の「RU の切り出しはありません」は req-define の産出物に関する状態報告であり、Case の対象範囲を定める合意済み入力（agreed_items・conflict_resolutions・対象外列挙）には含まれない。
- **自律対応内容**: 当該文を Root Case 本文から削除した（Issue 作成前）。あわせて、本文の範囲に関する記載は (a) agreed_items 15 件、(b) conflict_resolutions 9 件、(c) 指示の明示的な対象外列挙、の 3 源だけから投影し、指示のその他の語は転記しないことを本 Case の残りの工程で徹底した。
- **ユーザー確認有無**: なし（軽微な判断として推奨案を採り、理由を PR 本文と完了報告に記録）。
- **REQ・Decision・Design影響**: なし。case-open の手順（Root Case 本文候補の生成）における実施者判断の知見であり、正規成果物の変更は不要と判断する。
- **横展開観点**: 監督から case-open への引継ぎ指示（会話経由）に工程状態の語が含まれるすべての Case で成立する。特に「〜はない」「〜なし」の形で述べられる工程状態は、ドラフトの申し送り・後送・別 RU の記述と字面が似るため反転しやすい。
- **再発条件**: 監督の引継ぎ指示を Root Case 本文へ逐語的に転記し、ドラフトの agreed_items・conflict_resolutions・申し送りに「別 RU として切り出す」等の後送が含まれる場合。
- **予防策候補**: (1) Root Case 本文の目的には、合意済み入力に存在する範囲の申告だけを書き、監督指示の工程状態の語は転記しない。(2) skip 時の代替自己反証（忠実性照合）を本文候補への独立レビューとして実施し、本文内の目的と対象外の相互整合を確認項目に含める。
- **想定反映先**: `agentdev-workflow-case-open` references `root-case-and-definition-package.md`（Root Case 本文候補の生成手順。本文は要件doc の合意済み入力を投影し、新規に作成しない規定への補足）、`adversarial-review-integration.md`（skip 時の代替自己反証の記録義務）。
- **関連**: Root Case #4600、設計 PR #4601、RU-0364 の CR-009（Q2=2a）・AG-015、intake `2026-12-30-case-open-4600-draft-prose-file-count-vs-artifact-actions-distinct-targets.md`。
- **タグ**: `#case-open` `#root-case-body` `#fidelity-check` `#supervisor-handoff`
