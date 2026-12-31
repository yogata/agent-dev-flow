---
id: 2027-01-01-case-open-4656-assembly-evidence-does-not-guarantee-oldtext-whole-file-uniqueness
created_at: 2027-01-01T01:05:00+09:00
source: case-open capture (Root Case #4656〔RU-0369・RU-0370・RU-0377〕の case-open STEP-3 適用前検証で、assembly_evidence 合格済みの update oldText がファイル内に 3 か所あり prepare_definition_pr.ts の一意性要件を満たさなかったことによる)
status: inbox
---

## 2027-01-01: assembly_evidence の old_text_count_check 合格は oldText のファイル内一意を保証しない。適用前検証で oldText のファイル内出現数を数え、複数なら対象セクション内の唯一の出現を含む行全体へ照合範囲を広げる

- **問題事象**: ACT-DESIGN-016（IR-062 ルール文書）の update oldText「実ファイルを指す」は assembly_evidence で old_text_count_check 合格（expected_old_count 1、scan_scope: target section only）していたが、ファイル内には 3 か所（対象セクション 1、他節 2）あり、そのまま DefinitionEdit に組むと prepare_definition_pr.ts が `definition edit target is not unique` で fail-closed する。baseline: main 1f06bc8be、2027-01-01、`.agentdev/tmp/case-4656/verify-actions.ts` による 44 操作の適用前検証（42 操作はファイル内 1 件、1 操作のみ 3 件）
- **発生局面**: Definition 変更の適用前検証と機械工程の入力組立（case-open STEP-3 手順 1.5、STEP-4）
- **検知方法**: 適用前検証で update の oldText についてファイル内出現数と対象セクション内出現数を両方機械計数し、ファイル内 1 件でない操作を検出した
- **根本原因**: req-define の組立検査は old_text_count_check を target section スコープで判定し、case-open 機械工程の applyDefinitionEdit はファイル内一意を要求する。2 つの checker の oldText 一意性のスコープが一致していない
- **自律対応内容**: 対象セクション内の唯一の出現を含む行全体を oldText、当該行の語句を要件docの newText へ置き換えた行全体を newText として入力 JSON を組んだ。置換の内容は要件docのとおり。適用後の verbatim 包含突合（要件doc newText の逐語的包含、行全体の旧文の残存 0）で受入検査した。script 側の修正は行っていない（intake として別保存）
- **ユーザー確認有無**: なし（置換内容は合意と同一）
- **REQ・Decision・Design影響**: なし
- **横展開観点**: 組立検査の合格を機械工程の通過の証拠にしない。適用前検証では update の oldText を (1) 対象セクション内で一致すること、(2) ファイル内で 1 件であることの両面で検証し、(2) を満たさない場合は対象セクション内の唯一の出現を含む行全体へ照合範囲を広げる（置換内容は変えない）。行全体への拡張は req-define 側の oldText 指定と同じ置換結果を与える等価形状であり、既存の等価形状の知見（空行末尾 oldText、行内文追記）と同じく受入検査の verbatim 突合で保証する
- **再発条件**: update 操作の oldText が行全体より短い語句で、同一語句が同一ファイルの他節にも出現する場合（同じ用語が複数の節に現れる IR のルール文書で発生しやすい）
- **予防策候補**: case-open の機械工程手順（definition-pr-and-idempotency.md の入力 JSON 組立）へ「update の oldText はファイル内出現数を確認し、複数ある場合は対象セクション内の唯一の出現を含む行全体を指定する」手順を明文化する（checker 側の修正は intake 側で扱う）
- **想定反映先**: `agentdev-workflow-case-open` references（definition-pr-and-idempotency.md の機械工程手順、root-case-and-definition-package.md の手順 1.5）
- **関連**: intake `2027-01-01-case-open-4656-prepare-definition-pr-oldtext-whole-file-uniqueness-vs-assembly-target-section-scope`、既存 learning `2026-12-31-case-open-4648-definition-edit-blank-line-terminated-oldtext-narrow-scope-equivalent-shape`、Root Case #4656、設計PR #4657
- **タグ**: `#case-open` `#definition-edit` `#oldText` `#equivalent-shape` `#pre-apply-verification`
