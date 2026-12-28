---
draft_type: req_draft
topic_slug: req-structure-retire-merge-split
status: draft
created_at: 2026-12-28T16:56:01+09:00
source_rus: [RU-0361]
---


# draft-data

```yaml
# RU-0361（REQ 構造現行化: RETIRE バッチ・統合・分割・行処分判断）の要件ドラフト下書き。
# 再編（RETIRE / MOVE / SPLIT）は利用者が対象と実施を明示した範囲でのみ実施できるため、Q1〜Q4 の回答を
# 得るまで REQ / Design への保存対象は確定しない。agreed_items / artifact_actions / operation_units は空。
# status は draft（利用者判断 Q1〜Q5 が未解決のため saved へ進まない）。
# 本ドラフトは RU の切り出しを行わず、配布物の改善を要件としないため agentdev_handoff は該当しない。
work_type: docs_chore

# Q1〜Q4 の回答で範囲が変わるため暫定。RETIRE 不承認・SPLIT 不実施の場合は standard に更新する。
scale: large

summary: >-
  合意済みの REQ 変更は 0 件。RU-0361 の入力項目 6 件（ISP REQ-06/07/08/18/19/22）を分析し、REQ-117・REQ-113・REQ-123 の
  RETIRE（Q1。REQ-117 は 2 行の移管を前提）、REQ-051 の処分（Q2）、REQ-032-040/041 の縮小または取り下げ（Q3）、
  REQ-034 の SPLIT 判断（Q4）、完了条件・optional 登録・欠番表の運用（Q5）を利用者判断待ちとして保持する。
  再開時は Q1〜Q5 の回答から agreed_items / artifact_actions / operation_units を確定する。

auto_gate:
  auto_ready: false
  unresolved_questions:
    - |-
      Q1 REQ-117・REQ-113・REQ-123 の RETIRE（物理削除と参照整理）を実施してよいか。REQ-117 は 2 行の移管を前提とする。
      承認の根拠: RU-0361.md:25/:33 と RU-0366.md:18/:25 が「利用者承認（2026-12-22）により RETIRE が成立」と記す。承認を記す独立記録は存在しない（.agentdev/project/、.agentdev/issues/、backlog/runs/、intake・learning の inbox、2026-12-20〜24 のコミット本文、GitHub Issue 検索「RU-0361」のいずれにも該当なし。#4558 は RU-0361 の文字列を含むのみ）。
      出所の状態: 出所 inspect-promoted-20261221T141138Z.md（140daedf6、2026-12-21 23:29 JST。現行ツリーに不存在のため git 履歴から復元して確認）は inspect-promote を「51 件中 48 件を自律確定（HITL 対象 0 件）」と記し、REQ-07 を「backlog-review 経由の RETIRE 一括提案」としている。承認の記述は backlog-review が生成した RU 本文（306ca92e8、2026-12-22 06:37 JST）のみに存在する。
      完了状態: REQ-117（PR #3867・a20d58d27、2026-10-27 マージ）の指定 5 行のうち -001/-003/-014/-015 は成果を tree と PR 本文で確認（-015 の境界条項の言及は PR 本文の修正記録にある）。-009 は REQ-039-007 の文言を確認したが、AC 突合先の integration-judgment.md は不存在で、tree と PR 本文だけでは確定できない。REQ-113 は AC 2 件とも成立。REQ-123 は撤去モジュール・試験が main に存在せず、PR #4173（e180cc473）マージ済み。
      削除前に扱いを確定する恒久契約の行:
        REQ-117-012（パス引数の絶対パス標準）: AC が求める checker-execution-contracts.md への一般化規定は 52a69ce41（2026-11-18、#4136）で削除され、main に存在しない。現存する所有者は REQ-031-025（case-run のみ）と配布 skill の references（case-close docs-and-design-promotion.md:31、case-open scripts/README.md:107/113）。docs/knowledge/windows-checker-msys-path-argument.md:38 が不存在の同 Design 行を参照している。ISP REQ-07 の証拠「-012 の絶対パス標準は checker-execution-contracts Design への行先明記あり」は現状に合わない。
        REQ-117-006（sidecar 重複キー検出）: この検出を要求する REQ 行は -006 のみ。実体は builtin-checks.ts と試験にあり、Design（integrity-engine-plugin-architecture.md:60-61）と repo-agentdev-integrity SKILL.md:41 は「REQ-117-006」を行 ID で引用している。同型の内蔵検査（REQ-010-083/084）は REQ-010 行をアンカーに持つ。
        REQ-117-007・-010: 型検査 gate と validateInput 入力の不変条件は試験と scripts README 契約のみが保持する（REQ 級は REQ-115-003 の方針のみ、Design なし）。
      選択肢:
        1a REQ-113・REQ-123 を RETIRE し、REQ-117 は同一変更内で移管してから削除する【推奨】。-012 は checker-execution-contracts.md への一般規定の復元または配布 skill references 所有を正とする明示判断、-006 は REQ-010 への新行移管（REQ-010-083/084 と同型）と Design・SKILL.md の引用の付け替え、-007/-010 は試験と README 契約の所有で足りるかを確認のうえ削除する。参照整理の対象は追跡ファイル全体で REQ-117 40・REQ-123 23・REQ-113 10 ファイル（.agentdev/・.opencode/ 投影・.agents/・.gitignore を除くと 25・18・4。内訳は REQ-117 が policy.yaml、sidecar 14、試験 5、scripts/self 1、src 2、REQ-123.md、Design 1。REQ-123 が Design 9、sidecar 2、knowledge 3、REQ-124/129、src 2。REQ-113 が REQ-117.md、policy.yaml、runtime-package-boundary.md、local_package_typecheck.test.ts）。うち規範依存は REQ-123.md:12（REQ-117 を正規アンカー）、REQ-129.md:14（REQ-123 の後続）、REQ-124.md:34（REQ-123-003〜005 を対象外に列挙）、integrity-engine-plugin-architecture.md:61、SKILL.md:41。scripts/self/case-gate-shared-lib-b1-1/characterization-lib.ts:324/327 は --req REQ-117-011（欠番行）を valid ケースとして渡し、削除で挙動が変わり得る（未実行）。REQ-22（題名の作業単位数 DRIFT）は削除に内包する。policy.yaml の整理は verification.optional 9 件と implementation.optional 2 件（-003/-005 の暫定登録）。
        1b 承認しない。RETIRE を取り下げ、REQ-22 のみを題名 UPDATE で解消する（REQ-117 は題名 15→14、REQ-123 は題名 6→5）。参照は現状を維持する。
        1c REQ-113・REQ-123 のみ RETIRE し、REQ-117 は -012・-006 の移管先の確定まで残す。
    - |-
      Q2 REQ-051 の処分。ISP REQ-06 の前提「REQ-010 へ吸収済み」は REQ-051-005 のみ成立する。
      事実: REQ-051-005 は REQ-010-064（REQ-010.md:35）の実質重複（差は「Gxx 連番検査に代えて」の移行枠組みと「公開 command 等の」のみ）。REQ-051-009 は IR-071 の唯一の REQ アンカー（IR-071 の related_req、rule-ownership.md:137、integrity-rule-catalog.md:8 の ADF-COVERS(design)）。-003/-004 は REQ 行として他に存在しない（実体は DEC-022 と agentdev-authoring.md:57/59。同 Design は REQ-051 の covers 宣言を持たず、REQ-002 も現状この規則を行として持たない）。-001/-002 は完了した一回きりの廃止・移管。-006 は IR-063 の残存検出（ir-063.ts:125）が恒常実行し、related_req で anchor（IR-063:16/21、rule-ownership.md:86/132）。-007 は恒久の互換層禁止（AGENTS.md 最上位制約 1、DEC-022:47）。-008 は anchor がなく checker で強制されない。
      カバレッジ: implementation 0/9（9 行すべて missing-implementation として可視）、design 1/9（-009 のみ。-001〜008 は design.optional）、verification 0/9（optional 登録）。
      参照残存: 14 ファイル 59 行（REQ-010.md:59〔適用範囲の箇条書きが -005 を引用〕、REQ-052.md:43、rule-ownership.md:75/86/132/137、IR-063:16/21/47、IR-071:16/21/25、docs-check-scope.md:135、integrity-rule-catalog.md:8、req-impact-map.md:34、DEC-022・DEC-062 の related_reqs ほか）。
      選択肢:
        2B 部分廃止する【推奨】。-001/-002/-005/-006/-007/-008 を取り消して欠番表へ 6 行を追記する。-009 は REQ-010-069（docs 本文が引用する REQ 識別子の実在性検査）を UPDATE して IR frontmatter の related_req を包含させる（新行 REQ-010-091 も可）。-005/-006 の取消しに伴い IR-063 の related_req（IR-063:16/21、rule-ownership.md:86/132、ir-063.ts:23）、REQ-010.md:59、docs-check-scope.md:135 を REQ-010-064/068 へ付け替え、IR-071 のアンカーを付け替える。-003/-004 は残置し、題名と目的を現在形（共通ポリシー識別子の付与条件）へ UPDATE する。
        2A' 文書ごと RETIRE する。-003/-004 を REQ-002（配布成果物の責務境界）へ新行として吸収し、-009 は 2B と同様に REQ-010 へ包含する。参照 14 ファイルを付け替える。文書単位の廃止は numbering-policy.md:56-59（物理削除・保持体なし）に従い、欠番表に行を追加しない。
        2C 本 RU では判断せず、行処分を RU-0373（-001〜004/007/008）と RU-0371（-005/006/009 を存置したまま宣言付与）へ委譲する。
      備考: 2B の -005/-006 取消しは、RU-0371・RU-0373 が同上行を「達成義務行（存置＋宣言付与）」として扱う区分と衝突する（C-01/C-02）。
    - |-
      Q3 REQ-032-040/041（case-close の QG-4 フル suite 実行における file-level split 構成、bun の終了コード race の再検証）の処分。ISP REQ-08 は Design 切り出し、REQ-19 は REQ-060 への MERGE を挙げる。
      事実: 2 行は REQ-032 の対象外宣言に反して構成詳細を REQ 行に持つ。構成詳細は agentdev-quality-gates の QG-4 reference（qg-4-final-acceptance.md:350-351）がほぼ同文で既に所有する。成果の一般形（検証ランナーの非ゼロ終了コードを成功へ変換しない、機械受理基準に従う）は REQ-032-039/-014/-048 が持つ。REQ-060（bun test 実行形態の統一）の対象外は「QG-4 フル suite 正規形の所有権と記述内容」（REQ-060.md:28）、REQ-060-003 は非侵食を求め、bun test 実行形態契約（bun-test-execution.md:16）も「QG-4 を侵食しない」。design は docs/designs/commands/case-close.md:23 の covers コメントのみで本文に該当記述はない。verification は traceability/policy.yaml:693-695 の optional 登録で可視性を抑えている。
      選択肢:
        3C REQ-032 内で 2 行を成果のみへ縮める【推奨】。-040 は「fail 検出対象ファイルが明確な場合は file-level split による分離実行を採用でき、fail の確認が終了コードの機械受理ですり抜けないこと」、-041 は「bun の版更新時に終了コード race の再検証結果と版を記録すること」へ縮め、構成詳細は QG-4 reference への参照に置き換える。ID は不変で、登録の振替と欠番追記は不要。Design への移設も不要。
        3D 2 行を取り下げる（成果は REQ-032-039/-014/-048 と QG-4 reference が既に所有）。欠番表へ 032-040/041 を追記し、policy.yaml:693-695 と sidecar の登録を削除する。
        3B REQ-060 へ移設する - 不成立。REQ-060 の題名・対象外・-003 と bun-test-execution.md:16 に反し、QG-4 reference の二重写しになる。REQ-19 の MERGE 候補は不採用。
    - |-
      Q4 REQ-034（case-auto、現行 51 行）の SPLIT 候補。ISP REQ-18 は回復契約群の独立 REQ 化を挙げる。
      判定材料: 「単一 command の契約であること」だけでは SPLIT の反証にならない（成果物数という機械的基準であり、REQ-001-044 が単独根拠として禁じるもの）。十分な反証は回復系行（目安 14 行: -017/019/021/022/029/030/032/038/039/041/044/051/052/053）が自己完結していないこと。再開の中核規則は -025 と -041 にあり、-044 は両者を条件参照するため、分割には先に -025 の分割を要する。回復系は独立に試験可能（各 durable 状態で中断し、再突入後に未完了かつ再試行可能な対象のみを再委譲し、二重起動と実装の再委譲がないこと）。一般級の既存所有者は REQ-006-114 と durable-state-and-recovery Design、命令別 REQ に回復行を置く前例は REQ-032-007〜013。同一ファイルは RU-0362（-050/-027/-024）と RU-0376（-007）が編集対象とする。
      選択肢:
        4B SPLIT しない【推奨】。現形を維持する。目的節の関心別整理は RU-0362/0376 の行編集に合わせて行う。
        4C 先送りする。RU-0362/0376 の確定後に再評価する。
        4D 回復系を case-auto 専用の新 REQ として切り出す。-025 の分割を前提とし、REQ-034 側は欠番を記録する。
        4E 汎用の再突入・状態照合行を跨 command 所有者（REQ-006-114 と durable-state-and-recovery Design）へ引き上げる。3 つ目の orchestrator が同一の再突入契約を必要とする場合に適する。
    - |-
      Q5 運用上の論点。推奨どおりに扱ってよいか。
      5-1 完了条件: RETIRE と取消しにより可視債務（missing-implementation、現 43）は削除によって減る。目安は 1a のみで 42、1a+2B で 35（-009 を REQ-010-069 へ包含する場合）または 36（新行とする場合）、1a+2A' で 33 + REQ-002 移設 2 行（移設行を optional 登録すれば 33）。件数の減少を完了条件に含めることを認めるか【推奨: 認める】。ただし削除は完了済み契約の後片付け（REQ-103-020 Clean Deletion）であり、checker の成功率を上げるための削除ではないことを Issue 本文へ明記する。
      5-2 移設行の optional 登録: REQ-051-009 の移設（REQ-010-069 への包含または新行）と REQ-117-006 の REQ-010 新行移管に伴う policy.yaml の optional 登録の引き継ぎは case-open の検証スコープポリシー追随工程で実施する（Epic #4558 の AG-004 と同じ取扱い。artifact_actions には載せない）【推奨: この手順で進める】。
      5-3 欠番表: numbering-policy.md:63 は表を「現行実定義が持つ既知欠番の現状態の記録」と定め、:56-59 はファイル単位の廃止を物理削除・保持体なしとする。REQ-117/113/123 を削除する場合は現行エントリ 117-011 と 123-004 を表から除く。編集は RU-0364 と協調する【推奨: この手順で進める】。
  unresolved_conflicts:
    - |-
      C-01 RU-0371 は REQ-051-005/006/009・REQ-010-064・REQ-117-006 への宣言付与を提案し、RU-0371:49-50 と RU-0373:36 は REQ-051-005/006 を「達成義務行（存置＋宣言付与）」に区分する。Q1=1a または Q2=2A'/2B の場合に対象行が消滅・移設されるため、RU-0371 と RU-0373 の対象範囲を Q1/Q2 の回答後に再調整する。
    - |-
      C-02 RU-0373 は REQ-051-001〜004/007/008 の行処分を「RETIRE 判断のみ行い実施は正規経路に委ねる」とする。Q2=2B は -001/002/007/008 の取消しを本 RU で行うため、所有が重複する（推奨: 本 RU に集約し、RU-0373 は当該行を除外）。
    - |-
      C-03 ISP REQ-06 の前提「継続契約は REQ-010 側へ吸収済み」は -005 のみ成立。-009（IR-071 の唯一の REQ アンカー）と -003/-004 には REQ 行の受け皿がない。2A' を選ぶ場合は移設を必須とする。2B で -005/-006 を取り消す場合は IR-063 の anchor 付け替えを必須とする。
    - |-
      C-04 REQ-034 は RU-0362（-050/-027/-024）・RU-0376（-007）と同一ファイルを編集する。Q4=4D/4E の場合は再採番で対象行 ID が変わるため、両 RU の確定後に実施する。
    - |-
      C-05 docs/designs/foundations/numbering-policy.md の欠番表は RU-0364（REQ-13）と同一節を編集する。追記・削除は同一の Definition 変更にまとめる。
    - |-
      C-06 ISP REQ-08（Design 切り出し）と REQ-19（REQ-060 への MERGE）は同一の 2 行への別の処分。REQ-19 の MERGE 先 REQ-060 は自らの対象外（REQ-060.md:28）と -003 により受理できず、構成詳細は QG-4 reference が既に所有する。推奨は 3C で、Q3 で確定する。
    - |-
      C-07 ISP REQ-07 の証拠のうち REQ-117-012「checker-execution-contracts Design への行先明記あり」は 52a69ce41 以降の現状に合わず、-012 の AC は main 上未達。REQ-117 の削除は -012 と -006 の移管先の判断を前置する（Q1）。
  out_of_repo_operations: []
  stop_reasons:
    - |-
      再編操作（REQ-117/113/123 の RETIRE、REQ-051 の廃止または移設、REQ-032-040/041 の縮小または取り下げ、REQ-034 の SPLIT）は利用者が対象と実施を明示した範囲でのみ実施できる。Q1〜Q4 の回答を得るまで agreed_items / artifact_actions / operation_units を確定しない。
    - |-
      REQ-117/113/123 の RETIRE 承認の独立記録が不存在（Q1）。RU 本文の承認記述のみを再編の実施根拠としない。
    - |-
      REQ-117-012 は Design 級の所有者を失い、REQ-117-006 は REQ 級の他所有者を持たない。削除前に移管先を利用者が確定する（Q1）。
    - |-
      兄弟 RU（RU-0371/0373/0376/0362/0364）との対象の重複が未解決（C-01/C-02/C-04/C-05）。

agreed_items: []

artifact_actions: []

conflict_resolutions: []

operation_units: []

result: {}

test_strategy: []

realization_actions: []

review_dispositions:
  - id: RD-001
    source_ru: RU-0361
    source_item: REQ-06
    disposition: partially_covered
    reason_code: pending_user_confirmation
    reason: |-
      ISP REQ-06（RU-0361 Sources）の DUPLICATE 判定は REQ-051-005 ⇔ REQ-010-064 について成立する。REQ-051 全体の RETIRE を支える「REQ-010 へ吸収済み」の前提は -005 のみ成立し、-009（IR-071 の唯一の REQ アンカー）と -003/-004 には REQ 行の受け皿がない。-006 は IR-063 が恒常実行し anchor する。処分案 2B/2A'/2C を Q2 として提示し、確定は利用者判断に委ねる。
    evidence:
      path: docs/requirements/REQ-051.md
      section: 要件
      checked_at_commit: null
    related_removed_items: []
  - id: RD-002
    source_ru: RU-0361
    source_item: REQ-07
    disposition: partially_covered
    reason_code: pending_user_confirmation
    reason: |-
      ISP REQ-07（RU-0361 Sources）の一回きり作業の完了状態は確認した（REQ-117 は PR #3867・a20d58d27 の指定 5 行、REQ-113 は AC 2 件、REQ-123 は撤去モジュール・試験の不存在と PR #4173・e180cc473）。ただし REQ-117-012 の Design 規定は 52a69ce41 で削除済みで AC が未達、REQ-117-006 は REQ 級の他所有者がない。RETIRE 承認の独立記録もなく、実施の可否と 2 行の移管を Q1 として提示する。
    evidence:
      path: docs/requirements/REQ-117.md
      section: 要件
      checked_at_commit: null
    related_removed_items: []
  - id: RD-003
    source_ru: RU-0361
    source_item: REQ-08
    disposition: partially_covered
    reason_code: pending_user_confirmation
    reason: |-
      ISP REQ-08（RU-0361 Sources）の Design 切り出しは REQ-19 と同一の 2 行（REQ-032-040/041）への処分のため、Q3（3C/3D）に統合して提示する。構成詳細は agentdev-quality-gates の QG-4 reference（qg-4-final-acceptance.md:350-351）が既に所有するため、Design への新規移設は不要。
    evidence:
      path: docs/requirements/REQ-032.md
      section: 要件
      checked_at_commit: null
    related_removed_items: []
  - id: RD-004
    source_ru: RU-0361
    source_item: REQ-18
    disposition: partially_covered
    reason_code: pending_user_confirmation
    reason: |-
      ISP REQ-18（RU-0361 Sources）の SPLIT 候補を REQ-001-044 で評価した。回復系行は自己完結せず（中核規則は REQ-034-025/-041）、一般級の既存所有者（REQ-006-114 と durable-state-and-recovery Design）があるため、SPLIT しない（4B）を推奨して Q4 として提示する。
    evidence:
      path: docs/requirements/REQ-034.md
      section: 目的
      checked_at_commit: null
    related_removed_items: []
  - id: RD-005
    source_ru: RU-0361
    source_item: REQ-19
    disposition: partially_covered
    reason_code: pending_user_confirmation
    reason: |-
      ISP REQ-19（RU-0361 Sources）の MERGE 候補は REQ-08 と統合して Q3 として提示する。MERGE 先の REQ-060 は対象外で QG-4 正規形の所有権を agentdev-quality-gates へ委譲しており（REQ-060.md:28、REQ-060-003）、移設は不成立。推奨は 3C（REQ-032 内で成果のみへ縮める）。
    evidence:
      path: docs/requirements/REQ-060.md
      section: 適用範囲
      checked_at_commit: null
    related_removed_items: []
  - id: RD-006
    source_ru: RU-0361
    source_item: REQ-22
    disposition: partially_covered
    reason_code: pending_user_confirmation
    reason: |-
      ISP REQ-22（RU-0361 Sources）の DRIFT は確定した（REQ-117 は題名 15 に対し 14 行、REQ-123 は題名 6 に対し 5 行。欠番は 117-011 と 123-004 として記録済み）。解消手段（削除への内包または題名 UPDATE）は Q1 に従属する。
    evidence:
      path: docs/requirements/REQ-117.md
      section: 要件
      checked_at_commit: null
    related_removed_items: []

assembly_evidence: []

case_open_hints:
  epic_needed: true
  decomposition:
    - |-
      Wave 1（Q1=1a の場合）: REQ-117・REQ-113・REQ-123 の物理削除と参照整理（policy.yaml、sidecar 16 件、Design 10 件、試験・src、REQ、knowledge）。REQ-117 は -012 と -006 の移管を同一変更に含める。
    - |-
      Wave 2（Q2=2A'/2B の場合）: REQ-051 の廃止または部分廃止、REQ-010-069 の UPDATE と IR-063/IR-071 の anchor 付け替え、参照付け替え、欠番表への追記。
    - |-
      Wave 3（Q3=3C/3D の場合）: REQ-032-040/041 の成果のみへの縮小または取り下げ（3D の場合は欠番表への追記と policy.yaml/sidecar 登録の削除を含む）。
    - |-
      Q4=4D/4E の場合は REQ-034 の SPLIT を独立の Issue とする（RU-0362/0376 の確定後）。
  wave_hints:
    - |-
      Wave 2 と Wave 3 の欠番表への追記は RU-0364 と同一節を編集するため、同一の Definition 変更にまとめる。
```

