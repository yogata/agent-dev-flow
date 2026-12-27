---
id: 2026-12-27-case-ready-4546-projection-normalizes-fullwidth-parens-in-verbatim-req-quotes-and-grep-literals
created_at: 2026-12-27T22:45:00+09:00
source: case-ready capture (Root Case #4546〔RU-0359〕の case-ready。STEP-5 の子 Issue 本文作成と STEP-6 の QG-2 独立検証)
status: unreviewed
---

# 子 Issue 本文への逐語引用 (REQ 行) と grep リテラルで全角括弧が半角へ置き換わり、一致条件と 0 件検出の検出力が落ちた

- **課題**: case-ready が子 Issue 本文へ REQ 行を引用するとき (TS が「REQ ファイルの行が引用と一致すること」を合格条件とする場合) と、0 件検出の grep リテラル (「cli.ts（--changed）」) や試験の describe 名 (「入力検証（newText の行構造の事前確認）」) を引用するとき、本文を手で書き直すと全角括弧が半角へ置き換わる。REQ 行の一致条件は子 Issue が docs/ を編集できないため救済不能になり、grep リテラルは対象文書の全角の語形と一致しないため残存していても 0 件になり空振りで合格する。
- **期待する処分**: (a) 逐語引用は手書きせず、canonical (docs/requirements の行) から機械的に抽出して code span で埋め込む手順を case-ready の references へ明記する。(b) QG-2 の観点9 (投影完全性) または draft-id-residue-report に「REQ 行引用の canonical との逐語一致」を機械検査する項目を加えることを検討する。(c) 引用リテラルの文字種の変化 (全角括弧の半角化) を検出する検査の候補。
- **出典**: `src/common/skills/agentdev-workflow-case-ready/SKILL.md` STEP-4「Root Case 本文の更新」・STEP-5「Child Issue 本文」、`src/common/skills/agentdev-quality-gates/references/qg-2-acceptance-criteria-coverage.md` 観点9
- **実証根拠**: 2026-12-27 の case-ready 実行。#4548 の REQ-030-030 行引用と #4550 の REQ-061-012 行引用が半角括弧になり (「（REQ-030-027 の verbatim 包含突合）」→「 (REQ-030-027 …)」)、読取専用サブエージェントの独立検証が status fail (到達不能) を検出した。#4548 の TS-006 の grep リテラル「cli.ts（--changed）」と TS-013 の describe 名も半角になっていた。修正は canonical の行を docs/requirements/REQ-030.md・REQ-061.md から抽出して code span で埋め込み (バイト一致を script で assert)、リテラルは draft の「…」内の原文へ復元して、6 Issue を更新した。
