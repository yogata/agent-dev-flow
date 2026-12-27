---
id: 2026-12-27-case-open-4536-line-end-append-rejected-by-line-structure-precheck
created_at: 2026-12-27T14:45:00+09:00
source: case-open capture (Root Case #4536〔RU-0358〕の case-open。STEP-4 の --validate-input による入力検証で検出)
status: inbox
---

## 2026-12-27: prepare_definition_pr の行構造事前確認は、既存行の行末への文字列追記を行区切りの連結として拒否する。行末追記は新行の追加か oldText の延長で表現する

- **問題事象**: DefinitionEdit で oldText が 1 行、newText が「oldText + 同一行の末尾に繋げる文字列」である編集は、`definition edit fails the line structure pre-check (appended content must start on a new line, not concatenated onto the last line of oldText)` として `--validate-input` で拒否された。意図は正当な行内追記（関連 SKILL の列挙へ 1 項目を加える）だったが、事前確認は newText が oldText を接頭辞として保持し追加内容が改行で始まらない場合をすべて連結エラーとして扱う。
- **発生局面**: case-open STEP-4 の入力 JSON 組立（numbering-policy.md の「## 関連情報」の関連 SKILL 行へ `repo-agentdev-integrity` を加える編集）。
- **検知方法**: `bun .agents/skills/agentdev-workflow-case-open/scripts/src/prepare_definition_pr.ts --input <input.json> --validate-input`（副作用なし）。エラーメッセージは対象ファイル名のみで編集特定までは示さないため、oldText が newText の接頭辞になる編集を入力 JSON からgrep して特定した。
- **根本原因**: `validateEditLineStructure`（prepare_definition_pr.ts）の連結検知は、oldText 全体を接頭辞として保持する newText の追加内容が "\n" で始まることを要求する。行末への同一行内追記はこの条件を満たせない。
- **自律対応内容**: 行末追記をやめ、直後に新行（`- 関連 SKILL（IR 採番）: …`）として追加する編集に変えて validate-input を通した。既存 bullet の文章内への割り込み追記は Design append の先例にもないため、表現としても新行のほうが整合した。行内の挿入（行の途中で oldText と newText が乖離する編集）と、oldText を変更点より後ろまで延長して newText が oldText を接頭辞としないようにする表現も事前確認を通る。
- **ユーザー確認有無**: なし。
- **REQ・Decision・Design影響**: なし。
- **横展開観点**: 行構造事前確認は「行の追加のみを許す」意図で、行末連結の誤組立を防ぐ仕様どおりの挙動。ただし正当な行内追記と誤組立を区別しないため、入力組立時には「行を丸ごと置き換える（乖離を oldText 内に作る）」か「新行を足す」かで表現する。
- **再発条件**: DefinitionEdit の newText が oldText を接頭辞として含み、追加内容が改行で始まらないとき。
- **予防策候補**: `definition-pr-and-idempotency.md` の STEP-4 手順に、行末への項目追加は新行で表現することを明記する。既存の intake（`2026-12-23-case-open-4490-line-structure-precheck-accepts-single-line-deletion.md`、RU-0359 の行構造事前確認の適用範囲の判断）と併せて検討する。
- **想定反映先**: `agentdev-workflow-case-open` skill の `references/definition-pr-and-idempotency.md`
- **関連**: intake `2026-12-23-case-open-4490-line-structure-precheck-accepts-single-line-deletion.md`、RU-0359
- **タグ**: `#case-open` `#prepare-definition-pr` `#definition-edit`

---
