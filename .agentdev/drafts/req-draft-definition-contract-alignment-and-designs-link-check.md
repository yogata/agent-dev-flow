---
draft_type: req_draft
topic_slug: definition-contract-alignment-and-designs-link-check
status: draft
created_at: 2026-12-30T13:20:00Z
source_rus: [RU-0366]
---


# draft-data

```yaml
work_type: maintenance

scale: large

summary: |
  RU-0366 の入力（learning 統合 14 項目）を要件展開し、既存 REQ・Decision が定める状態への Definition・配布物の追随として合意した。Definition 編集は REQ 3 ファイル 3 行（REQ-010-078・REQ-030-029・REQ-091 適用範囲）、Decision 1 行（DEC-009 実行方針 15。非意味修正②〔誤ったファイルパスの修正〕として監督が明示承認）、Design 19 ファイル 29 編集〔28 更新 + 1 新規〕（append 操作契約の統一 2、design-file-manager の節参照付け替え 2、test_strategy ID の名前空間 1、公開知識節の節名と内部見出しの区別 1、IR-079 新規〔ルールインデックス 2・rule-ownership 1・ルール文書 CREATE 1〕、case-ready Design の最小性検査参照 1、Design 確定候補の採用 20〔C3・C4・C6・C7・C8・C9〔規約 1 + 参照文言統一 11〕・C10〕）。実現面は 7 作業単位・18 ファイル（うち新規 3。RA-001〜007。req-draft テンプレート 1、case-revise 2、artifact-validation 3、req-file-manager 2、repo-agentdev-integrity〔IR-079 実装〕4、case-ready〔wave 最小性スクリプトと回帰試験〕3、case-open〔正本→原本〕3）。監督の決定（8 問）を CR-001〜006 に記録する。新規 REQ 行・Decision は作成しない。IR-079 は DEC-001 決定4 の 7 条件の立証と docs-check-scope「新規カテゴリ追加判定フロー」1〜6 の全項目満了を条件とする（副作用を確認できない場合は追加を見送る）。src/ の変更では配布物に REQ-ID・DEC-ID・docs/ 参照を混入しない。item 2・3 は解消済み（18c01ee90・b97da18cc）、Design 確定候補のうち C1・C2・C5・C11・C12・C13・C16・C17 は反映済みで編集しない。C14 は対象消失（REQ-113・117・123 は削除済み）として記録し、REQ-112・115 の RETIRE 評価と REQ-124 全体の RETIRE 評価、REQ-133 検証列の裸 TS 参照の取り扱いを申し送る。C9 の参照文言統一のうち 2 箇所（case-open・req-define の adversarial-review-insertion.md の冒頭節）は H1（文書題）と H2（節見出し）が同名で target_area の一致が複数となるため update の決定的適用で置換拒否となり、節見出しを改名せず申し送る（H1 と H2 が同名の Design references は 13 件）。

auto_gate:
  auto_ready: true
  unresolved_questions: []
  unresolved_conflicts: []
  out_of_repo_operations: []
  stop_reasons: []

agreed_items:
  - id: AG-001
    content: |
      旧 README 索引パス（docs/README.md・docs/decisions/README.md）への言及を現行構成へ解消する。REQ-010-078 の括弧書きを「docs/README.md のガイド一覧を含む」から「docs/guides/ の索引が列挙するガイド一覧を含む」へ、REQ-091 適用範囲の「docs/guides/README.md と docs/README.md の索引」を「docs/guides/INDEX.md の索引」へ、DEC-009 実行方針 15 の正規索引を docs/decisions/INDEX.md へ修正する（非意味修正②〔誤ったファイルパスの修正〕。監督の明示承認による直接更新）。REQ-030-029 は docs/README.md 手動管理区間の件数記述に限定した規定を、REQ 行数由来の派生物（手動管理の索引・件数記述）の照合と、stage paths に事前包含できない場合の事後突合・明示パス指定補正という一般則へ一般化する（要件の意味は維持）。REQ-124-007 は現行有効なため変更しない。item 2（REQ-004-065）と item 3（REQ-117-009）は解消済み（18c01ee90・b97da18cc）のため対象外とする。
  - id: AG-002
    content: |
      Design の append 操作契約を req-define の生成契約（artifact-actions.md「append の生成契約」節）と同じ意味へ統一する。target_area は追加する新規セクションの見出しであり、追加位置は placement（tail 既定 / after_anchor / before_anchor）と tail 以外で必須の anchor（挿入位置の基準となる既存見出し行）で指示する。tail の追加位置を「anchor 指定時は anchor セクションの末尾（次の同レベルまたは上位レベル見出し行の直前）、anchor 未指定時はファイル末尾」と明記する。対象は req-draft-output.md の Design operation enum 表の append 行と placement 別追加位置表の tail 行、および design-file-manager.md の 2 箇所の節参照（実在しない artifact-contracts.md「append operation」から req-draft-output.md「append operation（Design）」節へ付け替え）。req-define のドラフトテンプレート（src/common/commands/agentdev/templates/req-define/req-draft.md:63）の target_area 注記は RA-001 で同一の意味へ修正する。
  - id: AG-003
    content: |
      req-draft の test_strategy の id（TS-NNN）は draft ローカルの識別子であり、draft 間の一意性を前提としない。他の draft の test_strategy 項目を参照する場合は topic_slug で修飾した参照（req-draft-<topic_slug>#TS-NNN）を使い、裸の TS-NNN で他 draft の項目を指さない。この規約を req-define Design の draft-data test_strategy フィールドスキーマ節へ追記する。既存 REQ 行の検証列に記録された裸の TS 参照（REQ-133 検証列）は変更しない（申し送り）。
  - id: AG-004
    content: |
      配布物の check-entry-existence 検査契約の呼称を現行契約へ現行化する。docs/requirements/INDEX.md は REQ 行を列挙しない現行構造（REQ-129-002）のもとで「README エントリ存在」「README entry 存在」は旧契約の呼称であるため、配布 SKILL agentdev-artifact-validation（SKILL.md の検証契約一覧と使用例、scripts/README.md の一覧）と agentdev-workflow-case-revise（definition-revision.md・capability-connections.md の検証契約列挙）の計 5 箇所を「REQ エントリ存在（check-entry-existence）」へ統一する。matching-and-merge.md:116-117 の check-entry-existence.ts への委譲記述は現行のため維持する。
  - id: AG-005
    content: |
      req-file-manager の CREATE/APPEND/UPDATE フローと保存手順において、operation: update の対象領域に ADF-COVERS 宣言行（配布物冒頭コメント）を明記する。REQ-133 の事例（PR #4489、1bd31ada0）で REQ UPDATE 対象領域の ADF-COVERS 宣言行の扱いが未定義だったため、update の対象領域の説明に ADF-COVERS 宣言行を含め、宣言の追加・削除は covers 対応関係の変更として扱うことを記述する。対象は agentdev-req-file-manager/references/create-append-update-flow.md:72-76（UPDATE 対象領域）と save-procedure.md:33（保存対象の説明）。
  - id: AG-006
    content: |
      workflow-skill-model.md の公開知識節の規定（参照元の Skill は節の内部構造へ直接依存しない）における「見出し」を「公開知識節の節名以外の見出し」と明記し、公開知識節の節名が名レベル参照の識別子であること（同 Design「反復規則の共通参照化と参照形式（B2-1・B2-2）」節）と矛盾しないようにする。
  - id: AG-007
    content: |
      docs/designs 配下の Markdown の相対リンク解決先実在を検査する integrity rule IR-079（docs-designs-markdown-link-resolution）を新規に追加する。正規要件は REQ-010-073（現行）。新規 Decision は作らない。報告水準は error とし、advisory は使わない（DEC-080 決定3）。DEC-001 決定4 の 7 条件の立証は次のとおり。(1) 再現可能または複数回観測された問題: REQ-010-073 が機械検査を要件として課し、REQ-010 の docs-check 対象一覧（REQ-010.md:62「docs/designs 相対リンク実在検査」）に列挙される一方、検証エンジンの規則レジストリ（23 件）に対応する規則が存在せず、Epic #4440 で 186 ファイル・469 リンクの手動実測（未解決 0 件）によって代替されてきた。(2) 被害: docs/designs の相対リンク切れは Design 間の遅延読み込みを失敗させる。Design の改名・移動・統合が頻繁に行われるため回帰防止に値する。(3) 削除・統合・インターフェース縮小・ガイダンス改善では防げない: 要件が機械検査を要求しており、既存の IR-062（skill・command のパス参照）と IR-077（配布対象 Markdown）は docs/designs を対象外とするため統合では代替できない。(4) 機械的または運用上強制できる: 検証エンジンの規則レジストリに登録し、全量整合性チェックと pre-push で強制する。(5) 正規所有者が一つに定まる: ルール文書 docs/designs/integrity/rules/IR-079-docs-designs-markdown-link-resolution.md と実装 rules/ir-079.ts。(6) 既存の削除または簡略化: 新規カテゴリを追加せず broken-reference カテゴリを再利用し、Epic #4440 の手動実測を置き換える。(7) 将来の削除条件または再評価条件: REQ-010-073 が RETIRE された場合、または docs/designs 配下に Markdown リンクが存在しなくなった場合に廃止を再評価する。追加は docs-check-scope.md「新規カテゴリ追加判定フロー」1〜6 の全項目を満たすことを条件とし、副作用を確認できない場合は追加を見送る。判定規則（コードブロックとインラインコードの外、docs/reports/ 配下へのリンクの除外、フラグメントとクエリの除去、絶対 URL の除外、アンカーは検査しない、参照形式のリンクを含む）をルール文書へ記述する。現在の main で検出 0 件であることを test_strategy に入れ、case-run で検証する。Epic #4440 の実測（186 ファイル・469 リンク・未解決 0 件）を再現する形にする。
  - id: AG-008
    content: |
      Wave 構成の最小性検査を決定的スクリプトと回帰試験として新設する。アルゴリズムは execution-unit-construction.md「Wave 構成のトポロジカルレベル割当」節の手順（各子 Issue の Wave 番号＝前提列 DAG における最長経路深さ、同一深さは同一 Wave、サイクル検出時は停止、同一最深経路深さを別 Wave へ割り当てる構成と依存エッジ 0 件の集合の複数 Wave 化を最小性違反として fail-closed 拒否）をそのまま実装し、新しい規則を作らず、いちばん単純な形にする。試験ファイル名は wave-minimality.test.ts とし、RU-0367 が変更する scripts/self/release/stale-cleanup-behavior.Tests.ps1 と重ならない配置（agentdev-workflow-case-ready の scripts/tests/）とする。case-ready Design（docs/designs/commands/case-ready.md:66）と case-ready SKILL.md:78 の最小性検査の記述を新場所（新スクリプトと回帰試験）へ更新する。REQ-061-048 は変更しない。削除された scripts/self/release/wave-composition-purity.test.ts の文言 pin は戻さない。
  - id: AG-009
    content: |
      Design 確定候補（PR #4279・#4292・#4293・#4295・#4294・#4296 の Design確定候補）のうち未反映の 6 件を採用し、Design 本文へ反映する。各項目に出典 PR を根拠として記録する。C3（PR #4279）: 組立の追記規則（追記位置の直前が改行で終わらない場合の改行補完、対象外原文の改行コードの byte 単位保全）を req-define の current-behavior-details.md の組立規則へ追記。C4（PR #4279）: 証拠照合の比較対象（実行時刻は保存必須で比較対象外、再利用できない証拠の識別、前後検査結果と差分の要約保持）を同 Design の証拠引継ぎ節へ追記。フィールド名レベルの規定は配布側の実行時契約に委ねる。C6（PR #4293）: traceability-model.md の手動付与対象 (4) の補則として、repository-local tests（derivations.yaml の tests-dirs）配下の試験が import 関係で検証対象を解決できる行は、手動の verification 宣言が導出と重複して置けないため、policy.yaml への明示的な任意登録と導出元試験の記録を伴うことを条件に認める旨を追記する。import 解決から導出した対応だけでは検証対応必須行の検証対応の充足根拠としないことを一文で明記し、REQ-012-061（導出だけでは検証対応を成立させない）と REQ-021-031（達成義務のない行は根拠記録を伴って policy の optional 側へ区分明示）を保つ書き方にする。C7（PR #4295）: learning-pipeline.md の意味評価の方針へ「観測数を評価の成立条件・優先度入力にせず、単一の観測も評価対象とする」を追記。C8（PR #4295）: intake-pipeline.md の Review 観点へ「点数化しない意味評価とし、単一の観測 item も評価対象とする」を追記。C9（PR #4295）: 共通契約への参照文言を「共通配布 Skill `agentdev-adversarial-review`「caller integration 共通契約」節」形式へ統一する。adversarial-review Design の節見出し表記規約節へ参照文言の規約を拡張し、Design を所有者と記す 13 箇所のうち、決定的適用が可能な 11 箇所（case-open 3、case-run 2、case-run-execution-adapter 2、intake-promote 2、req-define 2）を統一形へ修正する。残る 2 箇所（docs/designs/commands/case-open/references/adversarial-review-insertion.md:14 と docs/designs/commands/req-define/references/adversarial-review-insertion.md:15）は H1（文書題）と H2（節見出し）が同名で target_area の一致が複数となるため update の決定的適用では置換拒否となる。この 2 箇所は節見出しを改名せず申し送る（H1 と H2 が同名の Design references は 13 件）。C10（PR #4294）: agentdev-traceability.md の relied-diff 節へ「パスは git 出力の引用を解除した実パスで返す。符号化の詳細は実装に委ねる」を 1 行追加する。Design 本文の変更だけとし、配布物は変更しない。
  - id: AG-010
    content: |
      Design 確定候補のうち反映済みの 8 件（C1〔共有 lib 配置。機構は Design に反映済み、lib 個別名の列挙は配布 README が持つため追加しない〕・C2・C5・C11・C12・C13・C16・C17）は編集しない。C15（prh 辞書への正本→原本規則の登録）は prh 構成が tracked されていないため前提不成立として辞書登録は行わず、配布物 agentdev-workflow-case-open の「正本」4 箇所（SKILL.md:27、references/handoff.md:51、references/root-case-and-definition-package.md:32・35）を「原本」へ語を統一する（RA-007）。C14（過去有限作業 REQ の区分）は区分の対象が消失している（REQ-113・REQ-117・REQ-123 は削除済み、REQ-112・REQ-115 は現存）ため Design 編集の対象なしとし、REQ-112・REQ-115 の RETIRE 評価を申し送る。

artifact_actions:
  - id: ACT-REQ-001
    artifact: req
    operation: update
    target: docs/requirements/REQ-010.md
    target_area: 要件
    source_items: ["AG-001"]
    content: |
      oldText: | REQ-010-078 | docs-check の検証対象に、手動管理の索引一覧（docs/README.md のガイド一覧を含む）と実ファイル配置の整合を含めること |
      newText: | REQ-010-078 | docs-check の検証対象に、手動管理の索引一覧（docs/guides/ の索引が列挙するガイド一覧を含む）と実ファイル配置の整合を含めること |
  - id: ACT-REQ-002
    artifact: req
    operation: update
    target: docs/requirements/REQ-030.md
    target_area: 要件
    source_items: ["AG-001"]
    content: |
      oldText: | REQ-030-029 | case-open は REQ 追加を伴う Definition Package 生成時に、docs/README.md 手動管理区間の件数記述の照合を初回の変更・検証範囲に含めること。REQ 行数由来の派生物が stage paths に事前包含できない場合は、事後突合と明示パス指定補正 commit を標準 contingency として扱い、検出・補正・証跡を記録すること |
      newText: | REQ-030-029 | case-open は REQ 追加を伴う Definition Package 生成時に、REQ 行数由来の派生物（手動管理の索引・件数記述）の照合を初回の変更・検証範囲に含めること。当該派生物が stage paths に事前包含できない場合は、事後突合と明示パス指定補正 commit を標準 contingency として扱い、検出・補正・証跡を記録すること |
  - id: ACT-REQ-003
    artifact: req
    operation: update
    target: docs/requirements/REQ-091.md
    target_area: 対象
    source_items: ["AG-001"]
    content: |
      oldText: - 導入マニュアル（docs/guides/ のガイド、docs/guides/README.md と docs/README.md の索引）
      newText: - 導入マニュアル（docs/guides/ のガイド、docs/guides/INDEX.md の索引）
  - id: ACT-DEC-001
    artifact: decision
    operation: update
    target: docs/decisions/DEC-009.md
    target_area: 実行方針
    source_items: ["AG-001"]
    content: |
      oldText: 15. **正規索引**: `docs/decisions/README.md` を正規索引とする。分類ビューであり SSoT ではない（AG-014）
      newText: 15. **正規索引**: `docs/decisions/INDEX.md` を正規索引とする。分類ビューであり SSoT ではない（AG-014）
  - id: ACT-DESIGN-001
    artifact: design
    operation: update
    target: docs/designs/responsibilities/references/req-draft-output.md
    target_area: Design operation enum
    source_items: ["AG-002"]
    content: |
      oldText: | `append` | 既存 Design ファイルへ新規セクションを追加する | 必須（anchor 見出し、Markdown 見出し行形式）。anchor 末尾への追加を示す `placement: tail`（既定）、anchor 直後を示す `placement: after_anchor`、anchor 直前を示す `placement: before_anchor` を action へ併せて出力できる（省略時は `tail`） |
      newText: | `append` | 既存 Design ファイルへ新規セクションを追加する | 必須（追加する新規セクションの見出し、Markdown 見出し行形式）。追加位置は `placement`（`tail`（既定） / `after_anchor` / `before_anchor`）と、`tail` 以外で必須の `anchor`（挿入位置の基準となる既存見出し行）で指示する（`placement` 省略時は `tail`） |
  - id: ACT-DESIGN-002
    artifact: design
    operation: update
    target: docs/designs/responsibilities/references/req-draft-output.md
    target_area: append operation（Design）
    source_items: ["AG-002"]
    content: |
      oldText: | `tail`（既定） | `target_area` セクションの末尾（次の同レベルまたは上位レベル見出し行の直前） |
      newText: | `tail`（既定） | `anchor` 指定時は `anchor` セクションの末尾（次の同レベルまたは上位レベル見出し行の直前）、`anchor` 未指定時はファイル末尾 |
  - id: ACT-DESIGN-003
    artifact: design
    operation: update
    target: docs/designs/skills/agentdev-design-file-manager.md
    target_area: 提供する判断、操作
    source_items: ["AG-002"]
    content: |
      oldText: - `append` 操作における新規セクション追加ロジック（anchor と placement に基づく追加、REQ-008-058）。詳細な契約（placement 別挙動、anchor マッチング規則、anchor 未検出時挙動、同名見出し時挙動、合格基準）は `artifact-contracts.md`「append operation」と本 Design の「APPEND 操作」節が正規所有する
      newText: - `append` 操作における新規セクション追加ロジック（anchor と placement に基づく追加、REQ-008-058）。詳細な契約（placement 別挙動、anchor マッチング規則、anchor 未検出時挙動、同名見出し時挙動、合格基準）は `req-draft-output.md`「append operation（Design）」節と本 Design の「APPEND 操作」節が正規所有する
  - id: ACT-DESIGN-004
    artifact: design
    operation: update
    target: docs/designs/skills/agentdev-design-file-manager.md
    target_area: APPEND 操作
    source_items: ["AG-002"]
    content: |
      oldText: 配置契約の実行詳細（`placement` 別挿入位置の算出、anchor マッチング規則）は `artifact-contracts.md`「append operation」と本 Design の「APPEND 操作」節が正規所有する。
      newText: 配置契約の実行詳細（`placement` 別挿入位置の算出、anchor マッチング規則）は `req-draft-output.md`「append operation（Design）」節と本 Design の「APPEND 操作」節が正規所有する。
  - id: ACT-DESIGN-005
    artifact: design
    operation: update
    target: docs/designs/commands/req-define.md
    target_area: draft-data test_strategy フィールドスキーマ
    source_items: ["AG-003"]
    content: |
      oldText: `on_failure` は、既定の処置（実装を修正して再検証する）と異なる特別な処置が必要な場合に限り記載する任意属性とする。`on_failure` を欠く項目の不合格時の処置は既定の処置とし、記載する場合のアクション種別は既存の2値（`fix-and-reverify`（実装を修正して再検証する。修正可能な実装不良の場合）、`record-in-findings`（Findings に out-of-scope として記録する。スコープ外または修正困難な事象の場合））とする。
      newText: `on_failure` は、既定の処置（実装を修正して再検証する）と異なる特別な処置が必要な場合に限り記載する任意属性とする。`on_failure` を欠く項目の不合格時の処置は既定の処置とし、記載する場合のアクション種別は既存の2値（`fix-and-reverify`（実装を修正して再検証する。修正可能な実装不良の場合）、`record-in-findings`（Findings に out-of-scope として記録する。スコープ外または修正困難な事象の場合））とする。

      `id`（`TS-NNN`）は draft ローカルの識別子であり、draft 間の一意性を前提としない。他の draft の test_strategy 項目を参照する場合は topic_slug で修飾した参照（`req-draft-<topic_slug>#TS-NNN`）を使い、裸の `TS-NNN` で他 draft の項目を指さない。
  - id: ACT-DESIGN-006
    artifact: design
    operation: update
    target: docs/designs/workflows/workflow-skill-model.md
    target_area: Workflow Skill の公開知識節（REQ-002-003）
    source_items: ["AG-006"]
    content: |
      oldText: 参照元の Workflow Skill と Capability Skill は、公開知識節と内部工程を提供する Workflow Skill の名前と用途のみを知り、節の内部構造（references/ 配下のファイル、見出し、Step 名）へ直接依存しない（REQ-002-017。Capability Skill の参照契約と同じ拘束力を持つ）。
      newText: 参照元の Workflow Skill と Capability Skill は、公開知識節と内部工程を提供する Workflow Skill の名前と用途のみを知り、節の内部構造（references/ 配下のファイル、公開知識節の節名以外の見出し、Step 名）へ直接依存しない（REQ-002-017。Capability Skill の参照契約と同じ拘束力を持つ）。公開知識節の節名は名レベル参照の識別子であり（「反復規則の共通参照化と参照形式（B2-1・B2-2）」節）、この依存禁止の対象外である。
  - id: ACT-DESIGN-007
    artifact: design
    operation: update
    target: docs/designs/integrity/integrity-rule-catalog.md
    target_area: ルールインデックス
    source_items: ["AG-007"]
    content: |
      oldText: ルールインデックスは手動管理であり、rules/index.ts のレジストリ登録（現行23件）と一致させる。ルールの追加・削除時は本一覧と rules/index.ts を同一 PR で更新する（DEC-065 決定3）。
      newText: ルールインデックスは手動管理であり、rules/index.ts のレジストリ登録（現行24件）と一致させる。ルールの追加・削除時は本一覧と rules/index.ts を同一 PR で更新する（DEC-065 決定3）。
  - id: ACT-DESIGN-008
    artifact: design
    operation: update
    target: docs/designs/integrity/integrity-rule-catalog.md
    target_area: ルールインデックス
    source_items: ["AG-007"]
    content: |
      oldText: - [IR-078: named-reference-resolution](rules/IR-078-named-reference-resolution.md)
      newText: - [IR-078: named-reference-resolution](rules/IR-078-named-reference-resolution.md)
      - [IR-079: docs-designs-markdown-link-resolution](rules/IR-079-docs-designs-markdown-link-resolution.md)
  - id: ACT-DESIGN-009
    artifact: design
    operation: create
    target: docs/designs/integrity/rules/IR-079-docs-designs-markdown-link-resolution.md
    source_items: ["AG-007"]
    content: |
      ---
      title: "IR-079: docs-designs-markdown-link-resolution"
      status: accepted
      created: 2026-12-30
      updated: "2026-12-30"
      detection_method_class: machine-check
      implementation_path: [src/common/skills/repo-agentdev-integrity/rules/ir-079.ts]
      verification_path: src/common/skills/repo-agentdev-integrity/scripts/rules/rules.test.ts
      ---

      # IR-079: docs-designs-markdown-link-resolution

      | Field | Value |
      |-------|-------|
      | rule_id | IR-079 |
      | description | docs/designs 配下の全 Markdown ファイルについて、コードブロックとインラインコードの外にある Markdown リンク（インライン形式 `[text](path)` と参照形式 `[text][ref]` + `[ref]: path`）の相対パス解決先が実在することを検証する |
      | severity | strict |
      | category | broken-reference |
      | detection_method | `checkDocsDesignsMarkdownLinks`（`rules/ir-079.ts`）。抽出対象はコードブロック（行頭のバッククォート 3 つで開く囲み）とインラインコード（バッククォート囲み）の外にある Markdown リンクの href と参照形式の定義パス。href からフラグメント（`#...`）とクエリ（`?...`）を除去し、絶対 URL（`http://`・`https://`・`mailto:` 等のスキーム付き）とフラグメントのみのリンクを除外し、残りをリンク元ファイルの配置ディレクトリ相対に解決する。解決先が docs/reports/ 配下となるリンクは検査対象外とする（REQ-010-073）。アンカー（節・見出しの一致）は検査しない |
      | affected_artifacts | [docs/designs/**/*.md] |
      | related_req | [REQ-010-073] |
      | related_design | [../integrity-rule-catalog.md, ../references/docs-check-scope.md] |
      | gate_level | full-audit |
      | false_positive_risk | 低。コード例・NG 見本としてコード囲みの内側に記されたリンク、監査履歴 Report（docs/reports/）へのリンク、絶対 URL、アンカーのみのリンクは検査対象から除外する。テンプレート変数（`{...}`・`<...>`）を含むパスはプレースホルダーとして除外する |
      | regression_test | `scripts/rules/rules.test.ts` describe `IR-079: docs-designs-markdown-link-resolution（REQ-010-073）`。正常系（相対リンク解決・フラグメント付きリンク・参照形式リンク・ディレクトリへのリンク）・違反系（未解決の相対リンク・未解決の参照形式定義）・境界系（コードブロック内とインラインコード内のリンクは対象外・docs/reports/ 配下へのリンクは対象外・絶対 URL は対象外）・許容系（アンカーのみ・プレースホルダー）を同一ケースで保持 |
      | finding_route | intake |
      | triage_action | 参照先のパスを実在する位置へ修正する。Design の改名・移動に伴う参照切れは参照元を現行のパスへ更新する |
      | last_verified | 2026-12-30 |

      ## 検査項目

      | # | 検査項目 | 失敗時 |
      |---|----------|--------|
      | 1 | インライン形式の Markdown リンクの href が、フラグメントとクエリを除去したうえでリンク元ファイルの配置ディレクトリ相対に解決し、実在するファイルまたはディレクトリへ解決すること | error |
      | 2 | 参照形式のリンク定義（`[ref]: path`）のパスが同一の規則で解決すること | error |
      | 3 | アンカー（`#...`）の解決先は検査しない（対象外） | 対象外 |

      ## IR-062・IR-077 との分離

      IR-062（reference-path-existence）は command 定義・SKILL.md・references/ の repo-native スコープのパス参照実在を、IR-077（distributed-markdown-path-reference）は配布対象 Markdown の backtick 内パスと Markdown リンクの実在を所有する。本ルール（IR-079）は docs/designs 配下の Markdown リンクの相対解決先実在を所有する。三者の抽出・解決は独立し、相互に包含しない。

      ## 廃止の再評価条件

      REQ-010-073 が RETIRE された場合、または docs/designs 配下に Markdown リンクが存在しなくなった場合に、本ルールの廃止を再評価する。
  - id: ACT-DESIGN-010
    artifact: design
    operation: update
    target: docs/designs/integrity/rule-ownership.md
    target_area: IR 別関連マッピング
    source_items: ["AG-007"]
    content: |
      oldText: | IR-078 | named-reference-resolution | REQ-010-090 | ../integrity-rule-catalog.md, ../distribution-boundary.md |
      newText: | IR-078 | named-reference-resolution | REQ-010-090 | ../integrity-rule-catalog.md, ../distribution-boundary.md |
      | IR-079 | docs-designs-markdown-link-resolution | REQ-010-073 | ../integrity-rule-catalog.md, ../references/docs-check-scope.md |
  - id: ACT-DESIGN-011
    artifact: design
    operation: update
    target: docs/designs/commands/case-ready.md
    target_area: 構成判断基準・Wave 構成ルール・重複前置検出契約
    source_items: ["AG-008"]
    content: |
      oldText: - Wave 構成ルール: 必須依存（意味的依存）で結合した連結成分を Epic 候補とし、技術的依存（L0-L3）は Wave 構成のための情報として連結成分計算から外す。Wave は Epic 内の子 Issue 間の意味的依存 DAG からのみ構成される Epic Issue の実行構成から読み取る内部構造であり、Epic サイズ上限のみを上限とし子 Issue 数の Wave 上限を持たない（REQ-035-006、REQ-061-010、REQ-061-038、REQ-061-047）。Wave 構成は同一の意味的依存関係入力から決定的に導出され、実行上限の数値に依存しない（DEC-075）。Wave 割当は子 Issue 間意味的依存 DAG のトポロジカルレベル割当（各子 Issue の Wave 番号 = 前提列 DAG における最長経路深さ）と一致することを前提とし、依存エッジが存在しない子 Issue 集合はすべて同一 Wave に割り当てる（単一 Wave 前提。依存 0 件なら Wave 数 1 が機械的に導出される）。主題的近さ、ファイル重複、マージ順序の望ましさを Wave 分割の理由として採用せず、これらを理由とする構成は構成検証の最小性検査（REQ-061-048）で拒否する。最小性検査の回帰条件は scripts/self/release/wave-composition-purity.test.ts が機械検査として保持する。機械的判定手順は workflows/references/execution-unit-construction.md
      newText: - Wave 構成ルール: 必須依存（意味的依存）で結合した連結成分を Epic 候補とし、技術的依存（L0-L3）は Wave 構成のための情報として連結成分計算から外す。Wave は Epic 内の子 Issue 間の意味的依存 DAG からのみ構成される Epic Issue の実行構成から読み取る内部構造であり、Epic サイズ上限のみを上限とし子 Issue 数の Wave 上限を持たない（REQ-035-006、REQ-061-010、REQ-061-038、REQ-061-047）。Wave 構成は同一の意味的依存関係入力から決定的に導出され、実行上限の数値に依存しない（DEC-075）。Wave 割当は子 Issue 間意味的依存 DAG のトポロジカルレベル割当（各子 Issue の Wave 番号 = 前提列 DAG における最長経路深さ）と一致することを前提とし、依存エッジが存在しない子 Issue 集合はすべて同一 Wave に割り当てる（単一 Wave 前提。依存 0 件なら Wave 数 1 が機械的に導出される）。主題的近さ、ファイル重複、マージ順序の望ましさを Wave 分割の理由として採用せず、これらを理由とする構成は構成検証の最小性検査（REQ-061-048）で拒否する。最小性検査の決定的スクリプトは agentdev-workflow-case-ready の scripts/src/wave-minimality.ts が担い、その回帰条件は同 skill の scripts/tests/wave-minimality.test.ts が機械検査として保持する。機械的判定手順は workflows/references/execution-unit-construction.md
  - id: ACT-DESIGN-012
    artifact: design
    operation: update
    target: docs/designs/commands/req-define/references/current-behavior-details.md
    target_area: 調査委譲の全文機械抽出・安全な書込み・独立作業の並列化
    source_items: ["AG-009"]
    content: |
      oldText: - 局所修正・追記のドラフト本文の組立は、モデルが対象セクション、旧文、新文、変更理由、保持すべき意味、追記位置を確定し、決定的処理が対象の一意性と旧文の期待件数を確認して既存原文から組み立てる。全面改稿・新規文書はモデルの本文生成を許し、共通の形式・参照・差分検査を適用する。見出しの一致判定は完全一致のみとし、類似する別見出しを前方一致で選ばない
      newText: - 局所修正・追記のドラフト本文の組立は、モデルが対象セクション、旧文、新文、変更理由、保持すべき意味、追記位置を確定し、決定的処理が対象の一意性と旧文の期待件数を確認して既存原文から組み立てる。全面改稿・新規文書はモデルの本文生成を許し、共通の形式・参照・差分検査を適用する。見出しの一致判定は完全一致のみとし、類似する別見出しを前方一致で選ばない。追記では、追記位置の直前が改行で終わらない場合に改行を補完し、対象外の原文の改行コード（CRLF / LF）を byte 単位で保全する
  - id: ACT-DESIGN-013
    artifact: design
    operation: update
    target: docs/designs/commands/req-define/references/current-behavior-details.md
    target_area: 組立検査証拠の同一実行内引継ぎ
    source_items: ["AG-009"]
    content: |
      oldText: 証拠は対象・原文・変更内容のハッシュ、評価範囲、組立の操作条件、検査器の版と設定、結果に影響する参照対象、実行時刻、前後検査結果と差分を識別できる形で保存する。同一実行の再開では現在条件を照合し、すべて一致した有効な証拠だけを再利用する。欠損・不一致なら影響する検査を再実行し、意味判断への影響も再評価する。既存の組立実体の戻り値を引き継ぎ、検査結果をモデルが捏造しない。機械検査で独立意味レビューを代替せず、全工程横断の新規永続キャッシュを作らない。
      newText: 証拠は対象・原文・変更内容のハッシュ、評価範囲、組立の操作条件、検査器の版と設定、結果に影響する参照対象、実行時刻、前後検査結果と差分を識別できる形で保存する。同一実行の再開では現在条件を照合し、すべて一致した有効な証拠だけを再利用する。欠損・不一致なら影響する検査を再実行し、意味判断への影響も再評価する。既存の組立実体の戻り値を引き継ぎ、検査結果をモデルが捏造しない。機械検査で独立意味レビューを代替せず、全工程横断の新規永続キャッシュを作らない。照合の比較対象は対象・原文・変更内容のハッシュ、評価範囲、組立の操作条件、検査器の版と設定、結果に影響する参照対象とし、実行時刻は保存必須だが比較対象外とする。再利用できない証拠は再利用不可として識別し、前後検査結果と差分の要約を証拠に保持する。
  - id: ACT-DESIGN-014
    artifact: design
    operation: update
    target: docs/designs/foundations/traceability-model.md
    target_area: 永続・導出分離判定結果
    source_items: ["AG-009"]
    content: |
      oldText: - 引き続き手動付与対象は次の6分類である。(1) implementation 対応（人間の根拠確認を要する）。(2) design 対応の付与判断（producer 側文書の inline 宣言として運用）。(3) 検証対応要否（policy.yaml。REQ-012-051 により導出禁止）。(4) 検証対応必須行（REQ-012-030）の検証対応（宣言された検証手段の対応。import 解析で検証対象が解決できる場合を含む）。(5) decision 対応。(6) 配布境界対象の src/common 配下テスト（repository-local tests のみ導出対象化）
      newText: - 引き続き手動付与対象は次の6分類である。(1) implementation 対応（人間の根拠確認を要する）。(2) design 対応の付与判断（producer 側文書の inline 宣言として運用）。(3) 検証対応要否（policy.yaml。REQ-012-051 により導出禁止）。(4) 検証対応必須行（REQ-012-030）の検証対応（宣言された検証手段の対応。import 解析で検証対象が解決できる場合を含む）。(5) decision 対応。(6) 配布境界対象の src/common 配下テスト（repository-local tests のみ導出対象化）
      - (4) の補則。repository-local tests（derivations.yaml の tests-dirs）配下の試験が import 関係で検証対象を解決できる行は、手動の verification 宣言が導出と重複して置けないため、policy.yaml への明示的な任意登録と導出元試験の記録を伴うことを条件に、検証対応必須行から任意側へ区分する（REQ-021-031）。import 解決から導出した対応だけでは検証対応必須行の検証対応の充足根拠としない（REQ-012-061）。
  - id: ACT-DESIGN-015
    artifact: design
    operation: update
    target: docs/designs/commands/learning-promote/references/learning-pipeline.md
    target_area: 提供する判断、操作
    source_items: ["AG-009"]
    content: |
      oldText: - 意味評価の方針（固定軸・点数採点を設けず、評価根拠を意味記述する）
      newText: - 意味評価の方針（固定軸・点数採点を設けず、評価根拠を意味記述する。観測数を評価の成立条件・優先度入力にせず、単一の観測も評価対象とする）
  - id: ACT-DESIGN-016
    artifact: design
    operation: update
    target: docs/designs/commands/intake-promote/references/intake-pipeline.md
    target_area: 提供する判断、操作
    source_items: ["AG-009"]
    content: |
      oldText: - Review 観点、採用/保留/却下判定（確率的・単発事象をプロンプトへのルール追加対象から棄却する Anti-Bloat Gate を含む。REQ-088-003）
      newText: - Review 観点、採用/保留/却下判定（点数化しない意味評価とし、単一の観測 item も評価対象とする。確率的・単発事象をプロンプトへのルール追加対象から棄却する Anti-Bloat Gate を含む。REQ-088-003）
  - id: ACT-DESIGN-017
    artifact: design
    operation: update
    target: docs/designs/skills/agentdev-adversarial-review.md
    target_area: caller 挿入境界の節見出し表記規約
    source_items: ["AG-009"]
    content: |
      oldText: 個別呼出統合（発動条件、挿入境界、戻り先）の正規所有は各 command Design であり、本節は節見出しの表記のみを正規所有する。
      newText: 個別呼出統合（発動条件、挿入境界、戻り先）の正規所有は各 command Design であり、本節は節見出しの表記と、各 command Design から共通契約への参照文言を正規所有する。共通契約への参照は「共通配布 Skill `agentdev-adversarial-review`「caller integration 共通契約」節」の形式とし、Design を所有者として記さない。
  - id: ACT-DESIGN-018
    artifact: design
    operation: update
    target: docs/designs/commands/case-open/references/adversarial-review-insertion.md
    target_area: 発動条件判定 Step（REQ-015-001、REQ-015-002、REQ-015-003）
    source_items: ["AG-009"]
    content: |
      oldText: 発動条件判定と review 呼出の共通規律（default-on 原則〔REQ-015-002、REQ-014-013〕と skip 条件〔REQ-015-003〕の評価を含む）は agentdev-adversarial-review Design「caller integration 共通契約」節に従う。case-open 固有の発動条件と skip 条件を次に示す。
      newText: 発動条件判定と review 呼出の共通規律（default-on 原則〔REQ-015-002、REQ-014-013〕と skip 条件〔REQ-015-003〕の評価を含む）は共通配布 Skill `agentdev-adversarial-review`「caller integration 共通契約」節に従う。case-open 固有の発動条件と skip 条件を次に示す。
  - id: ACT-DESIGN-019
    artifact: design
    operation: update
    target: docs/designs/commands/case-open/references/adversarial-review-insertion.md
    target_area: review 呼出 Step（REQ-015-001）
    source_items: ["AG-009"]
    content: |
      oldText: - 共通 caller integration と `semantic_review`（書き込み禁止型、REQ-014-004）の委譲境界は agentdev-adversarial-review Design「caller integration 共通契約」節および [delegation-contracts Design](../../../workflows/delegation-contracts.md)「adversarial-review との委譲契約接続」節に従う。
      newText: - 共通 caller integration と `semantic_review`（書き込み禁止型、REQ-014-004）の委譲境界は共通配布 Skill `agentdev-adversarial-review`「caller integration 共通契約」節および [delegation-contracts Design](../../../workflows/delegation-contracts.md)「adversarial-review との委譲契約接続」節に従う。
  - id: ACT-DESIGN-020
    artifact: design
    operation: update
    target: docs/designs/commands/case-open/references/adversarial-review-insertion.md
    target_area: 正規所有者マトリックス参照
    source_items: ["AG-009"]
    content: |
      oldText: 共通 caller integration 契約は [agentdev-adversarial-review Design](../../../skills/agentdev-adversarial-review.md)「caller integration 共通契約」節を、委譲接続は [delegation-contracts Design](../../../workflows/delegation-contracts.md) を、停止信号は [lifecycle-state-machine Design](../../../workflows/lifecycle-state-machine.md) を参照する。本節は case-open 固有の挿入境界を所有する。
      newText: 共通 caller integration 契約は共通配布 Skill `agentdev-adversarial-review`「caller integration 共通契約」節を、委譲接続は [delegation-contracts Design](../../../workflows/delegation-contracts.md) を、停止信号は [lifecycle-state-machine Design](../../../workflows/lifecycle-state-machine.md) を参照する。本節は case-open 固有の挿入境界を所有する。
  - id: ACT-DESIGN-021
    artifact: design
    operation: update
    target: docs/designs/commands/case-run/references/adversarial-review-insertion.md
    target_area: 従来フロー維持（REQ-015-003）
    source_items: ["AG-009"]
    content: |
      oldText: skip 条件該当時は case-run の既存処理段階を変更せずに継続する。呼出失敗時の共通取扱い（silent skip の禁止と利用不能の報告、REQ-014-010）は [agentdev-adversarial-review Design](../../../skills/agentdev-adversarial-review.md)「caller integration 共通契約」節に従う。
      newText: skip 条件該当時は case-run の既存処理段階を変更せずに継続する。呼出失敗時の共通取扱い（silent skip の禁止と利用不能の報告、REQ-014-010）は共通配布 Skill `agentdev-adversarial-review`「caller integration 共通契約」節に従う。
  - id: ACT-DESIGN-022
    artifact: design
    operation: update
    target: docs/designs/commands/case-run/references/adversarial-review-insertion.md
    target_area: 戻り先と反映責務
    source_items: ["AG-009"]
    content: |
      oldText: 共通 caller integration 契約は [agentdev-adversarial-review Design](../../../skills/agentdev-adversarial-review.md)「caller integration 共通契約」節が、委譲契約上の接続は [adversarial-review-delegation.md](../../../workflows/references/adversarial-review-delegation.md)「adversarial-review との委譲契約接続」節が、実装方針形成、review 呼出、結果反映の内部手続きは [case-run-execution-adapter.md](case-run-execution-adapter.md)「adversarial-review 統合（実装方針→review→結果反映）」節が所有する。本節は case-run 固有の挿入境界を記述する。
      newText: 共通 caller integration 契約は共通配布 Skill `agentdev-adversarial-review`「caller integration 共通契約」節が、委譲契約上の接続は [adversarial-review-delegation.md](../../../workflows/references/adversarial-review-delegation.md)「adversarial-review との委譲契約接続」節が、実装方針形成、review 呼出、結果反映の内部手続きは [case-run-execution-adapter.md](case-run-execution-adapter.md)「adversarial-review 統合（実装方針→review→結果反映）」節が所有する。本節は case-run 固有の挿入境界を記述する。
  - id: ACT-DESIGN-023
    artifact: design
    operation: update
    target: docs/designs/commands/case-run/references/case-run-execution-adapter.md
    target_area: adversarial-review 統合（実装方針→review→結果反映）
    source_items: ["AG-009"]
    content: |
      oldText: 共通 caller integration 契約の正規所有者は共通配布 Skill [agentdev-adversarial-review Design](../../../skills/agentdev-adversarial-review.md)「caller integration 共通契約」節であり（REQ-014-003）、本節は adapter 委譲内固有の実装方針形成、review 呼出、結果反映、blocked 遷移の手続きのみを所有する。
      newText: 共通 caller integration 契約の正規所有者は共通配布 Skill `agentdev-adversarial-review`「caller integration 共通契約」節であり（REQ-014-003）、本節は adapter 委譲内固有の実装方針形成、review 呼出、結果反映、blocked 遷移の手続きのみを所有する。
  - id: ACT-DESIGN-024
    artifact: design
    operation: update
    target: docs/designs/commands/case-run/references/case-run-execution-adapter.md
    target_area: review 呼出と発動条件（REQ-015-001/002）
    source_items: ["AG-009"]
    content: |
      oldText: 呼出契約、返却契約、副作用境界は `agentdev-adversarial-review` と delegation-contracts Design（`semantic_review`、書き込み禁止型）を正とする。参照: [agentdev-adversarial-review Design](../../../skills/agentdev-adversarial-review.md)「caller integration 共通契約」節、[delegation-contracts Design](../../../workflows/delegation-contracts.md)。
      newText: 呼出契約、返却契約、副作用境界は `agentdev-adversarial-review` と delegation-contracts Design（`semantic_review`、書き込み禁止型）を正とする。参照: 共通配布 Skill `agentdev-adversarial-review`「caller integration 共通契約」節、[delegation-contracts Design](../../../workflows/delegation-contracts.md)。
  - id: ACT-DESIGN-025
    artifact: design
    operation: update
    target: docs/designs/commands/intake-promote.md
    target_area: adversarial-review 挿入境界（intake-promote）
    source_items: ["AG-009"]
    content: |
      oldText: 共通 caller integration 契約は [agentdev-adversarial-review Design](../skills/agentdev-adversarial-review.md)「caller integration 共通契約」節（REQ-014）が所有し、本節は intake-promote 固有の挿入位置、発動条件、戻り先を所有する。
      newText: 共通 caller integration 契約は共通配布 Skill `agentdev-adversarial-review`「caller integration 共通契約」節（REQ-014）が所有し、本節は intake-promote 固有の挿入位置、発動条件、戻り先を所有する。
  - id: ACT-DESIGN-026
    artifact: design
    operation: update
    target: docs/designs/commands/intake-promote.md
    target_area: 従来フローとの接続（REQ-015-003）
    source_items: ["AG-009"]
    content: |
      oldText: skip 条件該当時と review 呼出失敗時（silent skip の禁止と利用不能の報告、REQ-014-010）の共通取扱いは [agentdev-adversarial-review Design](../skills/agentdev-adversarial-review.md)「caller integration 共通契約」節に従う。intake-promote は生成済みの暫定分類をユーザー確認へ渡す。
      newText: skip 条件該当時と review 呼出失敗時（silent skip の禁止と利用不能の報告、REQ-014-010）の共通取扱いは共通配布 Skill `agentdev-adversarial-review`「caller integration 共通契約」節に従う。intake-promote は生成済みの暫定分類をユーザー確認へ渡す。
  - id: ACT-DESIGN-027
    artifact: design
    operation: update
    target: docs/designs/commands/req-define/references/adversarial-review-insertion.md
    target_area: 発動条件判定 Step（REQ-015-001、REQ-015-002、REQ-015-003）
    source_items: ["AG-009"]
    content: |
      oldText: 発動条件判定と review 呼出の共通規律（default-on 原則〔REQ-015-002、REQ-014-013〕と skip 条件〔REQ-015-003〕の評価を含む）は agentdev-adversarial-review Design「caller integration 共通契約」節に従う。req-define 固有の発動条件と skip 条件を次に示す。
      newText: 発動条件判定と review 呼出の共通規律（default-on 原則〔REQ-015-002、REQ-014-013〕と skip 条件〔REQ-015-003〕の評価を含む）は共通配布 Skill `agentdev-adversarial-review`「caller integration 共通契約」節に従う。req-define 固有の発動条件と skip 条件を次に示す。
  - id: ACT-DESIGN-028
    artifact: design
    operation: update
    target: docs/designs/commands/req-define/references/adversarial-review-insertion.md
    target_area: review 呼出 Step（REQ-015-001）
    source_items: ["AG-009"]
    content: |
      oldText: - 共通 caller integration と `semantic_review`（書き込み禁止型、REQ-014-004）の委譲境界は [agentdev-adversarial-review Design](../../../skills/agentdev-adversarial-review.md)「caller integration 共通契約」節および [delegation-contracts Design](../../../workflows/delegation-contracts.md)「adversarial-review との委譲契約接続」節に従う。
      newText: - 共通 caller integration と `semantic_review`（書き込み禁止型、REQ-014-004）の委譲境界は共通配布 Skill `agentdev-adversarial-review`「caller integration 共通契約」節および [delegation-contracts Design](../../../workflows/delegation-contracts.md)「adversarial-review との委譲契約接続」節に従う。
  - id: ACT-DESIGN-029
    artifact: design
    operation: update
    target: docs/designs/skills/agentdev-traceability.md
    target_area: relied-diff（依拠版に基づく差分・変更影響 CLI）
    source_items: ["AG-009"]
    content: |
      oldText: - 後続工程（工程駆動・変更駆動）は本 CLI の出力を影響評価の入力として取得する。
      newText: - 後続工程（工程駆動・変更駆動）は本 CLI の出力を影響評価の入力として取得する。
      - パスは git 出力の引用を解除した実パスで返す。符号化の詳細は実装に委ねる

