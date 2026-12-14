---
draft_type: req_draft
topic_slug: qg2-simplify-and-epic-projection-guard
status: draft
created_at: "2026-12-14T23:56:01+09:00"
source_rus: [RU-0348]
---

# draft-data

```yaml
work_type: feature

scale: large

summary: |
  RU-0348 で利用者が承認した 3 対象（QG-2 の過剰な形式要件の削減とテンプレート整合、未展開の draft 内部 ID を検出する最小の機械チェック、Epic の子 Issue 分割時に限定した QG-2 の独立検証）を、REQ-008-048・REQ-008-049 の更新、REQ-061-055・REQ-061-056 の追記、関連 Design 6 セクションの更新として確定した。新規 Decision は不要（DEC-067・DEC-080 に基づく既存統制の変更、作業手段の変更、workflow・運用ルールの変更）。重要変更の事前通知: 本ドラフトの保存処理に先行して、同じ応答内で利用者への実行出力へ通知した（通知内容と Decision 判断、変更誘発境界リスク分析の記録は本文末尾の summary 節）。

auto_gate:
  auto_ready: true
  unresolved_questions: []
  unresolved_conflicts: []
  out_of_repo_operations: []
  stop_reasons: []

agreed_items:
  - id: AG-001
    content: |
      test strategy と完了条件の必須要素を「条件（成果状態）・検証方法・合格条件（反例条件を含む）」の3要素に統一し、`on_failure`（不合格時の処置）は全項目必須ではなく、既定の処置（修正して再検証）と異なる特別な処置が必要な場合に限り記載する任意要素とする。REQ-008-048 と REQ-008-049、関連 Design（req-define Design の test_strategy フィールドスキーマと検証観点、agentdev-quality-gates Design の QG-2 検証項目、case-run Design の委譲契約）、配布スキル（agentdev-quality-gates の QG-1・QG-2・QG-4 の各 reference、agentdev-workflow-case-ready の SKILL.md、agentdev-workflow-req-define の references）および配布テンプレート req-draft.md の on_failure 必須規定を廃止してこの構成に揃える。draft の属性名（target_item、verification、pass_criteria、on_failure）は変更せず、target_item の参照先の合意項目が条件（成果状態）を担い、on_failure を記載する場合のアクション種別は既存の2値（fix-and-reverify、record-in-findings）を維持する。現行の Issue テンプレート（issue_desc_child.md / issue_desc_feature.md）は既にこの構成であり変更しない。`on_failure` の記載がない検証項目の不合格時の処置は既定の処置（実装修正して再検証）とし、不合格を未達とする既定契約と QG-2・QG-4 による全項目処理の確認は維持する。REQ-008-049 は「不合格時処置を持たない検証項目は test_strategy に含めないこと」から任意要素の規定へ更新する（ID は維持し、後方互換レイヤーや互換シムは設けず直接更新する）。
  - id: AG-002
    content: |
      既存の受入検査 script（agentdev-workflow-case-ready の accept_definition_checks.ts）に、入力として与えられた Issue 本文（Root Case〔Epic〕本文と子 Issue 本文。Standard Case では Root Case 本文のみ。agentdev_gh による読み戻し結果をファイル経由で渡す）に残存する未展開の draft 内部 ID（TS-、AG-、RA-、CR- を接頭辞とする連番 ID）を検出し、検出した ID と所在（ファイル・行）を報告する最小ロジックを追加する。新規ゲート・新規チェッカーは作らず、対応する単体テストを同じ scripts 配下のテストへ追加する。この検出は case-ready の検証ゲート（STEP-6）において QG-2 の判定に先立って呼び出す報告専用の呼び出しとし、GitHub I/O、merge、削除、commit などの副作用を持たず、既存の受入検査と削除の各呼び出しの入出力契約を変えない。検出時の報告は warn（要判断）とし、合否の確定は親エージェントが QG-2 判定で行う。偽陽性に対する許可リストや免除台帳は設けず、親エージェントが QG-2 の記録に取扱いを残す。新規の品質ゲート、終了コード、報告 JSON の上位キー、step の status 値域、結果状態は追加しない（報告専用の呼び出しを識別する phase 値と Issue 本文ファイルの入力フィールドの追加を含み、既存 2 つの呼び出しの入出力契約は変えない）。
  - id: AG-003
    content: |
      Epic（子 Issue を 1 件以上持つ構成）に限定し、case-ready の検証ゲート（STEP-6）における QG-2 の判定に先立って、その検証を Issue 本文の作成者とは別の読取専用サブエージェントへ委譲することを必須とする。委譲の入力は「最新の合意済み draft（削除前）」と「作成済み Epic・子 Issue 本文の読み戻し結果」の 2 点に限定し、委譲先の検証の観点は「必須受け入れ義務の欠落・縮小・反転」「対象範囲の勝手な狭め込み」「完了条件の到達可能性・前提矛盾」の 3 点に限定する。サブエージェントは候補と根拠のみを返し、QG-2 全観点の判定と最終の pass / fail の確定は親エージェントが行う（agentdev-quality-gates の「委譲接続点の尊重」の既存契約を維持する）。子 Issue を持たない Standard Case では委譲を行わず、現状どおり親エージェントによる直接判定を維持してトークン・時間コストを増やさない。この契約を agentdev-workflow-case-ready の SKILL.md と readiness-and-cleanup の STEP-6 節、agentdev-quality-gates の QG-2 reference の委譲接続点、case-ready Design に明記する。委譲には実行主体分類（subagent）と委譲時最小契約（inputs、side_effect_boundary、output_contract、capture_handoff）を定義する。
  - id: AG-004
    content: |
      対象外とする。Standard Case（単一 Issue）への独立サブエージェント検証の一律導入（費用対効果の観点から対象外）。`on_failure` 欠落や手段形表現に対する新規のハードエラー機械チェッカーの新設（DEC-080 準拠）。新規の品質ゲート・恒久台帳・結果状態の追加（DEC-067 準拠）。既存クローズ済み Issue への遡及適用。公開リリースの作成・公開。後方互換レイヤーや互換シムの新設。
  - id: AG-005
    content: |
      後方互換レイヤーや互換シムは設けず直接更新する（AGENTS.md 最上位制約 1）。配布物（src/）内に REQ-ID・docs/ 参照等のトレーサビリティ情報を混入させない（AGENTS.md 最上位制約 10。case-ready のテストは in-file 宣言を持たず sidecar 方式を踏襲する）。プロンプトへの注意書き追加に頼らず、矛盾削除（簡素化）＋最小の機械チェック＋Epic 限定の独立チェックで解決する（DEC-067・DEC-080 準拠）。既存の ADF-COVERS 宣言と traceability の保証を緩めない。新規要件行 REQ-061-055・REQ-061-056 の設計根拠対応は case-ready Design への ADF-COVERS(design) の付与によって Design 保存時に成立させ、実装対応・検証対応は実体ができた段階で sidecar（traceability/agentdev-workflow-case-ready.yaml。QG-2 reference が担う委譲契約は agentdev-quality-gates の sidecar）へ追加する。REQ-008-048・REQ-008-049 は req-define Design の implementation 宣言と traceability/policy.yaml の design optional 登録を維持し、policy.yaml は変更しない（design optional 登録を維持するため ADF-COVERS(design) は新設しない。既存行の意味変更に伴う design 対応の事前確認で design 対応 0 件と表示されても欠落扱いとしない）。既存の正規契約から導出できる範囲の実現詳細は実装工程の裁量に委譲する。
  - id: AG-006
    content: |
      決定的受け入れ条件は次の 4 点とする。(1) `REQ-008-048`・関連 Design・配布スキル間で test strategy / 完了条件の必須要素（条件・検証方法・合格条件が必須、`on_failure` は非既定処置がある場合のみ任意）が一致し、テンプレート（`issue_desc_child.md` / `issue_desc_feature.md`）との矛盾が 0 件であること。(2) `accept_definition_checks.ts` が未展開の draft 内部 ID 残存を機械検出・報告でき、対応する単体テスト（`bun test ./src/common/skills/agentdev-workflow-case-ready/scripts/`）と typecheck が通過すること。(3) `agentdev-workflow-case-ready/SKILL.md` および `qg-2-acceptance-criteria-coverage.md`（ならびに該当 Design）に、Epic の子 Issue 分割時のみ読取専用サブエージェントで QG-2 独立検証を行う契約（Standard 時は非発動、入力 2 点・観点 3 点、最終判定は親エージェント所有）が明記されていること。(4) `scripts/self-sync.ps1 -Mode check` で差分なし、かつ `scripts/git-hooks/pre-push` と同等の 3 検査（`check_autogen_freshness.ts`、`repo-agentdev-integrity` 全量整合性検査、`bun test ./src/common/skills/repo-agentdev-integrity/scripts/`）がすべて通過すること。前提: なし（現行 `main` `c8ca0b7f5` から直接実施可能）。後続: なし。RU のすべての検査と QG-4 の独立した受入がすべて合格するまで、実装 PR の統合、Issue の終了、完了チェックの更新は行わない。

artifact_actions:
  - id: ACT-REQ-001
    artifact: req
    operation: update
    target: docs/requirements/REQ-008.md
    target_area: "## 要件"
    source_items: ["AG-001"]
    content: |
      | REQ-008-048 | 各 test strategy 項目は、条件（成果状態）、検証方法、合格条件（反例条件を含む）を必須要素として構成すること |
      | REQ-008-049 | 不合格時処置は、既定の処置（修正して再検証）と異なる特別な処置が必要な場合に限り記載する任意要素とすること |
  - id: ACT-REQ-002
    artifact: req
    operation: append
    target: docs/requirements/REQ-061.md
    target_area: "## 要件"
    source_items: ["AG-002", "AG-003"]
    content: |
      | REQ-061-055 | case-ready は、QG-2 の判定に先立って、入力として与えられた Issue 本文を読み取り、未展開の draft 内部 ID（TS-、AG-、RA-、CR- を接頭辞とする連番 ID）が残存する場合に、検出した ID と所在を報告すること |
      | REQ-061-056 | case-ready は、Epic が子 Issue を 1 件以上持つ場合に限り、受入検査における QG-2 の判定に先立って、その検証を Issue 本文の作成者とは別の読取専用サブエージェントへ委譲すること。委譲の入力は最新の合意済み draft（削除前）と作成済み Epic・子 Issue 本文の読み戻し結果の 2 点に限定し、委譲先の検証の観点は必須受け入れ義務の欠落・縮小・反転、対象範囲の勝手な狭め込み、完了条件の到達可能性・前提矛盾の 3 点に限定すること。QG-2 全観点の判定と最終の pass / fail の確定は親エージェントが行うこと。子 Issue を持たない Standard Case では委譲を行わず親エージェントが判定すること |
  - id: ACT-DESIGN-001
    artifact: design
    operation: update
    target: docs/designs/commands/req-define.md
    target_design:
      operation: update
      domain: commands
      slug: req-define
    target_area: "## draft-data test_strategy フィールドスキーマ"
    source_items: ["AG-001"]
    content: |
      ## draft-data test_strategy フィールドスキーマ

      要件定義で test_strategy を定義する場合、各項目を次の5属性で YAML に直列化する（必須属性は id、条件（成果状態）、検証方法、合格条件（反例条件を含む）の 4 つ〔`id`、`target_item`、`verification`、`pass_criteria`〕であり、`on_failure` は任意属性とする）。

      | 属性 | 型 | 形式・意味 |
      |------|------|---------|
      | id | string | `TS-NNN` 形式（NNN は3桁ゼロ埋め連番） |
      | target_item | string | `AG-*` への参照（条件。参照先の合意項目が示す成果状態） |
      | verification | string | 検証手順（検証方法） |
      | pass_criteria | string | 合格基準（反例条件を含む） |
      | on_failure | string | 不合格時の処置（任意。既定の処置と異なる特別な処置が必要な場合のみ記載） |

      ```yaml
      test_strategy:
        - id: TS-001
          target_item: AG-NNN
          verification: |
            検証手順の記述
          pass_criteria: |
            合格基準の記述
          on_failure: |          # 任意属性（既定の処置と異なる特別な処置が必要な場合のみ記載）
            不合格時の処置の記述
      ```

      `on_failure` は、既定の処置（実装を修正して再検証する）と異なる特別な処置が必要な場合に限り記載する任意属性とする。`on_failure` を欠く項目の不合格時の処置は既定の処置とし、記載する場合のアクション種別は既存の2値（`fix-and-reverify`（実装を修正して再検証する。修正可能な実装不良の場合）、`record-in-findings`（Findings に out-of-scope として記録する。スコープ外または修正困難な事象の場合））とする。
  - id: ACT-DESIGN-002
    artifact: design
    operation: update
    target: docs/designs/commands/req-define.md
    target_design:
      operation: update
      domain: commands
      slug: req-define
    target_area: "## 検証観点"
    source_items: ["AG-001"]
    content: |
      ## 検証観点

      - QG-1（Definition Integrity Gate）: 定義完全性ゲートで要件doc構造的完全性を検証（REQ/Design 分類、Decision ゲート、チェックボックス測可能性、必須フィールド完全性、artifact_actions 構成妥当性）
       - test_strategy 3要素完全性検査: 各 test strategy 項目が verification（検証手順（検証方法））、pass_criteria（合格基準（反例条件を含む））、対象する合意項目（target_item が参照する条件。成果状態）の3要素を完全に保持すること。いずれかが欠落する項目を検出した場合、fail とする。on_failure（不合格時の処置）は任意属性であり、その欠落を fail としない
      - チェックボックス品質基準: `agentdev-workflow-req-define` に従い測定可能で一意
      - artifact_actions 構成: REQ/Decision/Design 別 action が適切に統合されているか
      - OU 構造検証: 要件doc確認工程で ou_id、operation、target_req/target_design、depends_on、result 整合性
  - id: ACT-DESIGN-003
    artifact: design
    operation: update
    target: docs/designs/skills/agentdev-quality-gates.md
    target_design:
      operation: update
      domain: skills
      slug: agentdev-quality-gates
    target_area: "### 検証項目"
    source_items: ["AG-001"]
    content: |
      ### 検証項目

      (a) 変更予定成果物から導出される全ての必須品質能力が test strategy へ反映されていること。
          対応表は artifact-quality-control-routing Design を正とする。
      (b) 各 test strategy 項目（Issue 本文では完了条件の検証項目）が、条件（成果状態）、検証方法、合格条件（反例条件を含む）の3要素を持つこと。不合格時の処置（on_failure）は、既定の処置（修正して再検証）と異なる特別な処置が必要な場合に限った任意記載とし、その欠落を不合格としないこと
          （REQ-008-048、REQ-008-049 に準拠）。
      (c) 完了条件が成果状態であり、必須能力の呼出自体が完了状態とされていないこと
          （AG-002、REQ-017-003）。
  - id: ACT-DESIGN-004
    artifact: design
    operation: update
    target: docs/designs/commands/case-ready.md
    target_design:
      operation: update
      domain: commands
      slug: case-ready
    target_area: "## QG-2 判定の実行と記録（REQ-061-054）"
    source_items: ["AG-003"]
    content: |
      ## QG-2 判定の実行と記録（REQ-061-054）

      case-ready は受入検査において QG-2（Acceptance Criteria Coverage）の判定を実行する。判定基準の正は agentdev-quality-gates が所有する Gate レベルの合否基準（SKILL.md）と QG-2 の観点別の判定基準（QG-2 reference）であり、本 Design は配置・実行・記録の接続を所有する（観点1〜5・7〜9 の機械化は対象外）。

      - 配置: QG-2 の配置は case-ready に確定する（quality-gate-model Design の対象遷移「ready 遷移時の execution structure 確定」と一致する。case-open Design の配置の記述も同一の確定に従う）
      - 実行: 検証ゲート（STEP-6）で QG-2 の判定を実行する。観点6（数値閾値到達可能性検証）には、その案件が作る・変更する成果物との整合性の確認（完了条件の検証手順に書かれた grep 系のコマンドを、確定済みの成果物に対して事前に実行する検査を含む）を含める
      - 記録: 判定の結果（pass / warn / fail と検出理由）を工程の記録コメント（または報告 JSON）へ残す。判定が実行されなかった場合は case-ready を完了として扱わない（ready へ遷移させない）
      - 判定の区別（観点6）: 追跡対象全体で語が0件であることを要求しながら必須の成果物が要求する語を含む構成は不合格とする。対象の範囲（.github 配下など）が明示された0件という要求で、成果物に経緯として語を記載する構成は合格とする
      - **実行主体（Epic の場合）**: Epic が子 Issue を 1 件以上持つ構成では、検証ゲート（STEP-6）の QG-2 判定に先立ち、Issue 本文の作成者とは別の読取専用サブエージェントへ独立検証を委譲する。委譲の入力は最新の合意済み draft（削除前）と作成済み Epic・子 Issue 本文の読み戻し結果の 2 点に限定し、合意内容の原本は削除前の draft に限定する。委譲先の検証の観点は必須受け入れ義務の欠落・縮小・反転、対象範囲の勝手な狭め込み、完了条件の到達可能性・前提矛盾の 3 点に限定する。サブエージェントは候補と根拠のみを返し、QG-2 全観点の判定と最終の pass / fail の確定（QG-2 の結果状態 pass / warn / fail の確定を含む）は親エージェントが行う（agentdev-quality-gates の「委譲接続点の尊重」に同じ）。合意済み draft を取得できない場合、委譲を起動できない場合、または返却 status が partial の場合は、独立検証が実行されないか完結していないものとして QG-2 の判定を実施せず、判定が実行されなかった場合の既存契約（case-ready を完了として扱わない）に従い停止理由を報告する。子 Issue を持たない Standard Case では委譲せず親エージェントが判定する
      - **委譲契約（Epic の場合）**: 実行主体分類は subagent（読取専用。委譲契約と観点は case-ready が組み立て、判定基準は agentdev-quality-gates が所有する）とし、委譲時最小契約は次のとおり。inputs: scope は合意内容の原本（最新の合意済み draft〔削除前〕）と作成済み Epic・子 Issue 本文の読み戻し結果の 2 点、constraints は agentdev-quality-gates の QG-2 判定基準と上記 3 観点。side_effect_boundary: allowed は read_files、inspect_content、return_summary、return_evidence、forbidden は file_write、issue_pr_update、commit、push、user_confirmation。output_contract: status（pass / warn / fail / partial）、summary、evidence（根拠となる Issue 本文の箇所）、parent_decision_required、side_effects: none。capture_handoff: intake_candidates、learning_candidates（保存は親エージェントが判断する）。親エージェントは返却された status と候補・根拠を QG-2 判定の入力として取込み、返却 status を含めて判定結果を記録する
  - id: ACT-DESIGN-005
    artifact: design
    operation: update
    target: docs/designs/commands/case-ready.md
    target_design:
      operation: update
      domain: commands
      slug: case-ready
    target_area: "## 機械工程の script 呼び出し契約（RU-0162）"
    source_items: ["AG-002"]
    content: |
      ## 機械工程の script 呼び出し契約（RU-0162）

      case-ready の機械工程（設計PRの忠実性・整合性・品質検査の実行、overlap 突合、AUTOGEN 対象 block の再生成差分検出、traceability check、merge 後の canonical 再取得、draft/RU 削除の git rm と明示パス指定 commit）は、工程別 script 1 回の呼び出しに束ねる。GitHub I/O（pr_read、pr_merge、Issue 本文更新）は Custom Tool agentdev_gh の境界を維持する。工程別 script 呼び出しの共通契約（入出力 JSON・終了コード・品質ゲートの script 内実行）は [case-open の script 呼び出し契約](case-open/references/script-invocation.md)に従う。REQ/Decision/Design の保存実体（Capability Skill 委譲による保存手続き）は本 script の対象外とし、保存責務の委譲構造を変更しない。

      - 入力 JSON / 報告 JSON / 終了コードの契約、品質ゲートの script 内実行（省略禁止）、inspect_cross_dependencies.ts と同じ作り（反復可能な機械処理に限り agentdev-artifact-validation 所有の共有 lib を supported lib interface 経由で利用できる。工程固有のゲート選択・順序・実行条件・結果解釈は各工程の Design が所有し続け、横断的な共通基盤を新設しない）、意味判断のモデル担当は、case-open Design「機械工程の script 呼び出し契約（RU-0162）」節と同一の規律に従う
      - canonical 再取得の fetch・ff-only merge が失敗した場合は、ローカル main と origin/main の分岐の有無（ahead/behind の件数とコミット一覧）を検出し、報告 JSON の該当 step detail へ反映する。script は分岐を自動解消せず、解消は agentdev-git-worktree の「Squash merge 後分岐ハンドリング手順」（git-common-procedures.md）に従う（REQ-061-052）。同手順の処理分岐（完全重複・部分重複・独立変更）と case-close STEP-4-3 からの既存参照を変更しない
      - 報告 JSON には検査結果、再生成差分、警告、提案する Issue/PR 本文を含め、モデルは報告 JSON の意味レビューと agentdev_gh による I/O 実行のみを担う
      - workflow skill 参照文面は script 呼び出しと報告 JSON 解釈へ置き換えて短縮する
      - QG-2 の判定に先立つ報告専用の呼び出しを設ける。呼び出し単位は phase 値で表現し、受入検査 script（accept_definition_checks）の phase の値域に報告専用の呼び出しを識別する 1 値（draft-id-residue-report）を追加する（終了コード、報告 JSON の上位キー、step の status 値域は変えない）。この呼び出しの必須入力は Issue 本文ファイルのパス（issueBodyPaths。Root Case〔Epic〕本文と子 Issue 本文。Standard Case では Root Case 本文のみ。agentdev_gh による読み戻し結果をファイル経由で渡す）に限定し、既存の受入検査と削除の各呼び出しの入力検証と入出力契約は変えない。Issue 本文ファイルの指定がない呼び出しと、読取不能・不在のパスを含む呼び出しは入力検証で拒否する（検出 0 件の成功扱いにしない）。検出は未展開の draft 内部 ID（TS-、AG-、RA-、CR- を接頭辞とする 3 桁の連番 ID）のトークン一致（前後が英数字・アンダースコア・ハイフンでない境界を持つ一致）とし、改行コード（CRLF）の違いによる検出漏れを出さない。検出した ID と所在（ファイル・行）を報告 JSON の当該 step の detail へ反映する。GitHub I/O、merge、削除、commit などの副作用を持たない。当該 step の status は検出件数 0 なら pass、1 件以上なら warn（終了コード 2・要判断）とし、合否の確定は親エージェントが QG-2 判定で行う。検出を未展開と判別した場合は Issue 本文を修正した上でこの呼び出しを再度実行して解消を確認し、正規成果物（REQ 行本文・Design 見出し）の引用と判別した場合はその出典と根拠を QG-2 の記録へ残す（許可リストや免除台帳は設けない）。新規の品質ゲート、終了コード、報告 JSON の上位キー、step の status 値域、結果状態は追加しない
  - id: ACT-DESIGN-006
    artifact: design
    operation: update
    target: docs/designs/commands/case-run.md
    target_design:
      operation: update
      domain: commands
      slug: case-run
    target_area: "## 委譲契約"
    source_items: ["AG-001"]
    content: |
      ## 委譲契約

      case-run から実行担当サブエージェントへの委譲契約を以下に正規化する。

      - **委譲先**: case-run は実行担当サブエージェントへ実装作業を委譲する。起動方法のノートは AGENTS.md および references/<harness>.md に配置する（REQ-002-002）。agent 起動の timeout・再試行等の harness 固有の実行制御パラメータの数値は配布スキルの本文に置かない。
      - **adapter skill**: AgentDevFlow 側の case-run 実行 adapter skill（`agentdev-workflow-case-run`）を指定する。adapter skill は委譲契約、result 契約、worktree 隔離等の case-run 固有知識を提供する。adapter skill 経由で委譲を起動する。
      - **委譲 prompt**: 実行 command を prompt 内に含めて委譲する。実行担当サブエージェントは prompt 内で指定された command を起動する。command の具体名は AGENTS.md および references/<harness>.md 参照。
      - **実行主体分類**: 委譲 prompt 内で実行される command は skill ではなく command である。`load_skills` には command 名を指定せず、adapter skill 名を指定する。
      - **完了条件の検証項目の test-fix ループ（REQ-031-008/030）**: 完了条件に検証項目（3要素構造: 条件 / 検証方法 / 合格条件）が含まれる場合、委譲契約は各項目の検証、不合格時の処置（on_failure の記載がない項目は実装修正して再検証を既定とし、記載がある項目は記載に従う。実装修正して再検証、または Findings 記録）、全項目処理までの反復を実行担当サブエージェントに要求する。詳細な責務は adapter skill（`agentdev-workflow-case-run`）が定義する。

conflict_resolutions:
  - id: CR-001
    conflict: |
      RU-0348 の正規所有者とアンカーに挙げられた docs/designs/commands/req-define/references/test-strategy-schema.md は存在しない。
    resolution: |
      test_strategy の要素構成の正の所有者は docs/designs/commands/req-define.md の「draft-data test_strategy フィールドスキーマ」節と「検証観点」節であるため、そこを更新対象とする（ACT-DESIGN-001、ACT-DESIGN-002）。RU 本体は編集しない。
  - id: CR-002
    conflict: |
      現行 REQ-008-049「不合格時処置を持たない検証項目は test_strategy に含めないこと」は、on_failure を任意要素とする変更と正面から矛盾する。
    resolution: |
      REQ-008-049 を任意要素の規定へ更新する（削除はしない。ID を維持し、req-define Design の implementation 宣言と traceability/policy.yaml の既存参照を成立させ続けるため）。REQ-008-048 と同じ変更で更新する。
  - id: CR-003
    conflict: |
      RU-0348 は検出ロジックを「Issue 本文（任意入力 issueBodyPaths 等）」として既存 script への任意入力で示すが、既存 script の呼び出しは STEP-1 の受入検査と STEP-7 の削除（canonical 再取得と削除）の 2 つであり、子 Issue 本文は STEP-5 の後にしか存在しないため、いずれの呼び出しに任意入力として載せても QG-2 判定（STEP-6）に先立つ検出と報告が成立しない。
    resolution: |
      同じ script に QG-2 の判定に先立って呼ぶ報告専用の呼び出しを設ける（RU の「等」の範囲内の設計判断）。呼び出し単位は phase 値で表現し、phase の値域に報告専用の呼び出しを識別する 1 値（draft-id-residue-report）を追加する。新規ゲート・新規チェッカー・結果状態は追加せず、検出時は warn で親エージェントが QG-2 判定で確定する。この呼び出しの追加に伴い、phase の列挙の error 文を固定する golden characterization のエントリ（a-3-validate-input-bad-phase）と USAGE を埋め込むエントリ（a-5-no-args、a-6-unknown-arg、a-7-help）は再記録し、scripts の README の phase 一覧を更新する。install.ps1 の probe は phase acceptance-checks の検証専用経路を使うため影響を受けない。
  - id: CR-004
    conflict: |
      「QG-2 の判定をサブエージェントへ委譲する」という表現は、QG-2 自体の縮小と読める。また、委譲の入力を削除前の draft に限定すると、draft を取得できない Epic では入力が成立しない。
    resolution: |
      「3 観点の独立検証を QG-2 判定に先立って委譲し、QG-2 全観点の判定と最終の pass / fail の確定は親エージェントが持つ」と文言を確定した。合意内容の原本は削除前の draft に限定し、代替原本（RU、Root Case 本文）は設けない（Root Case 本文は STEP-4 で親エージェントが execution contract を確定するため独立検証の原本にできず、draft だけが先に削除される経路もない）。draft を取得できない Case では独立検証の入力が成立しないため QG-2 の判定を実施せず、判定が実行されなかった場合の既存契約（case-ready を完了として扱わない）に従う。新規の状態や停止条件は追加しない。
  - id: CR-005
    conflict: |
      REQ-008-048 の必須要素を「検証方法・合格条件」へ変更する一方で、Design の属性表が「検証手順・合格基準」のままだと、語彙の不一致として意味整合診断に検出され得る。
    resolution: |
      同じ変更で Design の属性表と req-draft.md の注記の語彙を揃える（verification は検証手順（検証方法）、pass_criteria は合格基準（反例条件を含む））。属性名の改名はしない（soft contract とフィールド名の安定を維持する）。
  - id: CR-006
    conflict: |
      RU-0348 は検出対象を「TS-\d+ / AG-\d+ / RA-\d+ / CR-\d+ 等」とし、接頭辞の集合が開いている。
    resolution: |
      「等」は列挙された 4 接頭辞（TS-、AG-、RA-、CR-）に確定した。これらは Issue 本文の完了条件・test strategy・実現方針へ投影される draft 内部 ID であり、review_dispositions（RD-）は Issue 本文へ転記しない既存契約、operation_units（OU-）は実行構成の参照となるため検出対象に含めない。一致の境界（前後が英数字・アンダースコア・ハイフンでないトークン一致）は Design と実現方針に定める。
operation_units:
  - ou_id: OU-001
    source_ru: RU-0348
    target_req: REQ-008
    target_design:
      - docs/designs/commands/req-define.md
      - docs/designs/skills/agentdev-quality-gates.md
      - docs/designs/commands/case-run.md
    operation: update
    scale: large
    depends_on: []
    recommended_order: 1
    issue_policy: single
  - ou_id: OU-002
    source_ru: RU-0348
    target_req: REQ-061
    target_design:
      - docs/designs/commands/case-ready.md
    operation: append
    scale: large
    depends_on: []
    recommended_order: 2
    issue_policy: single
result: {}

test_strategy:
  - id: TS-001
    target_item: AG-001
    verification: |
      変更対象列挙: docs/requirements/REQ-008.md、docs/designs/commands/req-define.md、docs/designs/skills/agentdev-quality-gates.md、docs/designs/commands/case-run.md、src/common/skills/agentdev-quality-gates/references/qg-1-definition-integrity.md、qg-2-acceptance-criteria-coverage.md、qg-4-final-acceptance.md、src/common/skills/agentdev-workflow-case-ready/SKILL.md、src/common/skills/agentdev-workflow-req-define/references/steps-draft.md、steps-requirement-development.md、flow-and-constraints.md、analysis-viewpoints.md、test-strategy-guides.md、src/common/commands/agentdev/templates/req-define/req-draft.md。
      1. リポジトリルートで `git grep -n -E "on_failure|不合格時処置" -- docs/requirements docs/designs src/common` を実行し、hit をすべて分類する。(a) 任意・条件付きの言及、(b) 必須・全項目必須・「on_failure を持たない項目を含めない」等の強制規定、(c) 参照行・See Also 等の変更対象外。変更対象列挙外のファイルの hit は (a) または (c) のいずれかに分類する。
      2. リポジトリルートで `git grep -n -E "3 ?要素" -- docs/requirements/REQ-008.md docs/designs/commands/req-define.md docs/designs/skills/agentdev-quality-gates.md docs/designs/commands/case-run.md src/common/skills/agentdev-quality-gates/references src/common/skills/agentdev-workflow-case-ready/SKILL.md src/common/skills/agentdev-workflow-req-define/references src/common/commands/agentdev/templates/req-define/req-draft.md` を実行し、test strategy・完了条件・検証項目の 3 要素を指す言及が「条件（成果状態）・検証方法・合格条件（反例条件を含む）」と整合することを確認する（環境ラベルなど 3 要素を指さない言及は対象外とする）。
      3. `git diff --stat main -- src/common/skills/agentdev-workflow-templates/templates/issue_desc_child.md src/common/skills/agentdev-workflow-templates/templates/issue_desc_feature.md src/common/skills/agentdev-workflow-templates/templates/issue_desc_epic.md src/common/skills/agentdev-workflow-templates/templates/issue_desc_bug.md` で差分がないことと、各テンプレートの完了条件の検証項目の構成（条件 / 検証方法 / 合格条件）が必須3要素と一致することを確認する。
    pass_criteria: |
      分類 (b) の hit が 0 件であること。分類 (a) の hit は on_failure を必須としない言及であること。3 要素を指す言及がすべて新語彙と整合していること。4つの Issue テンプレートに差分がなく、テンプレートとの矛盾が 0 件であること。
    on_failure: |
      fix-and-reverify。実装不良のため、残存した必須規定を修正して再検証する。
  - id: TS-002
    target_item: AG-002
    verification: |
      1. `bun test ./src/common/skills/agentdev-workflow-case-ready/scripts/` を実行する。単体テストは次を検証する。(1) 未展開 ID（TS-、AG-、RA-、CR- を接頭辞とする連番 ID）を含む Issue 本文ファイルを与えると ID と所在（ファイル・行）が報告され step の status が warn となること、(2) ID を含まない本文では pass となること、(3) CRLF 改行の本文ファイルでも検出できること、(4) 正規 REQ 行本文の引用形（行末の「（AG-006）」等）と範囲形（「TS-001〜TS-005」）も検出として報告され抑制されないこと、(5) 境界のないトークン（TAG-001 等）には一致しないこと、(6) Standard Case の Root Case 本文のみの入力で検出できること、(7) Issue 本文ファイルの指定がない呼び出しと読取不能・不在のパスを含む呼び出しが入力検証で終了コード 1 として拒否されること。
      2. `bun run --cwd src/common/skills/agentdev-workflow-case-ready/scripts typecheck` を実行する。
      3. scripts 配下の README に記載した呼び出し形式で報告専用の呼び出しを手動で実行し、検出ありで終了コード 2（要判断）、検出なしで終了コード 0 となること、報告 JSON の上位キー（result、diff、warnings、proposal）と step の status 値域（pass / warn / fail）が変わっていないことを確認する。
      4. `bun test ./scripts/self/case-gate-shared-lib-b1-1/` を実行し、再記録した golden characterization との一致が通過することを確認する（追加の前に現行 main で 1 回実行して基線を確認する）。
      5. `git grep -n "draft-id-residue-report" -- src/common/skills/agentdev-workflow-case-ready/SKILL.md src/common/skills/agentdev-workflow-case-ready/references/readiness-and-cleanup.md` で、STEP-6 の QG-2 判定に先立つ報告専用の呼び出しの実行と検出結果の取扱いの記述があることを確認する。
    pass_criteria: |
      すべての単体テストが合格し、typecheck が終了コード 0 で通過すること。検出時の step の status が warn であること。終了コードが既存の 0 / 1 / 2 のみであること。報告 JSON の上位キーと step の status 値域（pass / warn / fail）に追加がないこと。golden characterization との比較が通過すること。SKILL.md と readiness-and-cleanup の STEP-6 に呼び出しの記述があること。scripts 配下に新規のチェッカー script が追加されていないこと。
    on_failure: |
      fix-and-reverify。実装不良のため修正して再検証する。
  - id: TS-003
    target_item: AG-003
    verification: |
      1. `git grep -n -E "Epic|読取専用|委譲" -- src/common/skills/agentdev-workflow-case-ready/SKILL.md src/common/skills/agentdev-workflow-case-ready/references/readiness-and-cleanup.md src/common/skills/agentdev-quality-gates/references/qg-2-acceptance-criteria-coverage.md docs/designs/commands/case-ready.md` で、STEP-6 の QG-2 判定に関する記述を抽出する。
      2. 抽出した記述に、(1) Epic（子 Issue を 1 件以上持つ構成）限定で発動し Standard Case では委譲しないこと、(2) 入力が削除前の合意済み draft と作成済み Epic・子 Issue 本文の読み戻し結果の 2 点であること、(3) 検証の観点が義務の欠落・縮小・反転、対象範囲の狭め込み、完了条件の到達可能性・前提矛盾の 3 点であること、(4) 最終の pass / fail の確定と QG-2 全観点の判定を親エージェントが持つこと、の 4 要素が SKILL.md、readiness-and-cleanup の STEP-6 節、QG-2 reference、case-ready Design のそれぞれに含まれることを確認する。
      3. 合意済み draft を取得できない場合、委譲を起動できない場合、返却 status が partial の場合に QG-2 を確定せず case-ready を完了としない記述が、case-ready Design と SKILL.md（または readiness-and-cleanup の STEP-6 節）にあることを確認する。
    pass_criteria: |
      SKILL.md、readiness-and-cleanup の STEP-6 節、QG-2 reference、case-ready Design の 4 箇所すべてに 4 要素が含まれること。QG-2 自体を委譲する・縮小するという記述がないこと。Standard Case で委譲を発動する記述がないこと。入力不足・委譲不能・partial 返却時に QG-2 を確定しない記述があること。
    on_failure: |
      fix-and-reverify。実装不良のため修正して再検証する。
  - id: TS-004
    target_item: AG-005
    verification: |
      1. リポジトリルートで `bun src/common/skills/agentdev-traceability/scripts/src/coverage.ts --root . --req REQ-061-055,REQ-061-056,REQ-008-048,REQ-008-049` を実行し、REQ-061-055・REQ-061-056 に case-ready Design による design 対応が 1 件以上あること、REQ-008-048・REQ-008-049 の implementation 宣言（req-define Design）が維持されていること、REQ-008-048・REQ-008-049 に design 宣言が新設されていないことを確認する。
      2. `bun src/common/skills/agentdev-traceability/scripts/src/check.ts --root . --req REQ-061-055,REQ-061-056,REQ-008-048,REQ-008-049` を実行し、対象 4 行に紐付く missing-design、unknown-req-refs、duplicate-inconsistencies の検出が 0 件であることを確認する（`--req` で対象行を限定しても形式検査系の findings はコーパス全体に出力されるため、対象行に紐付く検出だけを判定対象とし、対象行に紐付かない既存債務は本項の合格判定に含めない）。
      3. `git diff main -- traceability/policy.yaml` に差分がないことを確認する。
    pass_criteria: |
      REQ-061-055・REQ-061-056 の design 対応が case-ready Design に成立していること。REQ-008-048・REQ-008-049 の implementation 宣言が維持され、design 宣言が新設されていないこと。対象 4 行について missing-design、unknown-req-refs、duplicate-inconsistencies が 0 件であること。policy.yaml に差分がないこと。
    on_failure: |
      fix-and-reverify。対応宣言の過不足を是正して再検証する。
  - id: TS-005
    target_item: AG-004
    verification: |
      1. 実装差分（`git diff main`）において、accept_definition_checks.ts の step の status 値域、終了コード、報告 JSON の上位キーへの追加がないことを確認する（報告専用の呼び出しを識別する phase 値と入力フィールド issueBodyPaths の追加を除く）。
      2. `git diff --name-status main` で、追加ファイルがテストと fixture のみであること（新規のチェッカー script・恒久台帳・結果状態のファイルがないこと）を確認する。
      3. accept_definition_checks.ts の gate 一覧に、on_failure の欠落や手段形表現をハードエラーとする検査が追加されていないことを確認する。
    pass_criteria: |
      status 値域・終了コード・報告 JSON の上位キー・結果状態への追加が 0 件であること。新規のチェッカー script と台帳が 0 件であること。既存のゲート一覧に追加がないこと。
    on_failure: |
      fix-and-reverify。追加された状態を除去して再検証する。
  - id: TS-006
    target_item: AG-006
    verification: |
      1. `scripts/self-sync.ps1 -Mode check` を実行する。
      2. scripts/git-hooks/pre-push と同等の 3 検査（check_autogen_freshness.ts、repo-agentdev-integrity の全量整合性検査、`bun test ./src/common/skills/repo-agentdev-integrity/scripts/`）を実行する。全量整合性検査には配布境界の検査（配布物 src/ への REQ-ID・docs/ 参照の混入がないこと）が含まれる。
      3. TS-001 から TS-005 の合格条件がすべて成立していることを確認する。
    pass_criteria: |
      self-sync check で差分なし。3 検査がすべて通過し、配布境界違反が 0 件であること。TS-001 から TS-005 がすべて合格していること。
    on_failure: |
      fix-and-reverify。実装不良のため修正して再検証する。
realization_actions:
  - id: RA-001
    concern: on_failure 必須規定の廃止と必須3要素への語彙統一（配布スキル・配布テンプレート）
    responsibility: |
      agentdev-quality-gates（QG-1・QG-2・QG-4 の各 reference）、agentdev-workflow-case-ready の SKILL.md、agentdev-workflow-req-define の references、および req-define の配布テンプレート req-draft.md が、test strategy と完了条件の必須要素を「条件（成果状態）・検証方法・合格条件（反例条件を含む）」とし、on_failure を任意要素として記載する。
    ownership_hints:
      - src/common/skills/agentdev-quality-gates/references/qg-1-definition-integrity.md（観点10 の 3 要素と fail 条件）
      - src/common/skills/agentdev-quality-gates/references/qg-2-acceptance-criteria-coverage.md（観点7・観点8(b) の 3 要素）
      - src/common/skills/agentdev-quality-gates/references/qg-4-final-acceptance.md（観点6 の完了条件の処理確認）
      - src/common/skills/agentdev-workflow-case-ready/SKILL.md（test strategy の要素を規定する箇所）
      - src/common/skills/agentdev-workflow-req-define/references/steps-draft.md（test_strategy キーの注記）
      - src/common/skills/agentdev-workflow-req-define/references/steps-requirement-development.md（STEP-4 の完了検証、test strategy 定義、関連ガードレール）
      - src/common/skills/agentdev-workflow-req-define/references/flow-and-constraints.md、analysis-viewpoints.md、test-strategy-guides.md（3 要素と on_failure の言及）
      - src/common/commands/agentdev/templates/req-define/req-draft.md（test_strategy の注記）
    intent: |
      on_failure を必須要素から外し、on_failure の記載がない項目の不合格時の処置を既定の処置（実装修正して再検証）とする。QG-1 の fail 条件は必須3要素（対象の合意項目の参照・検証方法・合格条件）の欠落に揃え、on_failure の欠落を fail としない。属性名と on_failure のアクション種別（fix-and-reverify、record-in-findings）は変更しない。Issue 本文テンプレート（issue_desc_child.md / issue_desc_feature.md）は変更しない。配布物に REQ-ID や docs/ 参照を書き込まない。
    verification_refs: ["TS-001"]
    source_items: ["AG-001"]
  - id: RA-002
    concern: 未展開の draft 内部 ID の検出・報告（受入検査 script の報告専用の呼び出し）
    responsibility: |
      agentdev-workflow-case-ready の受入検査 script（accept_definition_checks.ts）とそのテストが、Issue 本文ファイルに残存する未展開の draft 内部 ID を検出し、ID と所在を報告 JSON の step として返す。agentdev-workflow-case-ready の SKILL.md と readiness-and-cleanup の STEP-6 節が、QG-2 の判定に先立ってこの報告専用の呼び出しを実行し、検出結果の取扱いを QG-2 の記録へ残す手順を記載する。
    ownership_hints:
      - src/common/skills/agentdev-workflow-case-ready/scripts/src/accept_definition_checks.ts（AcceptancePhase 型定義、入力検証、step の追加）
      - src/common/skills/agentdev-workflow-case-ready/scripts/tests/accept_definition_checks.test.ts、accept-validate-input.test.ts
      - src/common/skills/agentdev-workflow-case-ready/scripts/README.md（phase 一覧と呼び出し契約の記載）
      - scripts/self/case-gate-shared-lib-b1-1/golden/characterization.json（phase の列挙の error 文と USAGE を固定するエントリ）
      - scripts/self/case-gate-shared-lib-b1-1/record-golden.ts（golden の再記録）
      - src/common/skills/agentdev-workflow-case-ready/SKILL.md（検証ゲート STEP-6 の QG-2 判定の箇所、共通制約の機械工程の script 呼び出し）
      - src/common/skills/agentdev-workflow-case-ready/references/readiness-and-cleanup.md（STEP-6 節）
    intent: |
      QG-2 の判定に先立って呼ぶ報告専用の呼び出しを phase 値（draft-id-residue-report）として追加する。入力は Issue 本文ファイルのパス（issueBodyPaths。Standard Case では Root Case 本文のみ）のみとし、repoRoot・branch・prNumber を要求しない。既存 2 つの呼び出しの入力検証の順序と結果、終了コード、報告 JSON の上位キー、step の status 値域は変えない。GitHub I/O と削除・merge・commitなどの副作用を持たない。検出は 4 接頭辞（TS-、AG-、RA-、CR-）の 3 桁の連番 ID のトークン一致（`(?<![A-Za-z0-9_-])(TS|AG|RA|CR)-\d{3}(?![0-9])`）とし、結果はパス・行・マッチ ID・前後の文脈を含む。status は検出件数 0 なら pass、1 件以上なら warn（終了コード 2・要判断）とし、Issue 本文ファイルの指定がない呼び出しと読取不能・不在のパスを含む呼び出しは入力検証で拒否する。CRLF 改行の本文でも検出できるようにする。正規 REQ 行本文の引用形も検出として報告し（抑制しない）、取扱いは親エージェントが QG-2 の記録へ残す。許可リストや免除台帳は作らない。phase の列挙の error 文と USAGE を固定する golden のエントリは record-golden.ts で再記録し、scripts の README の phase 一覧を更新する。install.ps1 の probe は phase acceptance-checks の検証専用経路を使うため影響を受けない。
    verification_refs: ["TS-002", "TS-005"]
    source_items: ["AG-002"]
  - id: RA-003
    concern: Epic 限定の QG-2 独立検証の委譲契約（workflow の手順と委譲接続点）
    responsibility: |
      agentdev-workflow-case-ready の SKILL.md と readiness-and-cleanup の STEP-6 節、agentdev-quality-gates の QG-2 reference の委譲接続点が、Epic の場合に QG-2 の判定に先立って読取専用サブエージェントへ独立検証を委譲する手順を記載する。
    ownership_hints:
      - src/common/skills/agentdev-workflow-case-ready/SKILL.md（検証ゲート STEP-6 の QG-2 判定の箇所）
      - src/common/skills/agentdev-workflow-case-ready/references/readiness-and-cleanup.md（STEP-6 節）
      - src/common/skills/agentdev-quality-gates/references/qg-2-acceptance-criteria-coverage.md（委譲接続点。Issue 本文の作成後である STEP-6 に親エージェントが pass / warn / fail を確定する文言と、Epic 限定の必須委譲・入力 2 点・観点 3 点が整合するように更新する）
    intent: |
      Epic（子 Issue を 1 件以上持つ構成）では委譲を必須とし、Standard Case では委譲しない。委譲の入力は 2 点（削除前の合意済み draft、作成済み Epic・子 Issue 本文の読み戻し結果）、観点は 3 点に限定し、合意内容の原本は削除前の draft に限定する。サブエージェントは候補と根拠のみを返し、QG-2 全観点の判定と最終の pass / fail の確定は親エージェントが行う。委譲を起動できない場合と返却 status が partial の場合は独立検証が完結していないものとして QG-2 を確定せず、完了としない。委譲時最小契約（inputs、side_effect_boundary、output_contract、capture_handoff）と実行主体分類（subagent）は case-ready Design に定めた内容に従う。配布物に REQ-ID や docs/ 参照を書き込まない。
    verification_refs: ["TS-003"]
    source_items: ["AG-003"]
  - id: RA-004
    concern: 新規要件行の設計根拠対応と ADF-COVERS 宣言の整合
    responsibility: |
      Design 保存時の ADF-COVERS 宣言ブロックの更新確認により、case-ready Design に REQ-061-055・REQ-061-056 の design 対応を付与する。実装対応・検証対応は実体ができた段階で sidecar（traceability/agentdev-workflow-case-ready.yaml）へ追加し、REQ-061-056 のうち QG-2 reference が担う委譲契約の実装対応・検証対応は先行の REQ-061-054 と同じく traceability/agentdev-quality-gates.yaml へ追加する。REQ-008-048・REQ-008-049 の design 宣言は新設せず、traceability/policy.yaml は変更しない。
    ownership_hints:
      - docs/designs/commands/case-ready.md（ヘッダの ADF-COVERS 宣言ブロック）
      - traceability/agentdev-workflow-case-ready.yaml（implementation・verification の sidecar）
      - traceability/agentdev-quality-gates.yaml（QG-2 reference の implementation・verification の sidecar。REQ-061-054 の先行形）
      - traceability/policy.yaml（REQ-008-048・REQ-008-049 の design optional 登録は維持）
    intent: |
      既存の ADF-COVERS 宣言と traceability の保証を緩めない。新規要件行の design 対応を Design 保存時に成立させ、case-ready の traceability check で missing-design とならないようにする。REQ-008-048・REQ-008-049 は design optional 登録を維持するため design 宣言を新設しない（optional 登録行への手動 design 宣言は policy 内容の検査に反する）。将来の実装への推測対応は保存しない。
    verification_refs: ["TS-004"]
    source_items: ["AG-005"]
  - id: RA-005
    concern: 配布投影の同期とローカルゲートの通過
    responsibility: |
      src/common の変更を各ホストの投影へ反映し（scripts/self-sync.ps1）、scripts/git-hooks/pre-push と同等の 3 検査を通過させる。
    ownership_hints:
      - scripts/self-sync.ps1
      - scripts/git-hooks/pre-push
    intent: |
      RU-0348 の決定的受け入れ条件 (4) を満たす。投影漏れによるホスト間の不整合を生じさせない。
    verification_refs: ["TS-006"]
    source_items: ["AG-006"]

review_dispositions:
  - id: RD-001
    source_ru: RU-0348
    source_item: RU-0348.目的・背景
    disposition: covered
    reason_code: adopted_in_agreed_items
    reason: |
      RU-0348 の目的と背景（テンプレートと QG-2 の仕様矛盾、on_failure 必須化の形骸化、draft 削除前の投影漏れと作成者自己判定の素通り）は AG-001・AG-002・AG-003 の内容として反映した。
    evidence:
      path: .agentdev/backlog/req-units/RU-0348.md
      section: 背景・問題
      checked_at_commit: null
    related_removed_items: []
  - id: RD-002
    source_ru: RU-0348
    source_item: RU-0348.対象.1
    disposition: covered
    reason_code: covered_by_artifact_actions
    reason: |
      QG-2 の過剰な形式要件の削減とテンプレート整合は ACT-REQ-001、ACT-DESIGN-001・002・003・006 と RA-001 として採用した。Issue テンプレートは既に必須3要素の構成のため変更対象外とした。
    evidence:
      path: docs/requirements/REQ-008.md
      section: REQ-008-048
      checked_at_commit: null
    related_removed_items: []
  - id: RD-003
    source_ru: RU-0348
    source_item: RU-0348.対象.2
    disposition: covered
    reason_code: covered_by_artifact_actions
    reason: |
      未展開の draft 内部 ID を検出する最小の機械チェックは ACT-REQ-002（REQ-061-055）、ACT-DESIGN-005 と RA-002 として採用した。呼び出し形態は CR-003 のとおり報告専用の呼び出しに確定した。
    evidence:
      path: src/common/skills/agentdev-workflow-case-ready/scripts/src/accept_definition_checks.ts
      section: AcceptancePhase 型定義
      checked_at_commit: null
    related_removed_items: []
  - id: RD-004
    source_ru: RU-0348
    source_item: RU-0348.対象.3
    disposition: covered
    reason_code: covered_by_artifact_actions
    reason: |
      Epic の子 Issue 分割時に限定した QG-2 の独立検証は ACT-REQ-002（REQ-061-056）、ACT-DESIGN-004 と RA-003 として採用した。
    evidence:
      path: docs/designs/commands/case-ready.md
      section: QG-2 判定の実行と記録（REQ-061-054）
      checked_at_commit: null
    related_removed_items: []
  - id: RD-005
    source_ru: RU-0348
    source_item: RU-0348.対象外
    disposition: not_applicable
    reason_code: out_of_scope
    reason: |
      RU-0348 の対象外（Standard Case への一律導入、新規ハードエラーチェッカー、新規ゲート・台帳・結果状態、クローズ済み Issue への遡及適用、公開リリース）は本 draft の対象外とし、AG-004 に境界条件として記録した。
    evidence:
      path: .agentdev/backlog/req-units/RU-0348.md
      section: 対象外
      checked_at_commit: null
    related_removed_items: []
  - id: RD-006
    source_ru: RU-0348
    source_item: RU-0348.正規所有者とアンカー
    disposition: covered
    reason_code: covered_with_corrected_anchor
    reason: |
      正規所有者のうち docs/designs/commands/req-define/references/test-strategy-schema.md は存在しないため、CR-001 のとおり実在する所有者（req-define Design の test_strategy フィールドスキーマ節と検証観点節）を更新対象とした。ほかのアンカーは実在を確認した。
    evidence:
      path: docs/designs/commands/req-define.md
      section: draft-data test_strategy フィールドスキーマ
      checked_at_commit: null
    related_removed_items: []
  - id: RD-007
    source_ru: RU-0348
    source_item: RU-0348.要件化の方向
    disposition: covered
    reason_code: adopted_in_agreed_items
    reason: |
      要件化の方向（互換層なしの直接更新、配布物ゼロ汚染、注意書きに頼らない解決）は AG-005 として採用した。
    evidence:
      path: docs/decisions/DEC-067.md
      section: 決定
      checked_at_commit: null
    related_removed_items: []
  - id: RD-008
    source_ru: RU-0348
    source_item: RU-0348.決定的受け入れ条件・依存関係
    disposition: covered
    reason_code: adopted_in_agreed_items
    reason: |
      決定的受け入れ条件 4 点と前提・後続は AG-006 としてそのまま採用し、TS-001 から TS-006 で検証方法を定義した。
    evidence:
      path: scripts/git-hooks/pre-push
      section: null
      checked_at_commit: null
    related_removed_items: []

assembly_evidence:
- target_file: "docs/requirements/REQ-008.md"
  target_content_sha256: "95e9173fce176a737344bb69780db2a8550b7e454c8a491ec8688575e1bbde27"
  check_scope:
    heading: "## 要件"
    start_line: 14
    end_line: 80
  execution_conditions:
    operation: "replace"
    old_text_sha256: "11c7b387e77e208fced928028603a695d086d23ee86124271e95e4e6c639fb77"
    new_text_sha256: "c9d869fab9eebbc54dcf5d22b316b497e72cc166fb9726dcd908a6fce59af0f5"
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
  executed_at: "2026-12-14T14:51:50.011Z"
- target_file: "docs/requirements/REQ-008.md"
  target_content_sha256: "95e9173fce176a737344bb69780db2a8550b7e454c8a491ec8688575e1bbde27"
  check_scope:
    heading: "## 要件"
    start_line: 14
    end_line: 80
  execution_conditions:
    operation: "replace"
    old_text_sha256: "e51a83cfa92d2d2b677f67b3c465862950bb5a6b3e8dc816c66a9dc77f3342c4"
    new_text_sha256: "0251a7b91689ae79db290133cb7338053331438a8b4202888b86503dbced40b3"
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
  executed_at: "2026-12-14T14:51:50.018Z"
- target_file: "docs/requirements/REQ-061.md"
  target_content_sha256: "2a9e0aa0eb32ae752b51a2738bc50177d0c3264d8f8c3d74cffcd64a38f08bbb"
  check_scope:
    heading: "## 要件"
    start_line: 16
    end_line: 74
  execution_conditions:
    operation: "replace"
    old_text_sha256: "917c2ac367c955a697bf63b7e08786ff61dc15df32e8bb6a41fb3ba1d32744c8"
    new_text_sha256: "8310a5699793eea7803a20e66fdfee221405d368e9d89d8302f3e8b612c2c17b"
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
    added: 2
    removed: 0
  executed_at: "2026-12-14T14:51:50.020Z"
- target_file: "docs/designs/commands/req-define.md"
  target_content_sha256: "bf2d35ba37f03e47198ddba2eef66c06a1b813e9399cbb42efed2a33300bc553"
  check_scope:
    heading: "## draft-data test_strategy フィールドスキーマ"
    start_line: 149
    end_line: 174
  execution_conditions:
    operation: "replace"
    old_text_sha256: "6bb617fc9488b5ec247ba5a9e3b4d79e70b533112b5836ea0d64c9f02e646281"
    new_text_sha256: "5f9df5152ba6fefd3e09d7ce02a1611ea97f9f27ae078dbb1ed829802bf4c427"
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
  executed_at: "2026-12-14T14:51:50.023Z"
- target_file: "docs/designs/commands/req-define.md"
  target_content_sha256: "bf2d35ba37f03e47198ddba2eef66c06a1b813e9399cbb42efed2a33300bc553"
  check_scope:
    heading: "## draft-data test_strategy フィールドスキーマ"
    start_line: 149
    end_line: 174
  execution_conditions:
    operation: "replace"
    old_text_sha256: "83d1415cecab89d8f852d72c18f45c9bf7ea0a1cc2aa839cf7d3f980ba7d3df3"
    new_text_sha256: "ff415d4e0f3eea53d5dddbf7ba724a4ccbed7590feb0c5d86066a9132b38ff5a"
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
    changed_lines_count: 4
    added: 4
    removed: 4
  executed_at: "2026-12-14T14:51:50.026Z"
- target_file: "docs/designs/commands/req-define.md"
  target_content_sha256: "bf2d35ba37f03e47198ddba2eef66c06a1b813e9399cbb42efed2a33300bc553"
  check_scope:
    heading: "## draft-data test_strategy フィールドスキーマ"
    start_line: 149
    end_line: 174
  execution_conditions:
    operation: "replace"
    old_text_sha256: "b3cbb9f62c5d12fe6f1fb5feca370d6da0a8520f580f7a2548082997f8ec1383"
    new_text_sha256: "baf965f3fad163c7679094edf1560a54ed703ced2c975bb43563d9d97a914895"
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
    added: 5
    removed: 5
  executed_at: "2026-12-14T14:51:50.029Z"
- target_file: "docs/designs/commands/req-define.md"
  target_content_sha256: "bf2d35ba37f03e47198ddba2eef66c06a1b813e9399cbb42efed2a33300bc553"
  check_scope:
    heading: "## 検証観点"
    start_line: 230
    end_line: 237
  execution_conditions:
    operation: "replace"
    old_text_sha256: "83cd6ad0eeea10878b554be3ce2998174f799f47d0bab28130ba53623c75a880"
    new_text_sha256: "e9d05aecd5b14606838ffa8dcc08c84df26579a961212a25a20b6d7d7ddc33d3"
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
  executed_at: "2026-12-14T14:51:50.033Z"
- target_file: "docs/designs/skills/agentdev-quality-gates.md"
  target_content_sha256: "f61ab9f274d6ae21a766058a3da96d620673e2011c29bfa8e6b52e2a54ae66fd"
  check_scope:
    heading: "### 検証項目"
    start_line: 51
    end_line: 59
  execution_conditions:
    operation: "replace"
    old_text_sha256: "4c2e6eb694c76de75750559f6bcdadc565efeea837e5c925d83c721fbee6740f"
    new_text_sha256: "5c79ee3174d33a1ce5034552a32c833474a0044e9ef769b9adac7b100260a24f"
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
    added: 2
    removed: 2
  executed_at: "2026-12-14T14:51:50.037Z"
- target_file: "docs/designs/commands/case-ready.md"
  target_content_sha256: "ab9edb45430329f1cef2a4ebfcc211659a2268f1cd08aac86ee097dd679b99d3"
  check_scope:
    heading: "## QG-2 判定の実行と記録（REQ-061-054）"
    start_line: 100
    end_line: 108
  execution_conditions:
    operation: "replace"
    old_text_sha256: "ff20b54d23e078fa007691f86a19c92c2b7011126b117efeaa26393546ac8131"
    new_text_sha256: "54c0337f60335c521aeb613e1ca3d906b5db2085fee1625db052e28e752f30af"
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
    added: 2
    removed: 0
  executed_at: "2026-12-14T14:51:50.038Z"
- target_file: "docs/designs/commands/case-ready.md"
  target_content_sha256: "ab9edb45430329f1cef2a4ebfcc211659a2268f1cd08aac86ee097dd679b99d3"
  check_scope:
    heading: "## 機械工程の script 呼び出し契約（RU-0162）"
    start_line: 91
    end_line: 99
  execution_conditions:
    operation: "replace"
    old_text_sha256: "f005933b4731db0543dbaec2a495f1c643086ba62056527b2816672c21784129"
    new_text_sha256: "7b66e0795986365cbdfbe2977befcbd132ca2fde8bf00bcc7d561f1bf243cb48"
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
    removed: 0
  executed_at: "2026-12-14T14:51:50.039Z"
- target_file: "docs/designs/commands/case-run.md"
  target_content_sha256: "f41d2280d12e87201c7e1084515ad3951051e1e27ca9fbdd97c15358c275ace8"
  check_scope:
    heading: "## 委譲契約"
    start_line: 36
    end_line: 45
  execution_conditions:
    operation: "replace"
    old_text_sha256: "52fb8f19bb07247e06ce9b6f966d89b4fd9d7bc35be1dcc6815eab08747fa2a7"
    new_text_sha256: "526373f746b5b84ecda813fae4a93e62c6f95b1c25584f98bc835b96074dadf4"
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
  executed_at: "2026-12-14T14:51:50.042Z"

case_open_hints:
  epic_needed: false
  decomposition: |
    OU-001（REQ-008 の更新と on_failure 必須規定の廃止に伴う Design 更新）と OU-002（REQ-061 の追記と未展開 ID 検出・Epic 限定の QG-2 独立検証に伴う Design 更新）に必須依存はない（いずれも depends_on が空）。各 OU は単独根のため Epic 化の対象にならず、それぞれ Standard flow として実行される。draft 全体では複数 REQ にまたぎ影響ファイル数が 10 ファイルを超えるため scale を large と判定した（昇格理由）。両 OU は agentdev-workflow-case-ready の SKILL.md と agentdev-quality-gates の QG-2 reference を共有するが編集箇所は異なり、依存ヒントを Wave 分離の判断材料にしない（統合時の競合調整は case-run が担う）。Issue 階層は case-open / case-ready が決定する。
  wave_hints: []
draft-meta:
  spec-candidates: []
  split-forecast:
    target: "draft"
    metrics:
      requirement_lines: 4
      concern_classifications: 3
      artifact_types: 5
    signals:
      concern_mixing: "QG-2・test strategy の形式要件の削減（対象1）、受入検査 script による未展開 ID の機械検出（対象2）、Epic 限定の QG-2 独立検証（対象3）の混在。いずれも Issue 作成時の受入条件・実行契約の品質という単一の目的に属し、対象 REQ ごとに既存の正規所有者（REQ-008、REQ-061）へ配置し、実行単位は必須依存のない 2 OU に分離している"
      artifact_type_mixing: "REQ 文書、Design 文書、配布 skill（SKILL.md・references）、配布 template、script（本体・tests・golden）の混在。REQ と Design は artifact_actions、残りは realization_actions として役割ごとに分離されている"
    assessment: "関心と成果物種別の混在は検出されるが、3 対象は RU-0348 で利用者が承認した一連の変更であり、意味境界は明確で各対象は独立した operation_unit として実行単位を分離済みである。既存 REQ の UPDATE・APPEND として正規所有者へ配置するため、draft を SPLIT しないと QG-1・traceability が成立しない状態はない。SPLIT 候補とは評価しない"
    proposal: "SPLIT 要否のユーザー提示は不要。必須依存のない 2 実行単位（それぞれ Standard flow）への分離を case_open_hints に記録する"
```

