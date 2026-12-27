---
id: 2026-12-27-case-open-4546-replacement-anchor-phrase-mismatch-resolved-by-assembly-evidence-hash
created_at: 2026-12-27T21:29:00+09:00
source: case-open capture (Root Case #4546〔RU-0359〕の case-open。STEP-3 の DefinitionEdit 導出と Root Case 起票前の adversarial review で検出)
status: inbox
---

## 2026-12-27: 置換形式の artifact_action の「で始まる」句が現行文本と字義一致しないときは、assembly_evidence の old_text_sha256 が対象の全体行を特定する

- **問題事象**: ACT-DESIGN-007 の content は置換対象の bullet を「- DefinitionEdit の入力 JSON 組立後、newText の行構造」で始まる bullet と示したが、現行の Design reference の該当行は「- DefinitionEdit の入力 JSON 組立後、各編集の newText の行構造」であり、「で始まる」句は 0 回しか現れなかった。引用句だけでは置換対象の行を機械的に特定できない。
- **発生局面**: case-open STEP-3 の DefinitionEdit の oldText / newText 導出（`.agentdev/drafts/req-draft-case-workflow-contract-and-mechanical-fixes.md` の artifact_actions）。
- **検知方法**: content 中の「…」引用句を対象ファイルへ grep して出現数を数える検証（期待 1 に対して 0）。続いて assembly_evidence の当該 action の old_text_sha256 と、対象節内の候補行（全体行）の sha256 を突合したところ一致し、置換対象が bullet 全体行であることが確定した。
- **根本原因**: req-define の artifact_action の組立時点で、置換対象の説明に要約された句が使われ、現行文本の逐語部分文字列になっていなかった。assembly_evidence は対象の全体行の hash を保持していたため、復元は可能だった。
- **自律対応内容**: oldText を bullet 全体行（1 行）とし、newText を content に逐語で含まれる置換後の bullet（1 行）として適用した。適用後の受入検査で旧文の不在と新文の存在を確認した。
- **ユーザー確認有無**: なし。
- **REQ・Decision・Design影響**: なし。
- **横展開観点**: 置換形式（「旧」を「新」へ置換する）の content では、引用句は旧文の逐語部分文字列であることが前提。bullet 単位の置換のように content が全体行を含む場合は、assembly_evidence の old_text_sha256 を oldText の特定に使える。引用句の出現数が期待と違う場合は hash 突合で対象を確定してから編集を組む。
- **再発条件**: artifact_action の content が置換対象を要約句で示し、かつ assembly_evidence が全体行の hash を保持しているとき。
- **予防策候補**: req-define の artifact_action 組立で、置換対象の説明には現行文本の逐語部分文字列（または全体行）を使う。case-open の手順 1.5（content 完全性の確認）に「引用句の出現数が期待と一致しない場合は assembly_evidence の old_text_sha256 で対象を特定する」ことを明記する候補。
- **想定反映先**: `agentdev-workflow-case-open` skill の `references/root-case-and-definition-package.md`（手順 1.5）
- **関連**: intake `2026-12-27-case-open-4536-design-artifact-action-content-written-as-edit-instructions.md`、RU-0359
- **タグ**: `#case-open` `#definition-edit` `#assembly-evidence`

---

