---
draft_type: req_draft
topic_slug: req-structure-retire-merge-split
status: saved
created_at: 2026-12-28T16:56:01+09:00
source_rus: [RU-0361]
---


# draft-data

```yaml
# RU-0361（REQ 構造現行化: RETIRE バッチ・統合・分割・行処分判断）の要件ドラフト。
# status は saved（利用者判断 Q1〜Q5 の回答を反映して確定）。
# 本ドラフトは RU の切り出しを行わず、配布物の振る舞いを変える改善を要件としないため agentdev_handoff は該当しない。
work_type: docs_chore

scale: large

summary: >-
  RU-0361 の入力項目 6 件（ISP REQ-06/07/08/18/19/22）を利用者判断（Q1=1a、Q2=2B、Q3=3C、Q4=4B、Q5 は 3 点とも推奨）に基づき確定した。
  REQ-113・REQ-123 を RETIRE し、REQ-117 は REQ-117-006 を REQ-010-091 へ移管してから RETIRE する（物理削除と参照整理は case-run）。
  REQ-051 は 6 行を取り消して欠番表へ記録し、REQ-051-009 は REQ-010-069 へ包含、REQ-051-003/-004 は残置して題名と目的を現在化する。
  REQ-032-040/041 は成果のみへ縮小する。REQ-034 は SPLIT せず本 RU で変更しない。

auto_gate:
  auto_ready: true
  unresolved_questions: []
  unresolved_conflicts: []
  out_of_repo_operations: []
  stop_reasons: []

agreed_items:
  - id: AG-001
    content: |-
      REQ-113 と REQ-123 を RETIRE し、ファイルを物理削除する。承認の根拠は、利用者が 2026-12-22 06:16 JST に Hermes の会話で「案 A: 廃止する — REQ-117-009 の参照の修正は RU-0366 から外す」を選択したことである（RU 構成案 15 件を承認したのと同じ質問の中の選択）。REQ-117 の指定 5 行（-001/-003/-009/-014/-015）の個別完了証跡は、利用者が 3 REQ を完了済みとして廃止を承認したことで確定したものとして扱い、機械の受け入れ条件の実行は求めない。REQ-22（REQ-117 は題名 15 に対し 14 行、REQ-123 は題名 6 に対し 5 行）は削除に内包して解消する。削除と同一変更で、docs/designs/foundations/numbering-policy.md の欠番表から「117 | 011 | なし」と「123 | 004 | 同一親の行 006」の 2 行を除く。
  - id: AG-002
    content: |-
      REQ-117 は同一変更内で移管してから RETIRE し、ファイルを物理削除する。移管対象は REQ-117-006（AG-003）と REQ-117-012（AG-004）の 2 行である。REQ-117-007 と REQ-117-010 は試験と scripts README 契約が不変条件を保持するため REQ 行として引き継がず、そのほかの行は完了済みの一回きり作業として取り消す。
  - id: AG-003
    content: |-
      REQ-117-006 の契約（traceability sidecar の重複パスキー検出）は REQ-010 の新行 REQ-010-091 として移管する。REQ-010-083 と REQ-010-084 と同じ型にする。Design は docs/designs/integrity/integrity-engine-plugin-architecture.md（ADF-COVERS(design) 宣言へ REQ-010-091 を追加し、「保持する検査能力」節の行 ID 参照を付け替える）、verification は traceability/repo-agentdev-integrity.yaml の rules.test.ts エントリ（REQ-117-006 を REQ-010-091 へ置換）とする。repo-agentdev-integrity の SKILL.md と lib/builtin-checks.ts、scripts/rules/rules.test.ts、scripts/tests/traceability_core.test.ts の行 ID 参照を REQ-010-091 へ付け替える。policy.yaml の optional 登録の引き継ぎは case-open の検証スコープポリシー追随工程で実施する。
  - id: AG-004
    content: |-
      REQ-117-012 は Design には戻さず取り消す。絶対パス規定は 52a69ce41（#4136）で checker-execution-contracts.md から削除済みであり、現存する所有者は配布 skill references である（agentdev-workflow-case-close の references/docs-and-design-promotion.md「パス引数の絶対パス構成前置規律」が一般規定。agentdev-workflow-case-open の scripts/README.md、agentdev-git-worktree の references/worktree-operations.md、agentdev-traceability の SKILL.md、repo-agentdev-integrity の SKILL.md）。この所有を正とする。docs/knowledge/windows-checker-msys-path-argument.md が指す不存在の Design 行（checker-execution-contracts.md L196-198）の代わりに、agentdev-workflow-case-close の当該 reference を参照させる。
  - id: AG-005
    content: |-
      REQ-117・REQ-113・REQ-123 への参照を削除と同一変更で整理する。対象は docs/designs 10 件（foundations/document-model.md、foundations/system.md、integrity/distribution-boundary.md、integrity/rule-ownership.md、integrity/rules/IR-058-distribution-untracked-skill-reference.md、local/install-script-usability.md、local/runtime-package-boundary.md、responsibilities/document-type-responsibilities.md、responsibilities/references/classification-boundary.md、integrity/integrity-engine-plugin-architecture.md）、docs/requirements の REQ-124.md と REQ-129.md、docs/knowledge 3 件、traceability の sidecar 15 件（req-117-corpus-consolidation.yaml と req-123-wave3-phase3.yaml を含む）と policy.yaml、src 配下と tools 配下のコメント・試験 10 ファイル、.gitignore のコメント、scripts/self/case-gate-shared-lib-b1-1/characterization-lib.ts の fixture。ID 文字列の検索（git grep -E "REQ-117|REQ-113|REQ-123"、.agentdev/ を除く）は REQ-117 29・REQ-123 26・REQ-113 5 ファイルで、REQ-123 のうち 5 ファイルは試験の合成 ID（REQ-1234 等）の前方一致のため対象外である。.opencode/ の投影は src 側原本からの同期で追随させる。.agentdev/ 配下の RU と証跡ファイルは編集しない。
  - id: AG-006
    content: |-
      REQ-051 の REQ-051-001・002・005・006・007・008 を取り消す。取り消しにより生じた欠番は埋めず、docs/designs/foundations/numbering-policy.md の欠番表へ 6 行（001 は なし、002 は なし、005 は REQ-010 の行 064、006 は REQ-010 の行 064、007 は なし、008 は なし）を同一変更で追記する。RU-0371 と RU-0373 は同上行を存置する予定だったが、この処分に従う。
  - id: AG-007
    content: |-
      REQ-051-009（integrity rules の frontmatter に記述された related_req 参照先 REQ 行の実在性検査）は REQ-010-069 を UPDATE して包含させる。新行は設けない。IR-071 の related_req と description、docs/designs/integrity/integrity-rule-catalog.md の ADF-COVERS(design) 宣言、docs/designs/integrity/rule-ownership.md の IR 別関連マッピング、src/common/skills/repo-agentdev-integrity/rules/ir-071.ts の relatedReqs とメッセージの参照先を REQ-010-069 へ付け替える。docs/designs/responsibilities/req-impact-map.md の REQ-051 行と REQ-010 行を現在の対応へ更新する。
  - id: AG-008
    content: |-
      REQ-051-003 と REQ-051-004 は文言を変えず残置する。REQ-051 の題名を「共通ポリシー識別子の付与条件」へ、目的と適用範囲を 2 行が示す現在の姿（共通ポリシーの意味識別子の役割と付与条件、識別子を付与しない command 固有の利用者向け境界）へ UPDATE する。識別子の命名体系と定義一覧は Design（agentdev-authoring「共通ポリシー識別子」節）、識別子の整合性検査は REQ-010 が所有する旨を目的に明記し、適用範囲の対象外へ識別子の整合性検査（REQ-010）を加える。
  - id: AG-009
    content: |-
      REQ-051-005 と REQ-051-006 の取消しに伴い、IR-063 の参照先を REQ-010-064 と REQ-010-068 へ付け替える。対象は docs/designs/integrity/rules/IR-063-common-policy-identifier-invariant.md の description と related_req、docs/designs/integrity/rule-ownership.md の「ルールドメイン一覧」「対象規則の所有権一方向化マトリクス（REQ-047）」「IR 別関連マッピング」の 3 箇所、docs/designs/integrity/references/docs-check-scope.md の「ガードレール識別体系検査（Gxx 検査の置換）」節、docs/requirements/REQ-010.md の適用範囲における REQ-051-005 の参照、src/common/skills/repo-agentdev-integrity/rules/ir-063.ts の relatedReqs とメッセージである。取消しにより REQ-010-064 が共通ポリシー意味識別子の整合性検査の唯一の要件行になる。
  - id: AG-010
    content: |-
      REQ-032-040 と REQ-032-041 は成果のみの記述へ縮める。ID は変えない。REQ-032-040 は「fail 検出対象ファイルが明確な場合は file-level split による分離実行を採用でき、bun test の終了コード race により fail 検出対象の確認が終了コードの機械受理ですり抜けないこと」へ、REQ-032-041 は「bun のバージョン更新時に終了コード race の再現有無を再検証し、検証結果と版を記録すること」へ縮め、構成と手順の詳細は QG-4 最終受入規範（agentdev-quality-gates の references/qg-4-final-acceptance.md）が既に所有するため Design へは移さず、REQ 行から同規範への参照で示す。
  - id: AG-011
    content: |-
      REQ-034 は SPLIT しない。本 RU で REQ-034 を変更しない。REQ-034 の編集は RU-0362 が行う。
  - id: AG-012
    content: |-
      REQ-117 の削除に伴い scripts/self/case-gate-shared-lib-b1-1/characterization-lib.ts:324 と :327 の fixture（--req REQ-117-011）を変更しない。REQ-117-011 は既に欠番行であり、check は終了コード 0/2 と報告 JSON の構造だけを、coverage は mode だけを pin しているため、REQ-117.md の削除で試験結果は変わらない。削除後に特性化比較テストを実行して合格を確認する。
  - id: AG-013
    content: |-
      Root Case（Epic）Issue 本文の完了条件に、未達の対応（traceability check の missing-implementation）が減ったことを目安として含める。削除は完了済み契約の後片付け（REQ-103-020 Clean Deletion）であり、検査に合格しやすくするための削除ではないことを Issue 本文へ明記する。現時点の missing-implementation は 43 で、目安は REQ-113・REQ-123・REQ-117 の削除と REQ-051 の取消し・包含により 35（REQ-010-091 が implementation の対象外となる場合）または 36 まで減る。

artifact_actions:
  - id: ACT-REQ-001
    artifact: req
    operation: append
    target: REQ-010
    target_area: 要件
    source_items: ["AG-003"]
    content: |-
      | REQ-010-091 | docs-check の恒常 checker は、traceability sidecar の重複パスキー（malformed-declarations。raw parse による重複検出を含む）を検出する検査を持つこと。sidecar 更新手順への重複キー事前統合は agentdev-traceability の references が所有すること |
  - id: ACT-REQ-002
    artifact: req
    operation: update
    target: REQ-010
    target_area: REQ-010-069
    source_items: ["AG-007"]
    content: |-
      | REQ-010-069 | docs-check は docs 本文が引用する REQ 識別子と、integrity rules の frontmatter に記述された related_req 参照先 REQ 行の実在性を機械検査すること。テンプレート・例示のプレースホルダーは REQ-010-065 の許容条件に従って誤検出しないこと |
  - id: ACT-REQ-003
    artifact: req
    operation: update
    target: REQ-010
    target_area: 適用範囲
    source_items: ["AG-009"]
    content: |-
      「対象」の箇条書き「共通ポリシー意味識別子の整合性検査」の括弧内について、「廃止済み Gxx 表記の残存検出、REQ-051-005）」を「廃止済み Gxx 表記の残存検出）」へ置換する。
  - id: ACT-REQ-004
    artifact: req
    operation: update
    target: REQ-051
    target_area: 要件
    source_items: ["AG-006", "AG-007"]
    content: |-
      要件テーブルから次の 7 行を取り除く: REQ-051-001、REQ-051-002、REQ-051-005、REQ-051-006、REQ-051-007、REQ-051-008、REQ-051-009。REQ-051-003 と REQ-051-004 は文言を変えず残す。
  - id: ACT-REQ-005
    artifact: req
    operation: update
    target: REQ-051
    target_area: frontmatter
    source_items: ["AG-008"]
    content: |-
      title を「共通ポリシー識別子の付与条件」へ更新する。updated を適用日へ更新する。
  - id: ACT-REQ-006
    artifact: req
    operation: update
    target: REQ-051
    target_area: 目的
    source_items: ["AG-008"]
    content: |-
      横断参照・検査・強制される共通ポリシーが、意味に基づく安定した識別子を持つ体系を維持する。
      本 REQ は共通ポリシーの意味識別子の役割と付与条件、および識別子を付与しない command 固有の利用者向け境界を定める。
      識別子の命名体系と定義一覧は Design（agentdev-authoring「共通ポリシー識別子」節）が、識別子の整合性検査は REQ-010 が所有する。
  - id: ACT-REQ-007
    artifact: req
    operation: update
    target: REQ-051
    target_area: 適用範囲
    source_items: ["AG-008"]
    content: |-
      「対象」を「- **対象**: 共通ポリシー意味識別子の役割と付与条件、識別子を付与しない command 固有の利用者向け境界」へ置換する。「対象外」の「衝突回避規則（Design）、」の後に「識別子の整合性検査（REQ-010）、」を挿入する。
  - id: ACT-REQ-008
    artifact: req
    operation: update
    target: REQ-032
    target_area: REQ-032-040
    source_items: ["AG-010"]
    content: |-
      | REQ-032-040 | case-close の QG-4 フル suite 実行において、fail 検出対象ファイルが明確な場合は、当該ファイルを独立 gate として分離実行する file-level split を採用でき、bun test の終了コード race により fail 検出対象の確認が終了コードの機械受理ですり抜けないこと。構成と適用条件の詳細は QG-4 最終受入規範（agentdev-quality-gates）が所有する。全実行への一律適用を要求しないこと |
  - id: ACT-REQ-009
    artifact: req
    operation: update
    target: REQ-032
    target_area: REQ-032-041
    source_items: ["AG-010"]
    content: |-
      | REQ-032-041 | bun のバージョン更新時には、bun test の終了コード race の再現有無を再検証し、検証結果と版を記録すること。再検証の手順と記録は QG-4 最終受入規範（agentdev-quality-gates）の機械受理基準に整合させること。bun バージョン更新手順・依存管理の変更は本行の対象外とすること |
  - id: ACT-REQ-010
    artifact: req
    operation: update
    target: REQ-124
    target_area: 適用範囲
    source_items: ["AG-005"]
    content: |-
      「対象外」の列挙から「REQ-123-003〜005 の表記修正（req-define 再合意を要する別判断）、」を除去する。
  - id: ACT-REQ-011
    artifact: req
    operation: update
    target: REQ-129
    target_area: 目的
    source_items: ["AG-005"]
    content: |-
      「本 REQ は REQ-123（構造スリム化リファクタリング）と REQ-127、」を「本 REQ は REQ-127、」へ置換する。
  - id: ACT-DESIGN-001
    artifact: design
    operation: update
    target: docs/designs/foundations/numbering-policy.md
    target_design:
      operation: update
      domain: foundations
      slug: numbering-policy
    target_area: "### 要件行の欠番の記録"
    source_items: ["AG-001", "AG-006"]
    content: |-
      欠番表から「| 117 | 011 | なし |」と「| 123 | 004 | 同一親の行 006 |」の 2 行を取り除き、表の末尾へ次の 6 行を追加する:
      | 051 | 001 | なし |
      | 051 | 002 | なし |
      | 051 | 005 | REQ-010 の行 064 |
      | 051 | 006 | REQ-010 の行 064 |
      | 051 | 007 | なし |
      | 051 | 008 | なし |
  - id: ACT-DESIGN-002
    artifact: design
    operation: update
    target: docs/designs/integrity/integrity-engine-plugin-architecture.md
    target_design:
      operation: update
      domain: integrity
      slug: integrity-engine-plugin-architecture
    target_area: "## 保持する検査能力"
    source_items: ["AG-003"]
    content: |-
      「保持する検査能力」節の「（REQ-117-006）」を「（REQ-010-091）」へ置換する。ファイル先頭の ADF-COVERS(design) 宣言へ REQ-010-091 を追加する。
  - id: ACT-DESIGN-003
    artifact: design
    operation: update
    target: docs/designs/integrity/integrity-rule-catalog.md
    target_design:
      operation: update
      domain: integrity
      slug: integrity-rule-catalog
    target_area: frontmatter
    source_items: ["AG-007"]
    content: |-
      ファイル先頭の ADF-COVERS(design) 宣言の REQ-051-009 を REQ-010-069 へ置換する。
  - id: ACT-DESIGN-004
    artifact: design
    operation: update
    target: docs/designs/integrity/rules/IR-071-integrity-rule-related-req-existence.md
    target_design:
      operation: update
      domain: integrity
      slug: rules/IR-071-integrity-rule-related-req-existence
    target_area: "# IR-071: integrity-rule-related-req-existence"
    source_items: ["AG-007"]
    content: |-
      description の「導入した（REQ-051-009）」を「導入した（REQ-010-069）」へ、related_req を「[REQ-010-069]」へ置換する。regression_test 欄の describe 名から「 (REQ-051-009)」を除去する。
  - id: ACT-DESIGN-005
    artifact: design
    operation: update
    target: docs/designs/integrity/rules/IR-063-common-policy-identifier-invariant.md
    target_design:
      operation: update
      domain: integrity
      slug: rules/IR-063-common-policy-identifier-invariant
    target_area: "# IR-063: common-policy-identifier-invariant"
    source_items: ["AG-009"]
    content: |-
      description の「（REQ-051-005、REQ-010-064）」を「（REQ-010-064）」へ、related_req を「[REQ-010-064, REQ-010-068]」へ置換する。
  - id: ACT-DESIGN-006
    artifact: design
    operation: update
    target: docs/designs/integrity/rule-ownership.md
    target_design:
      operation: update
      domain: integrity
      slug: rule-ownership
    target_area: "## ルールドメイン一覧"
    source_items: ["AG-009"]
    content: |-
      IR-063 行の「REQ-051 (005, 006), REQ-010 (064, 068)」を「REQ-010 (064, 068)」へ置換する。
  - id: ACT-DESIGN-007
    artifact: design
    operation: update
    target: docs/designs/integrity/references/docs-check-scope.md
    target_design:
      operation: update
      domain: integrity
      slug: references/docs-check-scope
    target_area: "## ガードレール識別体系検査（Gxx 検査の置換）"
    source_items: ["AG-009"]
    content: |-
      「（REQ-051-005、REQ-010-064）」を「（REQ-010-064）」へ置換する。
  - id: ACT-DESIGN-008
    artifact: design
    operation: update
    target: docs/designs/responsibilities/req-impact-map.md
    target_design:
      operation: update
      domain: responsibilities
      slug: req-impact-map
    target_area: "## 影響マトリックス（Impact Matrix）"
    source_items: ["AG-007", "AG-008", "AG-009"]
    content: |-
      REQ-051 行を「| 共通ポリシー識別子の付与条件 | なし |」へ置換する。REQ-010 行の影響する Rule IDs の「IR-070, IR-076,」を「IR-070, IR-071, IR-076,」へ置換する。
  - id: ACT-DESIGN-009
    artifact: design
    operation: update
    target: docs/designs/integrity/rule-ownership.md
    target_design:
      operation: update
      domain: integrity
      slug: rule-ownership
    target_area: "## 対象規則の所有権一方向化マトリクス（REQ-047）"
    source_items: ["AG-009"]
    content: |-
      IR-063 行の「REQ-051-005/006、REQ-010-064/068（検出要件行）」を「REQ-010-064/068（検出要件行）」へ置換する。
  - id: ACT-DESIGN-010
    artifact: design
    operation: update
    target: docs/designs/integrity/rule-ownership.md
    target_design:
      operation: update
      domain: integrity
      slug: rule-ownership
    target_area: "## IR 別関連マッピング"
    source_items: ["AG-007", "AG-009"]
    content: |-
      IR-063 行の「REQ-051-005, REQ-051-006, REQ-010-064, REQ-010-068」を「REQ-010-064, REQ-010-068」へ置換する。IR-071 行の「| REQ-051-009 |」を「| REQ-010-069 |」へ置換する。

conflict_resolutions:
  - id: CR-001
    conflict: |-
      Q1: REQ-117・REQ-113・REQ-123 の RETIRE 承認の独立記録がなく、実施可否と REQ-117 の移管対象行が確定していなかった。
    resolution: |-
      利用者判断（2026-12-28）で 1a を選択。REQ-113・REQ-123 を RETIRE し、REQ-117 は同一変更内で REQ-117-006 と REQ-117-012 を移管してから RETIRE する。承認の根拠は利用者による承認記録（2026-12-22 06:16 JST、Hermes の会話で「案 A: 廃止する — REQ-117-009 の参照の修正は RU-0366 から外す」を選択。RU 構成案 15 件の承認と同一の質問内）。指定 5 行（-001/-003/-009/-014/-015）の個別完了証跡は、利用者が 3 REQ を完了済みとして廃止を承認したことで確定し、機械 AC の実行は求めない。
  - id: CR-002
    conflict: |-
      REQ-117-006（sidecar 重複パスキー検出）は Design と SKILL.md が行 ID で引用し、REQ 級の他所有者がなかった。
    resolution: |-
      REQ-010-091 として移管する（REQ-010-083/084 と同型）。Design は integrity-engine-plugin-architecture.md、verification は traceability/repo-agentdev-integrity.yaml の rules.test.ts エントリとする（AG-003）。
  - id: CR-003
    conflict: |-
      REQ-117-012 の AC が求める checker-execution-contracts.md の絶対パス一般規定は 52a69ce41 で削除済みで、Design への復元か配布 skill references 所有かが確定していなかった。
    resolution: |-
      現存する所有者は配布 skill references であるため（agentdev-workflow-case-close の references/docs-and-design-promotion.md が一般規定。agentdev-workflow-case-open の scripts/README.md、agentdev-git-worktree の references/worktree-operations.md、agentdev-traceability の SKILL.md、repo-agentdev-integrity の SKILL.md）、Design には戻さず取り消す（AG-004）。docs/knowledge/windows-checker-msys-path-argument.md の参照は当該 reference へ付替える。
  - id: CR-004
    conflict: |-
      C-01: RU-0371 は REQ-051-005/006/009・REQ-010-064・REQ-117-006 への宣言付与を提案し、RU-0371 と RU-0373 は REQ-051-005/006 を達成義務行（存置＋宣言付与）に区分していた。Q1=1a と Q2=2B でこれらの行は移管・取消し・包含される。
    resolution: |-
      本 RU の処分（AG-003・AG-006・AG-007）を正とする。RU-0371・RU-0373 は req-define 再開時にこの処分へ従って対象範囲を縮小する。.agentdev/backlog/req-units/ の RU 本文は本 RU では編集しない。
  - id: CR-005
    conflict: |-
      C-02: RU-0373 は REQ-051-001〜004/007/008 の行処分を RETIRE 判断のみ行い実施は正規経路に委ねるとしていた。
    resolution: |-
      本 RU で -001/002/007/008 を取り消し、-003/-004 は残置する（AG-006・AG-008）。所有は本 RU に集約し、RU-0373 は当該行を除外する。
  - id: CR-006
    conflict: |-
      Q2: REQ-051 の処分（部分廃止 2B / 文書単位 RETIRE 2A' / 兄弟 RU へ委譲 2C）。-009 は IR-071 の唯一の REQ アンカーで、新行への移設か REQ-010-069 への包含かが分かれていた。
    resolution: |-
      2B を選択。-001/002/005/006/007/008 を取り消して欠番表へ 6 行を追記し、-009 は REQ-010-069 を UPDATE して包含させる（新行は設けない）。-003/-004 は残置し、題名と目的を現在形へ UPDATE する。
  - id: CR-007
    conflict: |-
      Q3: REQ-032-040/041 の処分（REQ-032 内で縮小 3C / 取り下げ 3D / REQ-060 へ移設 3B）。
    resolution: |-
      3C を選択。REQ-060 への移設は REQ-060.md:28 の対象外と REQ-060-003、bun-test-execution.md:16 に反するため不成立。構成詳細は qg-4-final-acceptance.md:350-351 が既に所有するため Design へは移さない。
  - id: CR-008
    conflict: |-
      Q4: REQ-034 の SPLIT 候補（ISP REQ-18）。
    resolution: |-
      4B を選択し SPLIT しない。回復系行は REQ-034-025/-041 を中核に自己完結せず、一般級の所有者（REQ-006-114 と durable-state-and-recovery Design）がある。本 RU で REQ-034 を変更せず、行編集は RU-0362/0376 が行う。
  - id: CR-009
    conflict: |-
      Q5-1: 完了条件に missing-implementation の減少を含めるか。
    resolution: |-
      目安として含める。ただし削除は完了済み契約の後片付け（REQ-103-020）であり、検査に合格しやすくするための削除ではないことを Issue 本文へ明記する。
  - id: CR-010
    conflict: |-
      Q5-2: 移設行の policy.yaml optional 登録の引き継ぎを artifact_actions に載せるか。
    resolution: |-
      載せない。case-open の検証スコープポリシー追随工程で実施する（Epic #4558 の AG-004 と同じ取扱い）。
  - id: CR-011
    conflict: |-
      Q5-3: REQ-117/113/123 削除時の欠番表（117-011、123-004）の扱い。
    resolution: |-
      削除と同一変更で欠番表から 117-011 と 123-004 の 2 行を除く。編集は RU-0364 と協調する（RU-0364 は同一節を編集する可能性があるため、case-open で同一 Definition 変更にまとめる）。
  - id: CR-012
    conflict: |-
      scripts/self/case-gate-shared-lib-b1-1/characterization-lib.ts:324/327 は --req REQ-117-011（欠番行）を valid ケースとして渡し、REQ-117.md の削除で試験結果が変わる可能性があった。
    resolution: |-
      characterization.test.ts:254-259 は check の終了コード 0/2 と報告 JSON 構造のみ、coverage は終了コード 0 と mode のみを pin し、REQ-117.md の存在に依存しないため変更しない（AG-012）。削除後に試験を実行して合格を確認し、fail する場合のみ fixture を付替える。

operation_units:
  - ou_id: OU-001
    source_ru: RU-0361
    target_req: REQ-117
    target_design: docs/designs/integrity/integrity-engine-plugin-architecture.md
    operation: update
    scale: standard
    depends_on: []
    recommended_order: 1
    issue_policy: single
  - ou_id: OU-002
    source_ru: RU-0361
    target_req: REQ-123
    target_design: docs/designs/local/runtime-package-boundary.md
    operation: update
    scale: standard
    depends_on: []
    recommended_order: 2
    issue_policy: single
  - ou_id: OU-003
    source_ru: RU-0361
    target_req: REQ-051
    target_design: docs/designs/integrity/rules/IR-071-integrity-rule-related-req-existence.md
    operation: update
    scale: standard
    depends_on: ["OU-001", "OU-002"]
    recommended_order: 3
    issue_policy: single
  - ou_id: OU-004
    source_ru: RU-0361
    target_req: REQ-032
    operation: update
    scale: standard
    depends_on: []
    recommended_order: 4
    issue_policy: single
result: {}

test_strategy:
  - id: TS-001
    target_item: AG-001
    verification: |-
      git ls-files docs/requirements/REQ-113.md docs/requirements/REQ-123.md で追跡有無を確認する。追跡ファイル全体（.agentdev/ 配下を除く）へ git grep -n -E "REQ-113|REQ-123" を実行する。docs/designs/foundations/numbering-policy.md の欠番表を読む。全量整合性チェック（docs-check）と traceability check（bun src/common/skills/agentdev-traceability/scripts/src/check.ts --root .）を実行する。
    pass_criteria: |-
      2 ファイルが追跡対象に存在しないこと。git grep の結果が 0 件であること（.agentdev/ 配下の RU と証跡、試験の合成 ID を除く）。欠番表に「117 | 011」と「123 | 004」の行がないこと。docs-check と traceability check が REQ-113・REQ-123 起因の fail を報告しないこと。
      反例条件: REQ-123.md への参照が Design・sidecar・policy.yaml に残る。欠番表に削除済み文書の行が残る。
  - id: TS-002
    target_item: AG-002
    verification: |-
      git ls-files docs/requirements/REQ-117.md で追跡有無を確認する。.agentdev/ 配下を除く追跡ファイルへ git grep -n "REQ-117" を実行し、残る参照を確認する。scripts/self/case-gate-shared-lib-b1-1 で特性化比較テスト（bun test scripts/self/case-gate-shared-lib-b1-1/characterization.test.ts）を実行する。
    pass_criteria: |-
      REQ-117.md が存在しないこと。REQ-117 への参照が .agentdev/ 配下と characterization-lib.ts の fixture（欠番行 REQ-117-011 を --req に渡す事例）のみに残ること。特性化比較テストが fail 0 件で完了すること。
      反例条件: Design・REQ・policy.yaml・sidecar・src に REQ-117 の行 ID 参照が残る。削除によって特性化比較テストが fail する。
  - id: TS-003
    target_item: AG-003
    verification: |-
      docs/requirements/REQ-010.md の要件表を読み、REQ-010-091 行が REQ-010-090 の直後の同一テーブルにあることを確認する。git grep -n "REQ-117-006" と git grep -n "REQ-010-091" を実行し、docs/designs/integrity/integrity-engine-plugin-architecture.md（ADF-COVERS(design) 宣言と「保持する検査能力」節）、traceability/repo-agentdev-integrity.yaml の rules.test.ts エントリ、src/common/skills/repo-agentdev-integrity の SKILL.md・lib/builtin-checks.ts・scripts 配下の参照を確認する。agentdev-traceability の coverage を --req REQ-010-091 で実行する。
    pass_criteria: |-
      REQ-010-091 が要件表の連続した行として存在し、ID が文書内で一意であること。REQ-117-006 の参照が 0 件であること。coverage の design と verification が各 1 件以上報告されること。
      反例条件: REQ-010-091 行の前後に空行がありテーブルが分断される。REQ-117-006 を引用する Design・SKILL.md・src が残る。
  - id: TS-004
    target_item: AG-004
    verification: |-
      git grep -n "REQ-117-012" を実行する。docs/knowledge/windows-checker-msys-path-argument.md の参照行を読む。配布 skill references（agentdev-workflow-case-close の references/docs-and-design-promotion.md、agentdev-workflow-case-open の scripts/README.md、agentdev-git-worktree の references/worktree-operations.md、agentdev-traceability の SKILL.md、repo-agentdev-integrity の SKILL.md）に絶対パス規定が残ることを読取で確認する。
    pass_criteria: |-
      REQ-117-012 への参照が 0 件であること。knowledge の参照が存在する配布 skill reference を指すこと。絶対パス規定が Design に新設されていないこと。
      反例条件: knowledge が不存在の Design 行を参照し続ける。REQ-117-012 を引用する行が残る。
  - id: TS-005
    target_item: AG-005
    verification: |-
      .agentdev/ 配下を除く追跡ファイルへ git grep -n -E "REQ-117|REQ-113|REQ-123" を実行する。git ls-files traceability/req-117-corpus-consolidation.yaml traceability/req-123-wave3-phase3.yaml で追跡有無を確認する。全量整合性チェック（docs-check）と traceability check を実行する。bun test ./src/common/skills/repo-agentdev-integrity/scripts/ を実行する。
    pass_criteria: |-
      git grep の結果が、.agentdev/ 配下の RU と証跡、characterization-lib.ts の fixture、試験の合成 ID（REQ-1234 等）のみであること。sidecar 2 ファイルが追跡対象に存在しないこと。docs-check と traceability check が削除済み REQ 起因の fail を報告しないこと。試験が fail 0 件であること。
      反例条件: policy.yaml や sidecar に取り消した REQ 行の宣言が残る。src のコメントに不存在の REQ 行 ID が残る。
  - id: TS-006
    target_item: AG-006
    verification: |-
      docs/requirements/REQ-051.md の要件表を読む。docs/designs/foundations/numbering-policy.md の欠番表を読む。git grep -n -E "REQ-051-00[125678]" を実行する。
    pass_criteria: |-
      REQ-051 の要件表が REQ-051-003 と REQ-051-004 の 2 行であること。欠番表に 051 の 001/002/005/006/007/008 の 6 行があること（005 と 006 の引き継ぎ先は「REQ-010 の行 064」）。取り消した 6 行への参照が 0 件であること。
      反例条件: 取り消した行を引用する Design・policy.yaml・sidecar が残る。欠番表の 005/006 の引き継ぎ先が誤っている。
  - id: TS-007
    target_item: AG-007
    verification: |-
      docs/requirements/REQ-010.md の REQ-010-069 行を読む。git grep -n -E "REQ-051-009|REQ-010-069" を実行し、docs/designs/integrity/rules/IR-071-integrity-rule-related-req-existence.md、src/common/skills/repo-agentdev-integrity/scripts/rules/ir-071.ts、docs/designs/integrity/integrity-rule-catalog.md、docs/designs/integrity/rule-ownership.md、docs/designs/responsibilities/req-impact-map.md の参照先を確認する。agentdev-traceability の coverage を --req REQ-010-069 で実行する。bun test ./src/common/skills/repo-agentdev-integrity/scripts/ を実行する。
    pass_criteria: |-
      REQ-010-069 が docs 本文の REQ 識別子と integrity rules の frontmatter の related_req 参照先の実在性検査の両方を規定すること。REQ-051-009 の参照が 0 件であること。IR-071 の related_req が REQ-010-069 を指すこと。coverage の design が 1 件以上報告されること。試験が fail 0 件であること。
      反例条件: REQ-010 に行 092 以降の新行が増える。IR-071 のアンカーが不存在の REQ-051-009 を指す。
  - id: TS-008
    target_item: AG-008
    verification: |-
      docs/requirements/REQ-051.md の frontmatter の title、目的、適用範囲を読む。要件表の REQ-051-003 と REQ-051-004 の文言が変更前と同一であることを git diff で確認する。
    pass_criteria: |-
      title が「共通ポリシー識別子の付与条件」であること。目的が命名体系と定義一覧の所有（Design）と整合性検査の所有（REQ-010）を明記すること。適用範囲の対象外に識別子の整合性検査（REQ-010）があること。REQ-051-003 と REQ-051-004 の文言が変わっていないこと。
      反例条件: 目的または適用範囲に取り消した行の規定が残る。REQ-051-003 と REQ-051-004 の文言が変わる。
  - id: TS-009
    target_item: AG-009
    verification: |-
      git grep -n -E "REQ-051-00[56]" を実行する。docs/designs/integrity/rules/IR-063-common-policy-identifier-invariant.md、src/common/skills/repo-agentdev-integrity/scripts/rules/ir-063.ts、docs/designs/integrity/rule-ownership.md の 3 節、docs/designs/integrity/references/docs-check-scope.md、docs/requirements/REQ-010.md の適用範囲を読む。bun test ./src/common/skills/repo-agentdev-integrity/scripts/ を実行する。
    pass_criteria: |-
      REQ-051-005 と REQ-051-006 の参照が 0 件であること。IR-063 の related_req が REQ-010-064 と REQ-010-068 を指すこと。ir-063.ts の relatedReqs とメッセージが同じ 2 行を指すこと。試験が fail 0 件であること。
      反例条件: ir-063.ts だけ旧参照を残し、Design と実装の参照先が乖離する。REQ-010.md の適用範囲に REQ-051-005 が残る。
  - id: TS-010
    target_item: AG-010
    verification: |-
      docs/requirements/REQ-032.md の REQ-032-040 と REQ-032-041 行を読む。src/common/skills/agentdev-quality-gates/references/qg-4-final-acceptance.md を読み、構成と手順の記載があることを確認する。git grep -n -E "REQ-032-04[01]" で ID 参照を確認する。agentdev-traceability の coverage を --req REQ-032-040 と --req REQ-032-041 で実行する。
    pass_criteria: |-
      2 行の ID が不変であること。2 行が成果と QG-4 最終受入規範への参照のみを述べ、file-level split の構成手順を含まないこと。構成の詳細が qg-4-final-acceptance.md に存在すること。coverage の design と verification の申告状態が変更前と同じであること（design は docs/designs/commands/case-close.md の covers のみ、verification は traceability/policy.yaml の optional 登録のまま）。
      反例条件: REQ 行に Design または QG-4 reference へ移していない構成詳細が残る。ID が変わるか欠番表に追加される。Design へ構成詳細が二重写しされる。
  - id: TS-011
    target_item: AG-011
    verification: |-
      git diff <base>..HEAD -- docs/requirements/REQ-034.md を実行する。
    pass_criteria: |-
      REQ-034.md に差分がないこと。
      反例条件: REQ-034 の行の追加・削除・文言変更が本 Case の差分に含まれる。
  - id: TS-012
    target_item: AG-012
    verification: |-
      scripts/self/case-gate-shared-lib-b1-1 で特性化比較テスト（bun test scripts/self/case-gate-shared-lib-b1-1/characterization.test.ts）を実行する。git diff <base>..HEAD -- scripts/self/case-gate-shared-lib-b1-1/characterization-lib.ts を実行する。
    pass_criteria: |-
      試験が fail 0 件で完了すること。characterization-lib.ts に差分がないこと。
      反例条件: REQ-117.md の不存在が原因で check の終了コードや報告 JSON 構造の pin が fail する。
    on_failure: |-
      fix-and-reverify。fail が REQ-117.md の不存在に起因する場合のみ、fixture の --req を現行の欠番行へ付け替えて再実行する。試験の pin（終了コード 0/2、報告 JSON 構造、mode）は緩めない。
  - id: TS-013
    target_item: AG-013
    verification: |-
      Root Case（Epic）Issue 本文を読む。traceability check（bun src/common/skills/agentdev-traceability/scripts/src/check.ts --root .）を実行し、missing-implementation の件数を確認する。
    pass_criteria: |-
      完了条件に missing-implementation が 43 から 35 または 36 へ減ることの目安が含まれること。削除が検査に合格しやすくするためのものでない旨が本文に明記されていること。
      反例条件: 完了条件が件数の減少のみで、削除で検査を通過させる意図の否定がない。missing-implementation が 43 のままか増加している。

realization_actions:
  - id: RA-001
    concern: "REQ-117・REQ-113・REQ-123 の物理削除"
    responsibility: "case-run の実行担当が docs/requirements/REQ-117.md・REQ-113.md・REQ-123.md を物理削除する（agentdev-workflow-case-run の references/execution-unit-construction.md の物理削除を伴う docs-chore OU）。廃止 REQ の保持体は作らない（document-model.md）。"
    ownership_hints:
      - "docs/requirements/REQ-117.md"
      - "docs/requirements/REQ-113.md"
      - "docs/requirements/REQ-123.md"
      - "src/common/skills/agentdev-workflow-case-run/references/execution-unit-construction.md"
    intent: "完了済みの一回きり契約を要件体系から取り除き、現行要件を現在の姿に保つ（REQ-103-020）。"
    verification_refs: ["TS-001", "TS-002"]
    source_items: ["AG-001", "AG-002"]
  - id: RA-002
    concern: "Design 10 件と REQ-124・REQ-129 の参照除去"
    responsibility: "docs/designs の 10 件（foundations/document-model.md、foundations/system.md、integrity/distribution-boundary.md、integrity/rule-ownership.md、integrity/rules/IR-058-distribution-untracked-skill-reference.md、local/install-script-usability.md、local/runtime-package-boundary.md、responsibilities/document-type-responsibilities.md、responsibilities/references/classification-boundary.md、integrity/integrity-engine-plugin-architecture.md）から REQ-117・REQ-113・REQ-123 への参照を除去する。REQ は ACT-REQ-010（REQ-124.md の対象外から REQ-123-003〜005 を除去）と ACT-REQ-011（REQ-129.md の目的から REQ-123 を除去）。"
    ownership_hints:
      - "docs/designs/integrity/distribution-boundary.md"
      - "docs/designs/local/runtime-package-boundary.md"
      - "docs/designs/local/install-script-usability.md"
      - "docs/designs/foundations/document-model.md"
      - "docs/designs/foundations/system.md"
      - "docs/designs/integrity/rules/IR-058-distribution-untracked-skill-reference.md"
      - "docs/designs/responsibilities/document-type-responsibilities.md"
      - "docs/designs/responsibilities/references/classification-boundary.md"
    intent: "不存在の REQ を参照する文書を残さない（IR-067 は docs 本文の REQ 引用を実在検査）。"
    verification_refs: ["TS-001", "TS-002", "TS-005"]
    source_items: ["AG-005"]
  - id: RA-003
    concern: "traceability sidecar 15 件と policy.yaml の整理"
    responsibility: "traceability/repo-agentdev-integrity.yaml の rules.test.ts エントリの REQ-117-006 を REQ-010-091 へ付替える。traceability/req-117-corpus-consolidation.yaml と traceability/req-123-wave3-phase3.yaml を削除し、ほかの sidecar 13 件から REQ-117・REQ-113・REQ-123 の宣言を除去する。traceability/policy.yaml から取り消した REQ 行（REQ-051-001/002/005/006/007/008、REQ-117 の 9 行、REQ-113-001/002、REQ-123、REQ-051-009 の optional 登録）を除去する。REQ-010-091 と REQ-010-069 の optional 登録の引き継ぎは case-open の検証スコープポリシー追随工程で実施する。"
    ownership_hints:
      - "traceability/repo-agentdev-integrity.yaml"
      - "traceability/req-117-corpus-consolidation.yaml"
      - "traceability/req-123-wave3-phase3.yaml"
      - "traceability/agentdev-workflow-case-open.yaml"
      - "traceability/agentdev-workflow-case-ready.yaml"
      - "traceability/agentdev-workflow-case-run.yaml"
      - "traceability/policy.yaml"
    intent: "不存在の REQ 行を宣言する sidecar と policy を残さず、REQ-010-091 の verification 宣言を引き継ぐ。"
    verification_refs: ["TS-001", "TS-002", "TS-003", "TS-006", "TS-007"]
    source_items: ["AG-003", "AG-005", "AG-006"]
  - id: RA-004
    concern: "repo-agentdev-integrity の行 ID 参照付替"
    responsibility: "src/common/skills/repo-agentdev-integrity の SKILL.md、lib/builtin-checks.ts、scripts/rules/rules.test.ts、scripts/tests/traceability_core.test.ts の REQ-117-006 を REQ-010-091 へ付替える。scripts/rules/ir-063.ts の relatedReqs とメッセージを REQ-010-064/068 へ、scripts/rules/ir-071.ts の relatedReqs とメッセージを REQ-010-069 へ付替える。"
    ownership_hints:
      - "src/common/skills/repo-agentdev-integrity/SKILL.md"
      - "src/common/skills/repo-agentdev-integrity/lib/builtin-checks.ts"
      - "src/common/skills/repo-agentdev-integrity/scripts/rules/rules.test.ts"
      - "src/common/skills/repo-agentdev-integrity/scripts/tests/traceability_core.test.ts"
      - "src/common/skills/repo-agentdev-integrity/scripts/rules/ir-063.ts"
      - "src/common/skills/repo-agentdev-integrity/scripts/rules/ir-071.ts"
    intent: "実装と Design の参照先を一致させ、IR-063・IR-071 が現存する REQ 行を anchor する。"
    verification_refs: ["TS-003", "TS-007", "TS-009"]
    source_items: ["AG-003", "AG-007", "AG-009"]
  - id: RA-005
    concern: "src・tools 配下のコメントと試験の参照除去、.opencode 投影と .gitignore の追随"
    responsibility: "src/common/skills/repo-agentdev-integrity/scripts/check_knowledge_docs.ts、scripts/tests/tim_declarations_contract.test.ts、scripts/tests/case_run_scripts_typecheck.test.ts、scripts/tests/local_package_typecheck.test.ts、src/common/skills/agentdev-workflow-case-run/scripts/tests/record-comments.test.ts、src/common/tools/agentdev-gh/tests/runner-cli.test.ts の REQ-117・REQ-113・REQ-123 への参照（コメントと fixture）を除去する。.opencode/ の投影は src 側原本からの同期で追随させる。.gitignore のコメントから REQ-117 を除く。"
    ownership_hints:
      - "src/common/skills/repo-agentdev-integrity/scripts/check_knowledge_docs.ts"
      - "src/common/skills/repo-agentdev-integrity/scripts/tests/tim_declarations_contract.test.ts"
      - "src/common/skills/repo-agentdev-integrity/scripts/tests/case_run_scripts_typecheck.test.ts"
      - "src/common/skills/repo-agentdev-integrity/scripts/tests/local_package_typecheck.test.ts"
      - "src/common/skills/agentdev-workflow-case-run/scripts/tests/record-comments.test.ts"
      - "src/common/tools/agentdev-gh/tests/runner-cli.test.ts"
      - ".gitignore"
    intent: "不存在の REQ を指すコメントと fixture を残さず、投影と原本の一致を保つ。"
    verification_refs: ["TS-005"]
    source_items: ["AG-005"]
  - id: RA-006
    concern: "docs/knowledge 4 件の参照整理"
    responsibility: "docs/knowledge/windows-checker-msys-path-argument.md の不存在の Design 行（checker-execution-contracts.md L196-198）への参照を agentdev-workflow-case-close の references/docs-and-design-promotion.md の絶対パス規定へ付替える。docs/knowledge/grep-zero-criteria-legacy-term-quotation.md、test-analysis-logic-producer-import-over-reimplementation.md、windows-junction-detection-not-symlink-in-dirent.md から REQ-117・REQ-113・REQ-123 への参照を除去する。"
    ownership_hints:
      - "docs/knowledge/windows-checker-msys-path-argument.md"
      - "docs/knowledge/grep-zero-criteria-legacy-term-quotation.md"
      - "docs/knowledge/test-analysis-logic-producer-import-over-reimplementation.md"
      - "docs/knowledge/windows-junction-detection-not-symlink-in-dirent.md"
      - "src/common/skills/agentdev-workflow-case-close/references/docs-and-design-promotion.md"
    intent: "知識文書が不存在の Design 行・REQ を参照し続けないようにする。"
    verification_refs: ["TS-004", "TS-005"]
    source_items: ["AG-004", "AG-005"]
  - id: RA-007
    concern: "characterization fixture の取扱い"
    responsibility: "scripts/self/case-gate-shared-lib-b1-1/characterization-lib.ts:324/327 の --req REQ-117-011 は変更しない。削除後に特性化比較テストが fail する場合のみ、--req を現行の欠番行へ付け替える。"
    ownership_hints:
      - "scripts/self/case-gate-shared-lib-b1-1/characterization-lib.ts"
      - "scripts/self/case-gate-shared-lib-b1-1/characterization.test.ts"
    intent: "check の終了コード 0/2 と報告 JSON 構造、coverage の mode の pin を維持する。"
    verification_refs: ["TS-012"]
    source_items: ["AG-012"]
  - id: RA-008
    concern: "Root Case Issue 本文への完了条件の記載"
    responsibility: "case-open が Root Case（Epic）Issue 本文の完了条件へ、traceability check の missing-implementation が 43 から 35 または 36 へ減ることの目安と、削除が検査に合格しやすくするためのものでない旨を記載する。"
    ownership_hints:
      - "src/common/skills/agentdev-workflow-case-open/SKILL.md"
    intent: "削除が完了済み契約の後片付け（REQ-103-020）であることを実行構成へ残す。"
    verification_refs: ["TS-013"]
    source_items: ["AG-013"]

review_dispositions:
  - id: RD-001
    source_ru: RU-0361
    source_item: REQ-06
    disposition: covered
    reason_code: covered_by_agreed_item
    reason: |-
      ISP REQ-06（RU-0361 Sources）の DUPLICATE 判定は REQ-051-005 ⇔ REQ-010-064 について成立する。REQ-051-005 を含む 6 行を取り消し（AG-006）、REQ-051-009 は REQ-010-069 へ包含し（AG-007）、REQ-051-003/-004 は残置する（AG-008）。
    evidence:
      path: docs/requirements/REQ-051.md
      section: 要件
      checked_at_commit: null
    related_removed_items: []
  - id: RD-002
    source_ru: RU-0361
    source_item: REQ-07
    disposition: covered
    reason_code: covered_by_agreed_item
    reason: |-
      ISP REQ-07（RU-0361 Sources）の RETIRE 案は REQ-117・REQ-113・REQ-123 について採用した（AG-001・AG-002）。REQ-117-006 は REQ-010-091 へ移管し（AG-003）、REQ-117-012 は配布 skill references 所有を正として取り消す（AG-004）。参照整理は AG-005。承認の根拠は CR-001。
    evidence:
      path: docs/requirements/REQ-117.md
      section: 要件
      checked_at_commit: null
    related_removed_items: []
  - id: RD-003
    source_ru: RU-0361
    source_item: REQ-08
    disposition: covered
    reason_code: covered_by_agreed_item
    reason: |-
      ISP REQ-08（RU-0361 Sources）の Design 切り出し対象の REQ-032-040/041 は、REQ-032 内で成果のみへ縮める（AG-010）。構成詳細は agentdev-quality-gates の QG-4 reference（qg-4-final-acceptance.md:350-351）が既に所有するため Design への新規移設は行わない。
    evidence:
      path: docs/requirements/REQ-032.md
      section: 要件
      checked_at_commit: null
    related_removed_items: []
  - id: RD-004
    source_ru: RU-0361
    source_item: REQ-18
    disposition: rejected
    reason_code: not_adopted_by_user_decision
    reason: |-
      ISP REQ-18（RU-0361 Sources）の SPLIT 候補は REQ-001-044 で評価した結果、回復系行は自己完結せず（中核規則は REQ-034-025/-041）、一般級の既存所有者（REQ-006-114 と durable-state-and-recovery Design）があるため、利用者判断（Q4=4B）で SPLIT しない（AG-011）。
    evidence:
      path: docs/requirements/REQ-034.md
      section: 目的
      checked_at_commit: null
    related_removed_items: []
  - id: RD-005
    source_ru: RU-0361
    source_item: REQ-19
    disposition: rejected
    reason_code: not_adopted_by_user_decision
    reason: |-
      ISP REQ-19（RU-0361 Sources）の MERGE 候補（REQ-060 への移設）は REQ-060.md:28 の対象外、REQ-060-003、bun-test-execution.md:16 に反するため不成立。REQ-032-040/041 の処分は AG-010 に統合した。
    evidence:
      path: docs/requirements/REQ-060.md
      section: 適用範囲
      checked_at_commit: null
    related_removed_items: []
  - id: RD-006
    source_ru: RU-0361
    source_item: REQ-22
    disposition: covered
    reason_code: covered_by_agreed_item
    reason: |-
      ISP REQ-22（RU-0361 Sources）の DRIFT は確定した（REQ-117 は題名 15 に対し 14 行、REQ-123 は題名 6 に対し 5 行）。削除に内包して解消する（AG-001）。
    evidence:
      path: docs/requirements/REQ-117.md
      section: 要件
      checked_at_commit: null
    related_removed_items: []

assembly_evidence:
  - action: "ACT-DESIGN-001"
    target_file: "docs/designs/foundations/numbering-policy.md"
    target_content_sha256: "61bf0adff6a20cead856c149b431c6cf29b099adf821baf3bbbc2c0950247ecb"
    check_scope:
      heading: "### 要件行の欠番の記録"
      start_line: 61
      end_line: 75
    execution_conditions:
      operation: "replace"
      old_text_sha256: "f7edd8c9b8870198e486cd1626c21eb5cb138d3294522f0683306cd5a241623e"
      new_text_sha256: "8d44a50ca577b78e86d246fbf91d2c5d30adb7d245f188918c0e147382e258cc"
      expected_old_count: 1
    checker:
      name: "assemble-draft-section"
      version: "0.3.0"
      settings:
        heading_match: "exact-after-normalization"
        old_text_count_check: true
    result_affecting_references:
      heading_match_rule: "search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan"
      scan_scope: "target section only"
    checks_summary:
      pre:
        count: 3
        all_ok: true
      post:
        count: 3
        all_ok: true
    diff_compact:
      changed_lines_count: 6
      added: 6
      removed: 2
    executed_at: "2026-12-28T10:45:58.724Z"
  - action: "ACT-DESIGN-002"
    target_file: "docs/designs/integrity/integrity-engine-plugin-architecture.md"
    target_content_sha256: "5dd1f86089165871f2226086d973ff91dd6e04e80bcd17aaf5db00a094d9a399"
    check_scope:
      heading: "## 保持する検査能力"
      start_line: 58
      end_line: 63
    execution_conditions:
      operation: "replace"
      old_text_sha256: "8ce270c0f05fa4181bfa1ac09eff83a86f1c36e6eecf8a786b7e1acf8249b00f"
      new_text_sha256: "81f09d5fe5b77e57be4048762d8d34e0b800e7a78830b16b50c726cdcd169b81"
      expected_old_count: 1
    checker:
      name: "assemble-draft-section"
      version: "0.3.0"
      settings:
        heading_match: "exact-after-normalization"
        old_text_count_check: true
    result_affecting_references:
      heading_match_rule: "search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan"
      scan_scope: "target section only"
    checks_summary:
      pre:
        count: 3
        all_ok: true
      post:
        count: 3
        all_ok: true
    diff_compact:
      changed_lines_count: 1
      added: 1
      removed: 1
    executed_at: "2026-12-28T10:45:58.829Z"
  - action: "ACT-DESIGN-004"
    target_file: "docs/designs/integrity/rules/IR-071-integrity-rule-related-req-existence.md"
    target_content_sha256: "a1c8bb7cebe7a0ae0d89b11d6633cdf8a802ba01dc5a162a4a2545ff783118f9"
    check_scope:
      heading: "# IR-071: integrity-rule-related-req-existence"
      start_line: 11
      end_line: 55
    execution_conditions:
      operation: "replace"
      old_text_sha256: "acb476d1dc277bdd16db46d21a347b5a9273bf82eac5ba5375a3c044eefac32e"
      new_text_sha256: "d7ceceb32c5fb496397e27ef4439a87749d149c93f667852ec1e0e909201e237"
      expected_old_count: 1
    checker:
      name: "assemble-draft-section"
      version: "0.3.0"
      settings:
        heading_match: "exact-after-normalization"
        old_text_count_check: true
    result_affecting_references:
      heading_match_rule: "search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan"
      scan_scope: "target section only"
    checks_summary:
      pre:
        count: 3
        all_ok: true
      post:
        count: 3
        all_ok: true
    diff_compact:
      changed_lines_count: 1
      added: 1
      removed: 1
    executed_at: "2026-12-28T10:45:58.912Z"
  - action: "ACT-DESIGN-004"
    target_file: "docs/designs/integrity/rules/IR-071-integrity-rule-related-req-existence.md"
    target_content_sha256: "a1c8bb7cebe7a0ae0d89b11d6633cdf8a802ba01dc5a162a4a2545ff783118f9"
    check_scope:
      heading: "# IR-071: integrity-rule-related-req-existence"
      start_line: 11
      end_line: 55
    execution_conditions:
      operation: "replace"
      old_text_sha256: "6f65ae52d05bd5683c8a99459fdf2b7fe40bc6449c052566313b8ab5c0ab282c"
      new_text_sha256: "826aaef784eac74b6e2063fd879b4900f853d3abe5c19939244d010be94602d0"
      expected_old_count: 1
    checker:
      name: "assemble-draft-section"
      version: "0.3.0"
      settings:
        heading_match: "exact-after-normalization"
        old_text_count_check: true
    result_affecting_references:
      heading_match_rule: "search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan"
      scan_scope: "target section only"
    checks_summary:
      pre:
        count: 3
        all_ok: true
      post:
        count: 3
        all_ok: true
    diff_compact:
      changed_lines_count: 1
      added: 1
      removed: 1
    executed_at: "2026-12-28T10:45:58.985Z"
  - action: "ACT-DESIGN-004"
    target_file: "docs/designs/integrity/rules/IR-071-integrity-rule-related-req-existence.md"
    target_content_sha256: "a1c8bb7cebe7a0ae0d89b11d6633cdf8a802ba01dc5a162a4a2545ff783118f9"
    check_scope:
      heading: "# IR-071: integrity-rule-related-req-existence"
      start_line: 11
      end_line: 55
    execution_conditions:
      operation: "replace"
      old_text_sha256: "d23fa3bd520a284c84f60543dff6c01405efd7569d43ca69dbda536c5f2dbdae"
      new_text_sha256: "ddc2d4de5fe0e50b55f62cd9f350d54f11f5e78d6cdbb9937a82cc886b3c2268"
      expected_old_count: 1
    checker:
      name: "assemble-draft-section"
      version: "0.3.0"
      settings:
        heading_match: "exact-after-normalization"
        old_text_count_check: true
    result_affecting_references:
      heading_match_rule: "search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan"
      scan_scope: "target section only"
    checks_summary:
      pre:
        count: 3
        all_ok: true
      post:
        count: 3
        all_ok: true
    diff_compact:
      changed_lines_count: 1
      added: 1
      removed: 1
    executed_at: "2026-12-28T10:45:59.054Z"
  - action: "ACT-DESIGN-005"
    target_file: "docs/designs/integrity/rules/IR-063-common-policy-identifier-invariant.md"
    target_content_sha256: "e094353f3cef1cc3d9257365e6cb92d6ef7d5105d3db4b1e6f07a700f8f19b51"
    check_scope:
      heading: "# IR-063: common-policy-identifier-invariant"
      start_line: 11
      end_line: 65
    execution_conditions:
      operation: "replace"
      old_text_sha256: "745358da5f07301b1f9422fd22c20ade9cab4fdf492bd9563b446728ce7aece5"
      new_text_sha256: "46e7a8edb0860b9d15be0e6ae9ca22f65cdec94d8153a5966aa6b933afb461a9"
      expected_old_count: 1
    checker:
      name: "assemble-draft-section"
      version: "0.3.0"
      settings:
        heading_match: "exact-after-normalization"
        old_text_count_check: true
    result_affecting_references:
      heading_match_rule: "search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan"
      scan_scope: "target section only"
    checks_summary:
      pre:
        count: 3
        all_ok: true
      post:
        count: 3
        all_ok: true
    diff_compact:
      changed_lines_count: 1
      added: 1
      removed: 1
    executed_at: "2026-12-28T10:45:59.129Z"
  - action: "ACT-DESIGN-005"
    target_file: "docs/designs/integrity/rules/IR-063-common-policy-identifier-invariant.md"
    target_content_sha256: "e094353f3cef1cc3d9257365e6cb92d6ef7d5105d3db4b1e6f07a700f8f19b51"
    check_scope:
      heading: "# IR-063: common-policy-identifier-invariant"
      start_line: 11
      end_line: 65
    execution_conditions:
      operation: "replace"
      old_text_sha256: "55a7c4e5de04eb73e7dde6f36c335b41868b699469a3500137d8ac093a6c9b79"
      new_text_sha256: "291db768a3ee94a70a1a92fbacfa969f504013f56bf33b173c10f3db8abeac64"
      expected_old_count: 1
    checker:
      name: "assemble-draft-section"
      version: "0.3.0"
      settings:
        heading_match: "exact-after-normalization"
        old_text_count_check: true
    result_affecting_references:
      heading_match_rule: "search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan"
      scan_scope: "target section only"
    checks_summary:
      pre:
        count: 3
        all_ok: true
      post:
        count: 3
        all_ok: true
    diff_compact:
      changed_lines_count: 1
      added: 1
      removed: 1
    executed_at: "2026-12-28T10:45:59.233Z"
  - action: "ACT-DESIGN-006"
    target_file: "docs/designs/integrity/rule-ownership.md"
    target_content_sha256: "e7d5046de20b41c1b6f2e8ae39e1d7cc403db8649137ab76c26533e36f3a59ab"
    check_scope:
      heading: "## ルールドメイン一覧"
      start_line: 36
      end_line: 77
    execution_conditions:
      operation: "replace"
      old_text_sha256: "81766cbfb021fd1e94cd56df341edd232b4a5d7055d21c6dca01d9717a29ce8d"
      new_text_sha256: "63d9ee48784a72e24eaebe8313f647ff0c0e564342376db47c017c492ac2134e"
      expected_old_count: 1
    checker:
      name: "assemble-draft-section"
      version: "0.3.0"
      settings:
        heading_match: "exact-after-normalization"
        old_text_count_check: true
    result_affecting_references:
      heading_match_rule: "search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan"
      scan_scope: "target section only"
    checks_summary:
      pre:
        count: 3
        all_ok: true
      post:
        count: 3
        all_ok: true
    diff_compact:
      changed_lines_count: 1
      added: 1
      removed: 1
    executed_at: "2026-12-28T10:45:59.329Z"
  - action: "ACT-DESIGN-007"
    target_file: "docs/designs/integrity/references/docs-check-scope.md"
    target_content_sha256: "d799ec23a0e4b49ec59322c7126b04e3f06f6ff57d2ae59a02ffe00e65144908"
    check_scope:
      heading: "## ガードレール識別体系検査（Gxx 検査の置換）"
      start_line: 133
      end_line: 144
    execution_conditions:
      operation: "replace"
      old_text_sha256: "745358da5f07301b1f9422fd22c20ade9cab4fdf492bd9563b446728ce7aece5"
      new_text_sha256: "46e7a8edb0860b9d15be0e6ae9ca22f65cdec94d8153a5966aa6b933afb461a9"
      expected_old_count: 1
    checker:
      name: "assemble-draft-section"
      version: "0.3.0"
      settings:
        heading_match: "exact-after-normalization"
        old_text_count_check: true
    result_affecting_references:
      heading_match_rule: "search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan"
      scan_scope: "target section only"
    checks_summary:
      pre:
        count: 3
        all_ok: true
      post:
        count: 3
        all_ok: true
    diff_compact:
      changed_lines_count: 1
      added: 1
      removed: 1
    executed_at: "2026-12-28T10:45:59.654Z"
  - action: "ACT-DESIGN-008"
    target_file: "docs/designs/responsibilities/req-impact-map.md"
    target_content_sha256: "4ebb6b27508717061eafd0118d4fbee1e20885a5009d8181acefdf5467645d33"
    check_scope:
      heading: "## 影響マトリックス（Impact Matrix）"
      start_line: 23
      end_line: 36
    execution_conditions:
      operation: "replace"
      old_text_sha256: "045cc9eddc780a98710ba11f23f4a2acbcce227f1336cade0478c2d453867ea9"
      new_text_sha256: "36c06f7efc767625245f99439c9c3e1a4069400789ad3d0fa2d797b664e55ec3"
      expected_old_count: 1
    checker:
      name: "assemble-draft-section"
      version: "0.3.0"
      settings:
        heading_match: "exact-after-normalization"
        old_text_count_check: true
    result_affecting_references:
      heading_match_rule: "search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan"
      scan_scope: "target section only"
    checks_summary:
      pre:
        count: 3
        all_ok: true
      post:
        count: 3
        all_ok: true
    diff_compact:
      changed_lines_count: 1
      added: 1
      removed: 1
    executed_at: "2026-12-28T10:45:59.730Z"
  - action: "ACT-DESIGN-008"
    target_file: "docs/designs/responsibilities/req-impact-map.md"
    target_content_sha256: "4ebb6b27508717061eafd0118d4fbee1e20885a5009d8181acefdf5467645d33"
    check_scope:
      heading: "## 影響マトリックス（Impact Matrix）"
      start_line: 23
      end_line: 36
    execution_conditions:
      operation: "replace"
      old_text_sha256: "d5332d6541164eed45a25e555a849267f9b0a063cc6121a8284ae1849ebc8891"
      new_text_sha256: "bbde080ce17eb5439f90286e9715cd62c5b6ddddcd6e8b5050a01fca2cd469e7"
      expected_old_count: 1
    checker:
      name: "assemble-draft-section"
      version: "0.3.0"
      settings:
        heading_match: "exact-after-normalization"
        old_text_count_check: true
    result_affecting_references:
      heading_match_rule: "search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan"
      scan_scope: "target section only"
    checks_summary:
      pre:
        count: 3
        all_ok: true
      post:
        count: 3
        all_ok: true
    diff_compact:
      changed_lines_count: 1
      added: 1
      removed: 1
    executed_at: "2026-12-28T10:45:59.801Z"
  - action: "ACT-DESIGN-009"
    target_file: "docs/designs/integrity/rule-ownership.md"
    target_content_sha256: "e7d5046de20b41c1b6f2e8ae39e1d7cc403db8649137ab76c26533e36f3a59ab"
    check_scope:
      heading: "## 対象規則の所有権一方向化マトリクス（REQ-047）"
      start_line: 78
      end_line: 107
    execution_conditions:
      operation: "replace"
      old_text_sha256: "9e26a694dd2ef7cc02ad3c882d2e3ad4bc2b166417e716278b72a03420a2335e"
      new_text_sha256: "f53e367ab9193da5ec412010c1dac7e178919ab1effdb89c6a2056b58b7cd39e"
      expected_old_count: 1
    checker:
      name: "assemble-draft-section"
      version: "0.3.0"
      settings:
        heading_match: "exact-after-normalization"
        old_text_count_check: true
    result_affecting_references:
      heading_match_rule: "search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan"
      scan_scope: "target section only"
    checks_summary:
      pre:
        count: 3
        all_ok: true
      post:
        count: 3
        all_ok: true
    diff_compact:
      changed_lines_count: 1
      added: 1
      removed: 1
    executed_at: "2026-12-28T10:45:59.411Z"
  - action: "ACT-DESIGN-010"
    target_file: "docs/designs/integrity/rule-ownership.md"
    target_content_sha256: "e7d5046de20b41c1b6f2e8ae39e1d7cc403db8649137ab76c26533e36f3a59ab"
    check_scope:
      heading: "## IR 別関連マッピング"
      start_line: 108
      end_line: 141
    execution_conditions:
      operation: "replace"
      old_text_sha256: "7461f2e640113140cb6aa276f32ada0d52973fbd24fd5615223a1616a2803b2d"
      new_text_sha256: "a307bba1e8e6f121300fe52f44d567dc9602b8bdd403a521ac52abb4894dfda9"
      expected_old_count: 1
    checker:
      name: "assemble-draft-section"
      version: "0.3.0"
      settings:
        heading_match: "exact-after-normalization"
        old_text_count_check: true
    result_affecting_references:
      heading_match_rule: "search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan"
      scan_scope: "target section only"
    checks_summary:
      pre:
        count: 3
        all_ok: true
      post:
        count: 3
        all_ok: true
    diff_compact:
      changed_lines_count: 1
      added: 1
      removed: 1
    executed_at: "2026-12-28T10:45:59.500Z"
  - action: "ACT-DESIGN-010"
    target_file: "docs/designs/integrity/rule-ownership.md"
    target_content_sha256: "e7d5046de20b41c1b6f2e8ae39e1d7cc403db8649137ab76c26533e36f3a59ab"
    check_scope:
      heading: "## IR 別関連マッピング"
      start_line: 108
      end_line: 141
    execution_conditions:
      operation: "replace"
      old_text_sha256: "4dc30d319ffb0a7e98cd2df988d582b1ac7d5c56d125bcf18f2a4ab28f3f6e0e"
      new_text_sha256: "2a57934f0dbc00a40d0189e0c82087609fb8dca832f893dca58df075a9e09cb4"
      expected_old_count: 1
    checker:
      name: "assemble-draft-section"
      version: "0.3.0"
      settings:
        heading_match: "exact-after-normalization"
        old_text_count_check: true
    result_affecting_references:
      heading_match_rule: "search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan"
      scan_scope: "target section only"
    checks_summary:
      pre:
        count: 3
        all_ok: true
      post:
        count: 3
        all_ok: true
    diff_compact:
      changed_lines_count: 1
      added: 1
      removed: 1
    executed_at: "2026-12-28T10:45:59.579Z"
  - action: "ACT-REQ-002"
    target_file: "docs/requirements/REQ-010.md"
    target_content_sha256: "e4a5ed303f3e2a33e7e2100564fa42ad1c5eda4af2256a25ebe42fa6529dae57"
    check_scope:
      heading: "## 要件"
      start_line: 17
      end_line: 54
    execution_conditions:
      operation: "replace"
      old_text_sha256: "afb41aee4a4a5257d5c00b50e6cbb0c9a24137e062a790821d46dc8862d226d6"
      new_text_sha256: "ec72de6fcbc3435f95e709cf7cb678bbd04b7bbd7bcca0d31fe0e189628fa986"
      expected_old_count: 1
    checker:
      name: "assemble-draft-section"
      version: "0.3.0"
      settings:
        heading_match: "exact-after-normalization"
        old_text_count_check: true
    result_affecting_references:
      heading_match_rule: "search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan"
      scan_scope: "target section only"
    checks_summary:
      pre:
        count: 3
        all_ok: true
      post:
        count: 3
        all_ok: true
    diff_compact:
      changed_lines_count: 1
      added: 1
      removed: 1
    executed_at: "2026-12-28T10:45:57.703Z"
  - action: "ACT-REQ-003"
    target_file: "docs/requirements/REQ-010.md"
    target_content_sha256: "e4a5ed303f3e2a33e7e2100564fa42ad1c5eda4af2256a25ebe42fa6529dae57"
    check_scope:
      heading: "## 適用範囲"
      start_line: 55
      end_line: 71
    execution_conditions:
      operation: "replace"
      old_text_sha256: "56851286df411a4c9bb243ff7d3c4da2b9f175d1ca7cecca425aac2eabddc07b"
      new_text_sha256: "99854ed65ab56b8a94378ca1cd53db8d5a13df35435e2271dc95c00744cf5a97"
      expected_old_count: 1
    checker:
      name: "assemble-draft-section"
      version: "0.3.0"
      settings:
        heading_match: "exact-after-normalization"
        old_text_count_check: true
    result_affecting_references:
      heading_match_rule: "search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan"
      scan_scope: "target section only"
    checks_summary:
      pre:
        count: 3
        all_ok: true
      post:
        count: 3
        all_ok: true
    diff_compact:
      changed_lines_count: 1
      added: 1
      removed: 1
    executed_at: "2026-12-28T10:45:57.801Z"
  - action: "ACT-REQ-004"
    target_file: "docs/requirements/REQ-051.md"
    target_content_sha256: "6036940778ebcf68b39bd39fb1a9cdd17a9c9c9f44b15174b832899982c0d295"
    check_scope:
      heading: "## 要件"
      start_line: 17
      end_line: 30
    execution_conditions:
      operation: "replace"
      old_text_sha256: "b2a8e263cbb109c74522bb742e1945f97127cad347a6ca602fb5af217cc96535"
      new_text_sha256: "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855"
      expected_old_count: 1
    checker:
      name: "assemble-draft-section"
      version: "0.3.0"
      settings:
        heading_match: "exact-after-normalization"
        old_text_count_check: true
    result_affecting_references:
      heading_match_rule: "search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan"
      scan_scope: "target section only"
    checks_summary:
      pre:
        count: 3
        all_ok: true
      post:
        count: 3
        all_ok: true
    diff_compact:
      changed_lines_count: 2
      added: 1
      removed: 2
    executed_at: "2026-12-28T10:45:57.887Z"
  - action: "ACT-REQ-004"
    target_file: "docs/requirements/REQ-051.md"
    target_content_sha256: "6036940778ebcf68b39bd39fb1a9cdd17a9c9c9f44b15174b832899982c0d295"
    check_scope:
      heading: "## 要件"
      start_line: 17
      end_line: 30
    execution_conditions:
      operation: "replace"
      old_text_sha256: "b93a0e79075a98f866f15cdcb01384e896b1f26a858062abf364c818801b5cfe"
      new_text_sha256: "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855"
      expected_old_count: 1
    checker:
      name: "assemble-draft-section"
      version: "0.3.0"
      settings:
        heading_match: "exact-after-normalization"
        old_text_count_check: true
    result_affecting_references:
      heading_match_rule: "search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan"
      scan_scope: "target section only"
    checks_summary:
      pre:
        count: 3
        all_ok: true
      post:
        count: 3
        all_ok: true
    diff_compact:
      changed_lines_count: 5
      added: 1
      removed: 5
    executed_at: "2026-12-28T10:45:57.989Z"
  - action: "ACT-REQ-005"
    target_file: "docs/requirements/REQ-051.md"
    target_content_sha256: "6036940778ebcf68b39bd39fb1a9cdd17a9c9c9f44b15174b832899982c0d295"
    check_scope:
      heading: "## 目的"
      start_line: 8
      end_line: 16
    execution_conditions:
      operation: "replace"
      old_text_sha256: "53500bbeecb12456a6a585a627ae5ff9fae9b233e2990a53565751a3ab65d763"
      new_text_sha256: "65b69e345136cfed2f34e95fbc8110e18adfc469d0474a45aacd6cdb8e30facd"
      expected_old_count: 1
    checker:
      name: "assemble-draft-section"
      version: "0.3.0"
      settings:
        heading_match: "exact-after-normalization"
        old_text_count_check: true
    result_affecting_references:
      heading_match_rule: "search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan"
      scan_scope: "target section only"
    checks_summary:
      pre:
        count: 3
        all_ok: true
      post:
        count: 3
        all_ok: true
    diff_compact:
      changed_lines_count: 6
      added: 3
      removed: 6
    executed_at: "2026-12-28T10:45:58.095Z"
  - action: "ACT-REQ-006"
    target_file: "docs/requirements/REQ-051.md"
    target_content_sha256: "6036940778ebcf68b39bd39fb1a9cdd17a9c9c9f44b15174b832899982c0d295"
    check_scope:
      heading: "## 適用範囲"
      start_line: 31
      end_line: 35
    execution_conditions:
      operation: "replace"
      old_text_sha256: "ba51cdda0002d445bf9304f707fedccfe4e64da90ffeba7fc11e657804715372"
      new_text_sha256: "c025ef5b16431df63408a891083d94f8bc9b114b468e79c0a60172316f0c1ae6"
      expected_old_count: 1
    checker:
      name: "assemble-draft-section"
      version: "0.3.0"
      settings:
        heading_match: "exact-after-normalization"
        old_text_count_check: true
    result_affecting_references:
      heading_match_rule: "search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan"
      scan_scope: "target section only"
    checks_summary:
      pre:
        count: 3
        all_ok: true
      post:
        count: 3
        all_ok: true
    diff_compact:
      changed_lines_count: 1
      added: 1
      removed: 1
    executed_at: "2026-12-28T10:45:58.169Z"
  - action: "ACT-REQ-007"
    target_file: "docs/requirements/REQ-051.md"
    target_content_sha256: "6036940778ebcf68b39bd39fb1a9cdd17a9c9c9f44b15174b832899982c0d295"
    check_scope:
      heading: "## 適用範囲"
      start_line: 31
      end_line: 35
    execution_conditions:
      operation: "replace"
      old_text_sha256: "3c25ff28d7163a1965ebd6647310707f3747eff6651a45179d1b02fa28b5caf8"
      new_text_sha256: "3627cbdb7714491974985e99b6d10ee92654884899825b2c61a378920e7c5a60"
      expected_old_count: 1
    checker:
      name: "assemble-draft-section"
      version: "0.3.0"
      settings:
        heading_match: "exact-after-normalization"
        old_text_count_check: true
    result_affecting_references:
      heading_match_rule: "search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan"
      scan_scope: "target section only"
    checks_summary:
      pre:
        count: 3
        all_ok: true
      post:
        count: 3
        all_ok: true
    diff_compact:
      changed_lines_count: 1
      added: 1
      removed: 1
    executed_at: "2026-12-28T10:45:58.241Z"
  - action: "ACT-REQ-008"
    target_file: "docs/requirements/REQ-032.md"
    target_content_sha256: "fde073484fb9c9f36c4b6e9a79ef73b42a6ad78d03fad45087ad65a81753f0ac"
    check_scope:
      heading: "## 要件"
      start_line: 15
      end_line: 68
    execution_conditions:
      operation: "replace"
      old_text_sha256: "ce24855d982ae7167e8a4c37e125831f225875033b591288d3cbf348c0396ffe"
      new_text_sha256: "37718afdacd313b627d548709b146f40c0136f4eac862f9974d4b782a58ff99b"
      expected_old_count: 1
    checker:
      name: "assemble-draft-section"
      version: "0.3.0"
      settings:
        heading_match: "exact-after-normalization"
        old_text_count_check: true
    result_affecting_references:
      heading_match_rule: "search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan"
      scan_scope: "target section only"
    checks_summary:
      pre:
        count: 3
        all_ok: true
      post:
        count: 3
        all_ok: true
    diff_compact:
      changed_lines_count: 1
      added: 1
      removed: 1
    executed_at: "2026-12-28T10:45:58.328Z"
  - action: "ACT-REQ-009"
    target_file: "docs/requirements/REQ-032.md"
    target_content_sha256: "fde073484fb9c9f36c4b6e9a79ef73b42a6ad78d03fad45087ad65a81753f0ac"
    check_scope:
      heading: "## 要件"
      start_line: 15
      end_line: 68
    execution_conditions:
      operation: "replace"
      old_text_sha256: "ef97b9ea2864da796b74b5534d49d206814b37621246c79cda88e08459d8e95f"
      new_text_sha256: "d7f7d097e49a865b540e56406c07334fa6118d366181078c6c7a323b7dc8ec9b"
      expected_old_count: 1
    checker:
      name: "assemble-draft-section"
      version: "0.3.0"
      settings:
        heading_match: "exact-after-normalization"
        old_text_count_check: true
    result_affecting_references:
      heading_match_rule: "search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan"
      scan_scope: "target section only"
    checks_summary:
      pre:
        count: 3
        all_ok: true
      post:
        count: 3
        all_ok: true
    diff_compact:
      changed_lines_count: 1
      added: 1
      removed: 1
    executed_at: "2026-12-28T10:45:58.409Z"
  - action: "ACT-REQ-010"
    target_file: "docs/requirements/REQ-124.md"
    target_content_sha256: "f39b6999164770054a23b07e31652dee1a6c382e356f16772460d42080e905d6"
    check_scope:
      heading: "## 適用範囲"
      start_line: 31
      end_line: 35
    execution_conditions:
      operation: "replace"
      old_text_sha256: "6c5534f6e0292df008b47de159b3ef115b0603266a3b0e453120ab0eea67948e"
      new_text_sha256: "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855"
      expected_old_count: 1
    checker:
      name: "assemble-draft-section"
      version: "0.3.0"
      settings:
        heading_match: "exact-after-normalization"
        old_text_count_check: true
    result_affecting_references:
      heading_match_rule: "search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan"
      scan_scope: "target section only"
    checks_summary:
      pre:
        count: 3
        all_ok: true
      post:
        count: 3
        all_ok: true
    diff_compact:
      changed_lines_count: 1
      added: 1
      removed: 1
    executed_at: "2026-12-28T10:45:58.491Z"
  - action: "ACT-REQ-011"
    target_file: "docs/requirements/REQ-129.md"
    target_content_sha256: "0f1ab2ed91395127c99a7e89ddfffe862cc6b6468548ff5199c77a85be40831c"
    check_scope:
      heading: "## 目的"
      start_line: 10
      end_line: 15
    execution_conditions:
      operation: "replace"
      old_text_sha256: "c05f5477563f123eb6c736c8253f87143714c71ac111b1efd9501ac88e3039fd"
      new_text_sha256: "aff51c448bf9a6f05e6e16c8214feb64970d2bbcff60e13fcdae8502ad89febb"
      expected_old_count: 1
    checker:
      name: "assemble-draft-section"
      version: "0.3.0"
      settings:
        heading_match: "exact-after-normalization"
        old_text_count_check: true
    result_affecting_references:
      heading_match_rule: "search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan"
      scan_scope: "target section only"
    checks_summary:
      pre:
        count: 3
        all_ok: true
      post:
        count: 3
        all_ok: true
    diff_compact:
      changed_lines_count: 1
      added: 1
      removed: 1
    executed_at: "2026-12-28T10:45:58.602Z"

case_open_hints:
  epic_needed: true
  decomposition:
    - |-
      OU-001（REQ-117 の RETIRE）: REQ-117-006 の REQ-010-091 への移管（ACT-REQ-001、ACT-DESIGN-002、traceability/repo-agentdev-integrity.yaml の宣言付替、src/common/skills/repo-agentdev-integrity の行 ID 参照付替）を先に行い、同一 Issue 内で docs/requirements/REQ-117.md を物理削除し、残る参照（Design、REQ、knowledge、policy.yaml、sidecar、src、.gitignore、characterization fixture）を整理する。削除後に特性化比較テストを実行する。
    - |-
      OU-002（REQ-113・REQ-123 の RETIRE）: docs/requirements/REQ-113.md と REQ-123.md を物理削除し、Design 9 件、REQ-124.md・REQ-129.md、knowledge、sidecar、policy.yaml、src の参照を除去する（ACT-REQ-010・011）。
    - |-
      OU-003（REQ-051 の部分廃止と REQ-010-069 の包含）: ACT-REQ-002〜007、ACT-DESIGN-001・003〜010、ir-063.ts と ir-071.ts の参照付替を含む。欠番表（docs/designs/foundations/numbering-policy.md）を OU-001 と共有するため、OU-001・OU-002 の後に実行する。
    - |-
      OU-004（REQ-032-040/041 の縮小）: ACT-REQ-008・009 のみ。ほかの OU と変更対象ファイルが重ならない。
  wave_hints:
    - |-
      Wave 1: OU-001、OU-002、OU-004（変更対象ファイルの重なりなし。traceability/policy.yaml と numbering-policy.md の欠番表は OU-001・OU-002・OU-003 が共有する）。
    - |-
      Wave 2: OU-003（depends_on OU-001、OU-002）。
    - |-
      policy.yaml の optional 登録の引き継ぎ（REQ-010-091、REQ-010-069）と sidecar 宣言の追随は case-open の検証スコープポリシー追随工程で実施する（Epic #4558 の AG-004 と同じ取扱い）。
    - |-
      Root Case Issue 本文の完了条件に、traceability check の missing-implementation が 43 から 35 または 36 へ減ることの目安を含める（AG-013）。削除が検査に合格しやすくするためのものでない旨を本文へ明記する。
```