conflict_resolutions:
  - id: CR-001
    conflict: |
      item 1 の旧 README 索引パス言及のうち、accepted Decision（DEC-009 実行方針 15）の直接更新を行うか、後継 Decision を必要とするか。また REQ-030-029 の一般化と REQ-124-007 の取り扱い。
    resolution: |
      案A（監督回答 R6-1）: DEC-009 の直接更新を承認する。非意味修正②（誤ったファイルパスの修正）に該当し、監督の明示承認による直接更新とする。REQ-030-029 は REQ 行数由来の派生物の照合という一般則へ一般化する。REQ-124-007 は変更しない。REQ-124 全体の RETIRE 評価は申し送りとして記録する。仕様変更・範囲変更・緩和・新規 Decision はない。
  - id: CR-002
    conflict: |
      item 4 の Design の append 操作契約の modelX（target_area＝新規セクション見出し。artifact-actions.md・req-draft-output.md L146/L161/L167・design-file-manager.md L62/L65）と modelY（target_area＝anchor 見出し。req-draft-output.md L128/L155・テンプレート L63）の並存をどちらへ解消するか。
    resolution: |
      案A（監督回答 R6-2）: modelX へ統一する。tail の追加位置を明記する（anchor 指定時は anchor セクションの末尾、anchor 未指定時はファイル末尾）。req-draft-output.md L128・L155 と req-draft テンプレート L63 を修正し、design-file-manager.md L49・L57 の節参照を req-draft-output.md「append operation（Design）」節へ付け替える。
  - id: CR-003
    conflict: |
      item 5 の test_strategy の TS ID の名前空間衝突（draft 間で TS-NNN が重複する）をどう扱うか。既存 REQ 行の検証列の裸の TS 参照をどうするか。
    resolution: |
      案A（監督回答 R6-3）: TS ID は draft ローカルとし、他 draft の項目への参照は topic_slug で修飾した参照（req-draft-<slug>#TS-NNN）を使う。req-define Design の test_strategy スキーマ節へ追記する。既存 REQ 行の裸の TS 参照は変更しない。
  - id: CR-004
    conflict: |
      item 9 の docs/designs 相対リンク検査を integrity rule として新規に追加するか。追加する場合の報告水準・立証条件・判定規則。
    resolution: |
      案A（監督回答 R6-4）: 新規 IR-079 を追加する。条件は (1) 報告水準は error / warning の 2 値で advisory は使わない（DEC-080 決定3）、(2) DEC-001 決定4 の 7 条件の立証をドラフトに記録し新規 Decision は作らない、(3) docs-check-scope.md「新規カテゴリ追加判定フロー」1〜6 の全項目を満たすことを条件とし副作用を確認できない場合は追加を見送る、(4) 判定規則（コードブロックとインラインコードの外、docs/reports/ の除外、フラグメントとクエリの除去、絶対 URL の除外、アンカーは検査しない、参照形式のリンクを含む）をルール文書へ記述し、現在の main で検出 0 件であることを test_strategy に入れて case-run で検証する。Epic #4440 の実測（186 ファイル・469 リンク・未解決 0 件）を再現する形にする。
  - id: CR-005
    conflict: |
      item 10 の case-ready Design が参照する scripts/self/release/wave-composition-purity.test.ts が eb8104129（#4365）で削除されており、最小性検査の機械検査が存在しない状態をどう解消するか。
    resolution: |
      案A（監督回答 R6-5）: 決定的スクリプトと回帰試験を新設する。条件は (1) アルゴリズムは execution-unit-construction.md の手順を実装し新しい規則を作らずいちばん単純な形にする、(2) 試験ファイル名は wave-minimality.test.ts とし RU-0367 と重ならない、(3) case-ready.md:66 と case-ready SKILL.md:78 を新場所へ更新し REQ-061-048 は変更しない、削除された試験の文言 pin は戻さない。
  - id: CR-006
    conflict: |
      items 11-14 の Design 確定候補 17 件のうち、Design へ反映する対象と、反映済み・判定不能のものの取り扱い。
    resolution: |
      推奨一括案（監督回答 R6-6）: C3・C4・C6・C7・C8・C9・C10 を Design へ反映し、C15 は配布物の語の統一のみ、C14 は対象消失として記録する。条件は (1) 採用する各項目に出典 PR を根拠として記録し、Design 本文の変更と C15 の配布物 4 か所の語の統一だけとする（配布物に REQ-ID・docs/ 参照を書かない）、(2) C6 は REQ-012-061・REQ-021-031 を保つ書き方にし、任意登録は policy.yaml への明示的登録で根拠の記録を伴い、import 解決から導出した対応だけでは検証対応必須行の充足根拠にしないことを一文で書く（書けない場合は C6 を外して intake 登録）、(3) C14 は対象消失を理由とともに記録し REQ-112/115 の RETIRE 評価は申し送り、(4) C9 は参照文言の統一だけとする。案B（C4・C6 を記載しない）は不採用。C4 と C6 は上記の書式で記載できるため intake 登録は行わない。C9 のうち 2 箇所（case-open・req-define の adversarial-review-insertion.md の冒頭節）は H1 と H2 が同名で target_area が一意に定まらないため、節見出しを改名せず申し送る。