# summary

## 対象

RU-0361 の入力項目 6 件（ISP REQ-06/07/08/18/19/22）と、対応する判断待ち事項。

| 入力項目 | 対象 | 判断待ち事項 |
|---|---|---|
| REQ-07 | REQ-117・REQ-113・REQ-123 | Q1（RETIRE の実施可否、REQ-117 の 2 行の移管先） |
| REQ-22 | REQ-117・REQ-123 の題名 | Q1 に従属（削除への内包か題名 UPDATE か） |
| REQ-06 | REQ-051 | Q2（部分廃止、文書単位の RETIRE、兄弟 RU への委譲の別） |
| REQ-08・REQ-19 | REQ-032-040/041 | Q3（REQ-032 内で成果のみへ縮めるか、取り下げるか。REQ-060 への移設は不成立） |
| REQ-18 | REQ-034 | Q4（SPLIT の実施可否） |
| - | 全体 | Q5（完了条件、optional 登録、欠番表の運用） |

## 検証の現状（main 2ad3c7c62）

- traceability check（`bun src/common/skills/agentdev-traceability/scripts/src/check.ts --root .`）は pass 10 / fail 2、missing-implementation 43、missing-verification 27、missing-design 0、policy-invalid 0。43 のうち本 RU 関連は REQ-010-064、REQ-051-001〜009、REQ-117-006 の 11 行。基線（e166f9306、Epic #4558）と同件数。
- REQ-117 は題名 15 に対し 14 行（-011 は欠番記録済み）、REQ-113 は 2 行、REQ-123 は題名 6 に対し 5 行（-004 は欠番記録済み）。
- 欠番表（docs/designs/foundations/numbering-policy.md）の現行エントリは REQ-117-011 と REQ-123-004。
- policy.yaml の optional 登録のうち本 RU 関連は、verification.optional が REQ-051-001〜009、REQ-117 の 9 行（-001/002/003/004/007/008/012/014/015）、REQ-113-001/002、REQ-032-040/041、implementation.optional が REQ-117-003/-005（暫定登録）。REQ-117-006/009/010/013 は optional 登録を持たない。
- REQ-117-012 の AC が求める checker-execution-contracts.md の絶対パス規定は main に存在しない（52a69ce41 で削除）。docs/knowledge/windows-checker-msys-path-argument.md:38 が不存在の同 Design 行を参照している。

## 後続工程への引き継ぎ

- REQ-117 の 5 行（-001/-003/-009/-014/-015）の機械 AC（docs-check、check_integrity の IR-044 warning 0・total ≤ 58）は本ドラフト作成時点で未実行。-009 の AC 突合先 integration-judgment.md は不存在で、tree と PR #3867 本文だけでは確定できない。RETIRE 実行時の完了判定で扱う。
- REQ-117 の削除時に scripts/self/case-gate-shared-lib-b1-1/characterization-lib.ts:324/327 の `--req REQ-117-011`（欠番行を valid ケースとして渡す）の挙動を確認する（未実行）。
- REQ-051-009 の移設先（REQ-010-069 への包含または新行）と IR-063/IR-071 の anchor 付け替えは Q2 の回答後に確定する。
- policy.yaml の編集は case-open の検証スコープポリシー追随工程で実施する。
- REQ-010-064 の missing-implementation は RU-0371 が扱う。