# summary

## 対象と処分

| 入力項目 | 対象 | 処分 | 合意項目 |
|---|---|---|---|
| REQ-07・REQ-22 | REQ-113・REQ-123 | RETIRE（物理削除。欠番表から 117-011 と 123-004 を除去） | AG-001 |
| REQ-07 | REQ-117 | REQ-117-006 と REQ-117-012 を移管してから RETIRE | AG-002〜AG-004 |
| - | 3 REQ への参照 | 削除と同一変更で整理 | AG-005 |
| REQ-06 | REQ-051 | 6 行を取り消し、REQ-051-009 は REQ-010-069 へ包含、REQ-051-003/-004 は残置 | AG-006〜AG-009 |
| REQ-08・REQ-19 | REQ-032-040/041 | 成果のみへ縮小（ID 不変。Design へは移さない） | AG-010 |
| REQ-18 | REQ-034 | SPLIT しない。本 RU で変更しない | AG-011 |
| - | characterization fixture | 変更しない（削除後に試験で確認） | AG-012 |
| - | 完了条件 | missing-implementation 減少の目安と削除の位置づけを Issue 本文へ明記 | AG-013 |

## 検証の現状（ドラフト下書き commit 0fd392ae9 時点）

- 組立検査（assemble-draft-section.ts の dry-run）: artifact_actions の置換編集 25 件（19 action。ACT-REQ-002〜004・006〜011 と ACT-DESIGN-001・002・004〜010。複数箇所の編集は ACT-REQ-004 が 2 件、ACT-DESIGN-004 が 3 件、ACT-DESIGN-005・008・010 が各 2 件）は pre 3 検査・post 3 検査すべて ok（assembly_evidence）。ACT-REQ-001（REQ-010-091 の行追加）は純挿入のため置換の事後検査の対象外（case-open の行追加系編集 REQ-030-030 が担う）。ACT-REQ-005（REQ-051 の frontmatter）と ACT-DESIGN-003（integrity-rule-catalog.md の ADF-COVERS 宣言）は見出し節を持たない編集のため組立検査の対象外。
- 参照在庫（git grep -E "REQ-117|REQ-113|REQ-123"、.agentdev/ を除く追跡ファイル）: REQ-117 29・REQ-123 26・REQ-113 5 ファイル。REQ-123 のうち 5 ファイルは試験の合成 ID（REQ-1234 等）の前方一致で対象外。
- traceability check（bun src/common/skills/agentdev-traceability/scripts/src/check.ts --root .）は main 2ad3c7c62 時点で pass 10 / fail 2、missing-implementation 43、missing-verification 27、missing-design 0、policy-invalid 0。確定版ドラフトの作成後は未再実行（docs への保存前のため対象なし）。
- design 事前確認（coverage --req）: REQ-010-069 は design 0（ACT-DESIGN-003 で ADF-COVERS(design) を REQ-051-009 から付替える）。REQ-010-083 は design 1、REQ-010-084 は design 1・verification 1（REQ-010-091 は同じ型で ACT-DESIGN-002 と traceability/repo-agentdev-integrity.yaml の rules.test.ts エントリを対応づける）。

## 後続工程への引き継ぎ

- RU-0371・RU-0373 は Q2=2B の処分（AG-006〜AG-009）に従う。RU 本文は本 RU では編集しない。
- 欠番表（numbering-policy.md）の編集は RU-0364 と協調する。
- policy.yaml の optional 登録の引き継ぎ（REQ-010-091、REQ-010-069）と sidecar 宣言の追随は case-open の検証スコープポリシー追随工程で実施する。
- REQ-034 の編集は RU-0362（-050/-027/-024）と RU-0376（-007）が行う。
- REQ-117/113/123 の物理削除と実装面の参照整理は case-run（実行担当）が行う。REQ-010-064 の missing-implementation は RU-0371 が扱う。
- REQ-117 の 5 行（-001/-003/-009/-014/-015）の機械 AC は実行しない（利用者の完了済みとしての廃止承認で確定）。