operation_units:
  - ou_id: OU-001
    source_ru: RU-0366
    target_design: docs/requirements/REQ-010.md
    operation: update
    scale: standard
    depends_on: []
    recommended_order: 1
    issue_policy: single
  - ou_id: OU-002
    source_ru: RU-0366
    target_design: docs/requirements/REQ-030.md
    operation: update
    scale: standard
    depends_on: []
    recommended_order: 2
    issue_policy: single
  - ou_id: OU-003
    source_ru: RU-0366
    target_design: docs/requirements/REQ-091.md
    operation: update
    scale: standard
    depends_on: []
    recommended_order: 3
    issue_policy: single
  - ou_id: OU-004
    source_ru: RU-0366
    target_design: docs/decisions/DEC-009.md
    operation: update
    scale: standard
    depends_on: []
    recommended_order: 4
    issue_policy: single
  - ou_id: OU-005
    source_ru: RU-0366
    target_design: docs/designs/responsibilities/references/req-draft-output.md
    operation: update
    scale: standard
    depends_on: []
    recommended_order: 5
    issue_policy: single
  - ou_id: OU-006
    source_ru: RU-0366
    target_design: docs/designs/skills/agentdev-design-file-manager.md
    operation: update
    scale: standard
    depends_on: []
    recommended_order: 6
    issue_policy: single
  - ou_id: OU-007
    source_ru: RU-0366
    target_design: docs/designs/commands/req-define.md
    operation: update
    scale: standard
    depends_on: []
    recommended_order: 7
    issue_policy: single
  - ou_id: OU-008
    source_ru: RU-0366
    target_design: docs/designs/workflows/workflow-skill-model.md
    operation: update
    scale: standard
    depends_on: []
    recommended_order: 8
    issue_policy: single
  - ou_id: OU-009
    source_ru: RU-0366
    target_design: docs/designs/integrity/integrity-rule-catalog.md
    operation: update
    scale: standard
    depends_on: [OU-010]
    recommended_order: 9
    issue_policy: single
  - ou_id: OU-010
    source_ru: RU-0366
    target_design: docs/designs/integrity/rules/IR-079-docs-designs-markdown-link-resolution.md
    operation: create
    scale: standard
    depends_on: []
    recommended_order: 10
    issue_policy: single
  - ou_id: OU-011
    source_ru: RU-0366
    target_design: docs/designs/integrity/rule-ownership.md
    operation: update
    scale: standard
    depends_on: [OU-010]
    recommended_order: 11
    issue_policy: single
  - ou_id: OU-012
    source_ru: RU-0366
    target_design: docs/designs/commands/case-ready.md
    operation: update
    scale: standard
    depends_on: []
    recommended_order: 12
    issue_policy: single
  - ou_id: OU-013
    source_ru: RU-0366
    target_design: docs/designs/commands/req-define/references/current-behavior-details.md
    operation: update
    scale: standard
    depends_on: []
    recommended_order: 13
    issue_policy: single
  - ou_id: OU-014
    source_ru: RU-0366
    target_design: docs/designs/foundations/traceability-model.md
    operation: update
    scale: standard
    depends_on: []
    recommended_order: 14
    issue_policy: single
  - ou_id: OU-015
    source_ru: RU-0366
    target_design: docs/designs/commands/learning-promote/references/learning-pipeline.md
    operation: update
    scale: standard
    depends_on: []
    recommended_order: 15
    issue_policy: single
  - ou_id: OU-016
    source_ru: RU-0366
    target_design: docs/designs/commands/intake-promote/references/intake-pipeline.md
    operation: update
    scale: standard
    depends_on: []
    recommended_order: 16
    issue_policy: single
  - ou_id: OU-017
    source_ru: RU-0366
    target_design: docs/designs/skills/agentdev-adversarial-review.md
    operation: update
    scale: standard
    depends_on: []
    recommended_order: 17
    issue_policy: single
  - ou_id: OU-018
    source_ru: RU-0366
    target_design: docs/designs/commands/case-open/references/adversarial-review-insertion.md
    operation: update
    scale: standard
    depends_on: []
    recommended_order: 18
    issue_policy: single
  - ou_id: OU-019
    source_ru: RU-0366
    target_design: docs/designs/commands/case-run/references/adversarial-review-insertion.md
    operation: update
    scale: standard
    depends_on: []
    recommended_order: 19
    issue_policy: single
  - ou_id: OU-020
    source_ru: RU-0366
    target_design: docs/designs/commands/case-run/references/case-run-execution-adapter.md
    operation: update
    scale: standard
    depends_on: []
    recommended_order: 20
    issue_policy: single
  - ou_id: OU-021
    source_ru: RU-0366
    target_design: docs/designs/commands/intake-promote.md
    operation: update
    scale: standard
    depends_on: []
    recommended_order: 21
    issue_policy: single
  - ou_id: OU-022
    source_ru: RU-0366
    target_design: docs/designs/commands/req-define/references/adversarial-review-insertion.md
    operation: update
    scale: standard
    depends_on: []
    recommended_order: 22
    issue_policy: single
  - ou_id: OU-023
    source_ru: RU-0366
    target_design: docs/designs/skills/agentdev-traceability.md
    operation: update
    scale: standard
    depends_on: []
    recommended_order: 23
    issue_policy: single