# summary

## 合意内容（人間可読補足）

- 対象1（on_failure 必須化の廃止）: REQ-008-048・REQ-008-049 を更新し、Design は req-define Design の test_strategy フィールドスキーマ節と検証観点節、agentdev-quality-gates Design の QG-2 検証項目、case-run Design の委譲契約を更新する。配布スキルと req-draft.md の文言は実装工程で直接修正する（RA-001）。
- 対象2（未展開 draft 内部 ID の検出）: REQ-061-055 を追記し、case-ready Design の script 呼び出し契約節に QG-2 の判定に先立つ報告専用の呼び出し（phase 値を 1 つ追加。Standard Case を含む）を定義する（RA-002）。
- 対象3（Epic 限定の QG-2 独立検証）: REQ-061-056 を追記し、case-ready Design の QG-2 判定節に実行主体と委譲時最小契約を定義する（RA-003）。

## Decision 判断

- 判断結果: 新規 Decision は不要（Decision 向けの artifact_action はなし）。
- 適用基準: Decision 禁止ゲート（仕様変更のみで技術的決定がないもの、workflow 定義・状態遷移の記述、運用ルールの変更、入出力形式の変更）と作業手段Decision拒否ゲート。DEC-067 の決定（既存統制の変更は Case・Issue・PR・Git 履歴で確認し恒久台帳を作らない、利用箇所を直接修正する）、DEC-080 の決定（注意書きだけを対策にしない）、DEC-001 決定4 の新規 hard control の 7 条件（検出は warn のため該当しない）。
- 根拠事実: on_failure 必須化の廃止は REQ-008-048・049 と Design・配布スキルの規定変更（DEC-067 に基づく既存統制の変更）、未展開 ID の検出は受入検査 script の入出力形式と作業手段の変更、Epic 限定の QG-2 独立検証は workflow と運用ルールの変更であり、いずれも REQ 更新と Design 更新として扱える。既存 Decision（DEC-067・DEC-080）と矛盾しない。
- DEC-067 決定2 の記録事項: 目的は Issue 作成時の受入条件・実行契約の品質を、過剰統制を増やさず必要最低限の仕組みで底上げすること。仮説は、on_failure の全項目必須化が形骸化した形式違反を生み、作成者自身の自己判定による QG-2 の素通りと併せて契約訂正の再発要因になっていること（矛盾削除・最小の機械チェック・Epic 限定の独立チェックにより減る）。対象範囲は REQ-008-048・049、REQ-061-055・056、関連 Design、配布スキル・テンプレート、受入検査 script。維持条件は、不合格を未達とする既定契約と QG-2・QG-4 による全項目処理の確認、既存の終了コード・報告 JSON の上位キー・step の status 値域・結果状態、Standard Case における親エージェントによる直接判定。問題発生時の処置は、Git 履歴から変更前の規定を復元し、既存の仮説に基づく既存統制変更原則の手続で再評価すること。

