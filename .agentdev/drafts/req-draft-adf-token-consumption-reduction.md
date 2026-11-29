---
draft_type: req_draft
topic_slug: adf-token-consumption-reduction
status: draft
created_at: 2026-11-29T13:50:00+09:00
---

# draft-data

```yaml
work_type: feature
scale: large
summary: >
  AgentDevFlow 自身のトークン消費構造を改善するため、(1) docs/ の肥大化設計書分割および索引の INDEX.md 化（生成・整合性検査の同期更新含む）、
  (2) case-auto の 1工程1セッション Handoff 化と Subagent 粒度制限の強化、
  (3) 本文 10KB 超・200行超の SKILL.md のスリム化と references/ 分離、の 3 領域を段階的に実装する。

auto_gate:
  auto_ready: true
  unresolved_questions: []
  unresolved_conflicts: []
  out_of_repo_operations: []
  stop_reasons: []

agreed_items:
  - id: AG-001
    content: >
      docs/designs/ 等の 20KB 超の大型設計文書（artifact-contracts.md、document-type-responsibilities.md、
      integrity-contracts.md 等）を単一トピック単位の references/ サブファイルへ構造化分割し、
      探索入口となる索引を軽量な INDEX.md へ統一する。あわせて generate_indexes.ts、check_autogen_freshness.ts、
      IR-004・IR-061・IR-024 等の索引生成・整合性検査を INDEX.md 体系へ同期更新し、旧 README.md との二重維持を廃する。
  - id: AG-002
    content: >
      case-auto の連続自走によるコンテキスト肥大化を防ぐため、case-open・case-ready・case-run・case-close の
      各工程境界で正規の永続状態（Issue・Epic・PR・.agentdev/）へ状態を確定してセッションを終了し、
      次工程をクリーンな新規セッションから再開できる 1工程1セッション Handoff 契約を確立する。
      あわせて Subagent への委譲粒度を 1 課題または 1 小モジュール単位（30〜50 ターン規模）に制限し、
      返却サマリ上限と生ログ非読戻し規律を徹底する。
  - id: AG-003
    content: >
      src/common/skills/*/SKILL.md のうち本文 10KB 超または 200 行超のスキル（全 55 件中 31 件が 10KB 超）について、
      入口判定・必須ステップ順序・禁止事項・ゲート条件・詳細参照の発火条件リンク・B2-1/B2-2 公開節名を維持したまま、
      例外処理・詳細例・長大表・稀な分岐手順を references/ へ分離し、1 ファイルあたり本文 8〜10KB 以下を目安にスリム化する。

artifact_actions:
  - id: ACT-REQ-001
    artifact: req
    operation: append
    target: docs/requirements/REQ-125.md
    target_area: "## 要件"
    source_items: [AG-001, AG-002, AG-003]
    content: |
      | REQ-125-011 | 大型設計文書は単一トピック単位へ分割し、探索入口の索引（INDEX.md）経由で必要部分のみ参照できる構造とすること。索引の自動生成および整合性検査は単一の索引体系に対して動作し、旧索引との二重維持を行わないこと | TS-001 |
      | REQ-125-012 | case-auto は工程境界（case-open、case-ready、case-run、case-close）ごとに正規の永続状態へ進行を確定してセッションを終了し、次工程を新しいセッションから再開できる 1工程1セッションの引き継ぎ契約を備えること。Subagent への委譲単位は 1 課題または 1 小モジュールに分割し、長大セッションの累積を防止すること | TS-002 |
      | REQ-125-013 | 配布対象 SKILL.md 本文は 1 ファイルあたり 8〜10 KB 以下を目安に維持し、入口判定・必須手順・禁止事項・ゲート条件・発火条件リンクを保持した上で、例外処理・詳細例・長大表を references/ へ分離すること | TS-003 |
  - id: ACT-REQ-002
    artifact: req
    operation: update
    target: docs/requirements/REQ-001.md
    target_area: "## 要件"
    source_items: [AG-001]
    content: |
      REQ-001-006 / REQ-001-026 / REQ-001-028 の索引文書契約を INDEX.md 体系（軽量探索入口と単一生成契約）へ整合させ、設計文書の単一トピック分割を許容する境界を明記する。
  - id: ACT-REQ-003
    artifact: req
    operation: update
    target: docs/requirements/REQ-034.md
    target_area: "## 要件"
    source_items: [AG-002]
    content: |
      REQ-034-007 / REQ-034-017 / REQ-034-025 の連続自走およびインライン実行前提を、1工程1セッション Handoff 契約（工程終了時の永続確定と新セッション再開、Epic active 枠のセッション跨ぎ継続）へ整合させる。
  - id: ACT-DEC-001
    artifact: decision
    operation: create
    target: new:adf-index-and-single-stage-handoff
    source_items: [AG-001, AG-002]
    content: |
      # 索引体系の INDEX.md 統一と case-auto 1工程1セッション Handoff モデルの採用

      ## 背景
      docs/designs/ の 20KB 超設計書や 30KB 超 README.md の丸読み、および case-auto の 1 セッション連続自走により、
      毎ターンのコンテキスト累積（cache_read 膨張）がトークン消費の支配的要因となっている。

      ## 決定
      1. docs/ の索引ファイルを軽量な INDEX.md へ統一し、旧 README.md との二重維持は行わない。生成・検査スクリプトを単一体系へ更新する。
      2. 大型設計文書は単一トピック単位の references/ 等へ分割し、分割禁止の旧記述を撤廃する。
      3. case-auto は 1工程1セッション Handoff を標準の実行単位とし、工程完了時に永続状態へ確定して終了し、次工程を新規セッションで起動する。

      ## 結果、影響
      - 探索・読込時の初期コンテキストを最小化でき、セッション寿命の上限超過とトークン雪だるま膨張を抑制できる。
      - pin テスト（handoff-and-direct-execution-pins.test.ts）および索引生成・整合性ルール（IR-004, IR-061, IR-024）の更新を伴う。
  - id: ACT-DESIGN-001
    artifact: design
    operation: update
    target: docs/designs/foundations/document-model.md
    target_area: "## 局所物理分離の許容"
    source_items: [AG-001]
    content: |
      docs/designs/ 配下の大型設計文書における単一トピック分割と INDEX.md 探索入口の配置規則、および document-type-responsibilities.md との責務境界を更新する。
  - id: ACT-DESIGN-002
    artifact: design
    operation: update
    target: docs/designs/commands/case-auto.md
    target_area: "## 工程・投入境界のハンドオフ"
    source_items: [AG-002]
    content: |
      stage 1〜4 の各工程境界におけるセッション終了条件、永続状態からの次工程再構成プロトコル、および Subagent 委譲粒度制限を設計へ反映する。
  - id: ACT-DESIGN-003
    artifact: design
    operation: update
    target: docs/designs/workflows/workflow-skill-model.md
    target_area: "## 実行時 SKILL 本文と条件付き参照"
    source_items: [AG-003]
    content: |
      全配布 SKILL.md に対する 8〜10KB 本文予算目安と references/ 分離基準（公開節名 B2-1/B2-2 および必須規範の保持）を明確化する。

conflict_resolutions:
  - id: CR-001
    conflict: >
      document-model.md と document-type-responsibilities.md に「新規ファイル分割禁止」記述があり、
      また generate_indexes.ts や IR-004/IR-061/IR-024 が README.md を固定参照している。
    resolution: >
      AGENTS.md 最上位制約1（後方互換非維持）に従い、DEC-001（new:adf-index-and-single-stage-handoff）により
      INDEX.md 体系および単一トピック分割へ移行し、生成・検証スクリプトと設計文書を同一スコープで同期更新する。
  - id: CR-002
    conflict: >
      REQ-034-007 の「全工程連続自走・case-run インライン実行」前提と 1工程1セッション Handoff モデルが衝突する。
    resolution: >
      REQ-034 および case-auto Design を改訂し、正規の永続状態（Issue/Epic/PR）を権威とした工程境界 Handoff へ移行する。
      stage cursor の新設禁止（REQ-002-036）は維持し、Issue/PR 状態からの再構成で次工程を解決する。

operation_units:
  - ou_id: OU-001
    target_req: REQ-125
    target_design: docs/designs/foundations/document-model.md
    operation: update
    scale: large
    depends_on: []
    recommended_order: 1
    issue_policy: epic
    result: {}
  - ou_id: OU-002
    target_req: REQ-034
    target_design: docs/designs/commands/case-auto.md
    operation: update
    scale: large
    depends_on: []
    recommended_order: 2
    issue_policy: epic
    result: {}
  - ou_id: OU-003
    target_req: REQ-125
    target_design: docs/designs/workflows/workflow-skill-model.md
    operation: update
    scale: large
    depends_on: [OU-002]
    recommended_order: 3
    issue_policy: epic
    result: {}

test_strategy:
  - id: TS-001
    target_item: AG-001
    verification: |
      分割後の設計文書・INDEX.md に対して check_autogen_freshness.ts、repo-agentdev-integrity cli.ts、
      および bun test ./src/common/skills/repo-agentdev-integrity/scripts/ を実行し、索引生成・鮮度・全量整合を検証する。
    pass_criteria: |
      check_autogen_freshness.ts の違反 0 件、integrity cli.ts の NG/Error 0 件、
      かつ分割対象設計文書および INDEX.md が規定サイズ目安内に収まっていること。
    on_failure: |
      fix-and-reverify: 索引生成規則または分割先パス参照を修正し、整合性チェックとテストを再実行して全件合格を確認する。
  - id: TS-002
    target_item: AG-002
    verification: |
      case-auto の Handoff 関連スクリプト・pin テスト（handoff-and-direct-execution-pins.test.ts 等）および
      scripts/self/release/ のワークフロー関連テストを実行し、工程境界での停止・永続状態からの次工程再開・Subagent 粒度制限を検証する。
    pass_criteria: |
      bun test で対象テストが全件合格し、工程境界でセッション状態に依存せず次工程を再構成できること。
    on_failure: |
      fix-and-reverify: Handoff 契約記述または状態再構成ロジック・pin テストを修正して再検証する。
  - id: TS-003
    target_item: AG-003
    verification: |
      lint_skills.ts、IR-075 検査、配布境界検査、および bun test ./src/common/skills/ ./src/antigravity/ を実行し、
      スリム化後の全対象 SKILL.md と references/ のリンク整合・サイズ・公開節名保持を検証する。
    pass_criteria: |
      lint_skills.ts の NG 0 件、BodyBudget warning の解消、公開節名（B2-1/B2-2）および必須規範の欠落 0 件、
      かつ全ユニットテストが合格すること。
    on_failure: |
      fix-and-reverify: 分離漏れまたは参照リンク不整合を修正し、lint_skills とテストを再実行する。

realization_actions:
  - id: RA-001
    concern: docs/ 大型設計書分割・INDEX.md 化と索引生成/整合性検査の同期更新
    responsibility: >
      20KB 超の大型設計文書を単一トピック単位の references/ へ分割し、docs/ 索引を INDEX.md へ統一するとともに、
      generate_indexes.ts・check_autogen_freshness.ts・IR-004・IR-061・IR-024 および関連テストを同期更新する。
    ownership_hints:
      - docs/designs/responsibilities/artifact-contracts.md
      - docs/designs/responsibilities/document-type-responsibilities.md
      - docs/designs/integrity/integrity-contracts.md
      - docs/designs/integrity/index-auto-generation.md
      - src/common/skills/repo-agentdev-integrity/scripts/generate_indexes.ts
      - src/common/skills/repo-agentdev-integrity/rules/ir-004.ts
      - src/common/skills/repo-agentdev-integrity/rules/ir-061.ts
      - src/common/skills/repo-agentdev-integrity/rules/ir-024.ts
    intent: 設計書丸読みおよび巨大 README.md 読込によるコンテキスト浪費を構造的に解消する。
    verification_refs: [TS-001]
    source_items: [AG-001]
  - id: RA-002
    concern: case-auto の 1工程1セッション Handoff 化と Subagent 粒度制限
    responsibility: >
      case-auto command・Workflow Skill・関連スクリプトを 1工程1セッション Handoff モデルへ改修し、
      工程終了時の永続状態確定と新セッション再構成、Subagent 委譲粒度の制御および pin テスト更新を行う。
    ownership_hints:
      - src/common/commands/agentdev/case-auto.md
      - src/common/skills/agentdev-workflow-case-auto/SKILL.md
      - src/common/skills/agentdev-workflow-case-auto/references/input-resolution-and-orchestration.md
      - src/common/skills/agentdev-workflow-case-auto/scripts/tests/handoff-and-direct-execution-pins.test.ts
      - src/common/skills/agentdev-workflow-orchestration/references/case-auto-recovery.md
    intent: 親セッションおよび Subagent の長時間・高コンテキスト帯でのターン累積を断つ。
    verification_refs: [TS-002]
    source_items: [AG-002]
  - id: RA-003
    concern: SKILL.md 本体のスリム化と references/ 分離
    responsibility: >
      本文 10KB 超・200 行超の SKILL.md（特に references/ 未分離の大型スキルと 15KB 超スキル）を
      8〜10KB 以下を目安にスリム化し、詳細手順・長大表を references/ へ分離して lint_skills で検証する。
    ownership_hints:
      - src/common/skills/agentdev-project-extensions/SKILL.md
      - src/common/skills/agentdev-req-file-manager/SKILL.md
      - src/common/skills/agentdev-design-file-manager/SKILL.md
      - src/common/skills/agentdev-workflow-phase-transition/SKILL.md
      - src/common/skills/agentdev-phase-theme-collaboration/SKILL.md
      - src/common/skills/agentdev-workflow-req-define/SKILL.md
      - src/common/skills/agentdev-inspect-skills/SKILL.md
      - src/common/skills/agentdev-workflow-lifecycle/SKILL.md
      - src/common/skills/repo-agentdev-integrity/scripts/lint_skills.ts
    intent: スキル読込時の初期コンテキスト消費を削減しつつ必須規範の欠落を防ぐ。
    verification_refs: [TS-003]
    source_items: [AG-003]

review_dispositions: []
assembly_evidence: []

case_open_hints:
  epic_needed: true
  decomposition:
    - id: CHILD-001
      title: "docs/ 大型設計書の単一トピック分割・INDEX.md 化と索引検査の同期更新"
      ou_ref: OU-001
      wave: 1
    - id: CHILD-002
      title: "case-auto の 1工程1セッション Handoff 化と Subagent 粒度制限"
      ou_ref: OU-002
      wave: 1
    - id: CHILD-003
      title: "大型 SKILL.md のスリム化と references/ 分離"
      ou_ref: OU-003
      wave: 2
  wave_hints:
    - wave: 1
      units: [OU-001, OU-002]
      rationale: "docs/ 索引・分割基盤と case-auto Handoff 改修は独立して並列実施可能。"
    - wave: 2
      units: [OU-003]
      rationale: "case-auto 改修（OU-002）による agentdev-workflow-case-auto/SKILL.md 変更と競合しないよう後段で実施。"
```