result: {}

test_strategy:
  - id: TS-001
    target_item: AG-001
    verification: |
      docs/requirements/REQ-010.md・REQ-030.md・REQ-091.md と docs/decisions/DEC-009.md を grep し、「docs/README.md」「docs/decisions/README.md」「docs/guides/README.md」の消失を確認する。あわせて docs/decisions/INDEX.md と docs/guides/INDEX.md の実在を確認し、REQ-124-007 の行が変更されていないことを git diff で確認する。
    pass_criteria: |
      4 ファイルで旧パス言及が 0 件であること。REQ-030-029 が docs/README.md に限定されない一般則として読めること。参照先の 2 ファイルが実在すること。REQ-124-007 が無変更であること。反例: 旧パスの残存、または参照先の不在、REQ-124-007 の変更を検出した場合は不合格。
  - id: TS-002
    target_item: AG-002
    verification: |
      req-draft-output.md の Design operation enum 表と placement 別追加位置表、design-file-manager.md の 2 箇所、req-draft テンプレート（src/common/commands/agentdev/templates/req-define/req-draft.md）を grep し、「anchor 見出し」「target_area セクションの末尾」「artifact-contracts.md」の消失を確認する。tail の追加位置の明記（anchor 指定時は anchor セクションの末尾、未指定時はファイル末尾）を本文読取で確認する。design-file-manager の scripts 試験（bun test。agentdev-design-file-manager/scripts）と req-define の scripts 試験（agentdev-workflow-req-define/scripts）を実行する。
    pass_criteria: |
      旧文言が 0 件であること。target_area が新規セクションの見出しとして 5 箇所（req-draft-output.md・artifact-actions.md・design-file-manager.md・テンプレート）で整合していること。配布 scripts の既存試験が基準を下回らないこと。反例: modelY の残存、または scripts 試験の新規失敗を検出した場合は不合格。
  - id: TS-003
    target_item: AG-003
    verification: |
      docs/designs/commands/req-define.md の draft-data test_strategy フィールドスキーマ節に TS ID の draft ローカル性と topic_slug 修飾参照の規定があることを本文読取で確認する。REQ-133.md の検証列が git diff で無変更であることを確認する。
    pass_criteria: |
      規定が存在すること。REQ-133 が無変更であること。反例: 規定の不在、または REQ-133 検証列の変更を検出した場合は不合格。
  - id: TS-004
    target_item: AG-004
    verification: |
      src/common/skills 配下を grep し、「README エントリ存在」「README entry 存在」の消失を確認する。agentdev-artifact-validation と agentdev-workflow-case-revise の変更箇所が check-entry-existence の現行契約を指していることを本文読取で確認する。matching-and-merge.md:116-117 の委譲記述の残存を確認する。
    pass_criteria: |
      旧呼称が src/ で 0 件であること。委譲記述が残存すること。反例: 旧呼称の残存、または委譲記述の誤削除を検出した場合は不合格。
  - id: TS-005
    target_item: AG-005
    verification: |
      agentdev-req-file-manager/references/create-append-update-flow.md と save-procedure.md を読み、operation: update の対象領域の説明に ADF-COVERS 宣言行が明記されていること、宣言の追加・削除が covers 対応関係の変更として扱われることを確認する。配布物に REQ-ID・docs/ 参照が混入していないことを grep（REQ-\d{3}-\d{3}、docs/）で確認する。
    pass_criteria: |
      2 ファイルに ADF-COVERS 宣言行の記述があること。配布物への REQ-ID・docs/ 参照の混入が 0 件であること。反例: 記述の不在、または汚染の検出を検出した場合は不合格。
  - id: TS-006
    target_item: AG-006
    verification: |
      docs/designs/workflows/workflow-skill-model.md の公開知識節の規定を本文読取で確認し、「公開知識節の節名以外の見出し」と節名が名レベル参照の識別子である旨が記述されていることを確認する。あわせて docs/designs 配下の adversarial-review 挿入境界の節見出しが規約形式のまま（8 件）であることを grep で確認する。
    pass_criteria: |
      規定が節名を依存禁止の対象外として明記していること。節見出しの規約形式が維持されていること。反例: 節名を内部構造へ含む旧表現の残存、または節見出しの改名を検出した場合は不合格。
  - id: TS-007
    target_item: AG-007
    verification: |
      全量整合性チェック（repo-agentdev-integrity の cli.ts --json）を実行し、IR-079 が登録され（規則 24 件）、docs/designs 配下の検出が 0 件で OK となることを確認する。あわせて Epic #4440 の実測を再現し、docs/designs 配下の Markdown ファイル数とリンク数を数えて記録する。rules.test.ts の IR-079 describe を bun test で実行する。docs-check-scope「新規カテゴリ追加判定フロー」1〜6 の各項目の確認結果（既存 NG への副作用なし、catalog エントリ追加、rules/index.ts 登録、valid fixture が新ルールで NG とならないこと、語彙基準同期の要否、categoryToCheckPattern map 更新）を記録する。
    pass_criteria: |
      IR-079 が登録され検出 0 件であること。既存の OK 24 / NG 0 が維持され、新規の NG が発生しないこと。IR-079 describe が pass すること。フロー 1〜6 の確認結果が記録されていること。反例: 既存規則の新規 NG、IR-079 の未登録、docs/designs での検出 1 件以上、describe の失敗を検出した場合は不合格。副作用を確認できない場合は IR-079 の追加を見送り、その旨を Findings に記録する。
  - id: TS-008
    target_item: AG-008
    verification: |
      agentdev-workflow-case-ready の scripts/tests/wave-minimality.test.ts を bun test で実行する。試験は、依存 0 件の集合が単一 Wave に割り当てられること、同一最長経路深さの子 Issue が同一 Wave になること、同一深さを別 Wave へ割り当てる構成と依存エッジ 0 件の集合の複数 Wave 化が最小性違反として拒否されること、依存サイクルで停止することを含む。docs/designs/commands/case-ready.md:66 と case-ready SKILL.md:78 が新場所を指すことを grep で確認し、「wave-composition-purity」の参照が 0 件であることを確認する。RU-0367 が変更する scripts/self/release/stale-cleanup-behavior.Tests.ps1 と変更対象が重ならないことを git diff --name-only で確認する。
    pass_criteria: |
      試験が pass すること。旧試験への参照が 0 件であること。変更対象が RU-0367 と重ならないこと。反例: 試験の失敗、旧参照の残存、文言 pin の復活、RU-0367 との変更対象の重複を検出した場合は不合格。
  - id: TS-009
    target_item: AG-009
    verification: |
      ACT-DESIGN-012〜029 の適用後の 12 ファイルを git diff で確認し、各追記が出典 PR の候補文と整合することを本文読取で確認する。docs/designs 配下を grep し「agentdev-adversarial-review Design」が申し送りの 2 箇所（case-open・req-define の adversarial-review-insertion.md の冒頭節）以外で 0 件であることを確認する。traceability-model.md の補則が REQ-012-061・REQ-021-031 と矛盾しないことを REQ-012.md・REQ-021.md の該当行と突合して確認する。全量整合性チェックと traceability check を実行し基準（整合性 OK 24 / NG 0〔IR-079 追加後は 24 規則で OK〕、traceability check pass 10 / fail 2、missing-implementation 36・missing-verification 27）から増分がないことを確認する。
    pass_criteria: |
      Design-form 参照が docs/designs で申し送りの 2 箇所以外は 0 件であること。各追記が出典候補と整合していること。整合性チェックと traceability check の基準が劣化していないこと。反例: Design-form 参照の残存、出典と異なる追記、基準の劣化を検出した場合は不合格。
  - id: TS-010
    target_item: AG-010
    verification: |
      src/common/skills 配下を grep し「正本」が 0 件であること（case-open の 4 箇所が「原本」へ統一されていること）を確認する。C1・C2・C5・C11・C12・C13・C16・C17 の反映済み箇所（design-file-manager.md:74、req-define.md:73、local-case-file.md:174・177、version-deltas.md:37、decision-lifecycle.md:49-58）が git diff で無変更であることを確認する。C14 の対象消失の記録（REQ-113・117・123 の不在、REQ-112・115 の現存）を git ls-files で確認する。
    pass_criteria: |
      「正本」が src/ で 0 件であること。反映済み箇所が無変更であること。C14 の記録が実態と一致すること。反例: 「正本」の残存、反映済み箇所への余分な編集、記録と実態の不一致を検出した場合は不合格。

