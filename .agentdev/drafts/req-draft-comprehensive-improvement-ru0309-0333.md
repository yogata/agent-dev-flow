---
draft_type: req_draft
topic_slug: comprehensive-improvement-ru0309-0333
status: draft
created_at: "2026-11-29T04:10:00+09:00"
source_rus:
  - RU-0309
  - RU-0310
  - RU-0311
  - RU-0312
  - RU-0313
  - RU-0314
  - RU-0315
  - RU-0316
  - RU-0317
  - RU-0318
  - RU-0319
  - RU-0320
  - RU-0321
  - RU-0322
  - RU-0323
  - RU-0324
  - RU-0325
  - RU-0326
  - RU-0327
  - RU-0328
  - RU-0329
  - RU-0330
  - RU-0331
  - RU-0332
  - RU-0333
---

# draft-data

```yaml
work_type: feature
scale: large
summary: >
  RU-0309〜RU-0333（全25件）の承認済み全体改善・構造簡素化を一気通貫で実施するための統合要件ドラフト。
  現在有効な機能・情報・承認境界・検証能力を保全した上で、4エージェント共通スキル配置（.agents/skills/）とGit導入への一本化、
  専用ZIP廃止と配布境界検査の統一、公開9 Workflow Skillへの業務契約集約、共通構造解析・非再利用採番・局所編集、
  採用規約・工程駆動・変更駆動（Git/Local/GitHub/並列/復旧/終了判定）の安全性是正、開発用整合性検査・トレーサビリティ・textlint・
  計測・認証補助・現行文書移行を段階的（W1〜W7）に実現し、W8でAC-01〜AC-12および全試験を照合する。
  なお、ユーザー合意によりSenpi実機テストは対象外、Codex実機テストは別Tracking Issueへ記録して保留、
  Antigravity実機テストは規約適合境界に基づき契約・構造確認までとする。

auto_gate:
  auto_ready: true
  unresolved_questions: []
  unresolved_conflicts: []
  out_of_repo_operations: []
  stop_reasons: []

agreed_items:
  - id: AG-001
    content: >
      [RU-0309] Git導入・共通スキル配置とエージェント選択（W2 / AC-02, AC-03, AC-04）:
      全4エージェント（OpenCode・Senpi・Codex・Antigravity）のプロジェクト内スキル配置を `.agents/skills/` へ統一し、Git clone済みADFからの導入・更新に一本化する。
      4エージェント15通りの空でない選択、選択記録の正本維持、固有資産の所有権保護、check/dry-run/applyの一致、worktree利用、自己適用（self-sync整合）を維持し、旧ホスト別複製配置と不要な通常互換を除去する。
  - id: AG-002
    content: >
      [RU-0310] 配布境界と信頼済み候補検査・専用ZIP廃止（W1, W2, W6 / AC-02, AC-04, AC-10）:
      専用ZIPの生成・公開・導入依存を廃止し、通常側と信頼済み候補側（trusted-distribution-gate）の配布境界判定条件（長行・ADF-COVERS・blob URL・除外後0件拒否・tests/Local名による非免除）と実配布集合照合を統一する。
      GitHub Release草稿/承認/公開/読戻し、保護パス変更承認、OpenCode非選択時の汎用必須検査起動を維持する。
  - id: AG-003
    content: >
      [RU-0311] 公開Workflow Skillへの業務契約集約（W2 / AC-03, AC-04, AC-06, AC-08）:
      公開9操作の業務契約を9つの公開Workflow Skill（`agentdev-workflow-*`）へ集約して直接起動を許容し、OpenCode Commandは薄い起動・引数受渡しに限定する。
      テンプレート（req-draft.mdのYAML構文・adr残存等）の不整合を是正し、250行上限・description予算・承認境界・停止/再開契約を維持する。
  - id: AG-004
    content: >
      [RU-0312] 外部スキルの宣言・取得と資産保護（W2 / AC-02, AC-04）:
      `third-party/skills.yaml` の宣言妥当性・所有判定をCLI・Custom Tool・導入検査で統一し、空配列は正常0件、不正宣言/URL/パス脱出は拒否、取得直前の所有確認で管理外資産を保持する。dry-run無副作用と外部スキル非同梱を維持する。
  - id: AG-005
    content: >
      [RU-0313] 局所的な文書変更と検査証拠の保全（W3 / AC-05, AC-06）:
      `search-target-area.ts` と `assemble-draft-section.ts` の見出し/節走査を共通化し、コード囲み・HTMLコメント内擬似見出しを除外、対象外原文とCRLFを保全する。
      `evidence-match.ts` の証拠ハッシュに旧文/新文/対象版/位置/期待件数/検査結果を含め、欠落や `all_ok: false` 時の誤再利用を防止する。
  - id: AG-006
    content: >
      [RU-0314] 文書構造・引用・索引の正確な認識（W3, W6 / AC-05, AC-10）:
      実定義とコード例・コメント・説明欄ID・4桁旧番号帯を区別し、同一変更後状態での引用実在性検査（IR-067等）と人手領域を壊さない冪等な索引生成・検査を全正規入口で共有する。引用誤り（document-type-responsibilities.md等）を是正する。
  - id: AG-007
    content: >
      [RU-0315] 識別子の再利用防止と正確な採番（W3 / AC-05, AC-09）:
      Git履歴＋現行実定義＋共有採番直列化により廃止・削除後ID（REQ/DEC）の非再利用と任意桁数比較を保証する。shallow clone等の履歴不足時は推測発行せず停止する。3桁親REQ番号の不当なpad4再構成を是正する。
  - id: AG-008
    content: >
      [RU-0316] 採用規約・設計根拠・工程別正式確定（W4 / AC-06, AC-10）:
      規約解決（adopted-conventions と artifact-semantics）を単一の有効規約解決へ統一し、循環・不正日付・パス脱出を拒否する。構造確認のみで `confirmed`/`finalized: true` とする判定を是正し、Workflowの意味判断と機械事実提供を分離する。
  - id: AG-009
    content: >
      [RU-0317] 関心対象の自律的再編と重要判断の管理（W4, W7 / AC-05, AC-06, AC-11）:
      固定件数・点数閾値による機械的分割判定（SPLIT予兆点数等）を廃し、担当エージェントの自律的意味評価へ移行する。明示承認後のDecision直接改訂を許容し、部分置換の残存・無効条項（DEC-066のpre-commit規定等）を整理する。
  - id: AG-010
    content: >
      [RU-0318] 工程遷移の対象識別・一度だけの保存・再開（W4 / AC-06）:
      工程遷移記録（`agentdev-workflow-phase-transition` / `identity.ts`）に `target_version`・対象取組・遷移元先・冪等キーを必須化し、別版混入と同時保存競合による上書き消失を防止する。複数前置からの統合・再開を維持する。
  - id: AG-011
    content: >
      [RU-0319] 外部検討結果の受領・採否・反映の再実行安全性（W4 / AC-06）:
      `agentdev-phase-theme-collaboration` の受領・採用判断・反映済みを分離し、ダイジェスト/trim重複誤認・異本文一括採用・分割後継テーマの縮退を是正して未反映部分のみの安全な再実行を可能にする。
  - id: AG-012
    content: >
      [RU-0320] 工程間の改訂影響・持出し・反映確認（W4 / AC-05, AC-06, AC-09）:
      `relied_diff.ts` 等の改訂影響抽出・持出し確認において、上流依拠版・中間戻し・日本語/空白パス（8進エスケープ解除）・比較不能を正確に扱い、空根拠・別版証拠・見出しのみの完了判定を排除する。
  - id: AG-013
    content: >
      [RU-0321] DefinitionのGit操作における変更範囲の保護（W1, W5 / AC-07, AC-08）:
      `prepare_definition_pr.ts`・`accept_definition_checks.ts`・`req-define` 保存時commitにおいて、許可対象パス集合のみをstage/commitし、事前stage済み無関係ファイル混入、末尾名一致誤認、早期RU/draft消費を防止する。
  - id: AG-014
    content: >
      [RU-0322] Local Issueの採番・保存・読み戻しの安全性（W1, W5 / AC-07, AC-08）:
      Local Issue（`local-schema-loader.ts`・`runner-local.ts`）の4桁（9999）上限と5桁あふれ・破損ファイルの誤受理を防止し、件名更新時の `comment_seq` 引き継ぎ、削除後番号非再利用、role別構造・許可遷移の書込み前検証と実ファイル読戻しを徹底する。
  - id: AG-015
    content: >
      [RU-0323] GitHub共通操作と実対象・読み戻しの整合（W1, W5 / AC-07, AC-08, AC-12）:
      `agentdev_gh` 共通engine/runner/adapterの全書込み・読取操作で対象/本文/状態/日時/merge実コミット/Release状態の読戻し照合と結果不明時の重複防止を徹底する。プラグイン一時不能時の暗黙gh切替禁止・不正config拒否・末尾改行/長文保全を是正する。
  - id: AG-016
    content: >
      [RU-0324] 変更駆動の定義受入・検証義務・終了判定（W1, W5 / AC-06, AC-07, AC-10）:
      `case-revise`→`case-ready` の設計修正PR循環待ちを解消し、`final-acceptance.ts`・`close_mechanical_steps.ts` で自己申告 `required:false`・不正JSON・部分実施・exitCode無視・古い証拠流用による誤合格を排除する。`#4224` の既存試験4件を現行契約に照らし是正する。
  - id: AG-017
    content: >
      [RU-0325] 変更駆動の委譲・並列・復旧・全体終了（W5 / AC-07, AC-08, AC-12）:
      `case-auto`/`case-run`/`case-close`/`backlog-auto` で通知やcleanのみによる完了判定を排除し実Git/Issue/PR/Local状態から再開点を決定する。兄弟worktreeの未commit含む実変更交差検出、上限5本・10秒間隔・準備先行・正式優先・Epic全子依存成立・資源回収読戻しを整合させる。
  - id: AG-018
    content: >
      [RU-0326] 開発用整合性検査と検証実行の簡素化（W1, W6 / AC-03, AC-04, AC-05, AC-10, AC-12）:
      開発専用検査（`repo-agentdev-integrity`）を単一入口へ集約し、`.opencode` 複製と `SCAN_ROOTS` 不足・旧IR-072参照・重複CLIを除去する。`#4237`（Codex単独導入で終了時必須検査が起動できない問題）を是正し、薄い `pre-push` と `REQ-114-018` 全試験を維持する。
  - id: AG-019
    content: >
      [RU-0327] トレーサビリティの実責務・検証対応・任意指定の再編（W6 / AC-05, AC-06, AC-10, AC-11）:
      `traceability_review.jsonl` の評価対象（旧任意指定737件/1,627登録、未登録754行、import自動導出129関係、旧1,110関係）を再評価・整理し、importのみでの検証確定と限定Case免除を廃止し、成果物×役割×要求の一意対応と双方向追跡を維持する。
  - id: AG-020
    content: >
      [RU-0328] 任意文章検査と編集解釈の実効性（W6 / AC-04, AC-10, AC-11）:
      `agentdev-textlint-guard` の保存前guardと最終検査（`gate.ts`）の対象・本文・設定・判定を一致させ、同mtime/size変更・準備失敗の誤合格を防止する。Senpi `interpretSenpiEditOperation` の致命的バグとtextlintへの不要依存を切り離す。
  - id: AG-021
    content: >
      [RU-0329] 学び・知識・対論型レビューの意味評価（W4, W7 / AC-03, AC-06, AC-10, AC-11）:
      学び/intakeの固定8軸・5段階採点・観測数要件・旧5→13変換を廃し単一重要観測も意味評価する。対論型レビュー（`agentdev-adversarial-review`）契約を共通Skillへ集約し、7呼出元の発動条件・独立初期判断・争点反証・停止伝播を維持する。
  - id: AG-022
    content: >
      [RU-0330] 実行履歴の読み取り専用計測と比較の妥当性（W7 / AC-10, AC-11）:
      `scripts/self/observability/collect-opencode-metrics.ts` の6指標算出（tool part比率分母を全assistant数へ是正、初回欠測時の後続置換・NaN出力禁止、上限除外・近似・母集団明示）を修正し、同一条件比較を可能にする。
  - id: AG-023
    content: >
      [RU-0331] 自己開発用認証補助の必要性と値保全（W7 / AC-04, AC-10, AC-11）:
      `scripts/self/supervisor-bridge/` の現行必要性を評価し、維持する場合は末尾改行・等号・内部変数名衝突・既存値保護・列挙失敗停止を実shim経路で是正する（不要判定時は正規要件改訂後に削除）。一般配布除外と実秘密非出力を維持する。
  - id: AG-024
    content: >
      [RU-0332] 現行文書の再編・管理情報の意味保存移行（W4, W7 / AC-01, AC-09, AC-11）:
      過去有限作業REQ・無効条項・旧互換・部分置換済みDecisionを整理し、現在有効な要求・根拠・Baseline V2・未処理情報を保全する。旧管理文書・旧Localコメント形式は明示 `/agentdev/migrate` でのみ推論移行＋決定的検証し、通常処理の旧互換を廃止する。全対象資産で指定禁止語（U+6B63+U+672C）0件を達成する。
  - id: AG-025
    content: >
      [RU-0333] 全体改善の対象照合と横断受入（W0, W8 / AC-01〜AC-12）:
      一式全体の横断条件として、W1〜W7の成果とAC-01〜AC-12の成立を固定対象版で照合する。Codex実機検証は別Tracking Issueへ分離記録し、Antigravityは契約・構造確認まで（実機保留・#4236整合）、Senpi実機は対象外とした上で、OpenCode・Local・ADF自身を含む全試験（REQ-114-018）を実行・確認し、製品に残る未達と今回承認範囲の完了を区別して報告する。

