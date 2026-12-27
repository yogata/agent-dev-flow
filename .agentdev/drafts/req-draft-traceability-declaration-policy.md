---
draft_type: req_draft
topic_slug: traceability-declaration-policy
status: saved
created_at: 2026-12-27T02:20:16+09:00
source_rus:
  - RU-0358
agentdev_handoff: true
---


# draft-data

```yaml
# work_type: 要件の分類（bugfix / feature / maintenance / docs_chore）
# IR 採番スクリプトの追加（AG-008）を含むため feature
work_type: feature

# scale: standard / large
scale: large

# summary: 当該 draft が何を合意したかの1段落要約。人間可読補助（処理の正ではない）
summary: RU-0358（トレーサビリティ宣言・policy・到達状態 REQ の整備）の壁打ち結果。現行 main a6c4dc4b9 の実測では missing-implementation 43 件（宣言陳腐化 24／実欠落 2／文書型行 17）、missing-verification 68 件（宣言陳腐化 14／実欠落 9／optional 未登録候補 45）であり、RU 記載の 46／82 は陳腐化。実行単位割当（AG-001・AG-002）、verification.optional 関係の最小修正（AG-003）、corpus 棚卸し（AG-004）、sidecar 手順の明文化（AG-005・AG-006）、到達状態 REQ 自己宣言の様式（AG-007。注記様式の追加条件は監督判断）、IR 採番スクリプト追加（AG-008）を確定し、T7/T8/T9 は後続別要求として分離した（AG-009）。新規 Decision はアーキテクチャ助言の 4 ラベル結果により不要と判断した。

# auto_gate: case-auto 自走可否の判定材料
auto_gate:
  auto_ready: true
  unresolved_questions: []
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
  - id: AG-007
    content: K2（到達状態 REQ 自己宣言）の規約。可否: 要件行の実現実体が要件文書自体である場合（到達状態 REQ 等）、要件文書は自力行の implementation 役割を inline 宣言できる（REQ-012-033・REQ-012-034・REQ-012-054 からの導出）。様式: ADF-COVERS 宣言行は ID 列挙を必須とし、ID 列挙の後ろに全角かっこで始まり対になるかっこで閉じる注記を置ける。注記を新たに記述する際は、注記の中に要件行 ID とコメント終端子（`-->`）を書かない。既存の注記は取り除かず、注記内の要件行 ID の除去を義務付けない。検査は注記の中の要件行 ID を対応として数えず、ID 列挙のみを解析する。注記のある宣言を読み取れることを試験で確認する。配置: frontmatter 終了行の直後。design 軸自己宣言（design 11 行）は本規約の規定対象外と明記する。「REQ-116 型」という名称は正規化せず、役割名（要件文書自己対応宣言）で定義する。根拠: 監督判断（質問2 案A＋追加条件〔注記様式の仕様化、注記内の要件行 ID と終端子の禁止、対応計上除外、既存注記の維持、読み取り試験〕と質問2附帯〔design 軸対象外〕。監督条件の「ID」は対応計上に関与する要件行 ID（REQ-{NNNN}-{MMM} 形式）に読み替えた。ファイルレベル ID は注記内に残存可とし、既存コーパスの注記内要件行 ID を含む 11 行〔7 Design 文書〕は新設規範の適用対象外として残置する）、REQ-133 の先行例（:8）、declarations.ts:59-60（parser は既に注記を許容）
  - id: AG-008
    content: K5（IR 採番の機械化）。IR 用の決定的採番スクリプトを repo-agentdev-integrity 配下に追加する（agentdev-decision-file-manager/scripts/src/alloc-decision-number.ts の self-contained パターン複製。IR は Consumer 配布対象外のため配布スキルへ置かない。IR ファイルの frontmatter に id がないためファイル名ベースで現行実体と到達可能 Git 履歴の和集合の最大値+1 を算出し、shallow clone 等で履歴を取得できない場合は採番を確定せずに停止する）。numbering-policy.md の「### 新規採番」節のスクリプト列挙に IR 用スクリプトを追記し、「## 正規所有者と参照関係」の参照関係を整合させる。再利用検出の新規 hard control は設けない（DEC-001 決定 4 の 7 条件立証が困難。決定的採番により廃止済み番号の再利用を構造的に防止）。根拠: 監督判断（質問3 案A・附帯は本体に残す）、numbering-policy.md:45（REQ/Decision/IR の 3 種別同一規則）・:47（採番スクリプトは REQ/Decision のみで IR が欠落）、事故 #4487（廃止済み IR-072〜074 の再利用）→#4488（改番）
  - id: AG-009
    content: T7（横断依存検査の報告 JSON の kind 欠落・共有領域定義の非永続化）、T8（クロススキル references 直ポインタ禁止・Wave 前外部参照 grep の不在）、T9（Epic 外修正承認経路の不在）を本要件の対象外とし、後続別要求（別 RU、RU 形式）として切り出す。T9 は現行規定がゼロの新規 HITL 方針を要するため必須分離とする。根拠: 監督判断（質問4 分離）、所有先（case-open 横断依存 Design・authoring/case-run Design・case-run/case-close）と検証手段が本体のトレーサビリティ宣言と異なる、T9 を含めると QG-1 の対象範囲が確定しない（REQ-133-007 と同型の問題）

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
  - id: ACT-REQ-002
    artifact: req
    operation: update
    target: REQ-012
    target_area: "REQ-012-058"
    source_items: ["AG-007"]
    content: |
      | REQ-012-058 | traceability 標準機能の運用手順は、sidecar 追加時の既存登録（パス×role）との事前突合、--req 限定実行時の検出結果計上性格判定（3段判定）、および Windows 実行環境でのパス引数形式制約の注意を含めて配布 skill の運用文書が保持すること。ADF-COVERS 宣言行の記述形式は ID 列挙を必須とし、ID 列挙の後ろに全角かっこで始まり対になるかっこで閉じる注記を置けること。注記を新たに記述する際は、注記の中に要件行 ID とコメント終端子（`-->`）を書かないこと。既存の注記は取り除かず、注記内の要件行 ID の除去を義務付けないこと。検査は注記の中の要件行 ID を対応として数えず、ID 列挙のみを解析すること。注記の様式の原本は agentdev-traceability Design が保持し、運用記述を配布 skill の運用文書が保持すること |
  - id: ACT-DESIGN-001
    artifact: design
    operation: append
    target_design:
      operation: append
      domain: skills
      slug: agentdev-traceability
    target_area: "対応関係データの取得と正規化"
    source_items: ["AG-007"]
    content: |
      本節の役割名「要件文書自己対応宣言」により、要件行の実現実体が要件文書自体である場合（到達状態 REQ 等）、要件文書は自力行の implementation 役割を inline 宣言できる。配置は frontmatter 終了行の直後とする。design 役割の自己宣言は本規定の対象外である。併せて本 Design の inline declaration 形式定義に、ID 列挙の後ろに全角かっこで始まり対になるかっこで閉じる注記を置ける旨、新規記述時の注記内の要件行 ID とコメント終端子の禁止、検査による注記内 ID の対応計上除外、既存注記の残置を追記し、本 Design を注記様式の原本とする（運用記述は配布 skill の運用文書が保持する）。
  - id: ACT-DESIGN-002
    artifact: design
    operation: update
    target_design:
      operation: update
      domain: foundations
      slug: numbering-policy
    target_area: "### 新規採番"
    source_items: ["AG-008"]
    content: |
      「### 新規採番」節の採番スクリプトの列挙（スクリプトの所在と呼出元の記述を含む）に、IR の採番を機械的に確定する repo-agentdev-integrity 配下の決定的スクリプトを追記する（REQ と Decision の既存スクリプトと同一の「現行実体と到達可能 Git 履歴の和集合の最大値+1」規則。IR ファイルは frontmatter の id を持たないためファイル名ベースで採番対象集合を構築する。IR のファイル名形式 IR-{NNN}-{slug}.md の slug 部に対応した正規表現を用いる）。併せて「## 正規所有者と参照関係」の参照関係と関連情報の記述に IR 採番スクリプトの所在と呼出元を整合させる。廃止済み識別子の再利用禁止（「### 廃止時の扱い」）と shallow clone 時の停止規定は変更しない。

# conflict_resolutions: 壁打ちで解消された衝突の記録
conflict_resolutions:
  - id: CR-001
    conflict: K1 の案C（定義対象範囲内の行の missing-implementation の deferred 禁止）は、case-open と case-ready の意図的な 2 段階 deferral 設計（prepare_definition_pr.ts:749、accept_definition_checks.ts:564-565、definition-traceability-gate.ts:210-216）と衝突し、新規行を含む全 Definition を不合格にする
    resolution: 不採用。K1 は AG-001 の受け入れ義務への入力明示で解消する（新規行を含む Definition では当該行の対応作成を実行単位の完了条件へ投影する）
  - id: CR-002
    conflict: REQ-012-058（ID 列挙のみ）と実務の注記付き宣言（docs/requirements で 12 文書 14 行）の形式緊張。parser は既に注記を許容（declarations.ts:59-60）
    resolution: 監督判断により案A（REQ-012-058 の注記容認 UPDATE）で解消した。注記様式の追加条件（全角かっこの注記、注記内の要件行 ID とコメント終端子の禁止、対応計上除外、既存注記の維持、読み取り試験）は AG-007・ACT-REQ-002 に記録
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
  - ou_id: OU-002
    source_ru: RU-0358
    target_req: REQ-012
    operation: update
    scale: standard
    depends_on: []
    recommended_order: 2
    issue_policy: single
  - ou_id: OU-003
    source_ru: RU-0358
    target_design:
      operation: append
      domain: skills
      slug: agentdev-traceability
    operation: append
    scale: standard
    depends_on: ["OU-002"]
    recommended_order: 3
    issue_policy: single
  - ou_id: OU-004
    source_ru: RU-0358
    target_design:
      operation: update
      domain: foundations
      slug: numbering-policy
    operation: update
    scale: standard
    depends_on: []
    recommended_order: 3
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
  - id: TS-007
    target_item: AG-007
    verification: |
      declarations.ts の宣言解析のテストを追加し、注記付き ADF-COVERS 宣言（ID 列挙の後ろに全角かっこで始まり対になるかっこで閉じる注記を持つ宣言）が読み取られ、注記内の文字列が要件行 ID として対応に計上されないことを bun test で検証する（既存挙動の固定化）。併せて REQ-012-058 更新行と配布 skill 運用文書の注記様式記述の整合を一回の文書レビューで確認する。
    pass_criteria: |
      注記付き宣言から ID 列挙のみが対応として解決されること（反例: 注記内の文字列が対応に計上される場合、注記付き宣言の解析が失敗する場合）。bun test が合格すること。文書レビューで REQ-012-058 と運用文書の様式記述が矛盾しないこと。
  - id: TS-008
    target_item: AG-008
    verification: |
      IR 採番スクリプトのテストを追加し、一時 Git リポジトリの fixture（現行最大 078 相当の IR ファイル群、履歴に 072〜074 相当の削除済みファイル、shallow clone の場合）で検証する（agentdev-decision-file-manager/scripts/tests/alloc-decision-number.test.ts の fixture 方式に倣う）。実リポジトリの状態をテストに pin しない。
    pass_criteria: |
      現行実体と到達可能 Git 履歴の和集合の最大値+1 を返すこと（反例: 廃止済み番号を返す場合、現行実体のみで採番する場合）。履歴を取得できない環境では採番を確定せず停止すること（反例: 推測で番号を発行する場合）。bun test が合格すること。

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
  - id: RA-006
    concern: 注記付き宣言の様式・読み取り規律の運用文書改正と読み取り試験の固定化
    responsibility: agentdev-traceability 配布 skill の運用文書の所有責務（REQ-012-058）と宣言解析実装の検証
    ownership_hints:
      - "src/common/skills/agentdev-traceability/references/sidecar-and-policy.md（inline 記述形式の節の見出し〔:84「（ID 列挙のみ）」〕と :86・:88 の「のみ」規定を注記容認へ改正し、注記様式と既存注記残置を記載）"
      - "src/common/skills/repo-agentdev-integrity/scripts/tests（declarations.ts の注記付き宣言読み取りの回帰テスト追加。tim_declarations_contract.test.ts 系の producer 側配置規約に従う）"
    intent: REQ-012-058 の注記容認 UPDATE に運用文書と実装試験を整合させる
    verification_refs: ["TS-007"]
    source_items: ["AG-007"]
  - id: RA-007
    concern: IR 用決定的採番スクリプトの追加と numbering-policy への記録
    responsibility: repo-agentdev-integrity の自己監査領域の所有責務（IR は Consumer 配布対象外）と numbering-policy Design の採番規則所有
    ownership_hints:
      - "src/common/skills/repo-agentdev-integrity/scripts（IR 採番スクリプト新設。alloc-decision-number.ts の self-contained パターン複製。IR のファイル名形式に対応した正規表現へ調整）"
      - ".opencode/skills/repo-agentdev-integrity/scripts/ への同一内容コピー（copy 投影。IR-016 と skill-projection-manifest.yaml の投影集合に従う。テストは scripts/tests/ が投影対象外のため src 側に置く）"
      - "docs/designs/foundations/numbering-policy.md（「### 新規採番」節のスクリプト列挙と呼出元への IR 追記、「## 正規所有者と参照関係」と関連情報の整合）"
      - "src/common/skills/agentdev-decision-file-manager/scripts/src/alloc-decision-number.ts（複製元パターン）"
    intent: REQ/Decision/IR の 3 種別同一採番規則を機械的に確定させ、廃止済み IR 番号の再利用を構造的に防ぐ
    verification_refs: ["TS-008"]
    source_items: ["AG-008"]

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
  - id: RD-006
    source_ru: RU-0358
    source_item: "要件化の方向: Design 明文化対象（T7 横断依存検査の kind 欠落・共有領域定義の非永続化、T8 クロススキル references 直ポインタ禁止・Wave 前外部参照 grep、T9 Epic 外修正承認経路）"
    disposition: rejected
    reason_code: out_of_scope
    reason: |
      監督判断（質問4）により T7・T8・T9 は本体から分離し、後続別要求（別 RU、RU 形式）として切り出す。T9 は現行規定がゼロの新規 HITL 方針を要するため必須分離。所有先と検証手段が本体のトレーサビリティ宣言と異なる（AG-009）。
    evidence:
      path: .agentdev/backlog/req-units/RU-0358.md
      section: 要件化の方向
      checked_at_commit: null
    related_removed_items: []
  - id: RD-007
    source_ru: RU-0358
    source_item: "要件化の方向: 到達状態 REQ の ADF-COVERS(implementation) 自己宣言の可否・様式・配置の正規文書化"
    disposition: covered
    reason_code: supervisor_decision_applied
    reason: |
      監督判断（質問2 案A＋追加条件、附帯 design 軸対象外）を AG-007 に記録し、ACT-REQ-002（REQ-012-058 UPDATE）、ACT-DESIGN-001（agentdev-traceability Design 追記）、RA-006（運用文書追記と読み取り試験）で実現する。
    evidence:
      path: docs/requirements/REQ-012.md
      section: REQ-012-058
      checked_at_commit: null
    related_removed_items: []
  - id: RD-008
    source_ru: RU-0358
    source_item: "要件化の方向: IR 採番の機械化（決定的採番スクリプトへの IR 追加か使用済み番号確認手順の Design 記載かの選択）"
    disposition: covered
    reason_code: supervisor_decision_applied
    reason: |
      監督判断（質問3 案A、附帯は本体に残す）を AG-008 に記録し、ACT-DESIGN-002（numbering-policy 更新）、RA-007（IR 採番スクリプト追加）で実現する。再利用検出の hard control は DEC-001 決定 4 の 7 条件立証が困難のため設けない。
    evidence:
      path: docs/designs/foundations/numbering-policy.md
      section: "### 新規採番"
      checked_at_commit: null
    related_removed_items: []

# assembly_evidence: 局所修正・追記の組立検査証拠。optional soft-contract
assembly_evidence: []

# case_open_hints: case-open 構成生成への参考情報（Issue 階層は case-open が決定する）
case_open_hints:
  epic_needed: true
  decomposition:
    - "OU-001 系: REQ-021 追加行（ACT-REQ-001）と case-ready STEP-4 入力明示（RA-001）と配布物 reference 修正（RA-002・RA-004・RA-005）を 1 実行単位として先行する。"
    - "OU-002/OU-003 系: REQ-012-058 更新（ACT-REQ-002）と agentdev-traceability Design 追記（ACT-DESIGN-001）と注記様式の運用文書追記・読み取り試験（RA-006）を 1 実行単位として実施する（OU-001 系と独立）。"
    - "OU-004 系: IR 採番スクリプト追加（RA-007）と numbering-policy 更新（ACT-DESIGN-002）を 1 実行単位として実施する（他と独立）。"
    - "corpus 棚卸し（RA-003）は区分反映と全量 check 確認を最後段に置く。棚卸しの結果、REQ 行の廃止・改正等の Definition 側変更が生じた場合は case-revise 経路で処理する。後続別要求の切り出しは RU 形式で行う。"
    - "T7/T8/T9 は後続別要求（別 RU）として切り出す（AG-009・RD-006）。"
  wave_hints:
    - "policy.yaml の編集は既存の区分登録規律（REQ-021-028・policy.yaml:1-12）に従う。#4531 の変更（コメント修正のみ・任意登録エントリ不変）を踏襲する。"
```

# summary

<!-- 【任意】 人間可読サマリー。後続工程の原本としては扱われない。処理の原本は上記 # draft-data YAML ブロックである。 -->

RU-0358 の確定内容（実行単位割当 AG-001/AG-002、verification.optional 関係の最小修正 AG-003、corpus 棚卸し AG-004、sidecar 移管手順 AG-005、廃止時参照確認 AG-006、到達状態 REQ 自己宣言の様式 AG-007、IR 採番スクリプト AG-008、T7/T8/T9 の分離 AG-009）を記録した確定版ドラフトである。監督の 6 論点の回答（質問1〜4 と附帯）と adversarial-review（初回 2 stream＋追加部分の再 review）の accepted finding を適用済み。auto_ready: true であり case-open 待ちである。