realization_actions:
  - id: RA-001
    concern: req-draft テンプレートの target_area 注記の統一
    responsibility: |
      req-define のドラフトテンプレートの target_area 注記を、Design の append 操作契約（target_area は追加する新規セクションの見出し、追加位置は placement と anchor で指示）と同じ意味へ修正する。
    ownership_hints:
      - "src/common/commands/agentdev/templates/req-define/req-draft.md:63（operation: append では anchor 見出し）"
    intent: |
      テンプレートと Design の契約が一致すること。1 編集・1 ファイル。REQ-ID・docs/ 参照は配布物へ混入しない。
    verification_refs: ["TS-002"]
    source_items: ["AG-002"]
  - id: RA-002
    concern: case-revise の検証契約呼称の現行化
    responsibility: |
      agentdev-workflow-case-revise の definition-revision.md と capability-connections.md の検証契約列挙における「README entry 存在」を check-entry-existence の現行呼称へ修正する。
    ownership_hints:
      - "references/definition-revision.md:28（README entry 存在）"
      - "references/capability-connections.md:9（README entry 存在）"
    intent: |
      配布 SKILL の検証契約列挙が現行契約と矛盾しないこと。2 編集・2 ファイル。
    verification_refs: ["TS-004"]
    source_items: ["AG-004"]
  - id: RA-003
    concern: artifact-validation の check-entry-existence 呼称の現行化
    responsibility: |
      agentdev-artifact-validation の SKILL.md（検証契約一覧と使用例）と scripts/README.md の一覧における「README エントリ存在」を現行呼称へ修正する。
    ownership_hints:
      - "SKILL.md:54（検証契約一覧の check-entry-existence.ts 行）"
      - "SKILL.md:68（使用例）"
      - "scripts/README.md:20（一覧）"
    intent: |
      配布 SKILL の記述が現行契約と矛盾しないこと。3 編集・2 ファイル。
    verification_refs: ["TS-004"]
    source_items: ["AG-004"]
  - id: RA-004
    concern: req-file-manager の update 対象領域への ADF-COVERS 宣言行の明記
    responsibility: |
      agentdev-req-file-manager の CREATE/APPEND/UPDATE フローと保存手順において、operation: update の対象領域に ADF-COVERS 宣言行を含め、宣言の追加・削除は covers 対応関係の変更として扱うことを記述する。
    ownership_hints:
      - "references/create-append-update-flow.md:72-76（UPDATE 対象領域の説明）"
      - "references/save-procedure.md:33（保存対象の説明）"
    intent: |
      REQ UPDATE 時の ADF-COVERS 宣言行の扱いが手順に明記されていること。2 編集・2 ファイル。REQ-ID・docs/ 参照は配布物へ混入しない。
    verification_refs: ["TS-005"]
    source_items: ["AG-005"]
  - id: RA-005
    concern: IR-079 の実装と登録
    responsibility: |
      docs/designs 配下の Markdown リンクの相対解決先実在を検査する IR-079 を検証エンジンへ実装・登録する。ルール文書（ACT-DESIGN-009）の判定規則に従う。
    ownership_hints:
      - "src/common/skills/repo-agentdev-integrity/rules/ir-079.ts（新規。検出関数）"
      - "src/common/skills/repo-agentdev-integrity/rules/index.ts（レジストリ登録。23 件→24 件、IR 番号順）"
      - "src/common/skills/repo-agentdev-integrity/scripts/rules/rules.test.ts（IR-079 describe 追加。既存 IR-077・IR-078 の describe 形式に合わせる）"
      - "検証エンジンの categoryToCheckPattern map への登録（docs-check-scope「新規カテゴリ追加判定フロー」6）"
      - "既存 valid fixture が IR-079 で NG とならないことの確認（同フロー 4）"
    intent: |
      IR-079 が full-audit で登録され、現在の main で検出 0 件であること。新規カテゴリは追加せず broken-reference を再用する。docs-check-scope のフロー 1〜6 の確認結果を実行記録へ残す。副作用を確認できない場合は追加を見送り、実装を追加しない。
    verification_refs: ["TS-007"]
    source_items: ["AG-007"]
  - id: RA-006
    concern: Wave 最小性検査の決定的スクリプトと回帰試験の新設
    responsibility: |
      Wave 割当のトポロジカルレベル割当と最小性検査を決定的スクリプトとして実装し、回帰試験を追加する。case-ready SKILL.md の最小性検査の記述を新場所へ更新する。
    ownership_hints:
      - "src/common/skills/agentdev-workflow-case-ready/scripts/src/wave-minimality.ts（新規。アルゴリズムは execution-unit-construction.md「Wave 構成のトポロジカルレベル割当」節の手順を実装、新しい規則を作らない）"
      - "src/common/skills/agentdev-workflow-case-ready/scripts/tests/wave-minimality.test.ts（新規。試験ファイル名をこの名前とする）"
      - "src/common/skills/agentdev-workflow-case-ready/scripts/README.md（script 契約の追記）"
      - "SKILL.md:78（Wave 割当の決定的導出と最小性検査。新スクリプトの実行を対応付け）"
    intent: |
      最小性検査が機械検査として存在すること。RU-0367 が変更する scripts/self/release/stale-cleanup-behavior.Tests.ps1 と重ならない。削除された wave-composition-purity.test.ts の文言 pin は戻さない。REQ-ID・docs/ 参照は配布物へ混入しない。
    verification_refs: ["TS-008"]
    source_items: ["AG-008"]
  - id: RA-007
    concern: case-open の「正本」の語の統一
    responsibility: |
      agentdev-workflow-case-open の「正本」4 箇所を「原本」へ統一する。
    ownership_hints:
      - "SKILL.md:27（STEP-1 の正本手順）"
      - "references/handoff.md:51（正本）"
      - "references/root-case-and-definition-package.md:32・35（正本）"
    intent: |
      配布 SKILL の語が統一されること。4 編集・3 ファイル。
    verification_refs: ["TS-010"]
    source_items: ["AG-010"]