artifact_actions: []

conflict_resolutions:
  - id: CR-001
    conflict: "RU-0333の検証環境条件（AC-13）でCodex/Senpiの実機確認が挙げられているが、本環境にはcodex/senpi CLIが未導入。"
    resolution: "ユーザー合意によりSenpiテストは対象外、Codex実機テストは別Tracking Issueへ起票して後続実施とし、本環境では構造・契約テストとOpenCode・Bun・Git・GitHubの検証を実施する。"
  - id: CR-002
    conflict: "RU-0309〜RU-0333の25件を一括処理する際、単一巨大PRにしない計画方針と単一req-define/case-auto契約の整合。"
    resolution: "単一req-draft内で24個のoperation_units（OU-001〜OU-024）へ分解し、case-readyで実行群W1〜W7および必須依存に基づくEpic/Wave・子Issue構造へ展開して段階的に実装・統合する。"

operation_units:
  # W1 優先安全是正・基盤是正
  - ou_id: OU-001
    source_ru: RU-0321
    target_req: REQ-008
    target_design: docs/designs/commands/case-open.md
    operation: update
    scale: standard
    depends_on: []
    recommended_order: 1
    issue_policy: single
    result: {}
  - ou_id: OU-002
    source_ru: RU-0322
    target_req: REQ-009
    target_design: docs/designs/local/local-case-file.md
    operation: update
    scale: standard
    depends_on: []
    recommended_order: 2
    issue_policy: single
    result: {}
  - ou_id: OU-003
    source_ru: RU-0323
    target_req: REQ-011
    target_design: docs/designs/foundations/multi-host-canonical-model.md
    operation: update
    scale: standard
    depends_on: []
    recommended_order: 3
    issue_policy: single
    result: {}
  - ou_id: OU-004
    source_ru: RU-0324
    target_req: REQ-032
    target_design: docs/designs/commands/case-close.md
    operation: update
    scale: standard
    depends_on: []
    recommended_order: 4
    issue_policy: single
    result: {}
  - ou_id: OU-005
    source_ru: RU-0326
    target_req: REQ-010
    target_design: docs/designs/integrity/integrity-contracts.md
    operation: update
    scale: standard
    depends_on: []
    recommended_order: 5
    issue_policy: single
    result: {}

  # W2 共通配置・配布・公開入口・外部スキル
  - ou_id: OU-006
    source_ru: RU-0309
    target_req: REQ-099
    target_design: docs/designs/foundations/multi-host-canonical-model.md
    operation: update
    scale: large
    depends_on: [OU-005]
    recommended_order: 6
    issue_policy: single
    result: {}
  - ou_id: OU-007
    source_ru: RU-0310
    target_req: REQ-002
    target_design: docs/designs/integrity/distribution-boundary.md
    operation: update
    scale: standard
    depends_on: [OU-005]
    recommended_order: 7
    issue_policy: single
    result: {}
  - ou_id: OU-008
    source_ru: RU-0311
    target_req: REQ-005
    target_design: docs/designs/workflows/workflow-skill-model.md
    operation: update
    scale: standard
    depends_on: [OU-006]
    recommended_order: 8
    issue_policy: single
    result: {}
  - ou_id: OU-009
    source_ru: RU-0312
    target_req: REQ-097
    target_design: docs/designs/local/third-party-skill-management.md
    operation: update
    scale: standard
    depends_on: [OU-006]
    recommended_order: 9
    issue_policy: single
    result: {}

  # W3 共通構造解析・局所編集・採番
  - ou_id: OU-010
    source_ru: RU-0314
    target_req: REQ-001
    target_design: docs/designs/foundations/document-model.md
    operation: update
    scale: standard
    depends_on: []
    recommended_order: 10
    issue_policy: single
    result: {}
  - ou_id: OU-011
    source_ru: RU-0313
    target_req: REQ-004
    target_design: docs/designs/commands/req-define.md
    operation: update
    scale: standard
    depends_on: [OU-010]
    recommended_order: 11
    issue_policy: single
    result: {}
  - ou_id: OU-012
    source_ru: RU-0315
    target_req: REQ-001
    target_design: docs/designs/foundations/numbering-policy.md
    operation: update
    scale: standard
    depends_on: [OU-010]
    recommended_order: 12
    issue_policy: single
    result: {}

  # W4 採用規約・工程駆動・意味評価
  - ou_id: OU-013
    source_ru: RU-0316
    target_req: REQ-105
    target_design: docs/designs/foundations/adopted-conventions.md
    operation: update
    scale: standard
    depends_on: [OU-008, OU-010]
    recommended_order: 13
    issue_policy: single
    result: {}
  - ou_id: OU-014
    source_ru: RU-0317
    target_req: REQ-096
    target_design: docs/designs/foundations/decision-lifecycle.md
    operation: update
    scale: standard
    depends_on: [OU-012, OU-013]
    recommended_order: 14
    issue_policy: single
    result: {}
  - ou_id: OU-015
    source_ru: RU-0318
    target_req: REQ-111
    target_design: docs/designs/workflows/phase-transition-and-coexistence-model.md
    operation: update
    scale: standard
    depends_on: [OU-008]
    recommended_order: 15
    issue_policy: single
    result: {}
  - ou_id: OU-016
    source_ru: RU-0319
    target_req: REQ-110
    target_design: docs/designs/workflows/phase-driven-collaboration-model.md
    operation: update
    scale: standard
    depends_on: [OU-008]
    recommended_order: 16
    issue_policy: single
    result: {}
  - ou_id: OU-017
    source_ru: RU-0320
    target_req: REQ-106
    target_design: docs/designs/workflows/phase-driven-collaboration-model.md
    operation: update
    scale: standard
    depends_on: [OU-010, OU-013, OU-015, OU-016]
    recommended_order: 17
    issue_policy: single
    result: {}

  # W5 変更駆動・並列・復旧・全体終了
  - ou_id: OU-018
    source_ru: RU-0325
    target_req: REQ-034
    target_design: docs/designs/commands/case-auto.md
    operation: update
    scale: standard
    depends_on: [OU-001, OU-002, OU-003, OU-004]
    recommended_order: 18
    issue_policy: single
    result: {}

  # W6 トレーサビリティ・任意文章検査
  - ou_id: OU-019
    source_ru: RU-0327
    target_req: REQ-012
    target_design: docs/designs/foundations/traceability-model.md
    operation: update
    scale: standard
    depends_on: [OU-010, OU-013]
    recommended_order: 19
    issue_policy: single
    result: {}
  - ou_id: OU-020
    source_ru: RU-0328
    target_req: REQ-053
    target_design: docs/designs/skills/agentdev-textlint-guard.md
    operation: update
    scale: standard
    depends_on: [OU-006, OU-007, OU-008, OU-010]
    recommended_order: 20
    issue_policy: single
    result: {}

  # W7 学び・対論・計測・認証補助・現行文書移行
  - ou_id: OU-021
    source_ru: RU-0329
    target_req: REQ-014
    target_design: docs/designs/skills/agentdev-adversarial-review.md
    operation: update
    scale: standard
    depends_on: [OU-008, OU-014]
    recommended_order: 21
    issue_policy: single
    result: {}
  - ou_id: OU-022
    source_ru: RU-0330
    target_req: REQ-048
    target_design: docs/designs/foundations/operating-model.md
    operation: update
    scale: standard
    depends_on: []
    recommended_order: 22
    issue_policy: single
    result: {}
  - ou_id: OU-023
    source_ru: RU-0331
    target_req: REQ-091
    target_design: docs/guides/supervisor-credential-bridge.md
    operation: update
    scale: standard
    depends_on: [OU-007]
    recommended_order: 23
    issue_policy: single
    result: {}
  - ou_id: OU-024
    source_ru: RU-0332
    target_req: REQ-118
    target_design: docs/designs/skills/agentdev-workflow-migrate.md
    operation: update
    scale: standard
    depends_on: [OU-002, OU-006, OU-007, OU-014, OU-019, OU-021]
    recommended_order: 24
    issue_policy: single
    result: {}

