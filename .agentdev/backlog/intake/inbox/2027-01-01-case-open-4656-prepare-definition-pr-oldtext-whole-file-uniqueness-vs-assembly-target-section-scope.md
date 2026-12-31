---
id: 2027-01-01-case-open-4656-prepare-definition-pr-oldtext-whole-file-uniqueness-vs-assembly-target-section-scope
created_at: 2027-01-01T01:05:00+09:00
source: case-open capture (Root Case #4656〔RU-0369・RU-0370・RU-0377〕の case-open STEP-3 適用前検証で実観測した deviation。oldText を行全体へ広げて回避済み。既存 intake 2026-12-31-case-open-4648-* は行構造事前確認の別様式であり、本件は oldText 一意性のスコープ不一致)
status: unreviewed
---

# req-define の組立検査は update の oldText 一意性を対象セクション内で判定するが、prepare_definition_pr.ts はファイル内一意を要求する（短い語句の oldText が他節にもあると機械工程が fail-closed する）

- **課題**: ACT-DESIGN-016（`docs/designs/integrity/rules/IR-062-reference-path-existence.md`「8項目存在条件の充足」節の invariant 行）の update oldText「実ファイルを指す」は、要件docの assembly_evidence で old_text_count_check 合格（expected_old_count 1、scan_scope: target section only）している。同じ語句が同一ファイルの他節にもある（検出対象の説明、カタログフィールドの計 3 か所）。case-open 機械工程の `applyDefinitionEdit`（prepare_definition_pr.ts）は oldText のファイル内一意（出現 1 件）を要求し、2 件目の出現で `definition edit target is not unique` を fail-closed で返す。組立検査の合格は機械工程の通過を保証しない。
- **実証根拠**: 適用前検証（`.agentdev/tmp/case-4656/verify-actions.ts`、main 1f06bc8be、2027-01-01）で ACT-DESIGN-016 の oldText 出現数はファイル内 3 件、対象セクション内 1 件。43 操作のうち 42 操作はファイル内 1 件。`src/common/skills/agentdev-workflow-case-open/scripts/src/prepare_definition_pr.ts` の `applyDefinitionEdit`（313 行目から）は `content.indexOf(edit.oldText, first + 1) !== -1` を失敗扱いとする。
- **検知方法**: 手順 1.5（artifact_actions 適用前検証）で oldText のファイル内出現数と対象セクション内出現数を機械計数した。機械工程を呼び出す前に検出した。
- **根本原因**: req-define の組立検査（`src/common/skills/agentdev-workflow-req-define/scripts/src/assemble-draft-section.ts` の old_text_count_check、expected_old_count、scan_scope: target section only）と case-open 機械工程の `applyDefinitionEdit` で、oldText の一意性の判定スコープが一致していない（対象セクション内 vs ファイル内）。req-draft-output.md の update 操作の oldText 契約がどちらのスコープを要求するかを実装から読み取れる形で明示していない。
- **自律対応内容**: 機械工程の入力 JSON では、対象セクション内の唯一の出現を含む行全体（`2. invariant: skill/command reference のパス参照は実ファイルを指す`）を oldText、当該行の「実ファイルを指す」を要件docの newText へ置き換えた行全体を newText として指定した。置換の内容（どの語を何に変えるか）は要件docのとおり。適用後の verbatim 包含突合で要件docの newText が逐語的に含まれること、行全体の旧文が残存しないことを確認した。
- **ユーザー確認有無**: なし（置換内容は合意と同一。Root Case 本文と設計PR 本文の「決定事項」に手順判断として記録）
- **REQ・Decision・Design影響**: なし（組立検査と機械工程の契約整合の課題）
- **横展開観点**: update 操作の oldText に行全体より短い語句を指定する draft は、同じ語句が同一ファイルの他節にも出現すると組立検査を通過して機械工程で拒否される。対象は IR のルール文書（同じ用語が検出対象・カタログフィールド・存在条件の各節に繰り返し現れる）で発生しやすい。組立検査にファイル内出現数の検査を加える、req-draft-output.md の update 契約で oldText のファイル内一意（行全体の指定）を要求する、機械工程に target_area スコープの置換を認める、のいずれかで両者のスコープを揃える。
- **再発条件**: update 操作の oldText が行全体より短い語句で、同一語句が同一ファイルの対象セクション外にも出現する場合。
- **予防策候補**: (a) assemble-draft-section.ts の old_text_count_check に oldText のファイル内出現数の追加検査（2 件以上なら警告として行全体の指定を促す）、(b) req-draft-output.md の update 操作の契約へ「oldText は対象ファイル内で一意であること」を明記、(c) prepare_definition_pr.ts の DefinitionEdit へ target_area を渡して対象セクション内の置換を可能にする。
- **想定反映先**: `src/common/skills/agentdev-workflow-req-define/scripts/src/assemble-draft-section.ts`、`docs/designs/commands/req-define/references/req-draft-output.md`、`src/common/skills/agentdev-workflow-case-open/scripts/src/prepare_definition_pr.ts`
- **関連**: learning `2027-01-01-case-open-4656-assembly-evidence-does-not-guarantee-oldtext-whole-file-uniqueness`、既存 intake `2026-12-31-case-open-4648-prepare-definition-pr-line-structure-precheck-false-positive-blank-line-terminated-oldtext`、既存 intake `2026-12-30-case-open-ru0366-intra-line-append-rejected-by-line-structure-precheck`（いずれも行構造事前確認の別様式）、Root Case #4656、設計PR #4657、`.agentdev/tmp/case-4656/verify-actions.ts`
- **タグ**: `#case-open` `#definition-edit` `#oldText` `#uniqueness` `#assemble-draft-section`