review_dispositions:
  - id: RD-001
    source_ru: RU-0366
    source_item: 2026-12-03-old-readme-path-mentions-in-definition-docs.md
    disposition: covered
    reason_code: covered_by_agreed_item
    reason: |
      AG-001 が対応する。REQ-010-078・REQ-030-029・REQ-091 適用範囲・DEC-009 実行方針 15 の旧パス言及を現行構成へ解消する。REQ-124-007 は現行有効のため変更しない。
    evidence:
      path: docs/requirements/REQ-010.md
      section: 要件
      checked_at_commit: null
    related_removed_items: []
  - id: RD-002
    source_ru: RU-0366
    source_item: 2026-12-12-req-004-065-stale-reference-draft-generation.md
    disposition: covered
    reason_code: already_satisfied
    reason: |
      REQ-004-065 の廃止済み draft-generation.md 参照は 18c01ee90（#4576）で解消済み。対象外。
    evidence:
      path: docs/requirements/REQ-004.md
      section: 要件
      checked_at_commit: null
    related_removed_items: []
  - id: RD-003
    source_ru: RU-0366
    source_item: 2026-12-12-req-117-009-stale-reference-integration-judgment.md
    disposition: covered
    reason_code: already_satisfied
    reason: |
      REQ-117-009 の廃止済み integration-judgment.md 参照は REQ-117 の RETIRE（b97da18cc、#4572）で解消済み。対象外。
    evidence:
      path: docs/requirements/REQ-117.md
      section: 要件
      checked_at_commit: null
    related_removed_items: []
  - id: RD-004
    source_ru: RU-0366
    source_item: 2026-12-14-issue-4452-artifact-actions-target-area-vs-append-operation-mismatch.md
    disposition: covered
    reason_code: covered_by_agreed_item
    reason: |
      AG-002 が対応する。Design の append 操作契約を modelX へ統一し、tail の追加位置を明記する。
    evidence:
      path: docs/designs/responsibilities/references/req-draft-output.md
      section: Design operation enum
      checked_at_commit: null
    related_removed_items: []
  - id: RD-005
    source_ru: RU-0366
    source_item: 2026-12-21-case-close-4480-req-draft-test-strategy-id-namespace-collision.md
    disposition: covered
    reason_code: covered_by_agreed_item
    reason: |
      AG-003 が対応する。TS ID を draft ローカルとし、他 draft 参照は topic_slug 修飾とする規約を req-define Design へ追記する。REQ-133 検証列の裸 TS は変更しない（申し送り）。
    evidence:
      path: docs/designs/commands/req-define.md
      section: draft-data test_strategy フィールドスキーマ
      checked_at_commit: null
    related_removed_items: []
  - id: RD-006
    source_ru: RU-0366
    source_item: 2026-12-21-case-close-4480-check-entry-existence-index-pages-not-enumerating-req.md
    disposition: covered
    reason_code: covered_by_agreed_item
    reason: |
      AG-004 が対応する。配布物の「README エントリ存在」「README entry 存在」の呼称を check-entry-existence の現行契約へ統一する。matching-and-merge.md:116-117 の委譲記述は現行のため維持する。
    evidence:
      path: src/common/skills/agentdev-artifact-validation/SKILL.md
      section: 検証契約一覧
      checked_at_commit: null
    related_removed_items: []
  - id: RD-007
    source_ru: RU-0366
    source_item: 2026-12-21-case-close-4480-req-update-declaration-area-undefined.md
    disposition: covered
    reason_code: covered_by_agreed_item
    reason: |
      AG-005 が対応する。req-file-manager の UPDATE 対象領域に ADF-COVERS 宣言行を明記する。
    evidence:
      path: src/common/skills/agentdev-req-file-manager/references/create-append-update-flow.md
      section: UPDATE 対象領域
      checked_at_commit: null
    related_removed_items: []
  - id: RD-008
    source_ru: RU-0366
    source_item: 2026-12-06-case-close-design-public-knowledge-section-name-reference-rule.md
    disposition: covered
    reason_code: covered_by_agreed_item
    reason: |
      AG-006 が対応する。workflow-skill-model.md の「見出し」を「公開知識節の節名以外の見出し」と明記し、節名が名レベル参照の識別子であることと矛盾させない。
    evidence:
      path: docs/designs/workflows/workflow-skill-model.md
      section: Workflow Skill の公開知識節（REQ-002-003）
      checked_at_commit: null
    related_removed_items: []
  - id: RD-009
    source_ru: RU-0366
    source_item: 2026-12-13-epic-4440-docs-check-designs-relative-link-check-unimplemented.md
    disposition: covered
    reason_code: covered_by_agreed_item
    reason: |
      AG-007 が対応する。IR-079 を新規追加する。DEC-001 決定4 の 7 条件の立証と docs-check-scope の追加判定フロー 1〜6 の全項目満了を条件とする。
    evidence:
      path: docs/designs/integrity/integrity-rule-catalog.md
      section: ルールインデックス
      checked_at_commit: null
    related_removed_items: []
  - id: RD-010
    source_ru: RU-0366
    source_item: 2026-12-08-case-ready-design-cites-missing-wave-composition-purity-test.md
    disposition: covered
    reason_code: covered_by_agreed_item
    reason: |
      AG-008 が対応する。最小性検査の決定的スクリプトと回帰試験を新設し、case-ready Design と SKILL.md の参照を新場所へ更新する。
    evidence:
      path: docs/designs/commands/case-ready.md
      section: 構成判断基準・Wave 構成ルール・重複前置検出契約
      checked_at_commit: null
    related_removed_items: []
  - id: RD-011
    source_ru: RU-0366
    source_item: 2026-12-01-design-finalize-candidates-pr-4279-unrecorded.md
    disposition: partially_covered
    reason_code: partial_with_handoff
    reason: |
      AG-009 が C3・C4 を Design へ反映する。C1 は共有 lib 配置の機構が Design に反映済みで lib 個別名の列挙は配布 README が持つため追加しない。C2 は反映済み（design-file-manager.md:74）のため編集しない。
    evidence:
      path: docs/designs/commands/req-define/references/current-behavior-details.md
      section: 調査委譲の全文機械抽出・安全な書込み・独立作業の並列化
      checked_at_commit: null
    related_removed_items: []
  - id: RD-012
    source_ru: RU-0366
    source_item: 2026-12-01-design-finalize-candidates-pr-4292-4293.md
    disposition: partially_covered
    reason_code: partial_with_handoff
    reason: |
      AG-009 が C6 を Design へ反映する（REQ-012-061・REQ-021-031 を保つ書き方）。C5 は反映済み（req-define.md:73）のため編集しない。
    evidence:
      path: docs/designs/foundations/traceability-model.md
      section: 永続・導出分離判定結果
      checked_at_commit: null
    related_removed_items: []
  - id: RD-013
    source_ru: RU-0366
    source_item: 2026-12-01-design-finalize-candidates-pr-4295-4294.md
    disposition: partially_covered
    reason_code: partial_with_handoff
    reason: |
      AG-009 が C7・C8・C9・C10 を Design へ反映する。C9 は参照文言の統一のみとし、節見出しは変更しない。C9 の 2 箇所（case-open・req-define の adversarial-review-insertion.md の冒頭節）は H1 と H2 が同名で target_area が一意に定まらないため申し送る。
    evidence:
      path: docs/designs/skills/agentdev-adversarial-review.md
      section: caller 挿入境界の節見出し表記規約
      checked_at_commit: null
    related_removed_items: []
  - id: RD-014
    source_ru: RU-0366
    source_item: 2026-12-01-design-finalize-candidates-pr-4296.md
    disposition: partially_covered
    reason_code: partial_with_handoff
    reason: |
      C11・C12・C13・C16・C17 は反映済みのため編集しない。C15 は prh 構成が不在のため辞書登録は行わず、AG-010（RA-007）で配布物の「正本」4 箇所を「原本」へ統一する。C14 は区分の対象消失（REQ-113・REQ-117・REQ-123 は削除済み）のため Design 編集の対象なしとし、REQ-112・REQ-115 の RETIRE 評価を申し送る。
    evidence:
      path: docs/designs/local/local-case-file.md
      section: コメント操作
      checked_at_commit: null
    related_removed_items: []