test_strategy:
  - id: TS-001
    target_item: AG-001
    verification: "隔離Git導入先で全15選択・空選択拒否・Gitなし拒否・check/dry-run/apply一致・管理外資産保護・worktree利用・self-syncをPowerShell/Bunテストで実行する。"
    pass_criteria: "全15選択が独立期待集合と一致し、管理外資産が非変更で、OpenCode実機・Antigravity契約確認が成立する。"
    on_failure: "fix-and-reverify: install.ps1/self-sync.ps1または共通配置ロジックを修正して再検証する。"
  - id: TS-002
    target_item: AG-002
    verification: "trusted-distribution-gateと通常配布境界検査の比較テスト、長行/ADF-COVERS/blob URL/0件検査テスト、archive除去後のテストを実行する。"
    pass_criteria: "専用ZIP依存がなく、通常・候補検査の判定が一致し、異常入力・保護変更承認がfail-closedで動作する。"
    on_failure: "fix-and-reverify: 配布境界検査または除外設定を修正して再検証する。"
  - id: TS-003
    target_item: AG-003
    verification: "9公開Workflow Skillの構造・250行上限・description予算・テンプレートYAML/Markdown構文テストを実行する。"
    pass_criteria: "9 Skillが唯一の業務契約所有元となり、OpenCode Commandが薄い起動定義で、全テンプレートが構文・契約検査を通過する。"
    on_failure: "fix-and-reverify: Skill/Command/Templateを修正して再検証する。"
  - id: TS-004
    target_item: AG-004
    verification: "third-partyスキル宣言検証・dry-run・取得直前所有確認の単体テストを実行する。"
    pass_criteria: "空配列正常0件、不正宣言・URL・パス脱出拒否、管理外SKILL.md非破壊が成立する。"
    on_failure: "fix-and-reverify: third-party取得・検証モジュールを修正して再検証する。"
  - id: TS-005
    target_item: AG-005
    verification: "assemble-draft-section.ts、search-target-area.ts、evidence-match.tsの単体テスト（コード囲み・CRLF・空content・失敗証拠非再利用）を実行する。"
    pass_criteria: "擬似見出しが除外され、対象外CRLFが保持され、不一致または失敗証拠がreusable:falseとなる。"
    on_failure: "fix-and-reverify: 組立・照合スクリプトを修正して再検証する。"
  - id: TS-006
    target_item: AG-006
    verification: "ir-067、check-req-row-existence、check-entry-existence、check_autogen_freshnessのテストを実行する。"
    pass_criteria: "偽定義・部分一致誤検出が0件となり、冪等な索引再生成と引用実在性検査が成立する。"
    on_failure: "fix-and-reverify: 構造解析・索引チェッカーを修正して再検証する。"
  - id: TS-007
    target_item: AG-007
    verification: "REQ/DEC採番スクリプトの削除済みID非再利用、任意桁数比較、shallow clone停止テストを実行する。"
    pass_criteria: "削除済みIDが再利用されず、履歴不足時は推測発行せずエラー停止する。"
    on_failure: "fix-and-reverify: 採番ロジック・履歴検査を修正して再検証する。"
  - id: TS-008
    target_item: AG-008
    verification: "adopted-conventions・artifact-semanticsの規約解決・循環/不正日付/パス脱出拒否・構造確定分離テストを実行する。"
    pass_criteria: "規約解決が一元化され、構造確認のみでfinalized:trueにならない。"
    on_failure: "fix-and-reverify: 規約解決・工程確定モジュールを修正して再検証する。"
  - id: TS-009
    target_item: AG-009
    verification: "SPLIT固定閾値撤去確認およびDecision直接改訂・部分置換整理後のintegrity検査を実行する。"
    pass_criteria: "固定点数閾値が除去され、Decision改訂後も関連要件・索引整合が合格する。"
    on_failure: "fix-and-reverify: スキル定義・Decision文書を修正して再検証する。"
  - id: TS-010
    target_item: AG-010
    verification: "phase-transitionのtarget_version照合および同時書込み排他テストを実行する。"
    pass_criteria: "別版混入が拒否され、同時書込みで先行記録が消失しない。"
    on_failure: "fix-and-reverify: 遷移記録モジュールを修正して再検証する。"
  - id: TS-011
    target_item: AG-011
    verification: "phase-theme-collaborationの受領/採用/反映分離、分割後継抽出、再実行冪等性テストを実行する。"
    pass_criteria: "ダイジェスト重複誤認や異本文一括採用がなく、未反映部分のみ再実行できる。"
    on_failure: "fix-and-reverify: 外部検討受領・反映モジュールを修正して再検証する。"
  - id: TS-012
    target_item: AG-012
    verification: "relied_diff.tsの日本語/空白パス・中間戻し・空根拠拒否テストを実行する。"
    pass_criteria: "8進エスケープパスが正しく解決され、空根拠・別版証拠が拒否される。"
    on_failure: "fix-and-reverify: 改訂影響・持出し判定モジュールを修正して再検証する。"
  - id: TS-013
    target_item: AG-013
    verification: "prepare_definition_pr.ts・accept_definition_checks.tsの実Gitテスト（事前stage混入・日本語パス・末尾名一致・早期削除抑止）を実行する。"
    pass_criteria: "許可対象パスのみがcommitされ、事前stage済み無関係ファイルとstage状態が保全される。"
    on_failure: "fix-and-reverify: Git commit範囲制御を修正して再検証する。"
  - id: TS-014
    target_item: AG-014
    verification: "local-schema-loader.ts・runner-local.tsの9999上限・5桁拒否・破損ファイル拒否・comment_seq継承・読戻し検証テストを実行する。"
    pass_criteria: "上限超過・不正遷移・破損入力で非変更終了し、正常書込み後に実ファイル読戻しが一致する。"
    on_failure: "fix-and-reverify: Local Issueストア・runnerを修正して再検証する。"
  - id: TS-015
    target_item: AG-015
    verification: "agentdev_gh共通engine/runner/adapterの契約テスト・末尾改行/長文/不正config拒否/暗黙切替禁止テストを実行する。"
    pass_criteria: "全書込み・読取の読戻し照合と結果不明時重複防止が成立する（Codex実機は別Issue追跡）。"
    on_failure: "fix-and-reverify: agentdev_gh engine/adapterを修正して再検証する。"
  - id: TS-016
    target_item: AG-016
    verification: "final-acceptance.ts・close_mechanical_steps.ts・#4224対象テスト（case-revise-definition-revision.test.ts, realization-actions-contract.test.ts）を実行する。"
    pass_criteria: "自己申告/不正JSON/古い証拠による誤合格が阻止され、#4224の4件を含む対象テストが合格する。"
    on_failure: "fix-and-reverify: 受入判定・契約または対象テストを修正して再検証する。"
  - id: TS-017
    target_item: AG-017
    verification: "case-autoの再開・兄弟worktree交差検出・並列上限5本/10秒・Epic統合・資源回収読戻しテストを実行する。"
    pass_criteria: "実状態からの再開と未commit交差検出、全終了経路の一貫性が確認される。"
    on_failure: "fix-and-reverify: case-auto/run/closeロジックを修正して再検証する。"
  - id: TS-018
    target_item: AG-018
    verification: "pre-push相当（check_autogen_freshness.ts, cli.ts, bun test ./src/common/skills/repo-agentdev-integrity/scripts/）および#4237（Codex単独導入の汎用必須検査起動）テストを実行する。"
    pass_criteria: "integrity全ルール・全テストが合格し、OpenCode非選択でも汎用必須検査が起動する。"
    on_failure: "fix-and-reverify: integrityスクリプトまたは参照パスを修正して再検証する。"
  - id: TS-019
    target_item: AG-019
    verification: "agentdev-traceability check/coverageおよびpolicy再評価後の整合性テストを実行する。"
    pass_criteria: "importのみ確定や不正な任意登録が整理され、双方向追跡とcheckが合格する。"
    on_failure: "fix-and-reverify: traceability sidecar/policy/実装を修正して再検証する。"
  - id: TS-020
    target_item: AG-020
    verification: "agentdev-textlint-guard（gate.ts・保存前guard）およびSenpi edit-interpretation.tsの単体テストを実行する。"
    pass_criteria: "guardと最終検査の一致、同mtime/size変更検知、Senpi edit不正引数拒否が成立する。"
    on_failure: "fix-and-reverify: textlint-guardおよびSenpi編集解釈を修正して再検証する。"
  - id: TS-021
    target_item: AG-021
    verification: "learning-promote・intake-pipeline・adversarial-review関連テストおよび7呼出元の発動契約確認を実行する。"
    pass_criteria: "固定点数採点が除去され、単一重要観測の意味評価と対論型レビュー契約が成立する。"
    on_failure: "fix-and-reverify: 評価・レビュー関連スキル/テストを修正して再検証する。"
  - id: TS-022
    target_item: AG-022
    verification: "collect-opencode-metrics.test.tsを実行する。"
    pass_criteria: "6指標（分母・NaN禁止・欠測保持・母集団明示）が正確に算出されテストが合格する。"
    on_failure: "fix-and-reverify: collect-opencode-metrics.tsとテストを修正して再検証する。"
  - id: TS-023
    target_item: AG-023
    verification: "scripts/self/supervisor-bridge/の必要性評価および維持時の実shim経路テスト（改行・等号・変数衝突・列挙失敗）を実行する。"
    pass_criteria: "維持時は全境界条件が合格、削除時は正規要件・参照整合が成立する。"
    on_failure: "fix-and-reverify: supervisor-bridgeまたは参照文書を修正して再検証する。"
  - id: TS-024
    target_item: AG-024
    verification: "migrate実行テスト（旧管理文書・旧Localコメント形式の意味保存移行）および全対象資産の指定禁止語（U+6B63+U+672C）rg検索を実行する。"
    pass_criteria: "migrateで意味保存と検証が成立し、指定禁止語検索が0件となる。"
    on_failure: "fix-and-reverify: migrateまたは残存禁止語を修正して再検証する。"
  - id: TS-025
    target_item: AG-025
    verification: "W8全体受入として、AC-01〜AC-12の突合、Codex実機保留Tracking Issue確認、main HEAD全試験（REQ-114-018）を実行する。"
    pass_criteria: "対象範囲の全試験・integrity・AUTOGEN検査が合格し、保留/対象外が明示区別される。"
    on_failure: "fix-and-reverify: 未達OUを修正して再検証する（環境制約による保留は理由明記）。"