## 変更誘発境界リスク分析（5観点）

| 観点 | 確認結果 | case-specific risk と投影先 |
|---|---|---|
| dependency boundary | 変更あり。受入検査 script の phase 構成は workflow（SKILL.md・readiness-and-cleanup）と golden characterization から参照される | phase の列挙の error 文と USAGE を固定する golden エントリの不一致、呼び出し側の入力形式の不一致（TS-002、TS-006） |
| client/server boundary | 変更あり。Issue 本文を agentdev_gh の読み戻し結果からファイル経由で script へ渡す（GitHub I/O の境界は維持） | 改行コード差異（CRLF）による検出漏れ、読取不能・不在ファイルの扱い、正規 REQ 行本文の引用への恒常的な warn（TS-002） |
| execution boundary | 変更あり。Epic で QG-2 判定に先立つ読取専用サブエージェントへの委譲が必須化され、STEP-6 に報告専用の呼び出しが追加される | 委譲先の入力不足（draft 不在）と委譲起動不能、委譲が QG-2 の縮小と誤読されること（TS-003） |
| build/runtime boundary | 変更なし。検証構成・実行時パッケージ構成の変更はない（script への論理追加は同一 package 内） | 対象リスクなし（typecheck は TS-002 で確認） |
| environment propagation boundary | 変更あり。src/common の SKILL.md・references・templates の変更が各ホストの投影へ同期される | 投影漏れによるホスト間の不整合（TS-006） |