assembly_evidence: []

case_open_hints:
  epic_needed: true
  decomposition: |
    Definition は REQ 3 ファイル 3 行・DEC-009 1 行・Design 19 ファイル 29 編集（ACT-REQ-001〜003、ACT-DEC-001、ACT-DESIGN-001〜029、OU-001〜023）を単一の設計PR で適用する。DEC-009 の直接更新は非意味修正②（誤ったファイルパスの修正）で監督の明示承認済み。実現面 7 作業単位・15 ファイル（RA-001〜007）は Definition PR の merge を前提とし、編集対象領域ごとに子 Issue へ割り当てる（案: req-define テンプレート面〔RA-001〕、case-revise・artifact-validation の検証契約呼称面〔RA-002〜003〕、req-file-manager の UPDATE 対象領域面〔RA-004〕、IR-079 実装面〔RA-005〕、wave 最小性検査面〔RA-006〕、case-open の語統一面〔RA-007〕）。Epic サイズ上限（1 親 10 件）に収める。TS-001〜TS-010 は各 1 件の子 Issue が担当する（TS-007 の IR-079 は追加を見送った場合に Findings へ記録し、RA-005 を実施しない）。
    Case 横断の完了条件候補: src/ への REQ-ID・DEC-ID・docs/ 参照の混入 0 件（配布物ゼロ汚染）、全量整合性チェック（cli.ts --json）OK 24 / NG 0（IR-079 追加時は規則 24 件で維持）、トレーサビリティ check の前後比較（基準点 48938f7b0: pass 10 / fail 2、missing-implementation 36・missing-verification 27）で増分なし、bun test 影響範囲 pass、ADF-COVERS 宣言・traceability sidecar・policy の不改変、新規 REQ 行・Decision なし、RU-0367 との変更対象の重複なし。
  wave_hints:
    - "Wave 1: 設計PR（ACT-REQ-001〜003、ACT-DEC-001、ACT-DESIGN-001〜031）の merge 後に、実現面編集（RA-001〜007）と TS-001〜TS-010 の検証を子 Issue へ割り当てる。RA は Definition PR の merge のみを前提とし、子 Issue 間に必須依存はない（単一 Wave で構成可能）。"
