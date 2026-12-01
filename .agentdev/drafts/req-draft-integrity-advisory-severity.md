---
draft_type: req_draft
topic_slug: integrity-advisory-severity
status: draft
created_at: 2026-12-02T03:26:27+09:00
---

# draft-data

```yaml
# work_type: 要件の分類（bugfix / feature / maintenance / docs_chore）
work_type: feature

# scale: standard / large
scale: standard

# summary: 当該 draft が何を合意したかの1段落要約
summary: |
  正規整合性検査エンジンの検出違反に、検出結果として報告するが検査の失敗として扱わない報告水準（severity）advisory を追加する。
  IR-075（配布文書の行数・UTF-8 バイト数の上限検査）の上限違反は二段階で運用し、配布対象の全件が上限内に収まるまでの間は advisory で報告し、
  全件が収まった後に error（hard fail）へ切替える。IR-075 の二段階の執行は REQ-125-019 を更新して記録し、advisory の能力は検証エンジンの契約を所有する REQ-010 に要件行を追加して記録する。
  二段階の執行と advisory の決定は DEC-065 決定5 を部分置換する新規 Decision に記録する。実行時のコンテキスト予算 Design、
  検証エンジン プラグインアーキテクチャ Design、整合性契約 Design のレポート形式をこの内容に整合する文言へ更新する。
  実装は Epic #4299 の W1 Issue #4304 を commit f629f59ab から再開して拡張し、第 2 段階への切替は W3 Issue #4310 で実施する。新規の Issue は作成しない。

# auto_gate: case-auto 自走可否の判定材料
auto_gate:
  auto_ready: true
  unresolved_questions: []
  unresolved_conflicts: []
  out_of_repo_operations: []
  stop_reasons: []

# agreed_items: 合意された個別項目
agreed_items:
  - id: AG-001
    content: |
      正規整合性検査エンジンの検出違反（RuleViolation）に、報告水準を表す severity の値 advisory を追加する。
      advisory の違反は Markdown レポートと --json の results[].violations に他の違反と同じ形式で列挙し、集計では NG・Warning のいずれにも含めない。
      全実行モード（全量実行、--changed、--rule 指定、--workflow の targeted docs guard）で終了コードと失敗判定に影響しない。
      targeted docs guard では --fail-level の値によらず failures に含めず、検出内容は warnings チャネルへ表示する。
      ルールのカタログ severity（strict / heuristic / observation）と gate_level は変更しない。
  - id: AG-002
    content: |
      IR-075（配布文書の行数・UTF-8 バイト数の上限検査）は、配布対象の全件が上限内に収まるまでの間、上限違反を advisory として報告する。
      この間も検出対象、上限値、超過区分（lines-only / bytes-only / both）、実測値の出力を維持し、検出結果の省略を行わない。
      正規整合性検査はこの違反によって失敗しない。
  - id: AG-003
    content: |
      配布対象の全件が上限内に収まった後、IR-075 は上限違反を error として報告し、上限違反を正規整合性検査の失敗（hard fail）として
      既存の pre-push 検査経路で検出する。切替は Epic #4299 の W3 Issue #4310 で実施する。
  - id: AG-004
    content: |
      --emit-intake による intake inbox への自動起票の対象は severity が warning の違反とし、advisory の違反を自動起票しない。
  - id: AG-005
    content: |
      既存のルールの報告水準を変更しない。advisory を用いるのは IR-075 の第 1 段階のみとし、
      error や warning の違反を advisory へ格下げして検出結果を隠ぺいしない。
  - id: AG-006
    content: |
      二段階の報告水準と advisory の能力は、DEC-065 決定5 を部分置換する新規 Decision に記録する。DEC-065 は accepted であり、決定5 への意味変更は直接更新しない。
      新規 Decision は IR-075 の二段階の執行と切替条件、段階的執行が DEC-001 決定4 の7条件を満たす根拠を記し、DEC-065 と DEC-001 に関連付ける。

# artifact_actions: REQ/Decision/Design への保存対象
artifact_actions:
  - id: ACT-REQ-001
    artifact: req
    operation: update
    target: docs/requirements/REQ-125.md
    source_items: ["AG-002", "AG-003"]
    content: |
      | REQ-125-019 | 配布対象文書の上限違反は、既存の pre-push 検査経路を通じて検出し、検出結果を省略せずに報告すること。配布対象の全件が上限内に収まるまでの間は上限違反を正規整合性検査の失敗として扱わず、全件が収まった後に失敗として扱うこと | TS-012 |
  - id: ACT-REQ-002
    artifact: req
    operation: append
    target: docs/requirements/REQ-010.md
    source_items: ["AG-001", "AG-004", "AG-005"]
    content: |
      | REQ-010-086 | docs-check の検証エンジンは、検出違反の報告水準 advisory を持つこと。advisory の違反は検出結果として省略せずに報告し、NG と warning の集計、終了コード、失敗判定、自動起票のいずれにも含めないこと。既存ルールの報告水準を変更せず、error や warning の違反を advisory へ格下げしないこと |
  - id: ACT-DEC-001
    artifact: decision
    operation: create
    target: new:ir-075-staged-enforcement
    source_items: ["AG-001", "AG-002", "AG-003", "AG-004", "AG-005", "AG-006"]
    content: |
      ---
      title: IR-075 の二段階執行と advisory 報告水準
      related_reqs: [REQ-010, REQ-125]
      relations:
        - type: relates-to
          target: DEC-065
          reason: 決定5 の IR-075 の執行時期と報告水準を部分置換する
        - type: relates-to
          target: DEC-001
          reason: 段階的執行が決定4 の新規統制の7条件を満たすことを立証する
      ---

      # IR-075 の二段階執行と advisory 報告水準

      ## 根拠

      DEC-065 決定5 は IR-075 を行数と UTF-8 バイト数の上限を検査する正規ルール（新規恒久統制）とし、その成立を DEC-001 決定4 の7条件で立証した。
      上限違反を直ちに失敗として扱うと、配布対象の全件が上限内に収まるまでの間、正規整合性検査（pre-push を含む）を通過できない。
      検出と報告を全件で維持したまま、失敗として扱う開始時点を全件修正後に置けば、検出結果を省略せずに段階的に執行を強められる。

      ## 決定

      1. 検証エンジンの検出違反の報告水準（severity）に advisory を加える。advisory の違反は検出結果として省略せずに報告し、NG・Warning の集計、終了コード、失敗判定、自動起票のいずれにも含めない。全実行モード（全量実行、差分実行、ルール指定、targeted docs guard）で同じとする。ルールのカタログ severity（strict / heuristic / observation）と gate_level は変更しない。
      2. DEC-065 決定5 の IR-075 の執行は二段階とする。配布対象の全件が上限内に収まるまでの間、IR-075 は上限違反を advisory として報告し、正規整合性検査は失敗しない。全件が収まった後は error として報告し、hard fail として既存の pre-push 検査経路で検出する。検出対象、上限値、超過区分、実測値の出力は両段階で維持する。advisory を用いるルールは IR-075 の第 1 段階に限り、error や warning の違反を advisory へ格下げしない。
      3. 段階的執行は DEC-001 決定4 の7条件で次のように立証する。再現する問題は巨大コマンド・スキルによるコンテキスト圧迫と指示遵守率低下、強制に値する被害は検証忘れ・投影忘れの定着、削除・統合・縮小では防げない理由は認知的制約は文書構造でしか制御できないこと、実行可能性は行数とバイト数の決定的検査と advisory を失敗に含めない報告契約で担保されること、単一の所有者は、二段階の執行は IR-075 ルール定義（REQ-125-019）、advisory を含む報告水準は検証エンジンの報告契約（REQ-010 への追加要件行）にそれぞれ一つ定まる、削減される旧機構はなし、再評価条件は切替後の運用実測と references/ 利用状況の観察とする。
      4. 本決定は DEC-065 決定5 のうち IR-075 の執行時期と報告水準を部分置換する。DEC-065 のその他の決定と、決定5 の7条件立証は維持する。

      ## 再評価条件

      切替後に誤検出または検証漏れが発生する、advisory を用いるルールを IR-075 以外へ広げる必要が生じる、または warning の終了コードの契約が変更される場合は再評価する。
  - id: ACT-DESIGN-001
    artifact: design
    operation: update
    target_design:
      operation: update
      domain: workflows
      slug: context-budget-execution
    target_area: 配布文書の予算
    source_items: ["AG-002", "AG-003", "AG-005"]
    content: |
      配布文書の検出対象、行数と UTF-8 バイト数の上限および strict 判定は IR-075 が所有する。分割では入口判定、必須手順、禁止事項、停止条件とゲートを維持し、スキルの分割先は親 SKILL の条件分岐表、コマンドの分割先はコマンドまたは既存消費入口から参照する。

      上限違反の報告水準は二段階とする。配布対象の全件が上限内に収まるまでの間、IR-075 は上限違反を advisory として報告し、正規整合性検査は失敗しない。全件が収まった後は error として報告し、hard fail として既存の pre-push 検査経路へ伝播する。いずれの段階でも検出対象、上限、超過区分、実測値の出力を維持する。advisory を用いるルールは IR-075 の第 1 段階に限る。
  - id: ACT-DESIGN-002
    artifact: design
    operation: update
    target_design:
      operation: update
      domain: integrity
      slug: integrity-engine-plugin-architecture
    target_area: IntegrityRule インターフェース
    source_items: ["AG-001", "AG-005"]
    content: |
      RuleViolation は ruleId、severity（error / warning / advisory）、filePath、line（任意）、message、remediationHint（任意）を
      持つ。IntegrityRule は id、slug、title、description、relatedReqs、targetGlobs（差分実行のトリガーパス）、
      globalScan（全体整合が必要な相互参照系は true）、severity、check(ctx) を持つ。

      RuleViolation の severity は検出時の報告水準であり、ルールの severity（カタログ表記）とは別の属性である。
      advisory の違反は Markdown レポートと --json の results[].violations に他の違反と同じ形式で列挙するが、
      NG・Warning の集計、終了コード、失敗判定には含めない（全量実行、差分実行、--rule 指定、targeted docs guard の全モードで同じ）。
      targeted docs guard では --fail-level の値によらず failures に含めず、検出内容は warnings チャネルへ表示する。
      advisory を用いるルールは、全件修正が完了するまでの間は失敗として扱わない報告に置く IR-075 に限る。
      advisory は Warning として計上しないため、warning の解消管理の対象外とする。
  - id: ACT-DESIGN-003
    artifact: design
    operation: update
    target_design:
      operation: update
      domain: integrity
      slug: integrity-engine-plugin-architecture
    target_area: 差分実行・自動起票ランナー
    source_items: ["AG-004"]
    content: |
      cli.ts --changed は git diff --cached --name-only（ステージング空の場合は git diff --name-only HEAD）から
      変更ファイル一覧を取得し、各ルールの targetGlobs と照合し、マッチするルール（と globalScan: true の最小限の
      相互参照ルール）のみを並列実行する。変更ファイルが対象外のみの場合は即座に Exit Code 0 で終了する。
      cli.ts --emit-intake は severity: warning の RuleViolation を
      .agentdev/backlog/intake/inbox/YYYY-MM-DD-auto-<rule-id-lower>.md として自動生成し、同一 rule-id の自動起票
      ファイルが既に存在する場合は新規作成せずスキップする（冪等性）。severity: advisory の RuleViolation は自動起票の対象としない。
  - id: ACT-DESIGN-004
    artifact: design
    operation: update
    target_design:
      operation: update
      domain: integrity
      slug: integrity-contracts
    target_area: レポート形式（Report Format）
    source_items: ["AG-001", "AG-004"]
    content: |
      検査結果のレポート形式:

      - 出力先: `.agentdev/integrity/reports/`
      - 形式: JSON / Markdown
      - スキーマ: チェック項目ごとの status（OK / NG / warning / info）+ 検出事項一覧

      RuleViolation の severity は検出時の報告水準（error / warning / advisory）であり、深刻度分類の catalog severity（strict / heuristic / observation）とは別の属性である。
      advisory の違反は検出事項一覧に他の違反と同じ形式で列挙するが、NG・Warning の集計、終了コード、失敗判定には含めない。
      advisory は warning の解消管理と --emit-intake による自動起票の対象外とする。

      ### TargetedDocsReport 型契約（targeted-docs-guard-implementation.md Phase 2）

      検証エンジン cli.ts --workflow（targeted docs guard。明示対象指定による変更文書限定検査）の JSON 出力型である TargetedDocsReport の型定義を固定する。
      必須フィールド: workflow, files_checked, coupled_files_checked, unchecked_reasons, failures, warnings, doc_map_update_required, spec_readme_update_required, requirements_readme_update_required, full_docs_check_recommended, extensions_check_required, declared_files_check。
      上記リストのみを必須フィールドとし、それ以外を許容しない。
      型/戻り値/JSON/text出力/テストが一致する契約とする。
      `files_checked` は入力列挙の写しではなく、実在確認と workflow profile（appliesTo）による絞り込みを通過した実検査対象集合である。入力から除外されたパスは `unchecked_reasons`（not-found / out-of-profile）で機械検証可能に報告し、ワークフロー側は files_checked と検査対象変更ファイルの一致確認に使用する。

# conflict_resolutions: 壁打ちで解消された衝突の記録
conflict_resolutions:
  - id: CR-001
    conflict: |
      Epic #4299 の W1 Issue #4304 で受け入れ済みの契約（上限超過の全件を取得できること、正規整合性検査を失敗させないこと）と、
      検証エンジンの終了契約（warning を含む全違反で終了コード 1）が矛盾していた。
    resolution: |
      利用者の判断（選択肢 A）により、非ブロッキングの報告水準 advisory を検証エンジンに追加して解消する。
      Wave の順序は維持し、IR-075 は第 1 段階を advisory で報告する。
  - id: CR-002
    conflict: |
      実行時のコンテキスト予算 Design の「上限違反は hard fail」と REQ-125-019 の「失敗として扱い」が、
      配布対象の全件を修正する前の段階では成立しない。
    resolution: |
      報告水準を二段階（advisory、全件修正後に error）とする文言へ REQ-125-019 と Design を更新し、DEC-065 決定5 の執行時期と報告水準は新規 Decision で部分置換する。
  - id: CR-003
    conflict: |
      REQ-125 の対象外に挙げた「check_integrity の緩和または省略」と、第 1 段階で上限違反を失敗として扱わないこと。
    resolution: |
      検出と報告は全件維持し、失敗として扱う開始時点を全件修正後に置くものであり、検査の緩和・省略には当たらない。
      利用者の判断（選択肢 A）による。
  - id: CR-004
    conflict: |
      選択肢 A の案内文は第 2 段階の報告水準を warning としていた。warning は既定の --fail-level strict の targeted docs guard を失敗させず、
      --emit-intake の自動起票対象になり、Design の hard fail と REQ-125-019 の失敗として扱う旨と矛盾する。
    resolution: |
      第 2 段階の報告水準を error とする。catalog severity は両段階とも strict のまま変更しない。利用者の判断による。
  - id: CR-005
    conflict: |
      選択肢 A の案内文は DEC-065 を更新するとしていた。DEC-065 は accepted であり、決定5 への二段階の追記は意味変更として
      accepted Decision の直接更新の規則（非意味修正と無効条項の整理に限定）の対象外である。
    resolution: |
      DEC-065 を直接更新せず、決定5 を部分置換する新規 Decision を作成する。利用者の判断による。
  - id: CR-006
    conflict: |
      advisory は検証エンジンの汎用の能力であるが、変更の発端は REQ-125（コンテキスト予算）の IR-075 であり、能力の所有を
      REQ-125-019 だけに置くと検証エンジンの契約を所有する REQ-010 との対応が取れない。
    resolution: |
      IR-075 の二段階の執行は REQ-125-019 の更新に、advisory の能力は REQ-010 への要件行の追加に分けて記録する。利用者の判断による。

# operation_units
operation_units:
  - ou_id: OU-001
    target_req: REQ-125
    target_design: docs/designs/workflows/context-budget-execution.md
    operation: update
    scale: standard
    depends_on: []
    recommended_order: 1
    issue_policy: single
    result: {}

# test_strategy
test_strategy:
  - id: TS-001
    target_item: AG-001
    verification: |
      advisory の違反のみを返す上限超過 fixture で cli.ts を全量実行、--changed、--rule 指定で実行し、終了コード、summary、results を確認する。
      --workflow で targeted docs guard を --fail-level strict と warning のそれぞれで実行し、failures と warnings を確認する。
      engine の集計（computeSummary）に対する単体試験を追加する。
    pass_criteria: |
      いずれのモードでも終了コード 0 となり、summary の violations と warnings に計上されない。
      Markdown レポートと --json の results[].violations に advisory の違反が他の違反と同じ形式で列挙される。
      targeted docs guard では --fail-level のいずれでも failures が空で、warnings に検出内容が表示される。
    on_failure: |
      fix-and-reverify。実装を修正して再検証する。engine の集計には専用の試験がないため、集計と終了コードの試験を追加して回帰を防ぐ。
  - id: TS-002
    target_item: AG-002
    verification: |
      scripts/rules/ir-075.test.ts の上限超過 fixture（251 行の SKILL.md、バイト数超過、両方の超過）で cli.ts --rule IR-075 --json を実行する。
      予算内の fixture で同じコマンドを実行する。
    pass_criteria: |
      上限超過では終了コード 0 で、results[].violations に severity advisory の違反が種別、行数、バイト数、上限、超過区分とともに列挙される。
      予算内では違反なしで終了コード 0。
    on_failure: |
      fix-and-reverify。実装を修正して再検証する。
  - id: TS-003
    target_item: AG-003
    verification: |
      切替後（Issue #4310）に上限超過 fixture で cli.ts --rule IR-075 --json を実行する。
      この draft の時点では、新規 Decision、REQ-125-019、REQ-010 の追加行、実行時のコンテキスト予算 Design に二段階の報告水準と切替後の水準が、検証エンジン プラグインアーキテクチャ Design と整合性契約 Design のレポート形式に advisory の扱いが記載されていることを文書で確認する。
    pass_criteria: |
      切替後は終了コード 1 で severity error の違反が列挙される。
      文書に二段階と切替時点が記載され、REQ-125-019、コンテキスト予算 Design、新規 Decision の文言が一致し、advisory の扱いが検証エンジン プラグインアーキテクチャ Design と整合性契約 Design で一致する。
    on_failure: |
      fix-and-reverify。文書または実装を修正して再検証する。
  - id: TS-004
    target_item: AG-004
    verification: |
      advisory の違反のみがある状態で cli.ts --emit-intake --json を実行し、intake inbox のファイルを確認する。
      severity warning の違反がある状態で同じコマンドを実行する。
    pass_criteria: |
      IR-075 の自動起票ファイルが作成されない。severity warning の違反は従来どおり自動起票される。
    on_failure: |
      fix-and-reverify。実装を修正して再検証する。
  - id: TS-005
    target_item: AG-005
    verification: |
      rules/ 配下で advisory を返す箇所を検索する。検証エンジンの試験（scripts/rules/rules.test.ts と scripts/tests）を実行する。
    pass_criteria: |
      advisory を返すのは ir-075.ts のみ。既存ルールの violation severity とカタログ severity に変更がない。試験がすべて合格する。
    on_failure: |
      fix-and-reverify。実装を修正して再検証する。
  - id: TS-006
    target_item: AG-006
    verification: |
      docs の整合性検査（cli.ts 全量実行）と traceability の check を実行する。更新後の REQ-125-019、REQ-010 の追加行、新規 Decision、各 Design を読み取る。
    pass_criteria: |
      各更新が保存され、整合性検査が終了コード 0（IR-075 の advisory は報告される）で、traceability の check に不整合がない。
    on_failure: |
      fix-and-reverify。文書を修正して再検証する。

# realization_actions: 実現面の変更方針
realization_actions:
  - id: RA-001
    concern: 検証エンジンの severity モデルへの advisory の追加
    responsibility: repo-agentdev-integrity 検証エンジン（検証エンジン プラグインアーキテクチャ Design が正規所有者）
    ownership_hints:
      - src/common/skills/repo-agentdev-integrity/engine/types.ts（RuleViolation.severity、RunnerSummary）
      - src/common/skills/repo-agentdev-integrity/engine/reporter.ts（computeSummary、Markdown レポート、formatJsonReport、emitIntake）
      - src/common/skills/repo-agentdev-integrity/engine/targeted-gate.ts（failure への写像、終了コード）
      - src/common/skills/repo-agentdev-integrity/scripts/cli.ts（終了コード、ヘルプ、--json）
    intent: |
      advisory を集計、終了コード、失敗判定から除外しつつ報告に列挙する。engine の集計に対する試験を追加する。
    verification_refs: ["TS-001"]
    source_items: ["AG-001", "AG-004"]
  - id: RA-002
    concern: IR-075 の報告水準を advisory へ変更し、SKILL.md の出力契約を更新する
    responsibility: IR-075 ルール実装と repo-agentdev-integrity SKILL.md
    ownership_hints:
      - src/common/skills/repo-agentdev-integrity/rules/ir-075.ts
      - src/common/skills/repo-agentdev-integrity/scripts/rules/ir-075.test.ts
      - src/common/skills/repo-agentdev-integrity/SKILL.md（exit code、--emit-intake、検出結果の取扱い）
      - .opencode/ への投影（byte-identical）
    intent: |
      上限違反を advisory として報告し、試験の終了コードの期待値を第 1 段階に合わせる。
      SKILL.md の exit code と自動起票の契約に advisory を明記する。
    verification_refs: ["TS-002", "TS-004", "TS-005"]
    source_items: ["AG-002", "AG-004"]
  - id: RA-003
    concern: トレーサビリティ側車の実装宣言
    responsibility: traceability 側車（agentdev-traceability）
    ownership_hints:
      - traceability/context-budget.yaml
      - traceability/repo-agentdev-integrity.yaml（engine ファイルの REQ-010-086 宣言。cli.ts は既存 implementation 宣言への追加統合）
    intent: |
      advisory を実装する engine のファイルを REQ-010 の追加行の implementation として宣言し、IR-075 の実装は REQ-125-019 の宣言を維持する。
    verification_refs: ["TS-006"]
    source_items: ["AG-001", "AG-002"]

# review_dispositions: RU 入力がないため空
review_dispositions: []

# assembly_evidence: 局所修正・追記の組立検査証拠
assembly_evidence:
  - target_file: ".agentdev/drafts/req-draft-integrity-advisory-severity.md"
    target_content_sha256: "dfa7220d33ca851898cc33e489a954aa3f3e0f7842ceb3145be931f33d020914"
    check_scope:
      heading: "# draft-data"
      start_line: 8
      end_line: 296
    execution_conditions:
      operation: "replace"
      old_text_sha256: "cae725f9b7ed5bc76ac531b94c31441084f773daece6cf006fc2f6b69127f5aa"
      new_text_sha256: "feb37b0ce34a185545c6ea00c54f2aa7a6d56386209b2d0381c4a68e9d03d574"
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
      removed: 3
    executed_at: "2026-12-01T18:48:46.656Z"
  - target_file: ".agentdev/drafts/req-draft-integrity-advisory-severity.md"
    target_content_sha256: "171e313221511bd344bb7f4f94260801a089d0edb87ad1279ac653f8ca4bbd13"
    check_scope:
      heading: "# draft-data"
      start_line: 8
      end_line: 297
    execution_conditions:
      operation: "replace"
      old_text_sha256: "48ad2d8958a541ab647aabd65b4735e3135826d9f539c0a7d9862af19e92079d"
      new_text_sha256: "738fe0f9a8c9832992387f3a01a1ca243641a4dc237ba378a20202da4d0f04cc"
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
      changed_lines_count: 9
      added: 5
      removed: 9
    executed_at: "2026-12-01T18:48:46.659Z"
  - target_file: ".agentdev/drafts/req-draft-integrity-advisory-severity.md"
    target_content_sha256: "a2d1f12d5dcc04da7f3136d1fd852f4f30be0f0424bf2b6dd625eec6a28c206b"
    check_scope:
      heading: "# draft-data"
      start_line: 8
      end_line: 293
    execution_conditions:
      operation: "replace"
      old_text_sha256: "ee61347d8cd81b571cb53e9cde1db18474bc43051ac0c6cdff4803ba8cd3b24e"
      new_text_sha256: "5f93c6c2c37a51ecd35b440016054ee3f6ef615e66e81fd1a91d4d74e5e787b2"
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
      removed: 1
    executed_at: "2026-12-01T18:48:46.661Z"
  - target_file: ".agentdev/drafts/req-draft-integrity-advisory-severity.md"
    target_content_sha256: "01a5eb39571dd4dbf72c19f9aeade1f2c357f9c983ed41ff4042a7ead361897c"
    check_scope:
      heading: "# draft-data"
      start_line: 8
      end_line: 294
    execution_conditions:
      operation: "replace"
      old_text_sha256: "70489be8d5a2854b4bb1158016db2b7509bf5f55da9dcc97f080b86aedaa3c8e"
      new_text_sha256: "aa1a1b830cf1940629e99ac7af442e8141bdbb2b80ba005cae525d5afb4cb40f"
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
      changed_lines_count: 43
      added: 43
      removed: 30
    executed_at: "2026-12-01T18:48:46.662Z"
  - target_file: ".agentdev/drafts/req-draft-integrity-advisory-severity.md"
    target_content_sha256: "87100bd2de52d2ae68a7fb7d53e1f52dddbd17f1b0fb40882885858970c1eb23"
    check_scope:
      heading: "# draft-data"
      start_line: 8
      end_line: 307
    execution_conditions:
      operation: "replace"
      old_text_sha256: "1ea9a658b26e7668de3f1cb32714f8252a3058fe106644469c774ac28703f92e"
      new_text_sha256: "282b311569c518733a34d364dee490d1124bcb8af4817d1abfabc6ccee1643e1"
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
    executed_at: "2026-12-01T18:48:46.663Z"
  - target_file: ".agentdev/drafts/req-draft-integrity-advisory-severity.md"
    target_content_sha256: "66ce3ba8ef5bb2d087204b7f5dd2840ce746b3fcaadcfab9274805d8413c4d15"
    check_scope:
      heading: "# draft-data"
      start_line: 8
      end_line: 308
    execution_conditions:
      operation: "replace"
      old_text_sha256: "6deb3d1148c02eddd8438c400e0efd20246b7489ecbec6a5cd1094c466f14175"
      new_text_sha256: "7e98bcbba503fafb069472b2674ba7f66d47e049ccfe51702fc503df1ab714d6"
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
      changed_lines_count: 27
      added: 27
      removed: 0
    executed_at: "2026-12-01T18:48:46.663Z"
  - target_file: ".agentdev/drafts/req-draft-integrity-advisory-severity.md"
    target_content_sha256: "7d2fa94773d6cdc6d8e8e60c73bd55ba6fcc2f44fa342da4ac999257caaee7e5"
    check_scope:
      heading: "# draft-data"
      start_line: 8
      end_line: 335
    execution_conditions:
      operation: "replace"
      old_text_sha256: "bc4319f0efc1d7add69b1c4ad098f2d645a924369950aacd928cc01c9cd7a552"
      new_text_sha256: "6836fc1db2ff6f5d912b2ad8b10c31f78805059fc613219f2c2be8f38c13906e"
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
      changed_lines_count: 18
      added: 18
      removed: 0
    executed_at: "2026-12-01T18:48:46.664Z"
  - target_file: ".agentdev/drafts/req-draft-integrity-advisory-severity.md"
    target_content_sha256: "0e32fd1f8f951b07c434c243e9621fdcfca0f6cccae2ee2f4cad96c771d61c39"
    check_scope:
      heading: "# draft-data"
      start_line: 8
      end_line: 353
    execution_conditions:
      operation: "replace"
      old_text_sha256: "a51083f9161362fd5e4031a8112c72f7de18def949acce73a23a792201579446"
      new_text_sha256: "c8c4e47d01d2b9caa4dbb51865f31482d1e501e83a3c1b9ab60dd3c91be4d604"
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
    executed_at: "2026-12-01T18:48:46.665Z"
  - target_file: ".agentdev/drafts/req-draft-integrity-advisory-severity.md"
    target_content_sha256: "6624771960970e69d5e636fbbb0d5f374b821a5838fa6afd5906f55db93f8a4a"
    check_scope:
      heading: "# draft-data"
      start_line: 8
      end_line: 353
    execution_conditions:
      operation: "replace"
      old_text_sha256: "f1300e78ecafdc5cd56f9574f916e83244c3e28e51b3c981e8595e99e62028bc"
      new_text_sha256: "a845771510b64c7321eeb5a99372ce1c310e29f3e92f323d43586b59ec9666cd"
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
    executed_at: "2026-12-01T18:48:46.665Z"
  - target_file: ".agentdev/drafts/req-draft-integrity-advisory-severity.md"
    target_content_sha256: "6303e9be0b549465bdb9908b1c75c91a8546c4a801e5f96a828a093112026d64"
    check_scope:
      heading: "# draft-data"
      start_line: 8
      end_line: 353
    execution_conditions:
      operation: "replace"
      old_text_sha256: "677ba0fb9b5b1f8bed3f1172c1e92261ed373696ac7625b8dbf59448988f0279"
      new_text_sha256: "51df51ece761d4d282312a321fa5b0dc77670371776165cd82864157a1a2323c"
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
    executed_at: "2026-12-01T18:48:46.666Z"
  - target_file: ".agentdev/drafts/req-draft-integrity-advisory-severity.md"
    target_content_sha256: "20fbba59ef8c967fc6c8eaaa1d7b252f9d48f625000475e679d4e4210a26841d"
    check_scope:
      heading: "# draft-data"
      start_line: 8
      end_line: 353
    execution_conditions:
      operation: "replace"
      old_text_sha256: "216574a4311a0e2f78a70282509d27e93fb8687c4c58f87147918b01fb17a90f"
      new_text_sha256: "afeccecd6546e7a23e5ef05d9f2f96d542a53f9cf6aac96ce8a3e43dff9ebe37"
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
    executed_at: "2026-12-01T18:48:46.667Z"
  - target_file: ".agentdev/drafts/req-draft-integrity-advisory-severity.md"
    target_content_sha256: "1c4f0c6c45687025baa925b98c596f3ee54433ec6b45e7e02255c15cb3f3191e"
    check_scope:
      heading: "# summary"
      start_line: 354
      end_line: 361
    execution_conditions:
      operation: "replace"
      old_text_sha256: "d22e3c6c4936bbe83e45c79c98053b410d7ead764aa629a9949436e650131844"
      new_text_sha256: "7dc2f7f7043e5110ba55ddb3151d7f22c45cebb94cdbedc8744d52f3df46ba72"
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
      changed_lines_count: 3
      added: 3
      removed: 1
    executed_at: "2026-12-01T18:48:46.668Z"
  - target_file: ".agentdev/drafts/req-draft-integrity-advisory-severity.md"
    target_content_sha256: "00fcfee2901344c781747d9d9a19a5681dc1ecfedc1d6f2992d61d05f7ffd484"
    check_scope:
      heading: "# draft-data"
      start_line: 8
      end_line: 737
    execution_conditions:
      operation: "replace"
      old_text_sha256: "227db7e3d8e83d53270e5cd99eb66d4ab2c547e705ed5bf7b7629b78f20a803b"
      new_text_sha256: "c08e11830516291d30d265e6ae5feb9aee8e8019010325b58eb5332379ca1c51"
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
    executed_at: "2026-12-01T18:51:29.692Z"
  - target_file: ".agentdev/drafts/req-draft-integrity-advisory-severity.md"
    target_content_sha256: "c51b63b1ce5eea26c9452638d6496c5a4ce707ba4be3461ae9dd78d0eddfe903"
    check_scope:
      heading: "# draft-data"
      start_line: 8
      end_line: 769
    execution_conditions:
      operation: "replace"
      old_text_sha256: "96cd9d05087af3f1e1b525e8281812aa5fecb249180e8aec3f1fdad7acfed50b"
      new_text_sha256: "a48059a1f34c4eaf48b07ca3ac9638a37a46b47ef46a925d3e7aa67f1494da07"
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
    executed_at: "2026-12-01T19:08:32.732Z"
  - target_file: ".agentdev/drafts/req-draft-integrity-advisory-severity.md"
    target_content_sha256: "29ee79eb91429f11b6b0cc4cb4913588468fdde88ae8ce2c8bd89c770dce5db6"
    check_scope:
      heading: "# draft-data"
      start_line: 8
      end_line: 769
    execution_conditions:
      operation: "replace"
      old_text_sha256: "a867c311dee9a69269617a52b033a35834756cc443c178aa85c68eb96e541f4b"
      new_text_sha256: "4b7c278757c83a39a845b5ffde6b668e25138b2b4fcb536799f1fbdc9cf968a8"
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
    executed_at: "2026-12-01T19:08:32.737Z"
  - target_file: ".agentdev/drafts/req-draft-integrity-advisory-severity.md"
    target_content_sha256: "e6e2bc538f0474e31549ed392a9ff777f175853a5e5acc48438311f41d1f7edb"
    check_scope:
      heading: "# draft-data"
      start_line: 8
      end_line: 770
    execution_conditions:
      operation: "replace"
      old_text_sha256: "3a066322f77fdf10af4084894fb8f63cd833f4b4f51c4f12fee23cbfb28e5493"
      new_text_sha256: "874f0cf7bb1ddb04c41f7d5bb78ed0d4ca88a19bdc51a05fcb0d4b55b20d55e5"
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
    executed_at: "2026-12-01T19:08:32.739Z"
  - target_file: ".agentdev/drafts/req-draft-integrity-advisory-severity.md"
    target_content_sha256: "739b6ba7773e52b7cbd663cc1388425f486022e6185f2a6e5a6906343e5b307f"
    check_scope:
      heading: "# draft-data"
      start_line: 8
      end_line: 770
    execution_conditions:
      operation: "replace"
      old_text_sha256: "894731a143e37c0d6e99bb6e19382694fcb3ae6361253af411cd9ef0760e3441"
      new_text_sha256: "36bd35640dfc25115e31bf6391f7071f32bb8ec04cbc95b888d1afb1b1ba1b16"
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
    executed_at: "2026-12-01T19:08:32.740Z"
  - target_file: ".agentdev/drafts/req-draft-integrity-advisory-severity.md"
    target_content_sha256: "c8b5c9ba6278ce1f8a850daf78a34f1ea391acae1409fe3540b6f565348080d7"
    check_scope:
      heading: "# draft-data"
      start_line: 8
      end_line: 770
    execution_conditions:
      operation: "replace"
      old_text_sha256: "f8839e95063dac1dfbc8316a90af668fc8df658e98fb2d3870db7d1a429d5be5"
      new_text_sha256: "94d85275bb329fabe11d5af7dafdd974a0fd6647551c11fc91c630dedf6fe513"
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
    executed_at: "2026-12-01T19:08:32.742Z"

# case_open_hints
case_open_hints:
  epic_needed: false
  wave_hints: []
```

# summary

Epic #4299 の W1 Issue #4304 が、受け入れ済みの契約（上限超過の全件を取得できること、正規整合性検査を失敗させないこと）と検証エンジンの終了契約の矛盾で blocked したため、利用者の判断（選択肢 A）に基づいて非ブロッキングの報告水準 advisory を追加する。

- 実装は Issue #4304 を commit f629f59ab から再開して拡張する（engine、IR-075、SKILL.md、試験、投影、側車）。
- 第 2 段階（advisory から error への切替）は Issue #4310 で実施する。
- REQ-125-019 を更新し、REQ-010 に advisory の能力の要件行を追加する。
- DEC-065 を直接更新せず、決定5 を部分置換する新規 Decision を作成する（DEC-065 は accepted であり、意味変更の直接更新は不可）。
- Design はコンテキスト予算の 1 節、検証エンジン プラグインアーキテクチャの 2 節、整合性契約のレポート形式を更新する。新規の Issue は作成しない。