構成変更とタスク依存（dependsOn）の組合せは含まない（確認済み）。

## 重要変更の事前通知の記録

- 通知の先行: 本ドラフトの保存処理に先行して、同じ応答内で利用者への実行出力へ通知した。
- 変更する理由: RU-0348 で利用者が承認した 3 対象（QG-2 の過剰な形式要件の削減とテンプレート整合、未展開の draft 内部 ID を検出する最小の機械チェック、Epic の子 Issue 分割時に限定した QG-2 の独立検証）。
- 何をどう変えるか: REQ-008-048・REQ-008-049 の更新（on_failure を任意要素化）、REQ-061-055・REQ-061-056 の追記、Design 6 セクションの更新（req-define Design の 2 節、agentdev-quality-gates Design の QG-2 検証項目、case-ready Design の 2 節、case-run Design の委譲契約）。
- 想定される影響: QG-1 の 3 要素検査は on_failure の欠落を fail としなくなる。QG-2 の観点8(b) は on_failure を任意として読む。case-ready では QG-2 判定に先立つ報告専用の呼び出しが 1 回増え（Standard Case を含む）、Epic では読取専用サブエージェントへの委譲が必須になる（合意済み draft を取得できない場合、委譲を起動できない場合、返却 status が partial の場合は QG-2 を確定せず停止する）。実装工程では golden characterization の対象エントリの再記録と scripts の README の phase 一覧の更新を伴う。
- 確定している事項: 上記の REQ と Design の内容、新規 Decision なし、検出時は warn で親エージェントが確定、新規の品質ゲート・終了コード・報告 JSON の上位キー・step の status 値域・結果状態の追加なし、報告専用の呼び出しの phase 値（draft-id-residue-report）、traceability/policy.yaml は変更しない、install.ps1 の probe への影響なし。
- 未確認の事項（後続工程の判断に委ねるもの）: Issue 階層と実行構成（case-open・case-ready の判断）。
