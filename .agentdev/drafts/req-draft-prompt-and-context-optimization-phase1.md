---
draft_type: req_draft
topic_slug: prompt-and-context-optimization-phase1
status: draft
created_at: "2026-12-03T15:18:23+09:00"
source_rus: [RU-0339]
---

# draft-data

```yaml
work_type: feature

scale: large

summary: >-
  RU-0339（Phase 1: 過剰統制・プロンプト文面固定テストの撤廃と intake/learning への Anti-Bloat Gate 導入）を要件化する。
  個別ファイルの行数と UTF-8 バイト数の上限を検査する正規整合性ルール IR-075 を代替の数値上限を置かずに廃止し、ir-007.ts の USE FOR 必須 warning を削除する。
  プロンプト本文の日本語文言を文字列照合で固定する純粋 prose-pin テスト 24 ファイルを削除して traceability sidecar の dead link を残さず、agentdev-skill-authoring を文面 pin 禁止方針へ改訂する。
  USE FOR / DO NOT USE FOR の必須を lint_skills・構造テスト・REQ-002 でも任意に揃え、検証エンジンの advisory 報告水準を廃止し、固定トークン事前 grep の規定と配布物の文言を参照する pin 試験を検証範囲へ含める規定を command-authoring・case-run・case-ready・case-close と対応する Design、知識文書からも削除して契約試験を評価対象とする規定へ統一する（利用者判断による範囲の確定。UQ-005 は監督判断。CR-009〜CR-016）。
  IR-075 の廃止に伴う REQ-125-019 の削除により DEC-078 の 29 行目が削除済みの要件行を引用するため、同行から括弧書き「（REQ-125-019）」を除去することのみを旧 Decision の本文変更として認める（決定内容と DEC-065 は変更しない。利用者判断。CR-017）。
  intake / learning パイプラインへ、確率的・単発事象の棄却、Code over Prompt、最小記述・既存置換、capture 入口の絞り込みからなる Anti-Bloat Gate を導入する。
  未解決の利用者判断は残らないため auto_ready は true とする。

auto_gate:
  auto_ready: true
  unresolved_questions: []
  unresolved_conflicts: []
  out_of_repo_operations: []
  stop_reasons: []

agreed_items:
  - id: AG-001
    content: |
      IR-075（ir-file-size。配布プロンプトの個別ファイルの行数と UTF-8 バイト数の上限を検査する正規整合性ルール）を、ルール実装（src/common/skills/repo-agentdev-integrity/rules/ir-075.ts）、テスト（scripts/rules/ir-075.test.ts）、ルールレジストリ（rules/index.ts）の登録、ルール定義 Design 文書（docs/designs/integrity/rules/IR-075-ir-file-size.md）、AUTOGEN カタログから完全に廃止する。IR-075 に代わる数値上限ゲート（全体総量キャップ・ラチェット定数等）は新設しない。配布プロンプトのコンテキスト予算は、記述をいつでも削除・統合・縮小できる削除可能性と、確率的・単発事象のルール化を取り込み・昇格の段階で入れない入口統制の2つの構造によって維持する。
  - id: AG-002
    content: |
      ir-007.ts から USE FOR / use for 必須の warning チェックを削除し、対応するテストを更新する。IR-016 に従い .opencode/skills/repo-agentdev-integrity/ の投影側も同期する。ir-007.ts が他のルールへ提供する関数は残存ルールが利用するため維持する。
  - id: AG-003
    content: |
      IR-075 を正規ルールとする DEC-065 決定5 と、IR-075 の二段階執行と advisory 報告水準を定める DEC-078 決定1〜4 を、削除可能性と入口統制によるコンテキスト予算の維持を定める新規 Decision が置き換える。旧 Decision の本文は変更せず、新旧の関係は新規 Decision の relations に記録する。ただし DEC-078 については、29 行目（決定3）が引用する削除済み要件行の括弧書き「（REQ-125-019）」の除去のみを認める（ACT-REQ-001 による REQ-125-019 の削除に伴う参照残存の解消。決定内容は変えない。利用者判断 UQ-008、CR-017。編集は ACT-DEC-002）。DEC-065 の決定1〜4 は置き換えの対象外とし、DEC-065 の本文は変更しない。
      併せて、検証エンジンの報告水準 advisory を廃止する。使用するルールがなくなる機構を残さない（AGENTS.md 最上位制約1・2）。廃止に伴い、REQ-010-086、engine 実装（engine/types.ts・engine/reporter.ts・engine/targeted-gate.ts）の advisory、advisory 系テスト（cli-advisory-report-level.e2e.test.ts・同 fixtures・reporter-advisory.test.ts、targeted-gate.test.ts の advisory ブロック）、references/gate-levels.md と SKILL.md の advisory の節を削除し、投影を同期する。
  - id: AG-004
    content: |
      次の純粋 prose-pin テスト 24 ファイルを削除する。lint_skills.test.ts・skills_structure.test.ts・commands_e2e.test.ts 等の構造/CLI テスト、およびスクリプト/プラグインの機能テスト（実モジュールを検証する agentdev-workflow-case-open/scripts/tests/prepare_definition_pr.test.ts を含む）は維持する。
      - scripts/self/case-intake-cross-inspection/workflow_body_contract.test.ts
      - scripts/self/release/case-ready-definition-readiness.test.ts
      - scripts/self/release/case-revise-definition-revision.test.ts
      - scripts/self/release/case-run-resume-route.test.ts
      - scripts/self/release/case-run-sibling-cross-check.test.ts
      - scripts/self/release/execution-contract-projection.test.ts
      - scripts/self/release/wave-composition-purity.test.ts
      - src/common/skills/agentdev-adopted-conventions/scripts/tests/execution-connection-pins.test.ts
      - src/common/skills/agentdev-req-file-manager/scripts/tests/req-matching-save-pins.test.ts
      - src/common/skills/agentdev-workflow-backlog-auto/tests/end-to-end-contract.test.ts
      - src/common/skills/agentdev-workflow-backlog-auto/tests/handoff-checkpoint-pins.test.ts
      - src/common/skills/agentdev-workflow-case-auto/scripts/tests/environment-constraint-fallback-pin.test.ts
      - src/common/skills/agentdev-workflow-case-auto/scripts/tests/handoff-and-direct-execution-pins.test.ts
      - src/common/skills/agentdev-workflow-case-auto/scripts/tests/stage-dispatch-single-flight.test.ts
      - src/common/skills/agentdev-workflow-case-open/scripts/tests/step4-verbatim-match.test.ts
      - src/common/skills/agentdev-workflow-case-ready/scripts/tests/handoff-state-transfer-pins.test.ts
      - src/common/skills/agentdev-workflow-case-run/scripts/tests/adoption-basis-verification-anchors.test.ts
      - src/common/skills/agentdev-workflow-case-run/scripts/tests/open-dependency-and-proto-application.test.ts
      - src/common/skills/agentdev-workflow-req-define/scripts/tests/exploration-offload-pins.test.ts
      - src/common/skills/agentdev-workflow-req-define/scripts/tests/important-change-notification-pins.test.ts
      - src/common/skills/repo-agentdev-integrity/scripts/tests/agreement_change_acknowledgment.test.ts
      - src/common/skills/repo-agentdev-integrity/scripts/tests/backlog_auto_fanin_contract.test.ts
      - src/common/skills/repo-agentdev-integrity/scripts/tests/phase_adoption_record_contract.test.ts
      - src/common/skills/repo-agentdev-integrity/scripts/tests/verification_diff_contract.test.ts
  - id: AG-005
    content: |
      上記 24 ファイルを参照している traceability/*.yaml の verification エントリを整合整理し、dead link を残さない。削除対象テストのみが検証手段だった要件行は、生存する構造・CLI テストで同じ不変条件を検証できるものは付け替え、文面のみに依存するものは根拠を記録して traceability/policy.yaml へ検証対応任意（optional）として登録する（REQ-012-030・REQ-021-028/029 の定める経路。行ごとに処分と根拠を記録する）。IR-075 のルール実装とテストの削除によって検証手段の宣言を失う REQ-125-004・REQ-125-013 も同じ方針で扱う。REQ-110 の TS-010 行に削除対象テストを恒常検証手段として名指す記述がある場合は、行の更新として外す。
  - id: AG-006
    content: |
      src/common/skills/agentdev-skill-authoring/SKILL.md（および対応する references/）を次のとおり改訂する。
      1. 「記述削減・抽象化の前段チェック（固定トークン事前 grep）」を削除し、「プロンプト本文の文言をテストで pin しない（テストはコード/CLI の振る舞いと構造不変条件のみを対象とする）」方針へ改める
      2. USE FOR: / DO NOT USE FOR: の必須規定を削除する
      3. 「文章品質観点（6項目）」の記述を削除する
      agentdev-skill-authoring の Design も同じ内容へ更新する。
      USE FOR / DO NOT USE FOR の必須を前提とする検査と規定も任意に揃える。lint_skills.ts の USE FOR trigger・DO NOT USE FOR trigger の欠落 warn、lint_skills.test.ts の当該 warn のテスト、skills_structure.test.ts の USE FOR / DO NOT USE FOR の存在確認を削除し、REQ-002-014・REQ-002-018 の必須表現を緩和する。REQ-027-002 の Workflow Skill 単独起動防止トリガー項は目的が異なるため必須のまま維持する。USE FOR を宣言した場合の二重保持の検査（単一所属）は必須を前提としないため維持する。
      同じ固定トークン事前 grep の規定を、agentdev-command-authoring（references/command-authoring-standards.md「本文圧縮・機械的リライト前の固定トークン確認」節）、agentdev-workflow-case-run（references/step-s3-gates.md の STEP-S3-7、references/delegation-launch.md の事前 grep 前置の引き渡し）、agentdev-workflow-case-ready（references/execution-contract.md の事前 grep 前置の観点）からも削除する。あわせて、配布物の文言を参照する pin 試験を検証範囲へ含める規定を、これらのスキル（references/test-scope-selection.md、references/execution-contract.md を含む）と対応する Design において、期待値は構造不変条件で表す契約試験を対象とする規定へ揃える。観点の正である docs/knowledge/structure-migration-followup-checklist.md の期待値更新観点の項目も削除する。agentdev-workflow-case-close の同一規定（references/final-verification.md の pin 試験を実行していない case を関連試験の欠落として不合格とする規定と、docs/designs/commands/case-close.md の同規定）も同じ規定へ揃える。
  - id: AG-007
    content: |
      Anti-Bloat Gate の原則1（確率的・単発事象の棄却）: LLM の確率的な見落とし・手順抜け・単発の環境揺らぎはプロンプトへのルール追加対象から棄却する。プロンプト変更を伴う昇格には構造的欠陥または複数回再現の証拠を必須とする。
  - id: AG-008
    content: |
      Anti-Bloat Gate の原則2（Code over Prompt、統制手段の優先順位）: 対策は ① 決定論的コード/スクリプト/型/テストでの機械強制 → ② ハーネス設定への委譲 → ③ 不可逆リスクのみプロンプト記述 の順を必須とし、「プロンプトに注意書きを足す」案は原則却下する。
  - id: AG-009
    content: |
      Anti-Bloat Gate の原則3（最小記述・既存置換）: プロンプトへ制約を追加する提案には、既存記述の簡素化・置換でコンテキスト増大を抑える検討を必須とする。
  - id: AG-010
    content: |
      Anti-Bloat Gate の原則4（capture 入口の絞り込み）: agentdev-learning-capture は構造的欠陥または再現性のある事象のみを保存対象とし、単発の確率的ミスを無条件蓄積しない。
  - id: AG-011
    content: |
      次の対象ファイルへ Anti-Bloat Gate の4原則を組み込む。
      - src/common/skills/agentdev-learning-capture/SKILL.md
      - src/common/skills/agentdev-learning-pipeline/SKILL.md
      - src/common/skills/agentdev-learning-pipeline/references/disposition-and-artifact-schema.md
      - src/common/skills/agentdev-intake-pipeline/references/intake-promotion.md
      既存の「単一の観測 item も評価対象とする（観測数を評価の成立条件にしない）」「全件無条件自律蓄積・品質評価保留」を廃止・置換する。
      廃止対象の記述が同じスキルのほかのファイルにある場合も除去対象とする。agentdev-learning-pipeline/references/inbox-and-evaluation-schema.md の「単独のエントリも…評価対象とする。観測数を評価の成立条件、処分優先度の入力にしない」が該当する（受け入れ条件5 は skill 単位で除去を求める）。
  - id: AG-012
    content: |
      後方互換性や移行シム・代替サイズキャップは残さない。削除するルール・テストに紐づく REQ/Design/traceability/AUTOGEN カタログの参照整合を同一変更で完結させ、整合性チェッカーとテストスイートをグリーンに保つ。配布物（src/）内に REQ-ID や docs/ 参照等のトレーサビリティ情報を混入しない。
  - id: AG-013
    content: |
      次を対象外とする。
      - 全55スキルの description 一括圧縮およびスキル統廃合（Phase 2 で実施）
      - case-auto / case-run / case-close / quality-gates / git-worktree 等のコアワークフロー本文からの並列・待機・リトライ・稀事象パッチ・空参照の一掃（Phase 3 で実施）
      - src/opencode/plugins/agentdev-textlint-guard プラグイン本体の廃止・見直し（Phase 4 以降、または Phase 2 で実害が出た時点で別途検討）
      - .agentdev/backlog/intake/inbox/・learning/inbox/ に滞留中の既存 item の個別消化
      - IR-075 に代わる新たな数値上限ゲート（全体総量キャップ・ラチェット定数等）の導入
  - id: AG-014
    content: |
      決定的受け入れ条件は次の 6 件とする。
      1. IR-075（ルール実装・テスト・カタログ登録・投影側同期）が完全に削除され、代替のサイズ上限ゲートが新設されていないこと
      2. IR-007 から USE FOR 必須チェックが削除され、対応するテストが通過すること
      3. 対象節に列挙した純粋 prose-pin テスト 24 ファイルがすべて削除され、traceability/*.yaml に削除ファイルへの dead link が残っていないこと。また、構造/CLI テスト（lint_skills.test.ts・skills_structure.test.ts・commands_e2e.test.ts）および機能テスト（prepare_definition_pr.test.ts を含む）が維持されていること
      4. agentdev-skill-authoring/SKILL.md から「固定トークン事前 grep」「USE FOR/DO NOT USE FOR 必須」「文章品質観点（6項目）」が削除され、文面 pin 禁止方針が明記されていること
      5. agentdev-learning-capture・agentdev-learning-pipeline・agentdev-intake-pipeline に Anti-Bloat Gate の4原則が組み込まれ、「単一の観測 item も評価対象とする」「全件無条件自律蓄積」の記述が除去されていること
      6. scripts/git-hooks/pre-push と同等の3検査（① check_autogen_freshness.ts、② .opencode/skills/repo-agentdev-integrity/scripts/cli.ts --root . 全量整合性チェック、③ bun test ./src/common/skills/repo-agentdev-integrity/scripts/）がすべてエラー 0 で通過すること

artifact_actions:
  - id: ACT-REQ-001
    artifact: req
    operation: update
    target: docs/requirements/REQ-125.md
    target_area: "## 要件"
    source_items: ["AG-001"]
    content: |
      REQ-125-005 を次の行へ置き換える:
      | REQ-125-005 | SKILL.md の description 予算、構造、配布物の投影・同期および整合性の検査を lint_skills で利用できること。lint_skills は個別ファイルの本文サイズの上限を検査しないこと | TS-004 |

      REQ-125-013 を次の行へ置き換える:
      | REQ-125-013 | 配布対象 SKILL.md 本文は、入口判定・必須手順・禁止事項・ゲート条件・発火条件リンクを保持した上で、例外処理・詳細例・長大表を references/ へ分離すること | TS-010 |

      REQ-125-015 を次の行へ置き換える（行 ID は維持し、数値上限の検出要件を構造による維持要件へ置き換える）:
      | REQ-125-015 | 配布対象の SKILL.md と references/ の Markdown および commands/ 配下の Markdown のコンテキスト予算は、個別ファイルの行数やバイト数の数値上限によらず、削除可能性と入口統制の2つの構造によって維持すること。削除可能性は、プロンプト本文の文言をテストで固定せず、記述をいつでも削除・統合・縮小できる状態を指す。入口統制は、確率的・単発事象のプロンプトへのルール化を取り込み・昇格の段階で棄却することを指す。行数とサイズの数値上限を検査する統制を新設しないこと | TS-012 |

      REQ-125-019 を要件表から削除する（上限違反の検出と報告の要件は廃止し、代替の行は設けない）。削除対象の行:
      | REQ-125-019 | 配布対象文書の上限違反は、既存の pre-push 検査経路を通じて検出し、検出結果を省略せずに報告すること。配布対象の全件が上限内に収まるまでの間は上限違反を正規整合性検査の失敗として扱わず、全件が収まった後に失敗として扱うこと | TS-012 |
  - id: ACT-REQ-002
    artifact: req
    operation: update
    target: docs/requirements/REQ-123.md
    target_area: "## 目的"
    source_items: ["AG-001"]
    content: |
      ## 目的
      
      単一の領域・単一ファイルへの肥大化——配布境界ゲート70ファイル、traceability 試験14ファイル、50KB超の設計書3件、60KB超のスクリプト——を解消し、AIエージェントと人間の認知負荷（コンテキスト消費）を最小化する。準拠原則は DEC-067（仮説に基づく既存統制変更原則）。仮説: 撤去対象の敵対的バイパス検知・過剰な試験・重複記述は構造的冗長であり、外部契約（IR-058/IR-059 の実行契約・CLI 引数・配布境界検査の基本機能）を維持したまま削減しても実運用の不変条件は保たれる。問題が判明した場合は Git 履歴から旧実装を復元してロールバックする。削減の事実は結果として確認できるが、処理時間・品質・自律性への効果は未測定のため立証済みと扱わない（DEC-067 決定3）。Phase 1・4 の領域は削除済み REQ-122（Git 履歴参照）、Phase 2・3 の検査体系は REQ-117 を正規アンカーとする。検証資産の原本は src/common/skills/repo-agentdev-integrity/（.opencode/ 側は投影）。開始条件は git status がクリーンであり基準コミット（a0c0384）時点で既存試験が PASS することであり、開始時 HEAD が基準コミットから進んでいる場合は差分と対象ファイルの重なりを確認し、重なる場合は実行を開始せず監督へ停止報告する。
  - id: ACT-REQ-003
    artifact: req
    operation: update
    target: docs/requirements/REQ-088.md
    target_area: "## 要件"
    source_items: ["AG-007"]
    content: |
      REQ-088-003 を次の行へ置き換える:
      | REQ-088-003 | Learning と Observation が無条件に REQ へ昇格しない昇格ガードが、評価・昇格の正規経路に組み込まれる。プロンプトを変更する昇格には、構造的欠陥または複数回の再現の証拠を必須とし、LLM の確率的な見落とし・手順抜け・単発の環境揺らぎをプロンプトへのルール追加の対象から棄却すること |
  - id: ACT-REQ-004
    artifact: req
    operation: update
    target: docs/requirements/REQ-038.md
    target_area: "## 要件"
    source_items: ["AG-010"]
    content: |
      REQ-038-001 を次の行へ置き換える:
      | REQ-038-001 | learning pipeline は再発防止、抽象化、反映価値のある知見のうち、構造的欠陥または再現性のある事象を蓄積すること。単発の確率的ミスを蓄積対象としないこと |
  - id: ACT-REQ-005
    artifact: req
    operation: append
    target: docs/requirements/REQ-125.md
    target_area: "## 要件"
    source_items: ["AG-008", "AG-009"]
    content: |
      要件表の末尾へ次の2行を追加する（行 ID は req-file-manager の採番規則で確定する）:
      | REQ-125-{採番1} | プロンプトへ統制を追加する変更は、決定論的なコード・スクリプト・型・テストによる機械強制、ハーネス設定への委譲、不可逆リスクに限ったプロンプト記述の順で対策を選ぶこと。プロンプトへの注意書きの追加だけを対策とする変更を採用しないこと | TS-014 |
      | REQ-125-{採番2} | プロンプトへ制約を追加する提案には、既存記述の簡素化・置換によってコンテキストの増大を抑える検討を伴わせること | TS-015 |
  - id: ACT-REQ-006
    artifact: req
    operation: update
    target: docs/requirements/REQ-002.md
    target_area: "## 要件"
    source_items: ["AG-006"]
    content: |
      REQ-002-014 を次の行へ置き換える:
      | REQ-002-014 | skill の frontmatter は name と description を基本構造とすること。使用条件（USE FOR / DO NOT USE FOR）は必須とせず、宣言する場合は description に使用条件を明示すること（Workflow Skill の単独起動防止トリガー項は REQ-027-002 が必須とする） |

      REQ-002-018 を次の行へ置き換える:
      | REQ-002-018 | skill は同一関心、同一責務境界、同一判断モデルを共有する単位とすること。USE FOR と DO NOT USE FOR を宣言する場合は、それらも矛盾なく共有すること |
  - id: ACT-REQ-007
    artifact: req
    operation: update
    target: docs/requirements/REQ-010.md
    target_area: "## 要件"
    source_items: ["AG-003"]
    content: |
      REQ-010-086 を要件表から削除する（報告水準 advisory の要件は廃止し、代替の行は設けない）。削除対象の行:
      | REQ-010-086 | docs-check の検証エンジンは、検出違反の報告水準 advisory を持つこと。advisory の違反は検出結果として省略せずに報告し、NG と warning の集計、終了コード、失敗判定、自動起票のいずれにも含めないこと。既存ルールの報告水準を変更せず、error や warning の違反を advisory へ格下げしないこと。advisory を使用するルールを導入する場合は、正規 CLI の実行経路で終了コード・出力・自動起票の契約を検証すること |
  - id: ACT-REQ-008
    artifact: req
    operation: update
    target: docs/requirements/REQ-110.md
    target_area: "## 受け入れ条件対応"
    source_items: ["AG-005"]
    content: |
      TS-010 の行を次の行へ置き換える（削除対象の adoption-basis-verification-anchors.test.ts を恒常検証手段として名指さない）:
      | TS-010 | REQ-110-033 | 実装対象の確定における採用判断適用の検証。検証義務は case-run の workflow skill と command の手順契約が所有し、対応関係は traceability/ 配下の sidecar の verification 宣言と policy.yaml の検証対応の宣言が所有する |
  - id: ACT-DEC-001
    artifact: decision
    operation: create
    target: new:context-budget-structural-maintenance
    source_items: ["AG-001", "AG-003"]
    content: |
      ---
      id: "DEC-{採番}"
      title: "コンテキスト予算の構造による維持（削除可能性と入口統制）と advisory 報告水準の廃止"
      status: proposed
      related_reqs: [REQ-010, REQ-038, REQ-088, REQ-125]
      created: "2026-12-03"
      updated: "2026-12-03"
      relations:
        - type: relates-to
          target: DEC-065
          reason: "決定5 の IR-075 を正規ルールとする判断を置き換える"
        - type: relates-to
          target: DEC-078
          reason: "決定1〜4（advisory 報告水準の追加と IR-075 の二段階執行）を置き換える"
        - type: relates-to
          target: DEC-001
          reason: "本決定は hard control を追加せず、決定4 の7条件の立証対象ではない"
        - type: relates-to
          target: DEC-067
          reason: "仮説に基づく既存統制変更原則に従って既存統制を変更する"
      ---

      # コンテキスト予算の構造による維持（削除可能性と入口統制）と advisory 報告水準の廃止

      ## 根拠

      配布プロンプトのコンテキスト予算を個別ファイルの行数とバイト数の上限で統制すると、上限への張り付き、改行を潰した高密度化、連番の機械分割が発生し、検査指標は満たされても読みやすさと指示遵守率が改善しない。リポジトリ全体の総量キャップはプロジェクトの正当な成長を阻害する。プロンプト本文の文言をテストで固定する運用は削除を妨げ、確率的な単発事象のルール化はプロンプトへ恒久の注意書きを堆積させる。報告水準 advisory は IR-075 の第 1 段階のために加えたものであり、IR-075 の廃止によって使用するルールがなくなる。使用するルールのない報告水準を残すことは、使う予定のない機構を残すことにあたる。

      ## 決定

      1. 配布プロンプトのコンテキスト予算は、個別ファイルの行数とバイト数の数値上限によらず、削除可能性と入口統制の2つの構造によって維持する。削除可能性は、プロンプト本文の文言をテストで固定せず、記述をいつでも削除・統合・縮小できる状態を指す。入口統制は、確率的・単発事象のプロンプトへのルール化を取り込み・昇格の段階で棄却する Anti-Bloat Gate を指す。
      2. 正規整合性検査は配布プロンプトの個別ファイルの行数とバイト数の上限を検査しない。IR-075（ir-file-size）をルール登録から外し、代替の数値上限ゲートは設けない。
      3. 検証エンジンの違反の報告水準は error と warning の2値とする。advisory 報告水準は廃止し、advisory を使用するルールは導入しない。
      4. 対策の選択は、決定論的なコード・スクリプト・型・テストによる機械強制、ハーネス設定への委譲、不可逆リスクに限ったプロンプト記述の順を原則とする。プロンプトへの注意書きの追加だけを対策とする変更は原則として採用しない。プロンプトへ制約を追加する提案には、既存記述の簡素化・置換によるコンテキスト増大の抑制を伴わせる。
      5. 本決定は DEC-065 決定5 を置き換え、DEC-078 の決定1〜4（advisory 報告水準の追加と IR-075 の二段階執行）を置き換える。DEC-065 の決定1〜4 は維持する。DEC-001 決定4 の7条件は新規の hard control を追加する場合の条件であり、本決定は hard control を追加しないため立証対象ではない。Anti-Bloat Gate は取り込み・昇格の評価経路における棄却基準であり、機械検査・終了コード・検証エンジンによる強制を伴わないため、新規 hard control には該当しない。
      6. 本変更は DEC-067（仮説に基づく既存統制変更原則）に従う。目的は過剰統制と稀事象パッチの再流入を防ぐ構造の確立、仮説は「削除可能性と入口統制があれば個別ファイルの数値上限がなくても配布プロンプトのコンテキスト圧迫は管理できる」、対象範囲は配布プロンプト（コマンド・スキル・テンプレート）と intake / learning パイプライン、維持条件は QG-1〜QG-4・HITL 境界・配布境界検査・traceability の検証対応義務の既存契約、問題が判明した際の処置は Git 履歴からの復元と再評価である。効果の事前実測は行わず、未測定の効果を実証済みとして扱わない。

      ## 代替案

      - リポジトリ全体の総量キャップ: プロジェクトの正当な成長を阻害するため不採用。
      - IR-075 の維持と上限値の調整: 張り付きと機械分割の構造的原因が残るため不採用。
      - より緩い個別上限への引き下げ: 数値の根拠がなく同じ失敗様式を再生するため不採用。
      - advisory 報告水準の維持: 使用するルールがなくなるため不採用。

      ## 再評価条件

      改行を潰した高密度化や連番の機械分割が再発する、配布プロンプトのコンテキスト消費が指示遵守率の低下とともに増大する、または Anti-Bloat Gate によって本来必要な統制が棄却されたこと、もしくは失敗扱いとしない報告を必要とする違反が生じたことが判明した場合は再評価する。観測は REQ-048 と REQ-125 の評価契約に従う。

      ## 承認記録

      本 Decision は proposed として作成する。承認は Decision ライフサイクルの確認手続きに従って記録する。
  - id: ACT-DEC-002
    artifact: decision
    operation: update
    target: docs/decisions/DEC-078.md
    target_area: "## 決定"
    source_items: ["AG-003"]
    content: |
      ## 決定

      1. 検証エンジンの検出違反の報告水準（severity）に advisory を加える。advisory の違反は検出結果として省略せずに報告し、NG・Warning の集計、終了コード、失敗判定、自動起票のいずれにも含めない。全実行モード（全量実行、差分実行、ルール指定、targeted docs guard）で同じとする。ルールのカタログ severity（strict / heuristic / observation）と gate_level は変更しない。
      2. DEC-065 決定5 の IR-075 の執行は二段階とする。配布対象の全件が上限内に収まるまでの間、IR-075 は上限違反を advisory として報告し、正規整合性検査は失敗しない。全件が収まった後は error として報告し、hard fail として既存の pre-push 検査経路で検出する。検出対象、上限値、超過区分、実測値の出力は両段階で維持する。advisory を用いるルールは IR-075 の第 1 段階に限り、error や warning の違反を advisory へ格下げしない。
      3. 段階的執行は DEC-001 決定4 の7条件で次のように立証する。再現する問題は巨大コマンド・スキルによるコンテキスト圧迫と指示遵守率低下、強制に値する被害は検証忘れ・投影忘れの定着、削除・統合・縮小では防げない理由は認知的制約は文書構造でしか制御できないこと、実行可能性は行数とバイト数の決定的検査と advisory を失敗に含めない報告契約で担保されること、単一の所有者は、二段階の執行は IR-075 ルール定義、advisory を含む報告水準は検証エンジンの報告契約（REQ-010 への追加要件行）にそれぞれ一つ定まる、削減される旧機構はなし、再評価条件は切替後の運用実測と references/ 利用状況の観察とする。
      4. 本決定は DEC-065 決定5 のうち IR-075 の執行時期と報告水準を部分置換する。DEC-065 のその他の決定と、決定5 の7条件立証は維持する。
  - id: ACT-DESIGN-001
    artifact: design
    operation: update
    target: docs/designs/integrity/integrity-engine-plugin-architecture.md
    target_design:
      operation: update
      domain: integrity
      slug: integrity-engine-plugin-architecture
    target_area: "## モジュール構成（src/ 原本）"
    source_items: ["AG-001", "AG-012"]
    content: |
      ## モジュール構成（src/ 原本）
      
      原本は src/ 配下（既存 src/ 構造に準拠）とし、.opencode/ 側を投影として管理する（repo-local・配布対象外は
      維持。IR-016/IR-068 の投影マニフェストに copy 投影として登録）。
      
      - scripts/cli.ts: エントリーポイント（--changed / --emit-intake / --rule <id> / --json）
      - scripts/generate_indexes.ts: 残存ルールから integrity-rule-catalog.md と各種 README を生成
      - scripts/check_autogen_freshness.ts: インデックス鮮度検査
      - engine/types.ts: IntegrityRule、IntegrityContext、RuleViolation の型定義
      - engine/context.ts: 単一走査・AST/YAML/リンクキャッシュ構築エンジン
      - engine/runner.ts: glob フィルタリング・並列実行オーケストレータ
      - engine/reporter.ts: 標準出力フォーマットと --emit-intake 自動起票
      - rules/index.ts: 全ルールのレジストリ
      - rules/ir-001.ts 〜: 1ルール1ファイル（ルール数は rules/index.ts の登録が正）
      - lib/: 共通ユーティリティ（minimal-yaml、glob_walk 等）
      - trusted-distribution-gate/: 配布境界検証モジュール群
      - data/: distribution-targets.yaml、skill-projection-manifest.yaml
  - id: ACT-DESIGN-002
    artifact: design
    operation: update
    target: docs/designs/integrity/integrity-engine-plugin-architecture.md
    target_design:
      operation: update
      domain: integrity
      slug: integrity-engine-plugin-architecture
    target_area: "## 保持する検査能力"
    source_items: ["AG-001", "AG-012"]
    content: |
      ## 保持する検査能力
      
      旧構造から以下の検査能力を新構造へ移行して保持する: sidecar malformed-declarations 重複キー検出
      （REQ-117-006）、未追跡かつ gitignore 管理対象外ファイル検出（REQ-010-084）、既知混入形の異言語文字混入
      検出（REQ-010-083）、残存24ルールの全検出内容。
  - id: ACT-DESIGN-003
    artifact: design
    operation: update
    target: docs/designs/quality/quality-specs.md
    target_design:
      operation: update
      domain: quality
      slug: quality-specs
    target_area: "## 文書品質ルール"
    source_items: ["AG-001"]
    content: |
      ## 文書品質ルール
      
      以下の文書品質ルールの原本 Design として機能する（rule-ownership.md 参照）:
      
      - 配布コマンド、SKILL.md と references/ の行数・UTF-8 バイト数の上限は設けない（コンテキスト予算は構造で維持する。REQ-125-015）。
        コマンド Design 文書（docs/designs/commands/*.md、_template.md を除く）は
        YAML Frontmatter を含む総行数 250 行以内とする。
      - 肥大時の解消手段: メインファイルは制御フロー骨格（150〜200行目標）とし、詳細仕様・判定マトリクス・
        委譲プロンプトテンプレート・異常系手順は references/<name>/ 配下へ分離する（段階的開示）
      - 執筆完了基準（Authoring DoD）: 行数、Steps、共通化、正規パス（`canonical path`）
  - id: ACT-DESIGN-004
    artifact: design
    operation: update
    target: docs/designs/workflows/context-budget-execution.md
    target_design:
      operation: update
      domain: workflows
      slug: context-budget-execution
    target_area: "## 配布文書の予算"
    source_items: ["AG-001"]
    content: |
      ## 配布文書の予算
      
      配布文書のコンテキスト予算は、個別ファイルの行数と UTF-8 バイト数の上限による検査によらず、削除可能性と入口統制の2つの構造によって維持する（REQ-125-015）。削除可能性は、プロンプト本文の文言をテストで固定せず、記述をいつでも削除・統合・縮小できる状態を指す。入口統制は、確率的・単発事象のプロンプトへのルール化を取り込み・昇格の段階で棄却する Anti-Bloat Gate を指す。分割では入口判定、必須手順、禁止事項、停止条件とゲートを維持し、スキルの分割先は親 SKILL の条件分岐表、コマンドの分割先はコマンドまたは既存消費入口から参照する。
  - id: ACT-DESIGN-005
    artifact: design
    operation: update
    target: docs/designs/workflows/workflow-skill-model.md
    target_design:
      operation: update
      domain: workflows
      slug: workflow-skill-model
    target_area: "## 実行時 SKILL 本文と条件付き参照"
    source_items: ["AG-001"]
    content: |
      ## 実行時 SKILL 本文と条件付き参照
      
      対象の本文は入口判定、必須ステップ順序、禁止事項、ゲート条件、詳細参照の発火条件とリンクを保持する。例外処理、復旧、稀なエッジケース、詳細例とテンプレートは、対応する `references/` に置き、該当時だけ読む。通常経路の一括読込や参照先への規範の置き忘れを生じさせない。
      
      配布対象文書の行数とサイズの上限による検出は行わない（REQ-125-015）。`lint_skills` は description の個別・集約予算、構造、投影同期と整合性を検査し、個別ファイルの本文サイズの上限は検査しない。全配布 `SKILL.md` に対し、公開節名（B2-1・B2-2）および必須規範を保持したまま `references/` へ詳細手順・長大表を分離する（REQ-125-013）。本文の膨張は推奨しない。
  - id: ACT-DESIGN-006
    artifact: design
    operation: update
    target: docs/designs/skills/agentdev-skill-authoring.md
    target_design:
      operation: update
      domain: skills
      slug: agentdev-skill-authoring
    target_area: "## 提供する判断、操作"
    source_items: ["AG-006"]
    content: |
      ## 提供する判断、操作
      
      - 5軸評価基準（明確性、完全性等）
      - 500行ガバナンス（超過時 `references/` 抽出が必須、400行超で推奨）
      - トリガー設計（description へのトリガー表現。`USE FOR:` / `DO NOT USE FOR:` の記載は必須としない）
      - 段階的開示
      - Frontmatter 規約
      - 複雑構造の扱い
      - See Also 規約
      - アンチパターン検出
  - id: ACT-DESIGN-007
    artifact: design
    operation: update
    target: docs/designs/skills/agentdev-skill-authoring.md
    target_design:
      operation: update
      domain: skills
      slug: agentdev-skill-authoring
    target_area: "## 現在の動作"
    source_items: ["AG-006"]
    content: |
      ## 現在の動作
      
      - 簡潔さ優先
      - 500行超で `references/` 抽出が必須、400行超で推奨
      - description にトリガーを必要な範囲で記述する（`USE FOR:` / `DO NOT USE FOR:` の記載は必須としない）
      - 実行時パス（`.opencode/skills/`）と source path（`src/opencode/skills/`）の区別
      - サブエージェント編集安全性
      - スキル本文と references の project docs 参照は skill extension に集約する（Design `../foundations/project-extensions.md`）
        - スキル本文・references に具体的な project docs 内部パス（`docs/designs/{foundations,responsibilities,quality,integrity,local,authoring,commands,skills,workflows}/**`）を直接記述しない
        - 実行時に読むべき docs は `.agentdev/extensions/skills/<skill>.yaml` の `context` へ移す
        - skill extension はスキル単位で1ファイルに集約し、reference ごとの extension は作らない
        - スキルは呼び出し元コマンドから渡された解決済み文脈を優先し、skill extension は不足分の追加文脈として扱う
  - id: ACT-DESIGN-008
    artifact: design
    operation: update
    target: docs/designs/skills/agentdev-skill-authoring.md
    target_design:
      operation: update
      domain: skills
      slug: agentdev-skill-authoring
    target_area: "## 検証観点"
    source_items: ["AG-001", "AG-006"]
    content: |
      ## 検証観点
      
      - トークン予算
      - トリガー精度（description のトリガー表現。Workflow Skill の単独起動防止トリガー項の有無）
      - テスト対象（プロンプト本文の日本語文言を文字列照合で固定するテストが存在しないこと。テストはコード / CLI の振る舞いと構造不変条件のみを対象とすること）
      - 構造チェック
      - アンチパターン検出
      - 参照先実ファイル存在確認（skill 本文から `references/`、`scripts/`、`templates/` 等へのパス参照が実ファイルを指すこと。参照のみが存在し実ファイルが不存在する状態を査読で検出する）
  - id: ACT-DESIGN-009
    artifact: design
    operation: update
    target: docs/designs/skills/agentdev-skill-authoring.md
    target_design:
      operation: update
      domain: skills
      slug: agentdev-skill-authoring
    target_area: "## skill 記述基準（層1〜3）"
    source_items: ["AG-006"]
    content: |
      ## skill 記述基準（層1〜3）
      
      ### 層1: description のコスト抑制
      
      - description は機能概要とトリガーを伝える最小限の長さとする。単体上限 600 文字（検証不通過）、集約予算は平均 350 文字 × N（N = SKILL.md 実ファイル数、超過時 warn）、OpenCode 仕様上限 1024 文字は検証不通過の安全線とする
      - description に運用規則、内部 ID、soft guard マーカー語（`soft guard`、`直接起動`）を含めない。それらは本文または権威文書へ置く
      
      ### 層2: 記述の単一所属
      
      - description は機能 1 文で始め、誤トリガー対策が必要な場合に Do NOT use（少数項目）を置く。`USE FOR:` / `DO NOT USE FOR:` の記載を必須としない。他スキルの責務一覧を DO NOT USE FOR として列挙しない。経路案内は README 入口表へ集約する
      - 本文に `## USE FOR` / `## DO NOT USE FOR` セクションを description と二重に保持しない
      - 制約・ガードレールは command か skill のいずれか一方だけが所有する。「詳細は〜参照」の定型はファイル内 1 回まで。機械検査化に必要な例外規則は次のとおり: (1) project extensions 読込の boilerplate 行（5セクション読み込み手順の定型参照行）は消費対象、(2) project-extensions スキル本文の定義言及（extension 機構そのものの説明としての参照）は例外扱いとする
      - references/ の分割は相互排他または稀にしか併用しない文脈に限る。頻用併用の内容は分割しない。300 行超の参照ファイルは目次を付ける
      - 頻用併用信号規則: 参照選択表の同一行に複数の reference が併記されている状態は頻用併用の信号であり、統合候補として審査する（PR #2187 の統合実績に基づく）。併記が常態化する場合は当該 references の統合を検討する
      
      ### 層3: 指示のスタイル
      
      - 工程は前提条件・出力契約・検証基準で記述する。決定論性は検証（QG・validator）で保証する
      - 同一スキル内のルールは少数の不変条件へ集約する（目安: 主要不変条件 10 件以内/スキル、超過時は変換対照表へ例外理由を記録）
      - 否定命令は硬い境界（課金・認証・破壊的操作の禁止等）に限って使う。工程上の選好は肯定形の不変条件で表現する
      - harness や実行基盤の責務・既定動作の再説明を配布物に書かない
      - Markdown 見出し・表などの構造は維持し、削るのは分量と手続き性とする
      
      ### 機械検査（本 Design 検証観点への追加）
      
      検証不通過: 1024 超過、単体 600 超過、USE FOR 二重保持、description 内マーカー語・内部 ID、簡潔トリガー項欠落（AG-004)、300 行超 references の目次欠落。warn: 集約予算（平均 350×N）超過。実装は既存検査枠組み（repo-agentdev-integrity / docs-check）へ規則追加する
      
      ### テスト対象（プロンプト本文の文言を固定しない）
      
      - テストはコード / CLI の振る舞いと構造不変条件のみを対象とする。SKILL.md や references/ のプロンプト本文の日本語文言を文字列照合で固定する検証を書かない
      - 記述削減・抽象化・機械的リライトに先立つ固定トークンの事前 grep は行わない。変更により構造不変条件が変わった場合は、構造を固定する契約テストの期待値を更新する
      - Workflow Skill の単独起動防止トリガー項など、ハーネスの起動判定が依存する構造要素は構造不変条件として検証できる
  - id: ACT-DESIGN-010
    artifact: design
    operation: update
    target: docs/designs/skills/agentdev-workflow-templates.md
    target_design:
      operation: update
      domain: skills
      slug: agentdev-workflow-templates
    target_area: "### 構造変更 PR の完了条件と契約テスト期待値"
    source_items: ["AG-006"]
    content: |
      ### 構造変更 PR の完了条件と契約テスト期待値
      
      - 構造変更（command、skill、template の構造様式変更）を伴う PR の完了条件には、当該構造を固定する契約テストの期待値更新を明示的に含める
      - 期待値は構造不変条件で表し、プロンプト本文の文言断片は埋め込まない（agentdev-skill-authoring Design「テスト対象」）
  - id: ACT-DESIGN-011
    artifact: design
    operation: update
    target: docs/designs/skills/agentdev-learning-pipeline.md
    target_design:
      operation: update
      domain: skills
      slug: agentdev-learning-pipeline
    target_area: "## 提供する判断、操作"
    source_items: ["AG-007", "AG-008", "AG-009", "AG-011"]
    content: |
      ## 提供する判断、操作
      
      - inbox entry スキーマ（13フィールド。見出しは `## YYYY-MM-DD: タイトル` 形式）。スキーマの詳細実体は `references/inbox-and-evaluation-schema.md` の Inbox Entry Schema が所有する
      - 問題クラス分類基準
      - 意味評価の方針（固定軸・点数採点を設けず、評価根拠を意味記述する）
      - Anti-Bloat Gate（確率的・単発事象のルール化の棄却、Code over Prompt の対策優先順位、最小記述・既存置換。プロンプトを変更する昇格には構造的欠陥または複数回再現の証拠を必須とする。REQ-088-003）。取り込み・昇格の段階ではプロンプトへの注意書きのみを対策とする候補の棄却として適用し、実現先の選択は req-define が行う
      - evaluation-report スキーマ
      - prune 方針（昇華時必須）
      - 処分区分（7処分区分 + duplicate）
      - artifact lifecycle（inbox → deferred → promoted）。`deferred/` は deferred カテゴリ（7廃棄判定カテゴリの1つ）のエントリだけでなく、未処理・保留中・再評価対象のエントリも保持する多状態の living pool である
      - 構造改善先分類（学びの反映先評価。REQ-038-005）
  - id: ACT-DESIGN-012
    artifact: design
    operation: update
    target: docs/designs/skills/agentdev-learning-capture.md
    target_design:
      operation: update
      domain: skills
      slug: agentdev-learning-capture
    target_area: "## 目的"
    source_items: ["AG-010", "AG-011"]
    content: |
      ## 目的
      
      エージェントが自律的に検知、回避、修正した問題のうち、構造的欠陥または再現性のある事象から学びを抽出し、ユーザー承認なしで `.agentdev/backlog/learning/inbox/` に蓄積する。
  - id: ACT-DESIGN-013
    artifact: design
    operation: update
    target: docs/designs/skills/agentdev-learning-capture.md
    target_design:
      operation: update
      domain: skills
      slug: agentdev-learning-capture
    target_area: "## 提供する判断、操作"
    source_items: ["AG-010"]
    content: |
      ## 提供する判断、操作
      
      - 自律的検知、抽出
      - 1トピック1ファイル形式での learning item 生成: 保存先は .agentdev/backlog/learning/inbox/YYYY-MM-DD-<slug>.md
        （命名規則と YAML Frontmatter スキーマ〔id: learn-YYYYMMDD-<slug>、created_at: YYYY-MM-DD、source、
        status: inbox〕は .agentdev/backlog/intake/inbox/ と同一構造とする）。ファイル本文は13フィールド形式
        （問題事象、発生局面、検知方法、根本原因、自律対応内容、ユーザー確認有無、Decision/REQ/spec 影響、
        横展開観点、再発条件、予防策候補、想定反映先、関連、タグ）を保持する
      - Split Rule（learning vs intake 分離）
      - 保存対象の絞り込み（構造的欠陥または再現性のある事象のみ。単発の確率的ミスは蓄積しない）
      - 閾値チェック（inbox ディレクトリ内の item 15件以上で promote 提案）
  - id: ACT-DESIGN-014
    artifact: design
    operation: update
    target: docs/designs/skills/agentdev-learning-capture.md
    target_design:
      operation: update
      domain: skills
      slug: agentdev-learning-capture
    target_area: "## 現在の動作"
    source_items: ["AG-010", "AG-011"]
    content: |
      ## 現在の動作
      
      - ユーザー承認なしで `inbox/` に追記
      - git 永続化は呼出元 command（case-ready / case-revise / case-open / case-close）の責務（後述「呼出元 command 契約」参照）
      - 実観測ベース（実際に検知、回避、修正した問題のみ）
      
      - 保存対象は構造的欠陥または再現性のある事象に限定する。LLM の確率的な見落とし・手順抜け・単発の環境揺らぎは保存しない（REQ-038-001）
  - id: ACT-DESIGN-015
    artifact: design
    operation: update
    target: docs/designs/skills/agentdev-learning-capture.md
    target_design:
      operation: update
      domain: skills
      slug: agentdev-learning-capture
    target_area: "## 検証観点"
    source_items: ["AG-010"]
    content: |
      ## 検証観点
      
      - 実観測ベースか（実際に検知、回避、修正した問題のみ）
      - 13フィールドの完備性
      - learning と intake の分離遵守（Split Rule）
      
      - 保存対象が構造的欠陥または再現性のある事象に限定されているか（単発の確率的ミスを蓄積していないか）
  - id: ACT-DESIGN-016
    artifact: design
    operation: update
    target: docs/designs/skills/agentdev-intake-pipeline.md
    target_design:
      operation: update
      domain: skills
      slug: agentdev-intake-pipeline
    target_area: "## 提供する判断、操作"
    source_items: ["AG-007", "AG-011"]
    content: |
      ## 提供する判断、操作
      
      - 期間解釈（「直近1週間」「今月」等）
      - データ取得（gh CLI によるクローズ済み Issue/PR 取得）
      - 構造的検出
      - LLM 全文解析
      - intake item 生成
      - Review 観点、採用/保留/却下判定（確率的・単発事象をプロンプトへのルール追加対象から棄却する Anti-Bloat Gate を含む。REQ-088-003）
      - Split Rule（intake / learning 分離）
      - Git 永続化手順

  - id: ACT-DESIGN-017
    artifact: design
    operation: update
    target: docs/designs/commands/case-run.md
    target_design:
      operation: update
      domain: commands
      slug: case-run
    target_area: "### 検証義務に基づく試験範囲選択"
    source_items: ["AG-006"]
    content: |
      ### 検証義務に基づく試験範囲選択
      
      詳細は references/supporting-sections.md および Skill の references/test-scope-selection.md を参照（遅延読み込み）。
      case-run は case-ready で確定された検証範囲を実行する。実行試験範囲の選択では、変更ファイルに直接対応する試験に加え、変更対象を参照・消費する試験（配布物のパス・構造・期待値を参照する契約試験（期待値は構造不変条件で表す。agentdev-skill-authoring Design「テスト対象」）、./scripts 配下の試験を含む）を評価対象に含める。具体例として、配布 skill の references や command 本文を変更する Case では、当該配布物を参照する試験を選択根拠として列挙し、除外する場合はその根拠を記録する。既存機構（テスト影響範囲検出 gate、変更誘発境界リスク分析）の適用拡大であり、新しい品質ゲート・恒久台帳は追加しない（REQ-017-022）。
  - id: ACT-DESIGN-018
    artifact: design
    operation: update
    target: docs/designs/commands/case-ready.md
    target_design:
      operation: update
      domain: commands
      slug: case-ready
    target_area: "## 受け入れ義務の実行構成への投影完全性（REQ-061-041/042、REQ-017-021〜023、RU-20261004-08）"
    source_items: ["AG-006"]
    content: |
      ## 受け入れ義務の実行構成への投影完全性（REQ-061-041/042、REQ-017-021〜023、RU-20261004-08）
      
      Definition 受入と実行構成確定における受け入れ義務保存の実行時投影。
      
      - 設計PR受入の忠実性確認は、req-define での最新合意内容との照合を含む。必須受け入れ義務の欠落・縮小・反転を検出した場合は merge しない。
      - 実行契約・実行構成の確定時、対象要件行と受け入れ義務が各実行単位（Standard Case では対象 Case、Epic では各 Child 実行単位または Epic 横断最終検証義務）のいずれかに対応付けられていることを確認する。対応先のない義務が存在する場合は投影不完全として実行準備完了（ready 遷移）としない。
      - 完了条件は各条件について検証義務（何を証明するか、どの範囲で成立するか、いかなる反例で不合格か）と検証手段（具体的なテスト・コマンド等）を区別して Issue 本文へ確定する。
      - 実行契約を生成した合意の変更が発生し影響する場合は、当該実行契約への反映と読み戻し確認が成立するまで、旧実行契約に基づく新規 dispatch または最終受け入れを行わない。
      - Case / Issue / PR 本文の書込み前に、適用対象の workflow extension rules を解決・適用する必須前置工程を持つ（REQ-017-024）。投稿後の検査を前置規律の代替にしない。
      - 完了条件・実現方針への投影は、合意された検証義務、必要な証明水準、権限、および利用者等が必須と指定した検証手段を保持する。必須指定のない内部手順や検証環境の具体化は、許可範囲内で実行担当が選択できる裁量として扱い、実行契約で固定しない（REQ-017 の新要件行、RU-0270）
      - 予見された検証環境の必要条件（環境の種別、検証範囲、利用上の制約、後片付け責任）は、通常と異なる環境を必要とする Case で完了条件・実現方針へ反映する。通常の小規模変更に特殊な検証環境の計画や管理記録を一律に要求しない（RU-0270）
      - 検証義務の範囲を確定する際、変更対象を参照・消費する試験（変更ファイルに直接対応しない試験を含む）までを評価対象に含める。配布物の skill・command・script や references を変更する Case では、当該配布物のパス・構造・期待値を参照する契約試験（./scripts 配下の試験を含む。期待値は構造不変条件で表す。agentdev-skill-authoring Design「テスト対象」）を完了条件の検証手段へ反映する。既存の検証範囲選択手順への具体例の補足であり、新しい一律検査・検査機構・品質ゲートは追加しない（REQ-017-022）。
  - id: ACT-DESIGN-019
    artifact: design
    operation: update
    target: docs/designs/integrity/integrity-engine-plugin-architecture.md
    target_design:
      operation: update
      domain: integrity
      slug: integrity-engine-plugin-architecture
    target_area: "## IntegrityRule インターフェース"
    source_items: ["AG-003"]
    content: |
      ## IntegrityRule インターフェース
      
      RuleViolation は ruleId、severity（error / warning）、filePath、line（任意）、message、remediationHint（任意）を
      持つ。IntegrityRule は id、slug、title、description、relatedReqs、targetGlobs（差分実行のトリガーパス）、
      globalScan（全体整合が必要な相互参照系は true）、severity、check(ctx) を持つ。
      
      RuleViolation の severity は検出時の報告水準であり、ルールの severity（カタログ表記）とは別の属性である。
  - id: ACT-DESIGN-020
    artifact: design
    operation: update
    target: docs/designs/integrity/integrity-engine-plugin-architecture.md
    target_design:
      operation: update
      domain: integrity
      slug: integrity-engine-plugin-architecture
    target_area: "## 差分実行・自動起票ランナー"
    source_items: ["AG-003"]
    content: |
      ## 差分実行・自動起票ランナー
      
      cli.ts --changed は git diff --cached --name-only（ステージング空の場合は git diff --name-only HEAD）から
      変更ファイル一覧を取得し、各ルールの targetGlobs と照合し、マッチするルール（と globalScan: true の最小限の
      相互参照ルール）のみを並列実行する。変更ファイルが対象外のみの場合は即座に Exit Code 0 で終了する。
      cli.ts --emit-intake は severity: warning の RuleViolation を
      .agentdev/backlog/intake/inbox/YYYY-MM-DD-auto-<rule-id-lower>.md として自動生成し、同一 rule-id の自動起票
      ファイルが既に存在する場合は新規作成せずスキップする（冪等性）。
      
      差分実行（--changed）と対象指定実行（--files、--rule）の規則選択は、規則ごとの targetGlobs に対して照合する。glob パターンの正規表現への変換結果のキャッシュはパターン文字列をキーとし、規則間で添字を共有する配列を使わない。選択結果はレジストリへの登録順序に依存せず、変更ファイルに対応する規則の選択漏れと対象外の規則の誤選択を検出する回帰試験を持つ（REQ-010-087）。
  - id: ACT-DESIGN-021
    artifact: design
    operation: update
    target: docs/designs/integrity/integrity-engine-plugin-architecture.md
    target_design:
      operation: update
      domain: integrity
      slug: integrity-engine-plugin-architecture
    target_area: "## テスト構成"
    source_items: ["AG-003"]
    content: |
      ## テスト構成
      
      scripts/rules/rules.test.ts が残存ルールの正常系・異常系をインメモリ IntegrityContext モックで検証する。
      trusted-distribution-gate の境界テストは boundary-pipeline.test.ts・boundary-gate.test.ts に統合する。
  - id: ACT-DESIGN-022
    artifact: design
    operation: update
    target: docs/designs/integrity/integrity-contracts.md
    target_design:
      operation: update
      domain: integrity
      slug: integrity-contracts
    target_area: "## レポート形式（Report Format）"
    source_items: ["AG-003"]
    content: |
      ## レポート形式（Report Format）
      
      検査結果のレポート形式:
      
      - 出力先: `.agentdev/integrity/reports/`
      - 形式: JSON / Markdown
      - スキーマ: チェック項目ごとの status（OK / NG / warning / info）+ 検出事項一覧
      
      RuleViolation の severity は検出時の報告水準（error / warning）であり、深刻度分類の catalog severity（strict / heuristic / observation）とは別の属性である。
      
      ### TargetedDocsReport 型契約（targeted-docs-guard-implementation.md Phase 2）
      
      検証エンジン cli.ts --workflow（targeted docs guard。明示対象指定による変更文書限定検査）の JSON 出力型である TargetedDocsReport の型定義を固定する。
      必須フィールド: workflow, files_checked, coupled_files_checked, unchecked_reasons, failures, warnings, doc_map_update_required, spec_readme_update_required, requirements_readme_update_required, full_docs_check_recommended, extensions_check_required, declared_files_check。
      上記リストのみを必須フィールドとし、それ以外を許容しない。
      型/戻り値/JSON/text出力/テストが一致する契約とする。
      `files_checked` は入力列挙の写しではなく、実在確認と workflow profile（appliesTo）による絞り込みを通過した実検査対象集合である。入力から除外されたパスは `unchecked_reasons`（not-found / out-of-profile）で機械検証可能に報告し、ワークフロー側は files_checked と検査対象変更ファイルの一致確認に使用する。
  - id: ACT-DESIGN-023
    artifact: design
    operation: update
    target: docs/designs/commands/case-close.md
    target_design:
      operation: update
      domain: commands
      slug: case-close
    target_area: "### 最終検証の実行（検証義務に基づく試験範囲選択）と tmp 残存確認"
    source_items: ["AG-006"]
    content: |
      ### 最終検証の実行（検証義務に基づく試験範囲選択）と tmp 残存確認

      詳細は references/close-procedures.md を参照（遅延読み込み）。
      case-close は、選択された検証範囲の記録（PR 本文検証差分セクションまたは verify-only closure の SSoT コメント）を照合し、関連試験の欠落を QG-4 検査観点 10（agentdev-quality-gates の qg-4-viewpoints-10-11.md）により実行担当から独立して評価する。評価では、変更対象を参照・消費する試験（配布物のパス・構造・期待値を参照する契約試験（期待値は構造不変条件で表す。agentdev-skill-authoring Design「テスト対象」）、./scripts 配下の試験を含む）が評価対象に含まれているかを確認し、関連試験の欠落、根拠のない除外、0 件実行の成功扱いを不合格とする。既存規定の適用是正であり、新しい一律検査・検査機構・品質ゲートは追加しない（REQ-032-047、REQ-032-048）。

conflict_resolutions:
  - id: CR-001
    conflict: "DEC-065 決定5（IR-075 を正規ルールとする）と DEC-078 決定2〜4（IR-075 の二段階執行）は accepted であり、IR-075 の廃止はこれらと矛盾する"
    resolution: "新しいあるべき状態（削除可能性と入口統制によるコンテキスト予算の維持）の意思決定があるため、新規 Decision を作成して置き換える。旧 Decision の本文は変更せず、関係は新規 Decision の relations に記録する（DEC-078 が DEC-065 を部分置換した際の様式）。ただし DEC-078 の 29 行目の削除済み要件行の引用「（REQ-125-019）」の除去は、意味を変えない参照修正として利用者判断（UQ-008、CR-017）により認める。advisory 報告水準は利用者判断（UQ-004、CR-012）により廃止する"
  - id: CR-002
    conflict: "REQ-125-015 は行数とサイズの上限の唯一の所有者として数値上限を定め、REQ-125-005・REQ-125-013・REQ-125-019 が 015 を参照している"
    resolution: "015 は行 ID を維持して構造による維持の要件へ置き換え、019 は削除し、005 と 013 は 015 への参照を外す。数値上限の要件としての意味は失わせ、代替の数値上限は設けない"
  - id: CR-003
    conflict: "agentdev-skill-authoring の USE FOR / DO NOT USE FOR 必須の削除と、Workflow Skill の単独起動防止の soft guard（REQ-027-002）が DO NOT USE FOR トリガー項に依存すること"
    resolution: "soft guard のトリガー項は必須規定の削除対象から外し、agentdev-skill-authoring Design の検証観点とテスト対象の節に「Workflow Skill の単独起動防止トリガー項」として明示する。同 Design の「適用対象」節は見出し正規化で「### 適用対象」と重複して一意に指定できないため更新対象から外した（現行記述は必須規定ではない）"
  - id: CR-004
    conflict: "原則2（Code over Prompt）は対策の実現先の選択を制約するが、REQ-038-005 は learning-promote が実現先の分類・マッピングを行わないと定める"
    resolution: "learning-promote と intake-promote では、プロンプトへの注意書きのみを対策とする候補を棄却する入口フィルタとして適用し、実現先の選択は req-define が行う。対策優先順位の正は REQ-125 の新規行が所有する"
  - id: CR-005
    conflict: "skills_structure.test.ts は維持対象の構造テストだが、agentdev-skill-authoring の廃止予定の文言（固定トークン事前 grep 等）を期待値として固定している"
    resolution: "当該の固定ブロックを削除する。新しい方針を文言で固定し直さず、構造不変条件のみを検証する"
  - id: CR-006
    conflict: "workflow-templates Design と PR テンプレート（pr_desc.md）は固定トークン事前 grep の実施記録欄を設けており、agentdev-skill-authoring の改訂と矛盾する"
    resolution: "Design の当該節を期待値は構造不変条件で表す規定へ置き換え、PR テンプレートの確認欄を削除する"
  - id: CR-007
    conflict: "REQ-123 の目的は準拠原則として IR-075 を挙げている"
    resolution: "IR-075 への言及を目的から外す（DEC-067 への準拠は維持する）"
  - id: CR-008
    conflict: "req-define Design の停止状態では未解決の本質的課題が残る場合は draft を保存しない"
    resolution: "利用者から draft を保存して停止報告する旨の明示指示を受けているため、未解決の利用者判断事項を auto_gate へ記録した状態で auto_ready: false として保存した。UQ-001〜UQ-007 は利用者回答（UQ-005 は監督判断。CR-009〜CR-015）により解消し、未解決の判断が残らないため auto_ready: true とする"
  - id: CR-009
    conflict: "agentdev-skill-authoring の USE FOR / DO NOT USE FOR 必須の撤廃に対し、lint_skills.ts の USE FOR trigger・DO NOT USE FOR trigger の欠落 warn、skills_structure.test.ts の USE FOR / DO NOT USE FOR の存在確認、REQ-002-014・REQ-002-018 の必須表現が USE FOR を必須として扱う（RU-0339 の対象ファイル一覧の範囲外）"
    resolution: "利用者回答（UQ-001、案B。監督経由）により、上記を任意に揃える。lint_skills.ts と lint_skills.test.ts の当該 warn とそのテスト、skills_structure.test.ts の USE FOR / DO NOT USE FOR の存在確認を削除し、REQ-002-014・REQ-002-018 の必須表現を緩和する（ACT-REQ-006、RA-014）。REQ-027-002 の Workflow Skill 単独起動防止トリガー項は目的が異なるため必須のまま維持する。USE FOR を宣言した場合の二重保持の検査（単一所属）は必須を前提としないため削除対象に含めない"
  - id: CR-010
    conflict: "RU-0339 が純粋 prose-pin テストとして削除対象とする 25 ファイルのうち、prepare_definition_pr.test.ts は実モジュールを検証する機能テスト、end-to-end-contract.test.ts と wave-composition-purity.test.ts は本番モジュールを動かさないテスト内模擬を含み、RU の「機能テストは維持する」との区分との対応が定まっていない"
    resolution: "利用者回答（UQ-002。監督経由）により、prepare_definition_pr.test.ts は維持し、削除対象を 24 ファイル（受け入れ条件3 の件数は 24）とする。end-to-end-contract.test.ts と wave-composition-purity.test.ts は削除する。AG-004・AG-005・AG-014・RA-003・RA-008・TS-005・TS-006 に反映した"
  - id: CR-011
    conflict: "削除対象テストを traceability sidecar の verification 宣言から外すと、削除対象テストのみが検証手段だった要件行が検証対応を失う（24 ファイルの削除で 49 行。REQ-108 17、REQ-114 13、REQ-004 9、REQ-030 2、REQ-125 2、REQ-003・REQ-005・REQ-034・REQ-035・REQ-101・REQ-110 各 1）。REQ-012-030 は未指定の要件行を検証対応必須として扱い、REQ-110 の TS-010 行は削除対象テストを恒常検証手段として名指す。IR-075 の削除によって REQ-125-004・REQ-125-013 も検証対応を失う"
    resolution: "利用者回答（UQ-003、案A。監督経由）により、生存する構造・CLI テストで同じ不変条件を検証できる行は付け替え、文面のみに依存する行は根拠を記録して traceability/policy.yaml へ検証対応任意（optional）として登録する。REQ-110 の TS-010 行は削除対象テストの名指しを外す行更新として ACT-REQ-008 に反映した。AG-005・RA-004・RA-010・TS-006 に反映した"
  - id: CR-012
    conflict: "DEC-078 決定1 は検証エンジンの報告水準に advisory を加え、REQ-010-086 がこれを要件として定めるが、advisory を用いるルールは IR-075 に限られ、IR-075 の廃止によって使用箇所がなくなる"
    resolution: "利用者回答（UQ-004、案B。監督経由）により、advisory 報告水準を廃止する。使用箇所がゼロになる機構は残さない（AGENTS.md 最上位制約1・2）。REQ-010-086 の削除（ACT-REQ-007）、engine 実装と advisory 系テストの削除、references/gate-levels.md と SKILL.md の該当節の削除、投影の同期（RA-012）、DEC-078 の決定1〜4 を置き換える新規 Decision（ACT-DEC-001）を AG-003 に反映した"
  - id: CR-013
    conflict: "Anti-Bloat Gate の原則2（Code over Prompt）・原則3（最小記述・既存置換）の配置先について、本 draft は REQ-125 への新規行（案A）、アーキテクチャ助言は REQ-088 への集約（案B）を示した"
    resolution: "監督の判断（UQ-005。利用者の明示回答ではない）により、ドラフトの案A（原則2・3 を REQ-125 に新規行として置く）のまま確定する。ACT-REQ-003〜005 は変更しない"
  - id: CR-014
    conflict: "RU-0339 は agentdev-skill-authoring から固定トークン事前 grep の規定を削除するが、同一内容の規定が agentdev-command-authoring・agentdev-workflow-case-run・agentdev-workflow-case-ready と対応する Design にあり、skill-authoring だけ改訂すると配布スキル間で手順が揃わない"
    resolution: "利用者回答（UQ-006、案B。監督経由）により、agentdev-command-authoring（command-authoring-standards.md）、agentdev-workflow-case-run（delegation-launch.md）、agentdev-workflow-case-ready（execution-contract.md）と対応する Design から固定トークン事前 grep の規定を削除し、文面 pin 禁止・構造不変条件による検証の方針へ統一する（AG-006、RA-013、ACT-DESIGN-017・018）。回答で名指されなかった agentdev-workflow-case-run の step-s3-gates.md（STEP-S3-7）と test-scope-selection.md、docs/knowledge/structure-migration-followup-checklist.md の期待値更新観点の項目、agentdev-workflow-case-close の同一規定は UQ-007 に残し、利用者回答（UQ-007、案A。CR-015）により同じ規定へ揃える"
  - id: CR-015
    conflict: "UQ-006 の回答で名指された agentdev-command-authoring の references/command-authoring-standards.md、agentdev-workflow-case-run の references/delegation-launch.md、agentdev-workflow-case-ready の references/execution-contract.md と対応する Design のほかに、固定トークン事前 grep の規定と配布物の文言を参照する pin 試験を検証範囲へ含める規定が、agentdev-workflow-case-run の references/step-s3-gates.md（STEP-S3-7）と references/test-scope-selection.md、agentdev-workflow-case-close の references/final-verification.md と docs/designs/commands/case-close.md（pin 試験を実行していない case を関連試験の欠落として不合格とする規定）、docs/knowledge/structure-migration-followup-checklist.md（期待値更新観点の項目）に残る"
    resolution: "利用者回答（UQ-007、案A。監督経由）により、上記 4 箇所すべてから pin 試験を関連試験として扱う（未実行を欠落不合格とする）規定を削除し、期待値は構造不変条件で表す契約試験を評価対象とする規定へ統一する。AG-006、RA-013、TS-019、OU-002 に反映し、case-close の Design は ACT-DESIGN-023 が保存する"
  - id: CR-016
    conflict: "draft-meta の adversarial_review の F-08 の記録にある ID「REQ-0103-097」が不整形である（出所は src/common/skills/repo-agentdev-integrity/scripts/lint_skills.ts の USE FOR trigger・DO NOT USE FOR trigger の欠落 warn のブロック内のコメントで、docs/requirements に該当する行は存在しない）"
    resolution: "利用者判断（UQ-007 への回答に併記。監督経由）により、修正しない。当該 ID は RA-014 が削除する warn のブロック内のコメントにあり、実装時に当該ブロックごと削除される見込みである"
  - id: CR-017
    conflict: "ACT-REQ-001 が REQ-125-019 を要件表から削除すると、docs/decisions/DEC-078.md の 29 行目（決定3）の「IR-075 ルール定義（REQ-125-019）」が存在しない要件行を引用し、整合性検査の IR-067（参照する REQ 行の存在）が 1 件失敗する。AG-003 の「旧 Decision の本文は変更せず」と TS-012 の「旧 Decision の本文に差分がないこと」が、受け入れ条件 6 の 3 検査の通過と両立しない。status の変更は解消にならず、docs/decisions/*.md は検査対象で retired/ への置き場所もない（case-open の子セッションで観測）"
    resolution: "利用者判断（UQ-008、案A。監督経由。回答では判断7）により、DEC-078 の 29 行目から括弧書きの引用「（REQ-125-019）」を除去することのみを認める。決定内容は変えず、code span など検査の例外に当たる書き方にはしない。DEC-065 と、これ以外の旧 Decision の本文は変更しない。AG-003・TS-012 に反映し、編集は ACT-DEC-002 が保存する"

operation_units:
  - ou_id: OU-001
    source_ru: RU-0339
    target_req: REQ-125
    target_design:
      - docs/designs/integrity/integrity-engine-plugin-architecture.md
      - docs/designs/quality/quality-specs.md
      - docs/designs/workflows/context-budget-execution.md
      - docs/designs/workflows/workflow-skill-model.md
    operation: update
    scale: large
    depends_on: []
    recommended_order: 1
    issue_policy: epic
  - ou_id: OU-002
    source_ru: RU-0339
    target_req: REQ-125
    target_design:
      - docs/designs/skills/agentdev-skill-authoring.md
      - docs/designs/skills/agentdev-workflow-templates.md
      - docs/designs/commands/case-run.md
      - docs/designs/commands/case-ready.md
      - docs/designs/commands/case-close.md
    operation: update
    scale: large
    depends_on: []
    recommended_order: 2
    issue_policy: epic
  - ou_id: OU-003
    source_ru: RU-0339
    target_req: REQ-088
    target_design:
      - docs/designs/skills/agentdev-learning-pipeline.md
      - docs/designs/skills/agentdev-intake-pipeline.md
    operation: update
    scale: large
    depends_on: []
    recommended_order: 3
    issue_policy: epic
  - ou_id: OU-004
    source_ru: RU-0339
    target_req: REQ-038
    target_design:
      - docs/designs/skills/agentdev-learning-capture.md
    operation: update
    scale: standard
    depends_on: []
    recommended_order: 3
    issue_policy: epic
  - ou_id: OU-005
    source_ru: RU-0339
    target_req: REQ-123
    operation: update
    scale: standard
    depends_on: []
    recommended_order: 1
    issue_policy: epic
  - ou_id: OU-006
    source_ru: RU-0339
    target_req: REQ-002
    operation: update
    scale: standard
    depends_on: []
    recommended_order: 2
    issue_policy: epic
  - ou_id: OU-007
    source_ru: RU-0339
    target_req: REQ-010
    target_design:
      - docs/designs/integrity/integrity-engine-plugin-architecture.md
      - docs/designs/integrity/integrity-contracts.md
    operation: update
    scale: standard
    depends_on: []
    recommended_order: 1
    issue_policy: epic
  - ou_id: OU-008
    source_ru: RU-0339
    target_req: REQ-110
    operation: update
    scale: standard
    depends_on: []
    recommended_order: 2
    issue_policy: epic
result: {}

test_strategy:
  - id: TS-001
    target_item: AG-001
    verification: |
      repo 全域を対象に IR-075 と ir-075 を検索する（対象は src/、.opencode/、docs/designs/、traceability/、scripts/git-hooks/。docs/decisions/ は Decision の記録として残す）。
      rules/index.ts の登録、integrity-rule-catalog.md と rule-ownership.md の AUTOGEN 出力に IR-075 行がないことを確認する。
      docs/designs/integrity/rules/IR-075-ir-file-size.md が存在しないことを確認する。
    pass_criteria: |
      - 検索対象全域（src/、.opencode/、docs/designs/、traceability/、scripts/git-hooks/）で IR-075 と ir-075 が 0 件であること（docs/decisions/ は Decision の記録として残す）
      - ルール定義 Design 文書が存在しないこと
    on_failure: |
      fix-and-reverify。受け入れ条件1（完全削除）を満たすまで残存参照を削除して再検証する。Decision の履歴記述は修正対象外とする（削除対象テストを名指す DEC-072 の言及のみ RA-008 で扱う）。
  - id: TS-002
    target_item: AG-001
    verification: |
      rules/index.ts に登録されたルールと AUTOGEN カタログを確認し、行数・UTF-8 バイト数の上限を検査するルールが 0 件であることを確認する。
      lint_skills.ts に本文サイズ上限の検査がないことを確認する。
      変更差分に全体総量キャップ・ラチェット定数を導く定義がないことを確認する。
    pass_criteria: |
      - 数値上限を検査する統制が 0 件であること
      - 代替の数値上限ゲートを導入する差分がないこと
    on_failure: |
      fix-and-reverify。代替の数値上限を削除して再検証する。
  - id: TS-003
    target_item: AG-002
    verification: |
      ir-007.ts と投影側に USE FOR 必須の warning が存在しないことを検索で確認する。
      全配布 SKILL.md を対象に正規整合性検査を実行し、IR-007 の warning が 0 件であることと、IR-007 の名前とディレクトリの一致検査が通過することを確認する。
      ir-007.ts が他ルールへ提供する関数を利用するルールのテストを含むテストスイートを実行する。
    pass_criteria: |
      - USE FOR 必須の warning が 0 件であること
      - テストスイートが合格すること
    on_failure: |
      fix-and-reverify。受け入れ条件2を満たすまで修正して再検証する。
  - id: TS-004
    target_item: AG-002
    verification: |
      src/common/skills/repo-agentdev-integrity/ と .opencode/skills/repo-agentdev-integrity/ の配布対象ファイル（rules/、references/、scripts/ の原本と投影）を比較する。
      IR-016 の投影同期検査を全量整合性検査で実行する。
    pass_criteria: |
      - 原本と投影の差分が 0 件であること
      - 投影同期検査に合格すること
    on_failure: |
      fix-and-reverify。投影を同期して再検証する。
  - id: TS-005
    target_item: AG-004
    verification: |
      AG-004 の 24 ファイルのパスが存在しないことを確認する。
      lint_skills.test.ts、skills_structure.test.ts、commands_e2e.test.ts、src/common/skills/agentdev-workflow-case-open/scripts/tests/prepare_definition_pr.test.ts が存在することを確認する。
      bun test ./src/common/skills/repo-agentdev-integrity/scripts/ を実行する。
    pass_criteria: |
      - 削除対象 24 ファイルがすべて存在しないこと
      - 維持対象の構造/CLI テストが存在すること
      - テストスイートが合格すること
    on_failure: |
      fix-and-reverify。削除もれは削除し、誤って削除した機能テストは Git 履歴から復元して再検証する。
  - id: TS-006
    target_item: AG-005
    verification: |
      traceability/*.yaml を対象に AG-004 の 24 ファイルの basename を検索する。
      全量整合性検査を実行し、sidecar の参照エラーが 0 件であることを確認する。
      検証手段を失う要件行への処置（生存する構造・CLI テストへの付け替え、または traceability/policy.yaml への検証対応任意の登録と根拠の記録）が行ごとに反映されていることを確認する。
    pass_criteria: |
      - 削除ファイルへの参照が 0 件であること
      - 全量整合性検査に合格すること
      - 検証対応を失った要件行のうち policy.yaml へ任意登録した行すべてに根拠の記録があること
    on_failure: |
      fix-and-reverify。dead link を解消して再検証する。
  - id: TS-007
    target_item: AG-006
    verification: |
      agentdev-skill-authoring の SKILL.md と references/ を対象に、固定トークン、事前 grep、USE FOR 必須、DO NOT USE FOR 必須、文章品質観点を検索する。
      プロンプト本文の文言をテストで固定しない方針の記述があることを確認する。
      lint_skills を当該スキルに実行する。
    pass_criteria: |
      - 削除対象の記述が 0 件であること
      - 文面 pin 禁止方針が明記されていること
      - lint_skills に合格すること
    on_failure: |
      fix-and-reverify。受け入れ条件4を満たすまで修正して再検証する。
  - id: TS-008
    target_item: AG-011
    verification: |
      AG-011 の対象ファイル（廃止対象の記述を含む agentdev-learning-pipeline/references/inbox-and-evaluation-schema.md を含む）を対象に、「単一の観測 item も評価対象とする」「単独のエントリも」「観測数を評価の成立条件」「全件無条件自律蓄積」を検索する。
      Anti-Bloat Gate の4原則（確率的・単発事象の棄却、Code over Prompt、最小記述・既存置換、capture 入口の絞り込み）の記述があることを確認する。
      skills_structure.test.ts を実行する。
    pass_criteria: |
      - 廃止対象の記述が 0 件であること
      - 4原則の記述があること
      - skills_structure.test.ts が合格すること
    on_failure: |
      fix-and-reverify。受け入れ条件5を満たすまで修正して再検証する。
  - id: TS-009
    target_item: AG-012
    verification: |
      scripts/git-hooks/pre-push と同等の3検査（① check_autogen_freshness.ts、② cli.ts --root . 全量整合性チェック、③ bun test ./src/common/skills/repo-agentdev-integrity/scripts/）を実行する。
      配布境界検査を実行し、配布物に REQ-ID や docs/ 参照が混入していないことを確認する。
    pass_criteria: |
      - 3検査ともエラー 0 で通過すること
      - 配布境界検査の新規違反が 0 件であること
    on_failure: |
      fix-and-reverify。受け入れ条件6を満たすまで修正して再検証する。
  - id: TS-010
    target_item: AG-013
    verification: |
      変更差分の対象パスを確認する。
      src/opencode/plugins/agentdev-textlint-guard/ 配下に差分がないこと、全 SKILL.md の description を一括で書き換える差分がないこと、case-auto / case-run / case-close / quality-gates / git-worktree のコアワークフロー本文から並列・待機・リトライ・稀事象パッチを除去する差分がないこと、inbox の既存 item を削除する差分がないことを確認する。
    pass_criteria: |
      - 対象外の領域への差分が 0 件であること
    on_failure: |
      fix-and-reverify。対象外の差分を取り消して再検証する（本 Case で対象を拡大しないため）。
  - id: TS-011
    target_item: AG-014
    verification: |
      受け入れ条件 1〜6 を対応する検証結果と突合する（条件1 は TS-001・TS-002、条件2 は TS-003、条件3 は TS-005・TS-006、条件4 は TS-007、条件5 は TS-008、条件6 は TS-009）。
    pass_criteria: |
      - 6 条件すべてが対応する検証に合格していること
    on_failure: |
      fix-and-reverify。不合格の条件に対応する検証を再実行する。
  - id: TS-012
    target_item: AG-003
    verification: |
      docs/decisions/ に新規 Decision が proposed で作成され、relations に DEC-065・DEC-078・DEC-001・DEC-067 が記録されていることを確認する。
      DEC-078 の決定1〜4（advisory 報告水準の追加と IR-075 の二段階執行）を置き換える旨と、報告水準を error と warning の2値とする決定が新規 Decision に記載されていることを確認する。
      DEC-065 の本文に差分がないことを確認する。
      DEC-078 の本文の差分が 29 行目の括弧書きの引用「（REQ-125-019）」の除去のみであることを、base ブランチとの差分で確認する。除去後の行に REQ-125-019 が残っていないこと、code span など検査の例外に当たる書き方へ変えていないこと、決定内容が変わっていないことを確認する。
      全量整合性検査で IR-067 の違反が 0 件であることを確認する。
      Decision index の AUTOGEN を再生成し、鮮度検査に合格することを確認する。
    pass_criteria: |
      - 新規 Decision が存在し、relations が記録されていること
      - DEC-065 の本文に差分がないこと
      - DEC-078 の本文の差分が 29 行目の「（REQ-125-019）」の除去のみであること
      - 全量整合性検査の IR-067 が 0 件であること
      - 鮮度検査に合格すること
    on_failure: |
      fix-and-reverify。relations と index、DEC-078 の差分を修正して再検証する。
  - id: TS-013
    target_item: AG-007
    verification: |
      agentdev-learning-pipeline/SKILL.md、agentdev-learning-pipeline/references/disposition-and-artifact-schema.md、agentdev-intake-pipeline/references/intake-promotion.md を対象に、確率的・単発事象のルール化の棄却と、プロンプト変更を伴う昇格に構造的欠陥または複数回再現の証拠を必須とする規定を検索する。
    pass_criteria: |
      - learning の昇格経路と intake の昇格経路のそれぞれに原則1の規定があること
    on_failure: |
      fix-and-reverify。欠けている経路に規定を追加して再検証する。
  - id: TS-014
    target_item: AG-008
    verification: |
      TS-013 と同じ 3 ファイルを対象に、決定論的なコード・スクリプト・型・テストによる機械強制、ハーネス設定への委譲、不可逆リスクに限ったプロンプト記述の順序と、プロンプトへの注意書きの追加だけを対策とする案の原則却下を検索する。
    pass_criteria: |
      - learning の昇格経路と intake の昇格経路のそれぞれに原則2の規定があること
    on_failure: |
      fix-and-reverify。欠けている経路に規定を追加して再検証する。
  - id: TS-015
    target_item: AG-009
    verification: |
      TS-013 と同じ 3 ファイルを対象に、プロンプトへ制約を追加する提案へ既存記述の簡素化・置換によるコンテキスト増大の抑制の検討を必須とする規定を検索する。
    pass_criteria: |
      - learning の昇格経路と intake の昇格経路のそれぞれに原則3の規定があること
    on_failure: |
      fix-and-reverify。欠けている経路に規定を追加して再検証する。
  - id: TS-016
    target_item: AG-010
    verification: |
      agentdev-learning-capture/SKILL.md を対象に、保存対象が構造的欠陥または再現性のある事象に限定され、単発の確率的ミスを無条件蓄積しない規定を検索する。
      learning-capture の Design が同じ規定を持つことを確認する（ACT-DESIGN-012〜015）。
    pass_criteria: |
      - 配布プロンプトと Design の両方に原則4の規定があること
    on_failure: |
      fix-and-reverify。受け入れ条件5を満たすまで修正して再検証する。
  - id: TS-017
    target_item: AG-006
    verification: |
      src/common/skills/repo-agentdev-integrity/scripts/lint_skills.ts と .opencode/skills/repo-agentdev-integrity/scripts/lint_skills.ts を対象に、USE FOR trigger・DO NOT USE FOR trigger の欠落 warn を検索する。
      src/common/skills/repo-agentdev-integrity/scripts/tests/lint_skills.test.ts と skills_structure.test.ts を対象に、USE FOR / DO NOT USE FOR の存在を確認する期待値を検索する。
      USE FOR を宣言しない fixture と宣言する fixture の両方で lint_skills を実行する。
      Workflow Skill の単独起動防止トリガー項の soft guard（REQ-027-002）と USE FOR 二重保持の検査が残っていることを確認する。
      REQ-002-014・REQ-002-018 の行を確認する。
    pass_criteria: |
      - USE FOR / DO NOT USE FOR の欠落に関する warn とそのテストが 0 件であること
      - USE FOR を宣言しない skill について USE FOR 関連の warn と NG が 0 件であること
      - 単独起動防止トリガー項の soft guard と USE FOR 二重保持の検査が維持されていること
      - REQ-002-014・REQ-002-018 が使用条件を必須としない表現になっていること
    on_failure: |
      fix-and-reverify。欠落 warn と存在確認を削除し、投影を同期して再検証する。
  - id: TS-018
    target_item: AG-003
    verification: |
      src/common/skills/repo-agentdev-integrity/ の engine/・scripts/tests/・references/・SKILL.md と .opencode/skills/repo-agentdev-integrity/ を対象に advisory を検索する（traceability_core.test.ts の発見候補の区分の記述と agentdev-architecture-advisory のスキル名は対象外）。
      src/common/skills/repo-agentdev-integrity/scripts/tests/ に cli-advisory-report-level.e2e.test.ts・cli-advisory-report-level.e2e.fixtures.ts・reporter-advisory.test.ts が存在しないことを確認する。
      bun test ./src/common/skills/repo-agentdev-integrity/scripts/ を実行する。
      全量整合性検査を実行し、終了コードと NG・Warning の集計を確認する。
      docs/requirements/REQ-010.md に REQ-010-086 が存在しないことを確認する。
    pass_criteria: |
      - 報告水準としての advisory が 0 件であること（対象外の記述は除く）
      - 削除対象の advisory 系テストが存在しないこと
      - テストスイートと全量整合性検査が合格すること
      - REQ-010-086 が存在しないこと
    on_failure: |
      fix-and-reverify。advisory の残存箇所を削除し、投影を同期して再検証する。
  - id: TS-019
    target_item: AG-006
    verification: |
      agentdev-command-authoring の references/command-authoring-standards.md、agentdev-workflow-case-run の references/step-s3-gates.md・delegation-launch.md・test-scope-selection.md、agentdev-workflow-case-ready の references/execution-contract.md、agentdev-workflow-case-close の references/final-verification.md、docs/designs/commands/case-run.md・case-ready.md・case-close.md、docs/knowledge/structure-migration-followup-checklist.md を対象に、固定トークン、事前 grep、pin 試験を検索する。
      agentdev-command-authoring・agentdev-workflow-case-run・agentdev-workflow-case-ready・agentdev-workflow-case-close の scripts/tests/ と tests/ 配下のテストスイートを実行する（存在する場合）。
    pass_criteria: |
      - 固定トークン事前 grep の規定が 0 件であること
      - 配布物の文言を参照する pin 試験を検証範囲・関連試験として扱う（未実行を欠落不合格とする）規定が 0 件であること
      - 削除した規定の文言を期待値に持つテストが残っていないこと
      - テストスイートが合格すること
    on_failure: |
      fix-and-reverify。残存する規定と文言を固定するテストを削除して再検証する。

realization_actions:
  - id: RA-001
    concern: "IR-075 の廃止と参照整合"
    responsibility: "検証エンジン（repo-agentdev-integrity）のルール登録・カタログ生成と、IR-075 を参照する Design・配布参照文書・traceability の参照整合"
    ownership_hints:
      - "src/common/skills/repo-agentdev-integrity/rules/ir-075.ts"
      - "src/common/skills/repo-agentdev-integrity/scripts/rules/ir-075.test.ts"
      - "src/common/skills/repo-agentdev-integrity/rules/index.ts"
      - "src/common/skills/repo-agentdev-integrity/scripts/tests/generate_indexes_catalog.test.ts（登録ルール数の期待値を更新する）"
      - "docs/designs/integrity/rules/IR-075-ir-file-size.md"
      - ".opencode/skills/repo-agentdev-integrity/（投影）"
      - "src/common/skills/repo-agentdev-integrity/references/gate-levels.md（IR-075 の二段階執行の記述）"
      - "src/common/skills/repo-agentdev-integrity/scripts/generate_indexes/integrity_indexes.ts（IR-075 を記すコメント）"
    intent: "IR-075 をルール実装・テスト・登録・Design 文書から削除し、登録ルール数を固定するテストの期待値を更新する。代替の数値上限は設けない。"
    verification_refs: ["TS-001", "TS-002"]
    source_items: ["AG-001", "AG-012"]
  - id: RA-002
    concern: "IR-007 の USE FOR 必須 warning の削除と投影の同期"
    responsibility: "検証エンジン（repo-agentdev-integrity）の IR-007 と投影の同期（IR-016）"
    ownership_hints:
      - "src/common/skills/repo-agentdev-integrity/rules/ir-007.ts"
      - "src/common/skills/repo-agentdev-integrity/lib/cli_utils.ts（検査 ID skill-use-for-boundary の登録と finding 分類）"
      - "src/common/skills/repo-agentdev-integrity/references/gate-levels.md（skill-use-for-boundary の行）"
      - "docs/designs/integrity/references/detection-exclusions.md（見出しが削除する検査 ID skill-use-for-boundary を指す。参照先のない記述を残さない範囲で修正する）"
      - ".opencode/skills/repo-agentdev-integrity/（投影）"
    intent: "ir-007.ts から USE FOR / use for 必須の warning チェックを削除する。他ルールが利用する提供関数は維持する。src/ 側の変更後に .opencode/ 側の投影を同期する。"
    verification_refs: ["TS-003", "TS-004"]
    source_items: ["AG-002"]
  - id: RA-003
    concern: "純粋 prose-pin テスト 24 ファイルの削除と生存テストの参照清掃"
    responsibility: "各スキル配下のテストスイートと scripts/self/ 配下のリリース検証テスト"
    ownership_hints:
      - "AG-004 の 24 ファイル"
      - "src/common/skills/agentdev-workflow-case-run/scripts/tests/process-conformance.test.ts（削除対象テストを名指すコメント）"
    intent: "AG-004 の 24 ファイルを削除し、生存するテストが削除対象を参照していないことを確認する。lint_skills.test.ts・skills_structure.test.ts・commands_e2e.test.ts と機能テスト（prepare_definition_pr.test.ts を含む）は維持する。"
    verification_refs: ["TS-005"]
    source_items: ["AG-004"]
  - id: RA-004
    concern: "traceability sidecar の verification 宣言の整合"
    responsibility: "traceability sidecar（要件行と恒常検証手段の対応）と traceability/policy.yaml（検証対応の要否）"
    ownership_hints:
      - "traceability/*.yaml（AG-004 の 24 ファイルの basename を検索して特定する）"
      - "traceability/policy.yaml"
      - "traceability/agentdev-workflow-case-run.yaml（REQ-110-033 の verification 宣言。ACT-REQ-008）"
    intent: "削除対象テストを参照する verification エントリを削除する。削除対象テストのみが検証手段だった要件行は、生存する構造・CLI テストで同じ不変条件を検証できるものは付け替え、文面のみに依存するものは根拠を記録して policy.yaml へ検証対応任意（optional）として登録する。"
    verification_refs: ["TS-006"]
    source_items: ["AG-005", "AG-012"]
  - id: RA-005
    concern: "agentdev-skill-authoring の改訂"
    responsibility: "agentdev-skill-authoring（配布スキルの記述基準）"
    ownership_hints:
      - "src/common/skills/agentdev-skill-authoring/SKILL.md"
      - "src/common/skills/agentdev-skill-authoring/references/"
      - "docs/designs/skills/agentdev-skill-authoring.md（Design は ACT-DESIGN-006〜009 が保存する）"
    intent: "固定トークン事前 grep、USE FOR / DO NOT USE FOR 必須、文章品質観点（6項目）を削除し、プロンプト本文の文言をテストで固定しない方針を置く。"
    verification_refs: ["TS-007"]
    source_items: ["AG-006"]
  - id: RA-006
    concern: "learning / intake パイプラインへの Anti-Bloat Gate の組込み"
    responsibility: "agentdev-learning-capture・agentdev-learning-pipeline・agentdev-intake-pipeline（取り込み・学習の配布プロンプト）"
    ownership_hints:
      - "src/common/skills/agentdev-learning-capture/SKILL.md"
      - "src/common/skills/agentdev-learning-pipeline/SKILL.md"
      - "src/common/skills/agentdev-learning-pipeline/references/disposition-and-artifact-schema.md"
      - "src/common/skills/agentdev-intake-pipeline/references/intake-promotion.md"
      - "src/common/skills/agentdev-learning-pipeline/references/inbox-and-evaluation-schema.md（「単独のエントリも…評価対象とする」の廃止対象記述。skills_structure.test.ts が同記述の存在を固定しているため RA-007 と合わせて変更する）"
    intent: "「単一の観測 item も評価対象とする」「全件無条件自律蓄積・品質評価保留」を廃止し、Anti-Bloat Gate の4原則を組み込む。learning-promote と intake-promote では、プロンプトへの注意書きのみを対策とする候補の棄却として適用し、実現先の選択は req-define が行う（REQ-038-005）。"
    verification_refs: ["TS-008"]
    source_items: ["AG-007", "AG-008", "AG-009", "AG-010", "AG-011"]
  - id: RA-007
    concern: "skills_structure.test.ts の廃止文言の固定の削除"
    responsibility: "配布スキルの構造テスト（repo-agentdev-integrity の scripts/tests）"
    ownership_hints:
      - "src/common/skills/repo-agentdev-integrity/scripts/tests/skills_structure.test.ts"
    intent: "agentdev-skill-authoring の廃止対象文言（固定トークン事前 grep 等）を期待値とする固定ブロックと、単一の観測も評価対象とする旨を固定するブロック（AG-011 の記述の除去で失敗する）を削除する。あわせて USE FOR / DO NOT USE FOR の存在を確認するテストを削除する（RA-014）。新しい方針を文言で固定し直さない。"
    verification_refs: ["TS-005", "TS-008", "TS-017"]
    source_items: ["AG-004", "AG-006", "AG-011"]
  - id: RA-008
    concern: "削除対象テストを名指す正規文書の改訂"
    responsibility: "削除対象テストを参照する Design・品質ゲートの reference・Decision の言及"
    ownership_hints:
      - "src/common/skills/agentdev-quality-gates/references/qg-4-full-suite-normal-form.md"
      - "docs/decisions/DEC-072.md（削除対象テストの言及。意味を変えない参照修正として Decision の更新手順に従う）"
      - "docs/designs/commands/case-ready.md と docs/designs/skills/agentdev-workflow-backlog-auto.md（削除する wave-composition-purity.test.ts・end-to-end-contract.test.ts の言及を外す）"
    intent: "削除対象テストへの言及を外し、参照先のない記述を残さない。"
    verification_refs: ["TS-006", "TS-009"]
    source_items: ["AG-004", "AG-012"]
  - id: RA-009
    concern: "PR テンプレートの固定トークン確認欄の削除"
    responsibility: "PR テンプレート（agentdev-workflow-templates の配布テンプレート）"
    ownership_hints:
      - "src/common/skills/agentdev-workflow-templates/templates/pr_desc.md"
    intent: "固定トークン事前 grep の実施有無を記録する欄を削除する（ACT-DESIGN-010 で Design の規定を置き換えたことに追随する）。"
    verification_refs: ["TS-007"]
    source_items: ["AG-006"]
  - id: RA-010
    concern: "traceability/context-budget.yaml の IR-075 宣言の削除"
    responsibility: "context-budget の traceability sidecar"
    ownership_hints:
      - "traceability/context-budget.yaml"
      - "docs/designs/workflows/context-budget-execution.md（ADF-COVERS コメントの REQ-125-019）"
    intent: "traceability/context-budget.yaml から IR-075 の design・implementation・verification 宣言と REQ-125-019 の全エントリを削除し、REQ-125-015 の新しい意味に対応する宣言へ更新する。検証対応を失う REQ-125-004 と REQ-125-013 は、生存するテストへ付け替えるか、根拠を記録して policy.yaml へ検証対応任意として登録する（RA-004）。ADF-COVERS コメントの REQ-125-019 を外す。"
    verification_refs: ["TS-006"]
    source_items: ["AG-001", "AG-005"]
  - id: RA-011
    concern: "AUTOGEN の再生成"
    responsibility: "検証エンジンの index 生成（generate_indexes.ts）と鮮度検査"
    ownership_hints:
      - "src/common/skills/repo-agentdev-integrity/scripts/generate_indexes.ts"
      - "src/common/skills/repo-agentdev-integrity/scripts/check_autogen_freshness.ts"
    intent: "ルールカタログ・rule-ownership・docs/INDEX・decisions/INDEX を再生成し、鮮度検査に合格させる。手編集は行わない。"
    verification_refs: ["TS-009", "TS-012"]
    source_items: ["AG-001", "AG-003", "AG-012"]
  - id: RA-012
    concern: "advisory 報告水準の廃止"
    responsibility: "検証エンジン（repo-agentdev-integrity）の engine 実装・テスト・配布参照文書と、投影の同期（IR-016）"
    ownership_hints:
      - "src/common/skills/repo-agentdev-integrity/engine/types.ts"
      - "src/common/skills/repo-agentdev-integrity/engine/reporter.ts"
      - "src/common/skills/repo-agentdev-integrity/engine/targeted-gate.ts"
      - "src/common/skills/repo-agentdev-integrity/scripts/tests/cli-advisory-report-level.e2e.test.ts、cli-advisory-report-level.e2e.fixtures.ts、reporter-advisory.test.ts（削除）"
      - "src/common/skills/repo-agentdev-integrity/scripts/tests/targeted-gate.test.ts（advisory のブロック）"
      - "src/common/skills/repo-agentdev-integrity/references/gate-levels.md と SKILL.md（advisory の節）"
      - ".opencode/skills/repo-agentdev-integrity/（投影）"
      - "traceability/repo-agentdev-integrity.yaml（REQ-010-086 と削除するテストの宣言）"
      - "docs/designs/integrity/integrity-engine-plugin-architecture.md と docs/designs/integrity/integrity-contracts.md の ADF-COVERS コメント（REQ-010-086）"
    intent: "報告水準 advisory を engine 実装・テスト・配布参照文書から削除する。使用するルールのない報告水準は残さない。src/ 側の変更後に .opencode/ 側の投影を同期する。"
    verification_refs: ["TS-018", "TS-009"]
    source_items: ["AG-003"]
  - id: RA-013
    concern: "固定トークン事前 grep の規定と pin 試験を検証範囲へ含める規定の削除（skill-authoring 以外）"
    responsibility: "agentdev-command-authoring・agentdev-workflow-case-run・agentdev-workflow-case-ready・agentdev-workflow-case-close の配布プロンプトと、対応する Design・知識文書"
    ownership_hints:
      - "src/common/skills/agentdev-command-authoring/references/command-authoring-standards.md（「本文圧縮・機械的リライト前の固定トークン確認」節の固定トークン事前 grep の規定。構造変更を伴う PR の完了条件に契約テストの期待値更新を含める規定は維持する）"
      - "src/common/skills/agentdev-workflow-case-run/references/step-s3-gates.md（STEP-S3-7）"
      - "src/common/skills/agentdev-workflow-case-run/references/delegation-launch.md（事前 grep 前置の引き渡し）"
      - "src/common/skills/agentdev-workflow-case-run/references/test-scope-selection.md（pin 試験を影響範囲へ含める規定）"
      - "src/common/skills/agentdev-workflow-case-ready/references/execution-contract.md（事前 grep 前置の観点と pin 試験の規定。bun test と typecheck の併用の投影は維持する）"
      - "src/common/skills/agentdev-workflow-case-close/references/final-verification.md（pin 試験を実行していない case を関連試験の欠落として不合格とする規定）"
      - "docs/designs/commands/case-run.md・case-ready.md・case-close.md（Design は ACT-DESIGN-017・018・023 が保存する）"
      - "docs/knowledge/structure-migration-followup-checklist.md（観点の正のうち期待値更新観点の項目。bun test と typecheck の併用観点の項目は維持する）"
    intent: "固定トークン事前 grep の規定を削除し、配布物の文言を参照する pin 試験ではなく、期待値は構造不変条件で表す契約試験を検証範囲とする規定へ揃える。削除した規定の文言を期待値に持つテストがあれば削除する。"
    verification_refs: ["TS-019"]
    source_items: ["AG-006"]
  - id: RA-014
    concern: "USE FOR / DO NOT USE FOR の必須を前提とする検査と規定の緩和"
    responsibility: "検証エンジン（repo-agentdev-integrity）の lint_skills と構造テスト、REQ-002"
    ownership_hints:
      - "src/common/skills/repo-agentdev-integrity/scripts/lint_skills.ts（USE FOR trigger・DO NOT USE FOR trigger の欠落 warn）"
      - "src/common/skills/repo-agentdev-integrity/scripts/tests/lint_skills.test.ts（当該 warn のテスト）"
      - "src/common/skills/repo-agentdev-integrity/scripts/tests/skills_structure.test.ts（USE FOR / DO NOT USE FOR の存在確認）"
      - ".opencode/skills/repo-agentdev-integrity/scripts/lint_skills.ts（投影）"
      - "docs/requirements/REQ-002.md（REQ-002-014・REQ-002-018 は ACT-REQ-006 が保存する）"
    intent: "USE FOR trigger・DO NOT USE FOR trigger の欠落 warn とそのテスト、USE FOR / DO NOT USE FOR の存在確認を削除する。REQ-027-002 の単独起動防止トリガー項の soft guard と USE FOR 二重保持の検査は維持する。"
    verification_refs: ["TS-017"]
    source_items: ["AG-006"]

review_dispositions:
  - id: RD-001
    source_ru: RU-0339
    source_item: "RU-0339.対象1"
    disposition: covered
    reason_code: adopted
    reason: |
      対象1（IR-075 の廃止、IR-007 の USE FOR 必須 warning の削除、投影側の同期）は AG-001・AG-002 として採用し、ACT-REQ-001・ACT-REQ-002・ACT-REQ-007・ACT-DEC-001・ACT-DEC-002・ACT-DESIGN-001〜005・ACT-DESIGN-019〜022 と RA-001・RA-002・RA-012 に反映した。
    evidence:
      path: .agentdev/backlog/req-units/RU-0339.md
      section: "対象"
      checked_at_commit: null
    related_removed_items: []
  - id: RD-002
    source_ru: RU-0339
    source_item: "RU-0339.対象2"
    disposition: covered
    reason_code: adopted
    reason: |
      対象2（純粋 prose-pin テスト 25 ファイルの削除、traceability 整合、agentdev-skill-authoring の改訂）は AG-004〜AG-006 として採用し、ACT-REQ-006・ACT-REQ-008・ACT-DESIGN-006〜010・ACT-DESIGN-017・018・ACT-DESIGN-023 と RA-003〜RA-005・RA-013・RA-014 に反映した。削除対象は利用者判断（UQ-002、CR-010）により prepare_definition_pr.test.ts を維持して 24 ファイルとした。
    evidence:
      path: .agentdev/backlog/req-units/RU-0339.md
      section: "対象"
      checked_at_commit: null
    related_removed_items: []
  - id: RD-003
    source_ru: RU-0339
    source_item: "RU-0339.対象3"
    disposition: covered
    reason_code: adopted
    reason: |
      対象3（intake / learning パイプラインへの Anti-Bloat Gate の導入）は AG-007〜AG-011 として採用し、ACT-REQ-003〜005・ACT-DESIGN-011〜016 と RA-006 に反映した。
    evidence:
      path: .agentdev/backlog/req-units/RU-0339.md
      section: "対象"
      checked_at_commit: null
    related_removed_items: []
  - id: RD-004
    source_ru: RU-0339
    source_item: "RU-0339.対象外"
    disposition: not_applicable
    reason_code: out_of_scope
    reason: |
      RU の対象外 5 項目は AG-013 として対象外の遵守事項に反映し、要件や成果物の操作対象には含めない。
    evidence:
      path: .agentdev/backlog/req-units/RU-0339.md
      section: "対象外"
      checked_at_commit: null
    related_removed_items: []
  - id: RD-005
    source_ru: RU-0339
    source_item: "RU-0339.要件化の方向"
    disposition: covered
    reason_code: adopted
    reason: |
      要件化の方向（後方互換性や移行シム・代替サイズキャップを残さない、参照整合を同一変更で完結させる、配布物へトレーサビリティ情報を混入させない）は AG-001・AG-012 として採用した。
    evidence:
      path: .agentdev/backlog/req-units/RU-0339.md
      section: "要件化の方向"
      checked_at_commit: null
    related_removed_items: []
  - id: RD-006
    source_ru: RU-0339
    source_item: "RU-0339.決定的受け入れ条件"
    disposition: covered
    reason_code: adopted
    reason: |
      決定的受け入れ条件 1〜6 は AG-014 としてそのまま採用し、TS-001〜TS-011 を対応付けた。
    evidence:
      path: .agentdev/backlog/req-units/RU-0339.md
      section: "決定的受け入れ条件"
      checked_at_commit: null
    related_removed_items: []
  - id: RD-007
    source_ru: RU-0339
    source_item: "RU-0339.Source Summary"
    disposition: not_applicable
    reason_code: process_instruction
    reason: |
      Source Summary 内の利用者指示（RU 作成までを行い、実装は実装エージェントが行い、完了後に受入チェックする）は工程の運用指示であり要件内容ではない。本 draft は後続工程を開かずに停止する。
    evidence:
      path: .agentdev/backlog/req-units/RU-0339.md
      section: "Source Summary"
      checked_at_commit: null
    related_removed_items: []
  - id: RD-008
    source_ru: RU-0339
    source_item: "RU-0339.承認情報"
    disposition: not_applicable
    reason_code: metadata
    reason: |
      承認情報は RU のメタデータであり要件内容ではない。
    evidence:
      path: .agentdev/backlog/req-units/RU-0339.md
      section: "承認情報"
      checked_at_commit: null
    related_removed_items: []
  - id: RD-009
    source_ru: RU-0339
    source_item: "RU-0339.依存関係"
    disposition: covered
    reason_code: adopted
    reason: |
      依存関係なしを operation_units の depends_on を空とする形で反映した。
    evidence:
      path: .agentdev/backlog/req-units/RU-0339.md
      section: "依存関係"
      checked_at_commit: null
    related_removed_items: []
  - id: RD-010
    source_ru: RU-0339
    source_item: "RU-0339.正規所有者とアンカー"
    disposition: covered
    reason_code: adopted
    reason: |
      正規所有者とアンカーは realization_actions の ownership_hints と test_strategy の検証手順に、確認基準（main の 80cc4c43f）は case_open_hints の wave_hints に反映した。
    evidence:
      path: .agentdev/backlog/req-units/RU-0339.md
      section: "正規所有者とアンカー"
      checked_at_commit: null
    related_removed_items: []
  - id: RD-011
    source_ru: RU-0339
    source_item: "RU-0339.背景・問題"
    disposition: covered
    reason_code: adopted
    reason: |
      背景・問題は ACT-DEC-001 の根拠と draft の summary に反映した。
    evidence:
      path: .agentdev/backlog/req-units/RU-0339.md
      section: "背景・問題"
      checked_at_commit: null
    related_removed_items: []

assembly_evidence:
  # ACT-DEC-002 :: ## 決定
  - target_file: "docs/decisions/DEC-078.md"
    target_content_sha256: "f9786acfdcc4412dc094d22d1bdbdb1c5f958d74f947f36bee30196f27ba80d7"
    check_scope: { heading: "## 決定", start_line: 25, end_line: 31 }
    execution_conditions: { operation: replace, old_text_sha256: "5739b41be9e0a34b86c27f446b50dc34aac7bbea219b66d48a618c20fba2fb7a", new_text_sha256: "33150d4cade80e01d29da29872664f7b00624a222d6ea525c78e6c152e957425", expected_old_count: 1 }
    checker: { name: "assemble-draft-section", version: "0.3.0", settings: { heading_match: "exact-after-normalization", old_text_count_check: true } }
    result_affecting_references: { heading_match_rule: "search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan", scan_scope: "target section only" }
    checks_summary: { pre: { count: 3, all_ok: true }, post: { count: 3, all_ok: true } }
    diff_compact: { changed_lines_count: 1, added: 1, removed: 1 }
    executed_at: "2026-12-03T13:31:18.650Z"
  # ACT-REQ-001 :: ## 要件
  - target_file: "docs/requirements/REQ-125.md"
    target_content_sha256: "c43438bef41ab8b2d700dbebdddde1b51e61695b89f31fc4862c4b1fe57d3c37"
    check_scope: { heading: "## 要件", start_line: 12, end_line: 34 }
    execution_conditions: { operation: replace, old_text_sha256: "593ec1da7f489d7db97253cde4ad0c47d54ec96d91694a82a7c5c265319fb5a9", new_text_sha256: "d1f4fc3f3d14b2b5376749f1b06557ecbe85fbd90e77343ff03cc786b068f930", expected_old_count: 1 }
    checker: { name: "assemble-draft-section", version: "0.3.0", settings: { heading_match: "exact-after-normalization", old_text_count_check: true } }
    result_affecting_references: { heading_match_rule: "search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan", scan_scope: "target section only" }
    checks_summary: { pre: { count: 3, all_ok: true }, post: { count: 3, all_ok: true } }
    diff_compact: { changed_lines_count: 1, added: 1, removed: 1 }
    executed_at: "2026-12-03T06:40:40.193Z"
  # ACT-REQ-001 :: ## 要件
  - target_file: "docs/requirements/REQ-125.md"
    target_content_sha256: "c43438bef41ab8b2d700dbebdddde1b51e61695b89f31fc4862c4b1fe57d3c37"
    check_scope: { heading: "## 要件", start_line: 12, end_line: 34 }
    execution_conditions: { operation: replace, old_text_sha256: "e570bfbffe6656ff79b4861ded70c28a942723b346d7741e109dfb2d4665e55c", new_text_sha256: "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855", expected_old_count: 1 }
    checker: { name: "assemble-draft-section", version: "0.3.0", settings: { heading_match: "exact-after-normalization", old_text_count_check: true } }
    result_affecting_references: { heading_match_rule: "search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan", scan_scope: "target section only" }
    checks_summary: { pre: { count: 3, all_ok: true }, post: { count: 3, all_ok: true } }
    diff_compact: { changed_lines_count: 1, added: 1, removed: 1 }
    executed_at: "2026-12-03T06:40:40.293Z"
  # ACT-REQ-001 :: ## 要件
  - target_file: "docs/requirements/REQ-125.md"
    target_content_sha256: "c43438bef41ab8b2d700dbebdddde1b51e61695b89f31fc4862c4b1fe57d3c37"
    check_scope: { heading: "## 要件", start_line: 12, end_line: 34 }
    execution_conditions: { operation: replace, old_text_sha256: "ed58a8709add37527241acdbc9f3d69c3b0bd01cb6087cea2d509f0d0f33cf29", new_text_sha256: "b30fca775d9899838f0545c7593515c00b5d8e4545b65f89f2c7d1b9242c681a", expected_old_count: 1 }
    checker: { name: "assemble-draft-section", version: "0.3.0", settings: { heading_match: "exact-after-normalization", old_text_count_check: true } }
    result_affecting_references: { heading_match_rule: "search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan", scan_scope: "target section only" }
    checks_summary: { pre: { count: 3, all_ok: true }, post: { count: 3, all_ok: true } }
    diff_compact: { changed_lines_count: 1, added: 1, removed: 1 }
    executed_at: "2026-12-03T06:40:40.389Z"
  # ACT-REQ-001 :: ## 要件
  - target_file: "docs/requirements/REQ-125.md"
    target_content_sha256: "c43438bef41ab8b2d700dbebdddde1b51e61695b89f31fc4862c4b1fe57d3c37"
    check_scope: { heading: "## 要件", start_line: 12, end_line: 34 }
    execution_conditions: { operation: replace, old_text_sha256: "31476d5847acec2156010ac2002ed094c6890647fbb4ea80208daa473352e877", new_text_sha256: "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855", expected_old_count: 1 }
    checker: { name: "assemble-draft-section", version: "0.3.0", settings: { heading_match: "exact-after-normalization", old_text_count_check: true } }
    result_affecting_references: { heading_match_rule: "search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan", scan_scope: "target section only" }
    checks_summary: { pre: { count: 3, all_ok: true }, post: { count: 3, all_ok: true } }
    diff_compact: { changed_lines_count: 1, added: 0, removed: 1 }
    executed_at: "2026-12-03T06:40:40.469Z"
  # ACT-REQ-002 :: ## 目的
  - target_file: "docs/requirements/REQ-123.md"
    target_content_sha256: "ee0cbcd5b0bebcf9702caa75acb539cf8de88bc54e61013d25bb7adfc98371cf"
    check_scope: { heading: "## 目的", start_line: 10, end_line: 13 }
    execution_conditions: { operation: replace, old_text_sha256: "df6236af54ff04816a9cb1d633d2bb8dadce789c7d76cb5e0fad632f14e08d63", new_text_sha256: "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855", expected_old_count: 1 }
    checker: { name: "assemble-draft-section", version: "0.3.0", settings: { heading_match: "exact-after-normalization", old_text_count_check: true } }
    result_affecting_references: { heading_match_rule: "search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan", scan_scope: "target section only" }
    checks_summary: { pre: { count: 3, all_ok: true }, post: { count: 3, all_ok: true } }
    diff_compact: { changed_lines_count: 1, added: 1, removed: 1 }
    executed_at: "2026-12-03T06:40:40.544Z"
  # ACT-REQ-003 :: ## 要件
  - target_file: "docs/requirements/REQ-088.md"
    target_content_sha256: "f2e94fe79529b1a62f02763ddfb534238068780b5ea0fd3c7ca881a1aacb7f9b"
    check_scope: { heading: "## 要件", start_line: 14, end_line: 25 }
    execution_conditions: { operation: replace, old_text_sha256: "14ceb12a454ec5da8e2ce6cb762ae1547f5165ba7f3a41c367d9e1f36439cbb4", new_text_sha256: "94e581b1229ca0d14b1a34cd3cbb79e8404e2dcfe65f308c00d01b7f67f7fe21", expected_old_count: 1 }
    checker: { name: "assemble-draft-section", version: "0.3.0", settings: { heading_match: "exact-after-normalization", old_text_count_check: true } }
    result_affecting_references: { heading_match_rule: "search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan", scan_scope: "target section only" }
    checks_summary: { pre: { count: 3, all_ok: true }, post: { count: 3, all_ok: true } }
    diff_compact: { changed_lines_count: 1, added: 1, removed: 1 }
    executed_at: "2026-12-03T06:40:40.624Z"
  # ACT-REQ-004 :: ## 要件
  - target_file: "docs/requirements/REQ-038.md"
    target_content_sha256: "4317ef075eb51417e3f2be64c7f5bf88f8c3f03d4abc192f2be848ec22b3d37d"
    check_scope: { heading: "## 要件", start_line: 16, end_line: 26 }
    execution_conditions: { operation: replace, old_text_sha256: "263c93d1080ce69489e2d5dc224ae8ac4521e49930e14f0caaff34d614f91f7c", new_text_sha256: "a5af80117bca2df0fd563dc061c74a21f9747882518d36f4daac57ec4fcfd99e", expected_old_count: 1 }
    checker: { name: "assemble-draft-section", version: "0.3.0", settings: { heading_match: "exact-after-normalization", old_text_count_check: true } }
    result_affecting_references: { heading_match_rule: "search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan", scan_scope: "target section only" }
    checks_summary: { pre: { count: 3, all_ok: true }, post: { count: 3, all_ok: true } }
    diff_compact: { changed_lines_count: 1, added: 1, removed: 1 }
    executed_at: "2026-12-03T06:40:40.697Z"
  # ACT-DESIGN-001 :: ## モジュール構成（src/ 原本）
  - target_file: "docs/designs/integrity/integrity-engine-plugin-architecture.md"
    target_content_sha256: "2c860a4db5818f07d5b61d05c9889abcb56be5e975857bf799b337d3433418ca"
    check_scope: { heading: "## モジュール構成（src/ 原本）", start_line: 16, end_line: 33 }
    execution_conditions: { operation: replace, old_text_sha256: "6d5f62831791a7c464e22c7e388f43a9593349e16cb4d0635d553041cfde2f34", new_text_sha256: "7c8bd3317f58bad7d903c015589081836a28b1b4141c82cf5fc4622437598227", expected_old_count: 1 }
    checker: { name: "assemble-draft-section", version: "0.3.0", settings: { heading_match: "exact-after-normalization", old_text_count_check: true } }
    result_affecting_references: { heading_match_rule: "search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan", scan_scope: "target section only" }
    checks_summary: { pre: { count: 3, all_ok: true }, post: { count: 3, all_ok: true } }
    diff_compact: { changed_lines_count: 1, added: 1, removed: 1 }
    executed_at: "2026-12-03T06:40:40.778Z"
  # ACT-DESIGN-002 :: ## 保持する検査能力
  - target_file: "docs/designs/integrity/integrity-engine-plugin-architecture.md"
    target_content_sha256: "2c860a4db5818f07d5b61d05c9889abcb56be5e975857bf799b337d3433418ca"
    check_scope: { heading: "## 保持する検査能力", start_line: 72, end_line: 78 }
    execution_conditions: { operation: replace, old_text_sha256: "b1e808fe42a701c97ba9b38d18325e1ec14f1c437a39eabc3e698c374ab64de2", new_text_sha256: "5a951f952c5bc877dd6b5d3594420419d8cc776b0b0c5c7c89a99ed3537d2ed8", expected_old_count: 1 }
    checker: { name: "assemble-draft-section", version: "0.3.0", settings: { heading_match: "exact-after-normalization", old_text_count_check: true } }
    result_affecting_references: { heading_match_rule: "search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan", scan_scope: "target section only" }
    checks_summary: { pre: { count: 3, all_ok: true }, post: { count: 3, all_ok: true } }
    diff_compact: { changed_lines_count: 2, added: 1, removed: 2 }
    executed_at: "2026-12-03T06:40:40.861Z"
  # ACT-DESIGN-003 :: ## 文書品質ルール
  - target_file: "docs/designs/quality/quality-specs.md"
    target_content_sha256: "bfc60dd4528cfa103ea4d45776806f414e1e69aa1235f2738938b2dc555d5396"
    check_scope: { heading: "## 文書品質ルール", start_line: 23, end_line: 36 }
    execution_conditions: { operation: replace, old_text_sha256: "08990a02703b69c8aea9c34f65c8df5e14e4c2454bd41795243f9d94c8cf6612", new_text_sha256: "5ebe6611daf6edc19046c17bd4b9cf3ac36303ab9e60f1098d1995bcccfc8403", expected_old_count: 1 }
    checker: { name: "assemble-draft-section", version: "0.3.0", settings: { heading_match: "exact-after-normalization", old_text_count_check: true } }
    result_affecting_references: { heading_match_rule: "search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan", scan_scope: "target section only" }
    checks_summary: { pre: { count: 3, all_ok: true }, post: { count: 3, all_ok: true } }
    diff_compact: { changed_lines_count: 1, added: 1, removed: 1 }
    executed_at: "2026-12-03T06:40:40.945Z"
  # ACT-DESIGN-003 :: ## 文書品質ルール
  - target_file: "docs/designs/quality/quality-specs.md"
    target_content_sha256: "bfc60dd4528cfa103ea4d45776806f414e1e69aa1235f2738938b2dc555d5396"
    check_scope: { heading: "## 文書品質ルール", start_line: 23, end_line: 36 }
    execution_conditions: { operation: replace, old_text_sha256: "f8b613bcf2f3dd36cd64998110b11d96c6cd4930c679cc4db48fee3e6fc49527", new_text_sha256: "eb6cb74fa74172668ce3e8d9113a9b836f54f6db638e08c9f470e4a5b77856f5", expected_old_count: 1 }
    checker: { name: "assemble-draft-section", version: "0.3.0", settings: { heading_match: "exact-after-normalization", old_text_count_check: true } }
    result_affecting_references: { heading_match_rule: "search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan", scan_scope: "target section only" }
    checks_summary: { pre: { count: 3, all_ok: true }, post: { count: 3, all_ok: true } }
    diff_compact: { changed_lines_count: 1, added: 1, removed: 1 }
    executed_at: "2026-12-03T06:40:41.020Z"
  # ACT-DESIGN-003 :: ## 文書品質ルール
  - target_file: "docs/designs/quality/quality-specs.md"
    target_content_sha256: "bfc60dd4528cfa103ea4d45776806f414e1e69aa1235f2738938b2dc555d5396"
    check_scope: { heading: "## 文書品質ルール", start_line: 23, end_line: 36 }
    execution_conditions: { operation: replace, old_text_sha256: "8a4fd73e2c11196089f49192f996968710444015072f6a02d0e803af81d8b395", new_text_sha256: "4bbc56db702df3c506f55348664ba88967ac39d73eb577dc8ec0a98a8fed3c7a", expected_old_count: 1 }
    checker: { name: "assemble-draft-section", version: "0.3.0", settings: { heading_match: "exact-after-normalization", old_text_count_check: true } }
    result_affecting_references: { heading_match_rule: "search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan", scan_scope: "target section only" }
    checks_summary: { pre: { count: 3, all_ok: true }, post: { count: 3, all_ok: true } }
    diff_compact: { changed_lines_count: 2, added: 1, removed: 2 }
    executed_at: "2026-12-03T06:40:41.092Z"
  # ACT-DESIGN-003 :: ## 文書品質ルール
  - target_file: "docs/designs/quality/quality-specs.md"
    target_content_sha256: "bfc60dd4528cfa103ea4d45776806f414e1e69aa1235f2738938b2dc555d5396"
    check_scope: { heading: "## 文書品質ルール", start_line: 23, end_line: 36 }
    execution_conditions: { operation: replace, old_text_sha256: "d8d7b2af495b5ed1cda47b4d74124d98ea23537d6a616c6b0980cbb19cea5162", new_text_sha256: "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855", expected_old_count: 1 }
    checker: { name: "assemble-draft-section", version: "0.3.0", settings: { heading_match: "exact-after-normalization", old_text_count_check: true } }
    result_affecting_references: { heading_match_rule: "search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan", scan_scope: "target section only" }
    checks_summary: { pre: { count: 3, all_ok: true }, post: { count: 3, all_ok: true } }
    diff_compact: { changed_lines_count: 1, added: 0, removed: 1 }
    executed_at: "2026-12-03T06:40:41.163Z"
  # ACT-DESIGN-004 :: ## 配布文書の予算
  - target_file: "docs/designs/workflows/context-budget-execution.md"
    target_content_sha256: "74546624d4855142328c6de83b5a122409fd19486f5189b41c8bbfefef2a62cb"
    check_scope: { heading: "## 配布文書の予算", start_line: 10, end_line: 15 }
    execution_conditions: { operation: replace, old_text_sha256: "52f2e0510bc00715a8b41ba0af40020fbf3ed8a95786533b0674aa58a51f5378", new_text_sha256: "54b87f938f46216c32057ea40050841826be255c40c8aa6124734d3f2a990587", expected_old_count: 1 }
    checker: { name: "assemble-draft-section", version: "0.3.0", settings: { heading_match: "exact-after-normalization", old_text_count_check: true } }
    result_affecting_references: { heading_match_rule: "search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan", scan_scope: "target section only" }
    checks_summary: { pre: { count: 3, all_ok: true }, post: { count: 3, all_ok: true } }
    diff_compact: { changed_lines_count: 3, added: 1, removed: 3 }
    executed_at: "2026-12-03T06:40:41.241Z"
  # ACT-DESIGN-005 :: ## 実行時 SKILL 本文と条件付き参照
  - target_file: "docs/designs/workflows/workflow-skill-model.md"
    target_content_sha256: "1b04253b12b9791fbd41059dac5bfccbb70b96604ef7a21724c1df175a2a1eb7"
    check_scope: { heading: "## 実行時 SKILL 本文と条件付き参照", start_line: 240, end_line: 245 }
    execution_conditions: { operation: replace, old_text_sha256: "18db61820cd48a8851fd383f38e0425842f14092b45a48d55c1b5275d4728897", new_text_sha256: "f103f53e492e2219d96ed63010130dac024fc210c07d8f9f8fbf8b7ff1203736", expected_old_count: 1 }
    checker: { name: "assemble-draft-section", version: "0.3.0", settings: { heading_match: "exact-after-normalization", old_text_count_check: true } }
    result_affecting_references: { heading_match_rule: "search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan", scan_scope: "target section only" }
    checks_summary: { pre: { count: 3, all_ok: true }, post: { count: 3, all_ok: true } }
    diff_compact: { changed_lines_count: 1, added: 1, removed: 1 }
    executed_at: "2026-12-03T06:40:41.315Z"
  # ACT-DESIGN-005 :: ## 実行時 SKILL 本文と条件付き参照
  - target_file: "docs/designs/workflows/workflow-skill-model.md"
    target_content_sha256: "1b04253b12b9791fbd41059dac5bfccbb70b96604ef7a21724c1df175a2a1eb7"
    check_scope: { heading: "## 実行時 SKILL 本文と条件付き参照", start_line: 240, end_line: 245 }
    execution_conditions: { operation: replace, old_text_sha256: "906b055be6d638f629f8eafa779211ad5996a393d6053fc608388809912b5fb0", new_text_sha256: "6f634b908ffd8302a9d5b7eec7d8810637b7f7306e6dab307508ed724961b2ff", expected_old_count: 1 }
    checker: { name: "assemble-draft-section", version: "0.3.0", settings: { heading_match: "exact-after-normalization", old_text_count_check: true } }
    result_affecting_references: { heading_match_rule: "search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan", scan_scope: "target section only" }
    checks_summary: { pre: { count: 3, all_ok: true }, post: { count: 3, all_ok: true } }
    diff_compact: { changed_lines_count: 1, added: 1, removed: 1 }
    executed_at: "2026-12-03T06:40:41.438Z"
  # ACT-DESIGN-006 :: ## 提供する判断、操作
  - target_file: "docs/designs/skills/agentdev-skill-authoring.md"
    target_content_sha256: "0615fa9426feb9535b200ccbc3ffbd129675801fb1053ef5b7799b0049c03ea5"
    check_scope: { heading: "## 提供する判断、操作", start_line: 24, end_line: 34 }
    execution_conditions: { operation: replace, old_text_sha256: "6c6c06066bfa1f9f51a8b68f25ea274cdcd2abb8ed2c65798a2c63b954228922", new_text_sha256: "b8135abb12276df428fc43b383bb24cfc91e6febbcfcedd82811dc4e44d8fa62", expected_old_count: 1 }
    checker: { name: "assemble-draft-section", version: "0.3.0", settings: { heading_match: "exact-after-normalization", old_text_count_check: true } }
    result_affecting_references: { heading_match_rule: "search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan", scan_scope: "target section only" }
    checks_summary: { pre: { count: 3, all_ok: true }, post: { count: 3, all_ok: true } }
    diff_compact: { changed_lines_count: 1, added: 1, removed: 1 }
    executed_at: "2026-12-03T06:40:41.512Z"
  # ACT-DESIGN-007 :: ## 現在の動作
  - target_file: "docs/designs/skills/agentdev-skill-authoring.md"
    target_content_sha256: "0615fa9426feb9535b200ccbc3ffbd129675801fb1053ef5b7799b0049c03ea5"
    check_scope: { heading: "## 現在の動作", start_line: 39, end_line: 51 }
    execution_conditions: { operation: replace, old_text_sha256: "38abdad22538cb792e1e98e2ca0a2d56c58e6b9935a8e50f5b2afed278f5bb6d", new_text_sha256: "4e1c16583b6a2f41a90abd656cd198f9161a7e881465167ebe9fa311790dea6d", expected_old_count: 1 }
    checker: { name: "assemble-draft-section", version: "0.3.0", settings: { heading_match: "exact-after-normalization", old_text_count_check: true } }
    result_affecting_references: { heading_match_rule: "search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan", scan_scope: "target section only" }
    checks_summary: { pre: { count: 3, all_ok: true }, post: { count: 3, all_ok: true } }
    diff_compact: { changed_lines_count: 1, added: 1, removed: 1 }
    executed_at: "2026-12-03T06:40:41.590Z"
  # ACT-DESIGN-008 :: ## 検証観点
  - target_file: "docs/designs/skills/agentdev-skill-authoring.md"
    target_content_sha256: "0615fa9426feb9535b200ccbc3ffbd129675801fb1053ef5b7799b0049c03ea5"
    check_scope: { heading: "## 検証観点", start_line: 78, end_line: 86 }
    execution_conditions: { operation: replace, old_text_sha256: "e417c1cba5f134d79cef8ab8573ceb223ae180c22667caebb98c36f5fc1cbef0", new_text_sha256: "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855", expected_old_count: 1 }
    checker: { name: "assemble-draft-section", version: "0.3.0", settings: { heading_match: "exact-after-normalization", old_text_count_check: true } }
    result_affecting_references: { heading_match_rule: "search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan", scan_scope: "target section only" }
    checks_summary: { pre: { count: 3, all_ok: true }, post: { count: 3, all_ok: true } }
    diff_compact: { changed_lines_count: 1, added: 0, removed: 1 }
    executed_at: "2026-12-03T06:40:41.665Z"
  # ACT-DESIGN-008 :: ## 検証観点
  - target_file: "docs/designs/skills/agentdev-skill-authoring.md"
    target_content_sha256: "0615fa9426feb9535b200ccbc3ffbd129675801fb1053ef5b7799b0049c03ea5"
    check_scope: { heading: "## 検証観点", start_line: 78, end_line: 86 }
    execution_conditions: { operation: replace, old_text_sha256: "5c98a8d931833a2732ae2efd1201c3b39f4a3bb9e7963f1d98691b485a2e703c", new_text_sha256: "72c95f8a75019bf12c65da034ca2139ff4602cb47522cbbce8927d3b6e034291", expected_old_count: 1 }
    checker: { name: "assemble-draft-section", version: "0.3.0", settings: { heading_match: "exact-after-normalization", old_text_count_check: true } }
    result_affecting_references: { heading_match_rule: "search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan", scan_scope: "target section only" }
    checks_summary: { pre: { count: 3, all_ok: true }, post: { count: 3, all_ok: true } }
    diff_compact: { changed_lines_count: 2, added: 2, removed: 1 }
    executed_at: "2026-12-03T06:40:41.740Z"
  # ACT-DESIGN-009 :: ## skill 記述基準（層1〜3）
  - target_file: "docs/designs/skills/agentdev-skill-authoring.md"
    target_content_sha256: "0615fa9426feb9535b200ccbc3ffbd129675801fb1053ef5b7799b0049c03ea5"
    check_scope: { heading: "## skill 記述基準（層1〜3）", start_line: 118, end_line: 155 }
    execution_conditions: { operation: replace, old_text_sha256: "0061da782d81ff7127c395aac8d3d333d9caa91b46a2ce5d998f8328a0dd4cb5", new_text_sha256: "e7607594799b2401efbf019b4a1cf66090374697de5d3a6a4162e65cc9338bf8", expected_old_count: 1 }
    checker: { name: "assemble-draft-section", version: "0.3.0", settings: { heading_match: "exact-after-normalization", old_text_count_check: true } }
    result_affecting_references: { heading_match_rule: "search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan", scan_scope: "target section only" }
    checks_summary: { pre: { count: 3, all_ok: true }, post: { count: 3, all_ok: true } }
    diff_compact: { changed_lines_count: 1, added: 1, removed: 1 }
    executed_at: "2026-12-03T06:40:41.817Z"
  # ACT-DESIGN-009 :: ## skill 記述基準（層1〜3）
  - target_file: "docs/designs/skills/agentdev-skill-authoring.md"
    target_content_sha256: "0615fa9426feb9535b200ccbc3ffbd129675801fb1053ef5b7799b0049c03ea5"
    check_scope: { heading: "## skill 記述基準（層1〜3）", start_line: 118, end_line: 155 }
    execution_conditions: { operation: replace, old_text_sha256: "e2792d033a4594d82dfc4d2b7fab923f1badfeb54866f74cd228350d8ebb8298", new_text_sha256: "43ea4358b3c539601ff0036ecc88e7bd5f36c09c6f9d33d0ca4d80a9121cd3c2", expected_old_count: 1 }
    checker: { name: "assemble-draft-section", version: "0.3.0", settings: { heading_match: "exact-after-normalization", old_text_count_check: true } }
    result_affecting_references: { heading_match_rule: "search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan", scan_scope: "target section only" }
    checks_summary: { pre: { count: 3, all_ok: true }, post: { count: 3, all_ok: true } }
    diff_compact: { changed_lines_count: 10, added: 5, removed: 10 }
    executed_at: "2026-12-03T06:40:41.901Z"
  # ACT-DESIGN-010 :: ### 構造変更 PR の完了条件と契約テスト期待値
  - target_file: "docs/designs/skills/agentdev-workflow-templates.md"
    target_content_sha256: "5e0cf6545faf80f93440eef047b8cf0b627722a8288a2d7f61ad79f393a28ed2"
    check_scope: { heading: "### 構造変更 PR の完了条件と契約テスト期待値", start_line: 85, end_line: 90 }
    execution_conditions: { operation: replace, old_text_sha256: "ba4560a7a4292f5be9dbc055a7e165d79d0d258a0550b7fb76fc7fa371a7c00b", new_text_sha256: "9cb0bb0f6fbccaee512d4f44b64a27f30d646d342e922ada2469cf28b7a38d63", expected_old_count: 1 }
    checker: { name: "assemble-draft-section", version: "0.3.0", settings: { heading_match: "exact-after-normalization", old_text_count_check: true } }
    result_affecting_references: { heading_match_rule: "search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan", scan_scope: "target section only" }
    checks_summary: { pre: { count: 3, all_ok: true }, post: { count: 3, all_ok: true } }
    diff_compact: { changed_lines_count: 2, added: 1, removed: 2 }
    executed_at: "2026-12-03T06:40:41.978Z"
  # ACT-DESIGN-011 :: ## 提供する判断、操作
  - target_file: "docs/designs/skills/agentdev-learning-pipeline.md"
    target_content_sha256: "554cf1c0e6d10e5f3266e05a7175aa3638beeb7185a880e0abd5ece3052ec23f"
    check_scope: { heading: "## 提供する判断、操作", start_line: 23, end_line: 33 }
    execution_conditions: { operation: replace, old_text_sha256: "7e120672b440b565fc4c5927256e7511bc21376e098aa0e20b862c114a1099df", new_text_sha256: "dc6f16fe4337ef29ec766535d2bffa52a34e12168036e9a309c25a5cf3bc1c17", expected_old_count: 1 }
    checker: { name: "assemble-draft-section", version: "0.3.0", settings: { heading_match: "exact-after-normalization", old_text_count_check: true } }
    result_affecting_references: { heading_match_rule: "search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan", scan_scope: "target section only" }
    checks_summary: { pre: { count: 3, all_ok: true }, post: { count: 3, all_ok: true } }
    diff_compact: { changed_lines_count: 2, added: 2, removed: 1 }
    executed_at: "2026-12-03T07:22:42.822Z"
  # ACT-DESIGN-012 :: ## 目的
  - target_file: "docs/designs/skills/agentdev-learning-capture.md"
    target_content_sha256: "341a47023930b5c9fefdfe1cec50d55da80cd8ddd89e0872daf1d3a08352dc10"
    check_scope: { heading: "## 目的", start_line: 11, end_line: 14 }
    execution_conditions: { operation: replace, old_text_sha256: "5af96c84fc4a4b4ec053e3b2fc41e47444a230a649b653b901f8c885c3502eec", new_text_sha256: "7292cca238fc85b1850969f715a034915afe512d508e8b23798f53463563c0a5", expected_old_count: 1 }
    checker: { name: "assemble-draft-section", version: "0.3.0", settings: { heading_match: "exact-after-normalization", old_text_count_check: true } }
    result_affecting_references: { heading_match_rule: "search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan", scan_scope: "target section only" }
    checks_summary: { pre: { count: 3, all_ok: true }, post: { count: 3, all_ok: true } }
    diff_compact: { changed_lines_count: 1, added: 1, removed: 1 }
    executed_at: "2026-12-03T06:40:42.129Z"
  # ACT-DESIGN-013 :: ## 提供する判断、操作
  - target_file: "docs/designs/skills/agentdev-learning-capture.md"
    target_content_sha256: "341a47023930b5c9fefdfe1cec50d55da80cd8ddd89e0872daf1d3a08352dc10"
    check_scope: { heading: "## 提供する判断、操作", start_line: 20, end_line: 31 }
    execution_conditions: { operation: replace, old_text_sha256: "5653a02b0e59a7de485f74c55cbc41ff23abbb7fbeba94c73fb8e529fee1c662", new_text_sha256: "f227f1b579959b1c34fe61ab5e11d42f85477064253bb69863f65011462e35b9", expected_old_count: 1 }
    checker: { name: "assemble-draft-section", version: "0.3.0", settings: { heading_match: "exact-after-normalization", old_text_count_check: true } }
    result_affecting_references: { heading_match_rule: "search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan", scan_scope: "target section only" }
    checks_summary: { pre: { count: 3, all_ok: true }, post: { count: 3, all_ok: true } }
    diff_compact: { changed_lines_count: 1, added: 1, removed: 0 }
    executed_at: "2026-12-03T06:40:42.218Z"
  # ACT-DESIGN-014 :: ## 現在の動作
  - target_file: "docs/designs/skills/agentdev-learning-capture.md"
    target_content_sha256: "341a47023930b5c9fefdfe1cec50d55da80cd8ddd89e0872daf1d3a08352dc10"
    check_scope: { heading: "## 現在の動作", start_line: 37, end_line: 42 }
    execution_conditions: { operation: append, old_text_sha256: null, new_text_sha256: "cbf1dde61637704788cd80179bf6191dc544fa1ee9acd8992426c0de956125be", expected_old_count: null }
    checker: { name: "assemble-draft-section", version: "0.3.0", settings: { heading_match: "exact-after-normalization", old_text_count_check: true } }
    result_affecting_references: { heading_match_rule: "search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan", scan_scope: "target section only" }
    checks_summary: { pre: { count: 2, all_ok: true }, post: { count: 2, all_ok: true } }
    diff_compact: { changed_lines_count: 2, added: 2, removed: 0 }
    executed_at: "2026-12-03T06:40:42.298Z"
  # ACT-DESIGN-015 :: ## 検証観点
  - target_file: "docs/designs/skills/agentdev-learning-capture.md"
    target_content_sha256: "341a47023930b5c9fefdfe1cec50d55da80cd8ddd89e0872daf1d3a08352dc10"
    check_scope: { heading: "## 検証観点", start_line: 77, end_line: 82 }
    execution_conditions: { operation: append, old_text_sha256: null, new_text_sha256: "14637715b3e8bb986fe13aca77482c8cb236f763be988fbaed69a77e10e47cc7", expected_old_count: null }
    checker: { name: "assemble-draft-section", version: "0.3.0", settings: { heading_match: "exact-after-normalization", old_text_count_check: true } }
    result_affecting_references: { heading_match_rule: "search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan", scan_scope: "target section only" }
    checks_summary: { pre: { count: 2, all_ok: true }, post: { count: 2, all_ok: true } }
    diff_compact: { changed_lines_count: 2, added: 2, removed: 0 }
    executed_at: "2026-12-03T06:40:42.373Z"
  # ACT-DESIGN-016 :: ## 提供する判断、操作
  - target_file: "docs/designs/skills/agentdev-intake-pipeline.md"
    target_content_sha256: "c951f9ad23e73ad740df9c8b69d182f520fe142468965c080d9f1d9b5b23ff8d"
    check_scope: { heading: "## 提供する判断、操作", start_line: 20, end_line: 30 }
    execution_conditions: { operation: replace, old_text_sha256: "1cd5697b8cad5e4e3f25ca3e3b71c0e1efe65bc9f8e5bd64ba285d2e5b664127", new_text_sha256: "b7fdb81a11a1574751deabb7441ab68a7fa6e2b190d7d5c20e1287ded89f9e29", expected_old_count: 1 }
    checker: { name: "assemble-draft-section", version: "0.3.0", settings: { heading_match: "exact-after-normalization", old_text_count_check: true } }
    result_affecting_references: { heading_match_rule: "search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan", scan_scope: "target section only" }
    checks_summary: { pre: { count: 3, all_ok: true }, post: { count: 3, all_ok: true } }
    diff_compact: { changed_lines_count: 1, added: 1, removed: 1 }
    executed_at: "2026-12-03T06:40:42.446Z"
  # ACT-DESIGN-017 :: ### 検証義務に基づく試験範囲選択
  - target_file: "docs/designs/commands/case-run.md"
    target_content_sha256: "6b3a4fb3283473fc8ec3d3b10c12721f877ff512c99c15277668fedd12bbfcbc"
    check_scope: { heading: "### 検証義務に基づく試験範囲選択", start_line: 206, end_line: 210 }
    execution_conditions: { operation: replace, old_text_sha256: "df6b3bb750d2e57e96401c0d7697ef3ee43b4c2c777b51c333b18bb766749e94", new_text_sha256: "8ebdd504b6ace21fdae962a97f4bdee546b1610788524c342517e58b50d43108", expected_old_count: 1 }
    checker: { name: "assemble-draft-section", version: "0.3.0", settings: { heading_match: "exact-after-normalization", old_text_count_check: true } }
    result_affecting_references: { heading_match_rule: "search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan", scan_scope: "target section only" }
    checks_summary: { pre: { count: 3, all_ok: true }, post: { count: 3, all_ok: true } }
    diff_compact: { changed_lines_count: 1, added: 1, removed: 1 }
    executed_at: "2026-12-03T10:19:23.295Z"
  # ACT-DESIGN-018 :: ## 受け入れ義務の実行構成への投影完全性（REQ-061-041/042、REQ-017-021〜023、RU-20261004-08）
  - target_file: "docs/designs/commands/case-ready.md"
    target_content_sha256: "a3e430b9244445d0a6cbb616536217635623484af7117cf519c5f84152f45797"
    check_scope: { heading: "## 受け入れ義務の実行構成への投影完全性（REQ-061-041/042、REQ-017-021〜023、RU-20261004-08）", start_line: 70, end_line: 82 }
    execution_conditions: { operation: replace, old_text_sha256: "99c5c2e4e03a44614b388e3a32f9ae0a8351343915034d8c389e5d1404895089", new_text_sha256: "2c782ac5b030e6863cc0b144a7007466ce28d177be856e06d846a93fedb4dea0", expected_old_count: 1 }
    checker: { name: "assemble-draft-section", version: "0.3.0", settings: { heading_match: "exact-after-normalization", old_text_count_check: true } }
    result_affecting_references: { heading_match_rule: "search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan", scan_scope: "target section only" }
    checks_summary: { pre: { count: 3, all_ok: true }, post: { count: 3, all_ok: true } }
    diff_compact: { changed_lines_count: 1, added: 1, removed: 1 }
    executed_at: "2026-12-03T10:19:23.367Z"
  # ACT-DESIGN-019 :: ## IntegrityRule インターフェース
  - target_file: "docs/designs/integrity/integrity-engine-plugin-architecture.md"
    target_content_sha256: "2c860a4db5818f07d5b61d05c9889abcb56be5e975857bf799b337d3433418ca"
    check_scope: { heading: "## IntegrityRule インターフェース", start_line: 34, end_line: 46 }
    execution_conditions: { operation: replace, old_text_sha256: "46c1dd558c8dedaee887bf22d77c5bca53256a23d6bfee2e2745d190e876b81e", new_text_sha256: "cf5f7ddf71becd5b2511f935d1ad98d46a0ed9f2e73c56b528fb9d89e89ef403", expected_old_count: 1 }
    checker: { name: "assemble-draft-section", version: "0.3.0", settings: { heading_match: "exact-after-normalization", old_text_count_check: true } }
    result_affecting_references: { heading_match_rule: "search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan", scan_scope: "target section only" }
    checks_summary: { pre: { count: 3, all_ok: true }, post: { count: 3, all_ok: true } }
    diff_compact: { changed_lines_count: 10, added: 5, removed: 10 }
    executed_at: "2026-12-03T10:28:54.571Z"
  # ACT-DESIGN-020 :: ## 差分実行・自動起票ランナー
  - target_file: "docs/designs/integrity/integrity-engine-plugin-architecture.md"
    target_content_sha256: "2c860a4db5818f07d5b61d05c9889abcb56be5e975857bf799b337d3433418ca"
    check_scope: { heading: "## 差分実行・自動起票ランナー", start_line: 55, end_line: 65 }
    execution_conditions: { operation: replace, old_text_sha256: "cad7db0bbcaded85fd7cebcaf237d3f7f1a9c3c618b2a9e77b6431f1040d5574", new_text_sha256: "6ba18c753badeaa25f72f014d169f68523f23ef6a23e993c413d5f70c8520ba6", expected_old_count: 1 }
    checker: { name: "assemble-draft-section", version: "0.3.0", settings: { heading_match: "exact-after-normalization", old_text_count_check: true } }
    result_affecting_references: { heading_match_rule: "search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan", scan_scope: "target section only" }
    checks_summary: { pre: { count: 3, all_ok: true }, post: { count: 3, all_ok: true } }
    diff_compact: { changed_lines_count: 1, added: 1, removed: 1 }
    executed_at: "2026-12-03T10:19:23.527Z"
  # ACT-DESIGN-021 :: ## テスト構成
  - target_file: "docs/designs/integrity/integrity-engine-plugin-architecture.md"
    target_content_sha256: "2c860a4db5818f07d5b61d05c9889abcb56be5e975857bf799b337d3433418ca"
    check_scope: { heading: "## テスト構成", start_line: 79, end_line: 85 }
    execution_conditions: { operation: replace, old_text_sha256: "a64396d7bbdd6ecc4e3f0867648caf7235e64f70d5d80d32b2c67b8254806680", new_text_sha256: "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855", expected_old_count: 1 }
    checker: { name: "assemble-draft-section", version: "0.3.0", settings: { heading_match: "exact-after-normalization", old_text_count_check: true } }
    result_affecting_references: { heading_match_rule: "search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan", scan_scope: "target section only" }
    checks_summary: { pre: { count: 3, all_ok: true }, post: { count: 3, all_ok: true } }
    diff_compact: { changed_lines_count: 2, added: 0, removed: 2 }
    executed_at: "2026-12-03T10:19:23.606Z"
  # ACT-DESIGN-022 :: ## レポート形式（Report Format）
  - target_file: "docs/designs/integrity/integrity-contracts.md"
    target_content_sha256: "ce17612c77b704c46c40f7e6050f6693b5382cf98b478b49e2270873a9dbe469"
    check_scope: { heading: "## レポート形式（Report Format）", start_line: 84, end_line: 103 }
    execution_conditions: { operation: replace, old_text_sha256: "2703495d67004ff9196eedd8194d8adee469d3921a1a2ec69e8fa0a9a068ddbc", new_text_sha256: "9ec568ec3b904506f7a04756382e9ac8667844496cc6b9967ad86d50bd0a6b22", expected_old_count: 1 }
    checker: { name: "assemble-draft-section", version: "0.3.0", settings: { heading_match: "exact-after-normalization", old_text_count_check: true } }
    result_affecting_references: { heading_match_rule: "search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan", scan_scope: "target section only" }
    checks_summary: { pre: { count: 3, all_ok: true }, post: { count: 3, all_ok: true } }
    diff_compact: { changed_lines_count: 3, added: 1, removed: 3 }
    executed_at: "2026-12-03T10:19:23.687Z"
  # ACT-REQ-006 :: ## 要件
  - target_file: "docs/requirements/REQ-002.md"
    target_content_sha256: "27dc2e0e0449186551159c35e07b4b59ebb96891d8d795a2f6bcc57f61cc0354"
    check_scope: { heading: "## 要件", start_line: 16, end_line: 59 }
    execution_conditions: { operation: replace, old_text_sha256: "31d9151898d013d82720a0ade0d1cf87f2fb930623f231e352b39628e6bc0ec4", new_text_sha256: "2fe9b6e74f8e9ed300719d2ba2c8dd3de86cd9be84476aaaeae4b22d956bc803", expected_old_count: 1 }
    checker: { name: "assemble-draft-section", version: "0.3.0", settings: { heading_match: "exact-after-normalization", old_text_count_check: true } }
    result_affecting_references: { heading_match_rule: "search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan", scan_scope: "target section only" }
    checks_summary: { pre: { count: 3, all_ok: true }, post: { count: 3, all_ok: true } }
    diff_compact: { changed_lines_count: 1, added: 1, removed: 1 }
    executed_at: "2026-12-03T10:26:02.153Z"
  # ACT-REQ-006 :: ## 要件
  - target_file: "docs/requirements/REQ-002.md"
    target_content_sha256: "27dc2e0e0449186551159c35e07b4b59ebb96891d8d795a2f6bcc57f61cc0354"
    check_scope: { heading: "## 要件", start_line: 16, end_line: 59 }
    execution_conditions: { operation: replace, old_text_sha256: "bb6f56ba253108a68ea086211e043e733e2e72454205732b785d37d28a482528", new_text_sha256: "bd4ebae07a4eb72143a4af2f75d08f021ef9b3e622deeaf53b2b6ae88f33c90b", expected_old_count: 1 }
    checker: { name: "assemble-draft-section", version: "0.3.0", settings: { heading_match: "exact-after-normalization", old_text_count_check: true } }
    result_affecting_references: { heading_match_rule: "search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan", scan_scope: "target section only" }
    checks_summary: { pre: { count: 3, all_ok: true }, post: { count: 3, all_ok: true } }
    diff_compact: { changed_lines_count: 1, added: 1, removed: 1 }
    executed_at: "2026-12-03T10:26:02.234Z"
  # ACT-REQ-007 :: ## 要件
  - target_file: "docs/requirements/REQ-010.md"
    target_content_sha256: "b0201dce4b3bcd900b481b55a5aa539555b11295acf93d1398b6862e6d6d3fa1"
    check_scope: { heading: "## 要件", start_line: 17, end_line: 54 }
    execution_conditions: { operation: replace, old_text_sha256: "6f0b2b5d1f7defa5e898931349c10f354b1574a0a5fa353a72c3801c385cd86c", new_text_sha256: "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855", expected_old_count: 1 }
    checker: { name: "assemble-draft-section", version: "0.3.0", settings: { heading_match: "exact-after-normalization", old_text_count_check: true } }
    result_affecting_references: { heading_match_rule: "search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan", scan_scope: "target section only" }
    checks_summary: { pre: { count: 3, all_ok: true }, post: { count: 3, all_ok: true } }
    diff_compact: { changed_lines_count: 1, added: 0, removed: 1 }
    executed_at: "2026-12-03T10:26:02.313Z"
  # ACT-REQ-008 :: ## 受け入れ条件対応
  - target_file: "docs/requirements/REQ-110.md"
    target_content_sha256: "608e5be36823e473e6f21c49457419d0adfef552811b730710c2e1205d0129cc"
    check_scope: { heading: "## 受け入れ条件対応", start_line: 58, end_line: 78 }
    execution_conditions: { operation: replace, old_text_sha256: "f019c4e3955fd37ae1a300b85f0c9b8757328eaa1686593663100cef8abff180", new_text_sha256: "6e8cad91ad1b592f7ffbc904c185bf80254b8a3d7a982b77e34864c576c0e3dc", expected_old_count: 1 }
    checker: { name: "assemble-draft-section", version: "0.3.0", settings: { heading_match: "exact-after-normalization", old_text_count_check: true } }
    result_affecting_references: { heading_match_rule: "search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan", scan_scope: "target section only" }
    checks_summary: { pre: { count: 3, all_ok: true }, post: { count: 3, all_ok: true } }
    diff_compact: { changed_lines_count: 1, added: 1, removed: 1 }
    executed_at: "2026-12-03T10:26:02.394Z"
  # ACT-DESIGN-023 :: ### 最終検証の実行（検証義務に基づく試験範囲選択）と tmp 残存確認
  - target_file: "docs/designs/commands/case-close.md"
    target_content_sha256: "a0ead6dc4536d8d08dd6ab0473c8851d9532e33e81becd3cb116377ca2231491"
    check_scope: { heading: "### 最終検証の実行（検証義務に基づく試験範囲選択）と tmp 残存確認", start_line: 132, end_line: 136 }
    execution_conditions: { operation: replace, old_text_sha256: "7843c1a4ab09aaf22380347ec11db7fc7ccd722129a72a277c0ae1724f556649", new_text_sha256: "a38004ed95d02fcdf6b5f5730482f59c06626cf1434c3f8f78e863052d1806b3", expected_old_count: 1 }
    checker: { name: "assemble-draft-section", version: "0.3.0", settings: { heading_match: "exact-after-normalization", old_text_count_check: true } }
    result_affecting_references: { heading_match_rule: "search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan", scan_scope: "target section only" }
    checks_summary: { pre: { count: 3, all_ok: true }, post: { count: 3, all_ok: true } }
    diff_compact: { changed_lines_count: 1, added: 1, removed: 1 }
    executed_at: "2026-12-03T11:33:51.128Z"

case_open_hints:
  epic_needed: true
  decomposition:
    - subject: "S1: IR-075 の廃止、IR-007 の warning 削除、advisory 報告水準の廃止（OU-001・OU-005・OU-007）"
      suggested_scope: "ir-075 の削除、rules/index.ts の登録削除、ルール定義 Design の削除、ir-007 の warning 削除、advisory 報告水準の廃止（engine 実装・advisory 系テスト・gate-levels.md・SKILL.md・REQ-010-086 の削除）、投影の同期、AUTOGEN の再生成、REQ-125・REQ-123・REQ-010 の更新、新規 Decision、DEC-078 の 29 行目の要件行引用の除去、Design 5 ファイルの更新"
    - subject: "S2: prose-pin テストの削除、agentdev-skill-authoring の改訂、USE FOR 必須を前提とする検査の緩和、固定トークン事前 grep の規定の削除（OU-002・OU-006・OU-008）"
      suggested_scope: "24 ファイルの削除、生存テストと正規文書の参照清掃、traceability sidecar と policy.yaml の整合、REQ-110 の更新、agentdev-skill-authoring の改訂、USE FOR / DO NOT USE FOR の必須を前提とする検査と規定の緩和（lint_skills.ts・lint_skills.test.ts・skills_structure.test.ts・REQ-002）、固定トークン事前 grep の規定と pin 試験を検証範囲へ含める規定の削除（command-authoring・case-run・case-ready・case-close と Design 3 ファイル・知識文書）、PR テンプレートの確認欄の削除、Design 5 ファイルの更新"
    - subject: "S3: Anti-Bloat Gate の導入（OU-003・OU-004）"
      suggested_scope: "learning-capture・learning-pipeline・intake-pipeline の配布プロンプトの改訂、REQ-088・REQ-038・REQ-125 の更新、Design 3 ファイルの更新"
    - subject: "統合検証"
      suggested_scope: "受け入れ条件 1〜6 の確認、scripts/git-hooks/pre-push と同等の3検査、配布境界検査"
  wave_hints:
    - "S1・S2・S3 は互いに依存しない。S2 と S3 は skills_structure.test.ts と traceability sidecar を同時に変更するため、同一 Wave で並列させる場合は担当ファイルの重なりを避ける"
    - "統合検証は S1〜S3 の後に実行する"
    - "S1 の advisory 廃止（engine/・scripts/tests/）と S2 の lint_skills 変更（scripts/）はいずれも repo-agentdev-integrity 配下を変更するため、同一 Wave で並列させる場合は担当ファイルの重なりを避ける"
    - "S1 と S3 はいずれも docs/requirements/REQ-125.md を編集する（S1 は ACT-REQ-001 による既存行 005・013・015 の置換と 019 の削除、S3 は ACT-REQ-005 による末尾への 2 行の追加）ため、同一 Wave で並列させる場合は REQ-125.md への編集を 1 つの担当に束ねるか、先行側の完了後に続行する"
    - "RU-0339 の正規所有者とアンカーの列挙（対象ファイルと削除対象 24 ファイルのパス）の確認基準は main の 80cc4c43f である"

draft-meta:
  work_type_rationale: |-
    新たな統制（Anti-Bloat Gate）の導入と既存統制の置換を伴う振る舞い変更であり、bugfix・maintenance・docs_chore のいずれにも該当しないため feature とする。新規 Decision を伴う。
  scale_rationale: |-
    実装スコープが検証エンジン（ルール削除・登録削除・報告水準 advisory の廃止・投影同期・AUTOGEN 再生成）、テスト 24 ファイルの削除、traceability sidecar 群、8 スキルの配布プロンプト、REQ 7 ファイル・Design 13 ファイル・Decision 2 ファイル（新規 1 件と既存 1 件の 1 行）にまたがり、複数モジュールを跨ぐため large とする。Issue 階層は case-open が決定する。
  split_forecast:
    - target: REQ-125
      metrics:
        requirement_rows_before: 18
        requirement_rows_after: 19
        concern_classifications: 3
        artifact_types: 2
      signals:
        - "配布文書の description 予算と構造の検査、配布文書のコンテキスト予算、統制手段の選択順位が同一 REQ に併存する"
      assessment: "3 関心は配布プロンプトのトークン消費構造の改善という同一目的の下にあり、SPLIT 候補と評価しない"
      proposal: "SPLIT しない"
    - target: REQ-088
      metrics:
        requirement_rows_before: 7
        requirement_rows_after: 7
      signals: []
      assessment: "既存行への証拠要件の追加であり、行数を増やさない。SPLIT 予兆なし"
      proposal: "SPLIT しない"
    - target: REQ-038
      metrics:
        requirement_rows_before: 6
        requirement_rows_after: 6
      signals: []
      assessment: "既存行への蓄積対象の絞り込みの追加であり、行数を増やさない。SPLIT 予兆なし"
      proposal: "SPLIT しない"
    - target: REQ-002
      metrics:
        requirement_rows_before: 39
        requirement_rows_after: 39
      signals: []
      assessment: "既存行（014・018）の必須表現の緩和であり、行数を増やさない。SPLIT 予兆なし"
      proposal: "SPLIT しない"
    - target: REQ-010
      metrics:
        requirement_rows_before: 33
        requirement_rows_after: 32
      signals: []
      assessment: "既存行（086）の削除であり、行数を増やさない。SPLIT 予兆なし"
      proposal: "SPLIT しない"
    - target: REQ-110
      metrics:
        requirement_rows_before: 41
        requirement_rows_after: 41
      signals: []
      assessment: "既存行（TS-010）の検証手段の記述の更新であり、行数を増やさない。SPLIT 予兆なし"
      proposal: "SPLIT しない"
  boundary_risk_analysis:
    - boundary: dependency boundary
      confirmation: "ir-007.ts が他ルールへ提供する関数の利用を維持する。登録ルール数を固定する generate_indexes_catalog.test.ts の期待値を更新する。削除対象テストを名指す生存テストと正規文書を改訂する。報告水準 advisory と USE FOR 必須 warn を期待するテストを削除し、engine と lint_skills の残存する分岐を取り除く。"
      case_specific_risks:
        - "R-1: 削除対象テストへの生存参照による検証エラー"
        - "R-5: 報告水準 advisory の廃止に伴う engine の型・分岐の残存と、削除した報告水準を期待するテストの残存"
      test_strategy_refs: ["TS-003", "TS-005", "TS-006", "TS-017", "TS-018"]
    - boundary: client/server boundary
      confirmation: "該当なし。公開コマンド・CLI の入出力契約を変更しない。IR-075 の検出項目が正規整合性検査の結果から消えるのみ。"
      case_specific_risks: []
      test_strategy_refs: ["TS-009"]
    - boundary: execution boundary
      confirmation: "scripts/git-hooks/pre-push は .opencode/ 側の投影スクリプトを実行するため、投影の同期を前提とする。"
      case_specific_risks:
        - "R-2: 投影側の取り残しによる pre-push 検査の不整合"
      test_strategy_refs: ["TS-004"]
    - boundary: build/runtime boundary
      confirmation: "ルールカタログの AUTOGEN を再生成し、鮮度検査に合格させる。削除したテストは bun test の対象パスから外れる。"
      case_specific_risks:
        - "R-3: AUTOGEN の鮮度検査の失敗"
      test_strategy_refs: ["TS-009", "TS-011"]
    - boundary: environment propagation boundary
      confirmation: ".opencode/ への投影は手動同期（IR-016）であり、利用プロジェクトへ配布する src/ にトレーサビリティ情報を混入させない。"
      case_specific_risks:
        - "R-4: 配布物への REQ-ID・docs 参照の混入"
      test_strategy_refs: ["TS-004", "TS-009"]
  adversarial_review:
    executed_at: "2026-12-03T16:03:31+09:00"
    ru_deviation: "なし。RU-0339 の対象1/2/3・対象外・要件化の方向・受け入れ条件1〜6 との照合で逸脱・弱体化・反転がない"
    findings_total: 10
    accepted:
      - "F-01: 廃止対象の記述がある agentdev-learning-pipeline/references/inbox-and-evaluation-schema.md を AG-011 と RA-006 に追加し、RA-007 の intent と TS-008 の検証語を更新"
      - "F-02: IR-075 の削除で検証対応を失う REQ-125-004・REQ-125-013 を UQ-003 と RA-010 に追加"
      - "F-03: 固定トークン事前 grep の規定の適用深度を UQ-006 として追加"
      - "F-04: RA-001・RA-008・RA-009 の ownership_hints の過不足を修正し、TS-001 の合格基準を検索対象全域に合わせる"
      - "F-05: ACT-REQ-005 の検証列を TS-014・TS-015 に変更"
      - "F-07: UQ-004 の前提（advisory を用いるルールは現行レジストリに存在しない）と案B の影響範囲を修正し、推奨を案B に変更"
      - "F-08: UQ-001 の REQ-0103-097 の出所表記を修正"
      - "F-09: REQ-038 と REQ-123 を target_req とする OU-004・OU-005 を追加"
      - "F-10: ACT-DEC-001 の決定4 に DEC-001 決定4 の非該当事由を追記"
      - "限定 3 件: CR-003 の記載箇所、TS-001 の Decision 履歴記述の境界、ACT-DESIGN-011 へ実現先選択の限定を反映（同操作の証跡を再生成）"
    rejected:
      - "F-06: agentdev-skill-authoring Design の機械検査行にある「簡潔トリガー項欠落（AG-004)」の ID 除去。ACT-DESIGN-009 の置換内容は当該行を正規 Design の現文言のまま含むが、ID の整理は RU-0339 の対象外のため、本 draft では扱わない"
    delta_notification:
      issued_before_commit: true
      issued_at: "2026-12-03T16:30:10+09:00"
      items:
        - "UQ-006 の追加（command-authoring・case-run・case-ready の固定トークン事前 grep の規定を本案で廃止するか）"
        - "UQ-004 の推奨を案B（advisory の廃止）に変更。選ばれた場合は REQ-010-086 の削除と検証エンジン実装・advisory 系テストの削除を含む"
        - "AG-011 へ廃止対象の記述がある learning-pipeline の references/inbox-and-evaluation-schema.md を追加（受け入れ条件5 は skill 単位）"
        - "UQ-003 へ IR-075 の削除で検証対応を失う REQ-125-004・REQ-125-013 を追加"
        - "Design 更新の件数の修正（7 ファイルから 9 ファイル・16 セクション）と OU-004・OU-005 の追加"
  important_change_notification:
    issued_before_draft_save: true
    issued_at: "2026-12-03T15:18:23+09:00"
    items:
      - "DEC-065 決定5 と DEC-078 決定1〜4 を置き換える新規 Decision の作成と、報告水準 advisory の廃止（利用者判断 UQ-004）"
      - "REQ-125 の既存行の意味変更（015 の置換、019 の削除、005・013 の参照解消）"
      - "REQ-088-003・REQ-038-001・REQ-125 新規行への Anti-Bloat Gate の原則の反映（原則2・3 は REQ-125 に配置。監督判断 UQ-005）"
      - "REQ-010-086 の削除（advisory 報告水準の要件の廃止。利用者判断 UQ-004）"
      - "REQ-002-014・REQ-002-018 の必須表現の緩和（利用者判断 UQ-001）"
      - "REQ-110 の TS-010 行の更新（削除対象テストの名指しの解除）"
      - "固定トークン事前 grep の規定の削除を command-authoring・case-run・case-ready と対応する Design へ拡大（利用者判断 UQ-006）"
      - "Design 12 ファイル・22 セクションの更新"
```

# summary

RU-0339 を要件化した draft。IR-075 の廃止（代替の数値上限なし）、IR-007 の USE FOR 必須 warning の削除、純粋 prose-pin テスト 24 ファイルの削除と traceability 整合、USE FOR / DO NOT USE FOR の必須を前提とする検査と REQ-002 の規定の緩和、検証エンジンの advisory 報告水準の廃止（DEC-078 の決定1〜4 を置き換える新規 Decision と、DEC-078 の 29 行目の削除済み要件行の引用の除去を含む。利用者判断）、固定トークン事前 grep の規定と pin 試験を検証範囲へ含める規定の削除（skill-authoring に加えて command-authoring・case-run・case-ready・case-close、対応する Design、知識文書）、agentdev-skill-authoring の改訂、intake / learning パイプラインへの Anti-Bloat Gate の導入を含む。未解決の利用者判断は残らないため auto_ready は true。