realization_actions:
  - id: RA-001
    concern: "Definition操作のGit commit範囲保護（W1）"
    responsibility: "prepare_definition_pr.ts、accept_definition_checks.ts、req-define保存時commitのパス限定とstage保全"
    ownership_hints: ["src/common/skills/agentdev-workflow-case-open/scripts/", "src/common/skills/agentdev-workflow-case-ready/scripts/"]
    intent: "事前stage混入・末尾名一致誤認・早期RU/draft消費を防止する。"
    verification_refs: [TS-013]
    source_items: [AG-013]
  - id: RA-002
    concern: "Local Issue採番・保存・読戻しの安全性（W1）"
    responsibility: "local-schema-loader.ts、runner-local.tsの上限・破損・遷移・読戻し検査"
    ownership_hints: ["src/opencode-local/agentdev-gh/", "src/common/tools/agentdev-gh/"]
    intent: "4桁上限超過・破損読取・不正状態遷移を拒否しcomment_seqを保全する。"
    verification_refs: [TS-014]
    source_items: [AG-014]
  - id: RA-003
    concern: "GitHub共通操作・読戻し・経路切替の整合（W1）"
    responsibility: "agentdev_gh共通engine/runner/adapterの読戻し検証・不正config拒否・改行保全"
    ownership_hints: ["src/common/tools/agentdev-gh/", "src/codex/github/", "src/antigravity/github/", "scripts/switch-github-route.ps1"]
    intent: "結果不明時重複防止、暗黙切替禁止、実対象・本文整合を徹底する。"
    verification_refs: [TS-015]
    source_items: [AG-015]
  - id: RA-004
    concern: "変更駆動の定義受入・検証義務・終了判定と#4224是正（W1）"
    responsibility: "final-acceptance.ts、close_mechanical_steps.ts、case-revise循環解消、#4224テスト是正"
    ownership_hints: ["src/common/skills/agentdev-workflow-case-close/", "src/common/skills/agentdev-workflow-case-revise/", "scripts/self/release/"]
    intent: "自己申告や古い証拠での誤合格を排除し、#4224既知失敗を解消する。"
    verification_refs: [TS-016]
    source_items: [AG-016]
  - id: RA-005
    concern: "開発用整合性検査集約と#4237是正（W1/W6）"
    responsibility: "repo-agentdev-integrityのSCAN_ROOTS是正・重複解消・汎用必須検査の非OpenCode起動対応"
    ownership_hints: ["src/common/skills/repo-agentdev-integrity/", "src/common/skills/agentdev-workflow-case-close/", "scripts/git-hooks/pre-push"]
    intent: "OpenCode非選択でも汎用必須検査が起動できるようにし、開発用検査を単一入口へ集約する。"
    verification_refs: [TS-018]
    source_items: [AG-018]
  - id: RA-006
    concern: "Git導入・.agents/skills/共通配置と15選択（W2）"
    responsibility: "install.ps1、self-sync.ps1、4ホスト接続、共通Skill配置への統一と旧複製除去"
    ownership_hints: ["scripts/install.ps1", "scripts/self-sync.ps1", "scripts/consumer/", "src/codex/", "src/antigravity/", "src/senpi/", "src/opencode/"]
    intent: "全4エージェントで.agents/skills/共通配置とGit導入を一本化し所有権保護を貫徹する。"
    verification_refs: [TS-001]
    source_items: [AG-001]
  - id: RA-007
    concern: "専用ZIP廃止と配布境界検査の統一（W1/W2/W6）"
    responsibility: "package-release-archive廃止、通常/候補配布境界検査の判定一致と実集合照合"
    ownership_hints: ["scripts/self/release/", "src/common/guards/distribution-boundary/", "src/common/skills/repo-agentdev-integrity/"]
    intent: "専用ZIP依存を除去し、配布境界検査の抜け穴（長行・blob URL・0件素通り）を塞ぐ。"
    verification_refs: [TS-002]
    source_items: [AG-002]
  - id: RA-008
    concern: "公開9 Workflow Skill集約とCommand・Template整合（W2）"
    responsibility: "9公開Workflow Skillの直接起動許容・業務契約集約、Command薄化、Template構文是正"
    ownership_hints: ["src/common/commands/agentdev/", "src/common/skills/agentdev-workflow-*/"]
    intent: "業務契約の重複を排除し、CommandとWorkflow Skill直接起動で同一契約を適用する。"
    verification_refs: [TS-003]
    source_items: [AG-003]
  - id: RA-009
    concern: "外部スキル宣言・取得と資産保護（W2）"
    responsibility: "src/third-party/、agentdev-third-partyツールの妥当性・所有判定統一"
    ownership_hints: ["src/third-party/", "src/common/tools/agentdev-third-party/"]
    intent: "空配列許可、不正URL/パス脱出拒否、管理外スキル保護を保証する。"
    verification_refs: [TS-004]
    source_items: [AG-004]
  - id: RA-010
    concern: "文書構造・引用・索引の正確な認識（W3/W6）"
    responsibility: "IR-067、check-req-row-existence、check-entry-existence、AUTOGEN索引生成の精度向上"
    ownership_hints: ["src/common/skills/agentdev-artifact-validation/", "src/common/skills/agentdev-req-file-manager/", "src/common/skills/repo-agentdev-integrity/"]
    intent: "偽定義・部分一致誤認を排除し、引用誤りを是正する。"
    verification_refs: [TS-006]
    source_items: [AG-006]
  - id: RA-011
    concern: "局所編集と検査証拠保全（W3）"
    responsibility: "search-target-area.ts、assemble-draft-section.ts、evidence-match.tsの共通化・CRLF保全・証拠厳格化"
    ownership_hints: ["src/common/skills/agentdev-workflow-req-define/scripts/"]
    intent: "擬似見出し除外・原文保全・失敗証拠の誤再利用防止を成立させる。"
    verification_refs: [TS-005]
    source_items: [AG-005]
  - id: RA-012
    concern: "識別子再利用防止と正確な採番（W3）"
    responsibility: "REQ/DEC採番のGit履歴照合・shallow clone停止・桁数比較"
    ownership_hints: ["src/common/skills/agentdev-decision-file-manager/", "src/common/skills/agentdev-req-file-manager/"]
    intent: "削除済みIDの再利用と履歴不足時の推測発行を根絶する。"
    verification_refs: [TS-007]
    source_items: [AG-007]
  - id: RA-013
    concern: "採用規約一元化と工程別確定分離（W4）"
    responsibility: "adopted-conventions/artifact-semanticsの規約解決統合、design-basis/finalizationの整理"
    ownership_hints: ["src/common/skills/agentdev-adopted-conventions/", "src/common/skills/agentdev-artifact-semantics/"]
    intent: "規約解決の二重管理を解消し、構造確認のみの確定判定を廃止する。"
    verification_refs: [TS-008]
    source_items: [AG-008]
  - id: RA-014
    concern: "自律的関心再編とDecision現行管理（W4/W7）"
    responsibility: "SPLIT固定点数閾値廃止、Decision直接改訂許容・部分置換整理"
    ownership_hints: ["src/common/skills/agentdev-req-structure-diagnostics/", "src/common/skills/agentdev-req-analysis/", "docs/decisions/"]
    intent: "機械点数判定を廃し、意味評価による再編と明快なDecision管理へ移行する。"
    verification_refs: [TS-009]
    source_items: [AG-009]
  - id: RA-015
    concern: "工程遷移の対象識別・排他・再開（W4）"
    responsibility: "agentdev-workflow-phase-transitionのtarget_version照合と同時書込み排他"
    ownership_hints: ["src/common/skills/agentdev-workflow-phase-transition/"]
    intent: "別版混入と競合書込み消失を防ぐ。"
    verification_refs: [TS-010]
    source_items: [AG-010]
  - id: RA-016
    concern: "外部検討結果の受領・採否・反映分離（W4）"
    responsibility: "agentdev-phase-theme-collaborationの受領/採用/反映状態分離と後継テーマ抽出"
    ownership_hints: ["src/common/skills/agentdev-phase-theme-collaboration/", "src/common/skills/agentdev-workflow-phase-tasks-update/", "src/common/skills/agentdev-workflow-phase-artifacts-update/"]
    intent: "再実行時の誤重複・誤採用・分割後継縮退を防ぐ。"
    verification_refs: [TS-011]
    source_items: [AG-011]
  - id: RA-017
    concern: "工程間の改訂影響・持出し・反映確認（W4）"
    responsibility: "relied_diff.ts等の日本語/空白パス・中間変更・空根拠検査"
    ownership_hints: ["src/common/skills/agentdev-workflow-phase-artifacts-update/", "src/common/skills/agentdev-workflow-phase-review/"]
    intent: "改訂影響と持出し完了の誤判定を解消する。"
    verification_refs: [TS-012]
    source_items: [AG-012]
  - id: RA-018
    concern: "変更駆動の委譲・並列・復旧・全体終了（W5）"
    responsibility: "case-auto/run/close/backlog-autoの実状態再開、兄弟worktree交差検出、5本/10秒・Epic統合整合"
    ownership_hints: ["src/common/skills/agentdev-workflow-case-auto/", "src/common/skills/agentdev-workflow-case-run/", "src/common/skills/agentdev-workflow-case-close/", "src/common/skills/agentdev-workflow-backlog-auto/"]
    intent: "全実行・回復・統合経路を実状態ベースで整合させる。"
    verification_refs: [TS-017]
    source_items: [AG-017]
  - id: RA-019
    concern: "トレーサビリティ実責務と任意指定再編（W6）"
    responsibility: "traceability_review.jsonlに基づくsidecar・policy.yaml再編とimportのみ確定の廃止"
    ownership_hints: ["traceability/", "src/common/skills/agentdev-traceability/"]
    intent: "過大な任意登録・誤対応・自動導出依存を解消し正確な双方向追跡を維持する。"
    verification_refs: [TS-019]
    source_items: [AG-019]
  - id: RA-020
    concern: "任意文章検査とSenpi編集解釈の実効性（W6）"
    responsibility: "agentdev-textlint-guardのguard/gate一致、Senpi edit-interpretation.ts修正と依存分離"
    ownership_hints: ["src/opencode/plugins/agentdev-textlint-guard/", "src/senpi/plugins/agentdev-guard-connection/"]
    intent: "textlint検査の整合とSenpi編集解釈の不正引数拒否を実現する。"
    verification_refs: [TS-020]
    source_items: [AG-020]
  - id: RA-021
    concern: "学び・知識・対論型レビューの意味評価（W4/W7）"
    responsibility: "固定8軸/5段階採点の廃止、adversarial-review共通契約集約と7呼出元整合"
    ownership_hints: ["src/common/skills/agentdev-learning-pipeline/", "src/common/skills/agentdev-intake-pipeline/", "src/common/skills/agentdev-adversarial-review/"]
    intent: "形式的採点を廃し意味評価と対論型レビューの実効性を担保する。"
    verification_refs: [TS-021]
    source_items: [AG-021]
  - id: RA-022
    concern: "実行履歴の読み取り専用計測是正（W7）"
    responsibility: "collect-opencode-metrics.tsの6指標分母・欠測・NaN・母集団明示是正"
    ownership_hints: ["scripts/self/observability/collect-opencode-metrics.ts"]
    intent: "同一条件での正確な計測比較を可能にする。"
    verification_refs: [TS-022]
    source_items: [AG-022]
  - id: RA-023
    concern: "自己開発用認証補助の要否評価と是正/整理（W7）"
    responsibility: "scripts/self/supervisor-bridge/の現行必要性評価と境界条件是正または削除"
    ownership_hints: ["scripts/self/supervisor-bridge/", "docs/guides/supervisor-credential-bridge.md"]
    intent: "実利用に耐える値保全または不要資産の正規除去を行う。"
    verification_refs: [TS-023]
    source_items: [AG-023]
  - id: RA-024
    concern: "現行文書再編・migrate意味保存移行・禁止語0件化（W4/W7）"
    responsibility: "REQ/DEC/Design/AGENTS.md整理、agentdev-workflow-migrate実装、禁止語(U+6B63+U+672C)0件化"
    ownership_hints: ["src/common/skills/agentdev-workflow-migrate/", "docs/", "AGENTS.md", ".agentdev/README.md"]
    intent: "現行構造と意味を保全しつつ旧仕様・無効条項・禁止語を一掃する。"
    verification_refs: [TS-024]
    source_items: [AG-024]

review_dispositions:
  - id: RD-001
    source_ru: RU-0333
    source_item: AC-13-senpi-codex-antigravity
    disposition: partially_covered
    reason_code: environment_and_user_scope
    reason: >
      ユーザー合意によりSenpi実機テストは対象外、Codex実機テストは別Tracking Issueへ分離して後続実施、
      Antigravityは#4236の合意どおり契約・構造確認まで（実機保留）とする。
    evidence:
      path: .agentdev/backlog/runs/20261129-040800-ru0309-0333/set-state.json
      section: baseline.w0_environment_decisions
      checked_at_commit: null
    related_removed_items: []

case_open_hints:
  epic_title: "Epic: AgentDevFlow 全体改善・構造簡素化（RU-0309〜RU-0333）"
  wave_execution_note: "OU-001〜OU-024は必須依存DAGに基づきトポロジカルレベルでWaveへ割り当て、Codex実機検証は別Tracking Issueを起票して追跡する。"
```