```

# summary

RU-0366（Definition・req-define・req-file-manager・Design 確定候補・リンク検査の契約整合）の req-define 下書きである。入力は learning 統合 14 項目。Definition 編集は REQ 3 行（REQ-010-078・REQ-030-029・REQ-091 適用範囲）、DEC-009 1 行（非意味修正②、監督明示承認）、Design 19 ファイル 29 編集（ACT-DESIGN-001〜029。append 操作契約の統一、test_strategy ID の名前空間、公開知識節の節名と内部見出しの区別、IR-079 新規、case-ready Design の最小性検査参照、Design 確定候補 C3・C4・C6・C7・C8・C9〔11/13 箇所〕・C10 の採用）と実現面 7 作業単位・18 ファイル（RA-001〜007）として構成した。item 2・3 は解消済み、Design 確定候補の反映済み 8 件は編集しない。C14 は対象消失として記録した。監督の 8 問の決定（R6-1〜R6-6、R7-1〜R7-2）を CR-001〜006 と RU-0367 のドラフトへ反映した。work_type は maintenance、scale は large。新規 REQ 行・Decision は作成しない。申し送り: REQ-124 全体の RETIRE 評価、REQ-112・REQ-115 の RETIRE 評価、REQ-133 検証列の裸 TS 参照の取り扱い、C9 参照文言統一の残存 2 箇所（case-open・req-define の adversarial-review-insertion.md の冒頭節。H1 と H2 が同名のため決定的適用不可。同名見出しの Design references は 13 件）。
