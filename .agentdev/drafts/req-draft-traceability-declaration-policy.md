---
draft_type: req_draft
topic_slug: traceability-declaration-policy
status: draft
created_at: 2026-12-27T02:20:16+09:00
source_rus:
  - RU-0358
agentdev_handoff: true
---


# draft-data

```yaml
# work_type: 要件の分類（bugfix / feature / maintenance / docs_chore）
# 保留中の IR 採番方式（スクリプト追加の採否）と範囲回答により docs_chore へ訂正され得る
work_type: feature

# scale: standard / large
scale: large

# summary: 当該 draft が何を合意したかの1段落要約。人間可読補助（処理の正ではない）
summary: RU-0358（トレーサビリティ宣言・policy・到達状態 REQ の整備）の壁打ち結果。現行 main a6c4dc4b9 の実測では missing-implementation 43 件（宣言陳腐化 24／実欠落 2／文書型行 17）、missing-verification 68 件（宣言陳腐化 14／実欠落 9／optional 未登録候補 45）であり、RU 記載の 46／82 は陳腐化。既存規定と RU の委譲から確定した関心（実行単位割当の規約化・verification.optional 関係の最小修正・corpus 棚卸し・sidecar 手順の明文化）を確定事項として記録し、様式（K2）・採番（K5）・範囲（T7/T8/T9）の 3 論点を監督への質問として auto_gate.unresolved_questions に保留している。新規 Decision はアーキテクチャ助言の 4 ラベル結果により不要と判断した。

# auto_gate: case-auto 自走可否の判定材料
auto_gate:
  auto_ready: false
  unresolved_questions:
    - "Q2(K2): 到達状態 REQ 自己宣言の様式の正規文書と注記の扱い。案A: agentdev-traceability Design に様式・配置を定義し、REQ-012-058 を「ID 列挙を必須とし ID リスト後ろに注記を置ける（check は ID リストのみ解析）」へ UPDATE（sidecar-and-policy.md:86-88 同時修正、既存注記は除去しない）。案B: REQ-012-058 を維持し docs 全体の注記（89 行／46 ファイル）を除去。案C: 注記は触れず可否・配置のみ規定。推奨は案A（parser は既に注記を許容、declarations.ts:59-60）。附帯: design 軸自己宣言 11 行を規定対象に含めるか（推奨は対象外と明記、REQ-105-008 との整合問題を回避）。"
    - "Q3(K5): IR 採番の機械化方式。案A: repo-agentdev-integrity 配下に決定的採番スクリプト（alloc-decision-number.ts の self-contained パターン複製）を追加し numbering-policy.md:47/:88 に追記。案B: Design 手順の明記のみ。案C: 再利用検出チェッカー新設（hard control 化は DEC-001 決定 4 の 7 条件立証が必要だが事故 1 回・レビュー捕捉・被害改番 1 PR では立証困難）。推奨は案A。附帯: K5 を本体に残すか分離するか。"
    - "Q4(T7/T8/T9): 横断依存検査の報告 JSON の kind 欠落と共有領域定義の非永続化（T7）、クロススキル references 直ポインタ禁止と Wave 前外部参照 grep の不在（T8）、Epic 外修正承認経路の不在（T9）を本体へ含めるか別 RU へ分離するか。推奨は分離（T9 は規定ゼロの新規 HITL 方針のため必須分離）。T6（導出衝突境界）は既存規定で充足のため確認項目へ格下げ済み（RD-002）。"
  unresolved_conflicts: []
  out_of_repo_operations: []
  stop_reasons: []

# agreed_items: 合意された個別項目。artifact_actions.source_items から ID 参照される
agreed_items:
  - id: AG-001
    content: K1（実行単位割当）の規約は case-ready STEP-4「受け入れ義務の対応付け」への入力明示として確定する。case-ready は、対象要件行のうち case-run と case-close へ後払いされる対応作成（missing-implementation・missing-verification）を伴う行を、受け入れ義務として実行単位へ対応付ける。対応付けの確認と対応先のない義務の抑止は REQ-061-042（受け入れ義務の実行単位対応付けと投影不完全時の実行準備完了抑止）に準拠し、本項が規定するのは deferred 対応を行う義務の受け入れ義務入力集合への追加である。QG-2 と QG-4 の観点は変更しない。根拠: RU-0358 要件化の方向の「req-define で確定させる」委譲、REQ-061-042（docs/requirements/REQ-061.md）、case-ready SKILL.md:68・:81、accept_definition_checks.ts:564-565 と definition-traceability-gate.ts:210-216 の deferredObligations 構造、アーキテクチャ助言（案A推奨・Decision 不要）
  - id: AG-002
    content: 要件文書への ADF-COVERS 宣言コメント行の追加・修正は、当該要件行の意味の変更に該当せず、design 対応事前確認を発動しない。宣言行の追加・修正は case-run の実行担当が REQ-021-015 の対応関係更新として行い、Definition 保存操作には該当しない。根拠: case-run による宣言行追加が QG-3 の spec-bug 分類や case-open の design 対応事前確認で誤扱いされるリスクの予防。運用上の軽微判断として採用し、理由を本項に記録
  - id: AG-003
    content: K3（verification.optional と REQ-021-031 の関係）について新規 REQ 行は作らない。配布物 policy-and-update-procedures.md の区分機構の説明文言（:28 付近）を design 軸と implementation 軸の旧要件行区分明示に限定するよう 1 文修正し、verification 軸の新規行の任意登録（要件追加時の判断）との区別を明記する。policy.yaml:10-11 の記録規約コメントが REQ-021-031・REQ-021-032 との対応を既に保持するため、Design への重複追記は行わない。根拠: REQ-021-028/029/031/032、REQ-012-030/051、policy.yaml:1-12、アーキテクチャ助言（新規行不要・確信度高）
  - id: AG-004
    content: K4（missing 債務の行ごと再評価）は REQ-021-031 の規定に従い corpus completeness の棚卸しとして実施する。区分（旧要件行／現行規約下で達成義務のある行／廃止候補行）と根拠記録を保持し、policy 側の optional 区分への反映と達成義務行の後続別要求への切り出しを行う。行ごと再評価・一括戻し禁止（REQ-012-030）、宣言が実在する行の optional 登録禁止（policy.yaml:5-6）、登録・解除は当該要件行の変更と同一の Definition 変更（REQ-021-028）に従う。棚卸しの入力は現行 main a6c4dc4b9 の実測値（missing-implementation 43 = 宣言陳腐化 24／実欠落 2〔REQ-010-063・REQ-010-073〕／文書型行 17、missing-verification 68 = 宣言陳腐化 14／実欠落 9／optional 未登録候補 45）を使用する。区分の処置は REQ-021-031 に従い、達成義務行（宣言陳腐化・実欠落・文書型行）の個別解消は本棚卸しでは行わず後続別要求へ切り出す。policy.yaml の区分反映は本 Case の作業 PR に含めて実施する（要件doc 作業項目として同一 PR に policy 登録を含めた先例に準拠。case-open の policy 追随手順は REQ 行追加のみが対象であり、棚卸し結果は Definition 確立時点で表現できないため）。後続別要求の切り出しは RU 形式で行う
  - id: AG-005
    content: T2（所有 sidecar への宣言移管）を順序付き手順として sidecar-and-policy.md の事前確認節（:39-47）の「所属を訂正してから追加する」（:45）の直後に追記し、集約規則節からは再記述しない。手順は既存 sidecar との矛盾配置の事前突合、誤配置側からの除去、移管先への追加、check 再実行と duplicate-inconsistencies の解消確認の順とし、移管先が producer 側成果物の場合は inline 優先規則に従い sidecar 側の重複を解消し、consumer 配布物の対応は所有 sidecar へ移管する（inline→sidecar 移行の既存手順は残置する）。根拠: REQ-012-058（運用手順は配布 skill の運用文書が保持）、RU-0358 の sidecar 宣言手順の標準化方向、現行の断片的記載（sidecar-and-policy.md:45・:47・:90、policy-and-update-procedures.md:63・:81-82）の整理
  - id: AG-006
    content: T5（REQ 行削除時の参照確認）の網羅範囲の正は req-define workflow の REQ 行廃止・移管時の参照残存確認 gate（文書ルート配下・traceability/ 配下の sidecar・extensions yaml の ADF-COVERS 宣言、履歴記録領域は対象外）とし、policy-and-update-procedures.md の廃止節にはその名称による参照と網羅範囲の要約のみを記載する（ファイル直ポインタは行わない）。根拠: REQ-058・REQ-124-002・DEC-082・IR-067・unknown-req-refs の既存機構の整理

# artifact_actions: REQ/Decision/Design への保存対象を成果物別ではなく1つの配列に統合
artifact_actions:
  - id: ACT-REQ-001
    artifact: req
    operation: append
    target: REQ-021
    target_area: "## 要件"
    source_items: ["AG-001", "AG-002"]
    content: |
      | REQ-021-033 | case-ready は、対象要件行のうち case-run と case-close へ後払いされる対応作成（missing-implementation・missing-verification）を伴う行を、受け入れ義務として実行単位へ対応付けること。対応付けの確認と対応先のない義務の抑止は REQ-061-042 に準拠すること。本行は QG-2 と QG-4 の観点の変更を伴わない |
      | REQ-021-034 | 要件文書への ADF-COVERS 宣言コメント行の追加・修正は、当該要件行の意味の変更に該当しないこと |

# conflict_resolutions: 壁打ちで解消された衝突の記録
conflict_resolutions:
  - id: CR-001
    conflict: K1 の案C（定義対象範囲内の行の missing-implementation の deferred 禁止）は、case-open と case-ready の意図的な 2 段階 deferral 設計（prepare_definition_pr.ts:749、accept_definition_checks.ts:564-565、definition-traceability-gate.ts:210-216）と衝突し、新規行を含む全 Definition を不合格にする
    resolution: 不採用。K1 は AG-001 の受け入れ義務への入力明示で解消する（新規行を含む Definition では当該行の対応作成を実行単位の完了条件へ投影する）
  - id: CR-002
    conflict: REQ-012-058（ID 列挙のみ）と実務の注記付き宣言（docs/requirements で 12 文書 14 行）の形式緊張。parser は既に注記を許容（declarations.ts:59-60）
    resolution: K2 は監督への質問（auto_gate.unresolved_questions の Q2）として保留し、本ドラフトでは確定しない
  - id: CR-003
    conflict: RA-003（棚卸しの policy 区分反映）は case-open の policy 追随手順（REQ 行追加のみが対象）と artifact_actions（req/decision/design 限定）の構造上、Definition package に表現できない
    resolution: 棚卸しの policy 区分反映は本 Case の作業 PR に含めて実施する（要件doc 作業項目として同一 PR に policy 登録を含めた先例に準拠）。RU-0360 に同一構造問題が記録されているため、後続の協調に申し送る

# operation_units: 複数RU入力時の統合/分離結果。単一REQ操作の場合も1件の OU として出力
operation_units:
  - ou_id: OU-001
    source_ru: RU-0358
    target_req: REQ-021
    operation: append
    scale: standard
    depends_on: []
    recommended_order: 1
    issue_policy: single

# test_strategy: 各合意項目（AG-*）の検証方法。3要素（条件・検証方法・合格条件（反例条件を含む））必須
test_strategy:
  - id: TS-001
    target_item: AG-001
    verification: |
      (a) case-ready の定義受理チェッカーのテストを拡張し、deferredObligations（対象行の missing-implementation・missing-verification）が報告 detail に含まれる既存挙動を bun test で回帰検証する。(b) case-ready SKILL.md STEP-4 の追加文が STEP-5 の抑止（対応先のない義務）へ接続していることを一回の文書確認で検証する（DEC-080 の文面 pin 禁止により恒久テストは行わない）。(c) 本 Case の実行単位の完了条件に deferred 行の対応作成義務が受け入れ義務として記録される自己適用証跡を残す。
    pass_criteria: |
      (a) 拡張テストが合格すること（反例: deferredObligations が報告から欠落する場合）。(b) STEP-4 文と STEP-5 抑止の接続が文書確認で確認できること（反例: 追加文が抑止と接続しない独立規則になっている場合）。(c) 実行単位の完了条件の記録が読み戻せること。ready 遷移の判断自体は本 TS の bun test 対象に含めない（モデル判断、case-ready SKILL.md:101）。REQ-021 追加行の missing-implementation 計上 0 件の確認は、宣言付与後の case-close QG-4 の全量 check で行う。
  - id: TS-002
    target_item: AG-003
    verification: |
      policy-and-update-procedures.md の修正後、修正文の対象節を突合する一回の文書レビューを行い、修正文が design 軸と implementation 軸の旧要件行区分明示に限定されていることを確認する。併せて全量整合性チェック（配布物検査）を実行する。
    pass_criteria: |
      verification 軸の新規行の任意登録（要件追加時の判断）を禁止する読みが残らないこと（反例: 区分機構の文言が verification 軸の新規行登録も禁止している場合）。全量整合性チェックの違反件数が main の baseline（違反 0 件）から増加しないこと。
  - id: TS-003
    target_item: AG-004
    verification: |
      棚卸しの結果に対し traceability check 全量を実行し、区分表・根拠コメント・policy 反映・後続別要求の切り出しを突合する。
    pass_criteria: |
      旧要件行が policy optional 側へ区分明示されること。現行規約下の達成義務行（宣言陳腐化・実欠落・文書型行）が optional 化されず後続別要求へ切り出されること（反例: 宣言が実在する行の optional 登録、区分外達成義務行の optional 化、一括戻し）。optional 未登録候補は policy.yaml:5-6 の規律（恒続的な検証手段・対応の宣言を持たない行に限る）に従い判定されること。廃止候補行は廃止処理または存続の判断と根拠が記録されること。後続別要求の切り出しは RU 形式で行うこと。棚卸し後の全量 check の missing-implementation・missing-verification の件数が区分結果と突合できること。根拠コメントが REQ 単位の行範囲と処置と根拠を保持すること。REQ-021-031 の受け入れ条件を満たすこと。
  - id: TS-004
    target_item: AG-005
    verification: |
      sidecar-and-policy.md の移管手順追記後、追記手順と既存規律（sidecar-and-policy.md:39-47・:90、policy-and-update-procedures.md:81-82）を突合する一回の文書レビューを行い、全量整合性チェックと traceability check を実行する。
    pass_criteria: |
      追記した手順が既存の事前突合規律（sidecar-and-policy.md:39-47）と矛盾しないこと（反例: 手順が既存規律の一方のみ更新を許す場合）。移管先の優先方向が inline 優先規則と矛盾しないこと（反例: producer 側成果物の対応を sidecar 側へ強制移管する手順になっている場合）。duplicate-inconsistencies が pass であること。
  - id: TS-005
    target_item: AG-006
    verification: |
      policy-and-update-procedures.md の廃止節の整理後、記載した網羅範囲の要約が req-define workflow の参照残存確認 gate（正）への準拠として読めることを一回の文書レビューで確認し、全量整合性チェックを実行する。
    pass_criteria: |
      廃止節の網羅範囲の要約が req-define gate（正）と矛盾しないこと（反例: 履歴記録領域を検査対象に含める場合）。全量整合性チェックの違反件数が main の baseline（違反 0 件）から増加しないこと。
  - id: TS-006
    target_item: AG-002
    verification: |
      ADF-COVERS 宣言行のみの REQ 文書差分を持つ Definition について、case-open の design 対応事前確認手順が当該差分を意味変更として扱わないことを手順実行で確認する。
    pass_criteria: |
      宣言行のみの差分が design 対応事前確認の発動対象にならないこと（反例: 宣言行のみの差分が意味変更として扱われる場合）。

# realization_actions: 実現面の変更方針（artifact_actions と分離した独立構造）
realization_actions:
  - id: RA-001
    concern: case-ready STEP-4 への deferred 対応の受け入れ義務入力の明示
    responsibility: agentdev-workflow-case-ready の STEP-4「受け入れ義務の対応付け」手順の所有責務
    ownership_hints:
      - "src/common/skills/agentdev-workflow-case-ready/SKILL.md（STEP-4。1 文追加）"
      - "docs/designs/workflows/references/execution-unit-construction.md（関連: 義務→実行単位対応付け）"
    intent: deferred 対応を伴う行が実行単位を持たないまま Definition が確定する構造欠陥を、既存の fail-closed 抑止への入力明示で解消する
    verification_refs: ["TS-001"]
    source_items: ["AG-001"]
  - id: RA-002
    concern: policy-and-update-procedures.md の区分機構文言の verification 軸への過剰一般化の修正
    responsibility: agentdev-traceability 配布 skill の運用文書の所有責務（REQ-012-058）
    ownership_hints:
      - "src/common/skills/agentdev-traceability/references/policy-and-update-procedures.md（:28 付近の 1 文）"
    intent: 配布物内部の文言矛盾を解消し REQ-021-029・REQ-021-031 との整合を明確にする
    verification_refs: ["TS-002"]
    source_items: ["AG-003"]
  - id: RA-003
    concern: corpus completeness の棚卸し実施（区分・根拠記録・policy 区分反映・後続別要求の切り出し）
    responsibility: REQ-021-031 の棚卸し実施と traceability/policy.yaml の区分反映（登録・解除は REQ-021-028 の同一 Definition 変更規律に従う）
    ownership_hints:
      - "traceability/policy.yaml（旧要件行の design・implementation・verification 軸の optional 区分反映）"
      - "src/common/skills/agentdev-traceability/scripts（check・inventory による実測の再取得）"
    intent: 宣言陳腐化と実欠落を区別した区分記録を確立し、達成義務行を後続別要求へ切り出す
    verification_refs: ["TS-003"]
    source_items: ["AG-004"]
  - id: RA-004
    concern: 所有 sidecar への宣言移管手順の明文化
    responsibility: agentdev-traceability 配布 skill の運用文書の所有責務（REQ-012-058）
    ownership_hints:
      - "src/common/skills/agentdev-traceability/references/sidecar-and-policy.md（事前確認節の「所属を訂正してから追加する」直後への手順追記）"
    intent: 断片的な記載を順序付き手順へ整理し移管時の重複・欠落を防ぐ
    verification_refs: ["TS-004"]
    source_items: ["AG-005"]
  - id: RA-005
    concern: REQ 行廃止時の参照残存確認と宣言 cleanup の手順整理
    responsibility: agentdev-traceability 配布 skill の運用文書の所有責務（REQ-012-058）
    ownership_hints:
      - "src/common/skills/agentdev-traceability/references/policy-and-update-procedures.md（廃止節〔:55-58 付近〕の整理）"
    intent: 廃止手順に網羅範囲の正（req-define gate）への名称参照と要約を記載する
    verification_refs: ["TS-005"]
    source_items: ["AG-006"]

# review_dispositions: 採否判断（covered / rejected 等）の記録。optional soft-contract
review_dispositions:
  - id: RD-001
    source_ru: RU-0358
    source_item: "要件化の方向: sidecar 宣言の重複回避（artifact × role 横断確認・inline/sidecar 両立時の片側更新禁止・coverage --artifact の徹底）"
    disposition: not_applicable
    reason_code: already_satisfied
    reason: |
      artifact × role の事前突合（sidecar-and-policy.md:39-47）と同一論理関係の片側のみ更新規律（:90、duplicate-inconsistencies 検出）は既存規定で充足している。coverage --artifact（T4）の徹底は運用規律であり本要件での新規規定は行わない。
    evidence:
      path: src/common/skills/agentdev-traceability/references/sidecar-and-policy.md
      section: 事前確認・集約規則・inline 記述形式
      checked_at_commit: null
    related_removed_items: []
  - id: RD-002
    source_ru: RU-0358
    source_item: "要件化の方向: 導出衝突境界（テストが直接 import する実装への手動 implementation 宣言と導出被覆の衝突境界）"
    disposition: not_applicable
    reason_code: already_satisfied
    reason: |
      永続情報と導出可能情報の分離と手動付与対象の分類は traceability-model.md:67-87 で定義済み（導出矛盾の決定的検出は REQ-012-061 と check の derived-declaration-conflicts）。本要件では確認のみを行う。
    evidence:
      path: docs/designs/foundations/traceability-model.md
      section: 永続情報と導出可能情報の分離
      checked_at_commit: null
    related_removed_items: []
  - id: RD-003
    source_ru: RU-0358
    source_item: "要件化の方向: REQ-021-031 と verification.optional の関係の新規明記（REQ-021・REQ-133・traceability Design のどれに明記するかの選択）"
    disposition: partially_covered
    reason_code: minimal_residual_covered_by_ag003
    reason: |
      REQ 行レベルでは REQ-021-028/029/031/032 と REQ-012-030/051、policy.yaml 記録規約コメント（1-12 行）で規定済み。残る配布物内部の文言矛盾のみ AG-003（RA-002）で最小修正する。新規 REQ 行は作らない。
    evidence:
      path: traceability/policy.yaml
      section: 記録規約コメント（1-12 行）
      checked_at_commit: null
    related_removed_items: []
  - id: RD-004
    source_ru: RU-0358
    source_item: "要件化の方向: coverage --artifact（成果物起点判定）の徹底規定"
    disposition: rejected
    reason_code: out_of_scope
    reason: |
      coverage --artifact は実装済み能力（coverage.ts の既存オプション、capability-usage.md に利用文書あり）であり、その徹底は運用規律である。本要件での新規規定は行わない（運用規律の強制は新規統制に当たるため既存 Decision 基準でも導入根拠を持たない）。
    evidence:
      path: src/common/skills/agentdev-traceability/scripts/src/coverage.ts
      section: --artifact オプション
      checked_at_commit: null
    related_removed_items: []
  - id: RD-005
    source_ru: RU-0358
    source_item: "sources 注記: RU-0357 との policy.yaml 同一ファイル協調（未宣言依存）"
    disposition: not_applicable
    reason_code: already_resolved
    reason: |
      RU-0357 は完了済み（main a6c4dc4b9 に取り込み済み）であり、協調対象の同一ファイル編集は本要件の case 実行時点で発生しない。#4531 の変更（コメント修正のみ・任意登録エントリ不変）を踏襲する旨は case_open_hints.wave_hints に記録済み。
    evidence:
      path: null
      section: null
      checked_at_commit: null
    related_removed_items: []

# assembly_evidence: 局所修正・追記の組立検査証拠。optional soft-contract
assembly_evidence: []

# case_open_hints: case-open 構成生成への参考情報（Issue 階層は case-open が決定する）
case_open_hints:
  epic_needed: false
  decomposition:
    - "単一の実行単位（Standard flow、OU-001 由来）で RA-001〜RA-005 を担うことを想定。実行順序の指針: 配布物 reference 修正（RA-002・RA-004・RA-005）と case-ready STEP-4 入力明示（RA-001）を先行し、corpus 棚卸し（RA-003）の区分反映と全量 check 確認を最後段に置く。"
    - "棚卸しの結果、REQ 行の廃止・改正等の Definition 側変更が生じた場合は case-revise 経路で処理する。後続別要求の切り出しは RU 形式で行う。"
    - "K2（自己宣言の様式）・K5（IR 採番）・T7/T8/T9 の包含は auto_gate.unresolved_questions の回答後に構成へ反映する。回答によっては別 RU への分離（SPLIT）が成立し得る。"
  wave_hints:
    - "policy.yaml の編集は既存の区分登録規律（REQ-021-028・policy.yaml:1-12）に従う。#4531 の変更（コメント修正のみ・任意登録エントリ不変）を踏襲する。"
```

# summary

<!-- 【任意】 人間可読サマリー。後続工程の原本としては扱われない。処理の原本は上記 # draft-data YAML ブロックである。 -->

RU-0358 の既存規定から確定した関心（実行単位割当 AG-001/AG-002、verification.optional 関係の最小修正 AG-003、corpus 棚卸し AG-004、sidecar 移管手順 AG-005、廃止時参照確認 AG-006）と、監督への質問として保留した 3 論点（K2 様式・K5 IR 採番・T7/T8/T9 範囲）を記録した下書きである。auto_ready: false であり、保留論点の回答を受けてドラフトを完成させた上で確定する。
