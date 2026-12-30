---
draft_type: req_draft
topic_slug: distributed-references-and-authoring-modernization
status: draft
created_at: 2026-12-30T03:20:13Z
source_rus: [RU-0365]
---


# draft-data

```yaml
work_type: maintenance

scale: large

summary: |
  RU-0365 の入力（ISP 3 件・intake 2 件・learning 統合 27 項目・RU-0364 申し送り）を要件展開し、既存 REQ・Decision（REQ-129-002、REQ-108-003/025/027、REQ-031-006/015、DEC-075、REQ-125-015 等）の定める状態への配布物・Design の追随として合意した。Definition 編集は Design 4 ファイル 8 編集（case-run フェーズ呼称の現行名〔準備フェーズ／実装フェーズ／提出フェーズ〕への統一。ACT-DESIGN-001〜008、設計PR で適用）、実現面は 39 編集・23 ファイル（RA-001〜010。src/ 22 ファイルと docs/guides 1 ファイル）。REQ 行・Decision の新規作成・編集は行わない。src/ の変更では配布物に REQ-ID・DEC-ID・docs/ 参照を混入しない。

auto_gate:
  auto_ready: true
  unresolved_questions: []
  unresolved_conflicts: []
  out_of_repo_operations: []
  stop_reasons: []

agreed_items:
  - id: AG-001
    content: |
      agentdev-req-file-manager の references 5 ファイルの旧索引契約記述を REQ-129-002 が定める現行契約（docs/requirements/INDEX.md は基準構造と過去版との関係の記述のみ、docs/INDEX.md はリンクの導線のみ）へ現行化する。対象は save-procedure.md:72（再構成根拠の「README 索引への登録有無」）、:92-93（INDEX.md への REQ 行追加・title 列更新の指示）、:96（実在しない「整合性チェック自動修正手順」への言及）、matching-and-merge.md:110-115（README.md ↔ REQ 節の全 REQ 記載確認）、numbering-and-validation.md:76（ディレクトリ図の README.md # REQインデックス）、create-append-update-flow.md:16（README 行の INDEX.md 行追加）、restructure-operations.md:21（README インデックス追加）と :51（README インデックス、ドキュメントハブ更新）の 8 箇所。docs/INDEX.md のリンク導線を扱う save-procedure.md:94-95 と create-append-update-flow.md:17 は維持する。check-entry-existence.ts への委譲記述（matching-and-merge.md:116-117）は変更しない。
  - id: AG-002
    content: |
      配布 SKILL の経路・責務記述を現行の正規要件へ適合させる。agentdev-workflow-lifecycle/SKILL.md:40-41 の「全 work_type が GitHub Issue と PR を経由する標準経路をとる。Issue/PR をスキップする直接完了経路は存在しない。」という断言を、単独工程・小規模案件で Issue・PR の生成を一律に必須としない旨（REQ-108-003/025/027）を含意する文言へ修正する。agentdev-workflow-case-run/SKILL.md:160 の「Epic orchestration は case-auto/ case-run」を「Epic orchestration は case-auto」へ修正する（Epic orchestration の単一所有は case-auto。REQ-031-006/015、DEC-075）。
  - id: AG-003
    content: |
      agentdev-authoring のサイズ基準文言を REQ-125-015（数値上限によらず削除可能性と入口統制の 2 構造で維持し、行数・サイズの数値上限を検査する統制を新設しない）へ適合させる。command-authoring-standards.md:8-13 の行数目安表の「必須抽出」等の判定・アクション列と review-checklist.md:11 の「抽出必須」を、分割検討の目安である旨の文言へ修正する。数値上限を検査する統制・テストは新設しない。
  - id: AG-004
    content: |
      PR 本文テンプレートとガイドの見出し綴りを case-run SKILL.md が使用する「Findings / Capture候補」（スラッシュ前後に空白）へ統一する。対象は agentdev-workflow-templates/templates/pr_desc.md:89・:96・:111、references/verification-diff-section.md:13・:59、docs/guides/troubleshooting.md:68 の 6 箇所（INT-13-01）。
  - id: AG-005
    content: |
      src/ の旧 capture コマンド表記を現行の capture 呼称（learning capture、intake capture。コマンドではなく会話経由の能力）へ現行化する。対象は agentdev-quality-gates/SKILL.md:34-35（intake-capture/ learning-capture）、agentdev-workflow-backlog-auto/SKILL.md:206（learning-capture）、agentdev-req-file-manager/references/numbering-and-validation.md:195（learning-capture 経由）の 3 箇所、backlog-auto/references/integration-knowledge.md:32 の「本コマンドが確定しない」の呼称を呼称明示（backlog-auto / 当該 workflow）へ修正する 1 箇所、および repo-agentdev-integrity/scripts/tests/commands_e2e.test.ts の実使用 0 件の learning-capture エントリ（VALID_SKILL_REFS :273 と fixture :427）の除去。skillRefAllowList 機構は維持する。intake-from-github は現行の名前のため変更しない。
  - id: AG-006
    content: |
      agentdev-git-worktree/references/git-common-procedures.md へ git rebase・push 手順の補強を追記する。3 手順は、Level 1 rebase 前置の git merge-tree --write-tree による事前競合検出、Level 2 競合解消手順の前置として競合行の所在ではなく pin が検査する存在集合の正を基準に解消する旨、force-with-lease 使用時の旧 tip 記録と `<branch>:<旧tip>` 形式の明示、である。
  - id: AG-007
    content: |
      agentdev-workflow-case-close/references/issue-resolution-and-qg4.md へ、同一マシンでの連続 PR merge 時の検証実行基準（検証スイートの全量実行は最終 HEAD へ集約し、共有ファイルの重複検査は merge ごとに都度実行する）を追記する。
  - id: AG-008
    content: |
      agentdev-gh README.md へ pr_update の title 省略時の扱い（本文のみ更新時は title を入力欄に与えず上書きを防ぐ利用契約）と pr_merge の verification-incomplete 応答仕様（merge 成功時でも検証記録が未充足なら verification-incomplete を返す fail-closed 契約の記述化）を追記する。src/codex/README.md へ、GitHub 接続・仲介案内における plugin_call 構造化引数の手再入力を避け直接受け渡しする手順を追記する。
  - id: AG-009
    content: |
      agentdev-workflow-templates の pr_desc.md と references/verification-diff-section.md へ、PR 本文の数値主張に関する手順を追記する。2 点は、数値主張には指標名を明示し実測証跡と突合すること（findings 件数と該当行数の取り違え・集計範囲の解釈差の防止）、PR 本文作成時点では上位が決定するマージ順序を確定表記せず競合の有無のみを申告すること、である。
  - id: AG-010
    content: |
      agentdev-authoring・agentdev-req-file-manager の references へ手順を追記する。5 点は、placement-and-granularity.md へ SKILL.md 分割時の逐語移動と規範保持監査の 2 段手順、統合時の旧案内文の段落を含む残存掃引、design-principles.md へ SKILL.md から他スキル references を参照する際の repo-root 相対の明示パス規則、design-restructuring.md へ Design の見出し削除・改名時の残存検索範囲に src/ 配下を含める手順、matching-and-merge.md「整合性チェック」節へ REQ 行や Design 規定の追加時に同一対象を扱う既存規定との両立確認、である。
  - id: AG-011
    content: |
      docs/designs の case-run 系 4 ファイル 8 箇所のフェーズ呼称を、配布 SKILL.md（agentdev-workflow-case-run SKILL.md:94-96）の現行 3 フェーズ名（準備フェーズ／実装フェーズ／提出フェーズ）へ統一する。対象は case-run.md:50・:88・:96・:108・:120、case-run/references/gate-semantics.md:81、case-run/references/adversarial-review-insertion.md:70、case-auto.md:80。手順の内容と STEP 構成は変更せず、呼称のみを変更する（委譲フェーズ→実装フェーズ、クリーンアップフェーズ→提出フェーズ）。

artifact_actions:
  - id: ACT-DESIGN-001
    artifact: design
    operation: update
    target: docs/designs/commands/case-run.md
    target_area: 承認・HITL 境界
    source_items: ["AG-011"]
    content: |
      oldText: クリーンアップフェーズで未コミット変更を検出した場合は
      newText: 提出フェーズで未コミット変更を検出した場合は
  - id: ACT-DESIGN-002
    artifact: design
    operation: update
    target: docs/designs/commands/case-run.md
    target_area: 準備フェーズ
    source_items: ["AG-011"]
    content: |
      oldText: worktree作成をスキップして委譲フェーズへ移行
      newText: worktree作成をスキップして実装フェーズへ移行
  - id: ACT-DESIGN-003
    artifact: design
    operation: update
    target: docs/designs/commands/case-run.md
    target_area: 実行担当サブエージェント委譲フェーズ
    source_items: ["AG-011"]
    content: |
      oldText: ### 実行担当サブエージェント委譲フェーズ
      newText: ### 実装フェーズ
  - id: ACT-DESIGN-004
    artifact: design
    operation: update
    target: docs/designs/commands/case-run.md
    target_area: 実行担当サブエージェント委譲フェーズ
    source_items: ["AG-011"]
    content: |
      oldText: クリーンアップフェーズへ進む
      newText: 提出フェーズへ進む
  - id: ACT-DESIGN-005
    artifact: design
    operation: update
    target: docs/designs/commands/case-run.md
    target_area: クリーンアップフェーズ
    source_items: ["AG-011"]
    content: |
      oldText: ### クリーンアップフェーズ
      newText: ### 提出フェーズ
  - id: ACT-DESIGN-006
    artifact: design
    operation: update
    target: docs/designs/commands/case-run/references/gate-semantics.md
    target_area: クリーンアップフェーズ
    source_items: ["AG-011"]
    content: |
      oldText: ### クリーンアップフェーズ
      newText: ### 提出フェーズ
      備考: 組立スクリプト（assemble-draft-section.ts）の検査対象外（上位見出し「case-run gate 意味論（前置 gate と最終 gate）」が H1 と H3 で同文名になり一意に解決しないため）。oldText のファイル内一意性は grep 照合で確認済み（1 件）。適用時の完全一致・一意は設計PR 機械工程（prepare_definition_pr.ts）の適用前検証が検証する。
  - id: ACT-DESIGN-007
    artifact: design
    operation: update
    target: docs/designs/commands/case-run/references/adversarial-review-insertion.md
    target_area: 従来フロー維持（REQ-015-003）
    source_items: ["AG-011"]
    content: |
      oldText: クリーンアップフェーズへ進む
      newText: 提出フェーズへ進む
  - id: ACT-DESIGN-008
    artifact: design
    operation: update
    target: docs/designs/commands/case-auto.md
    target_area: 現在の動作
    source_items: ["AG-011"]
    content: |
      oldText: 準備/クリーンアップフェーズを自ら実行。実行担当サブエージェント委譲フェーズでは
      newText: 準備/提出フェーズを自ら実行。実装フェーズでは

conflict_resolutions:
  - id: CR-001
    conflict: |
      RU-0365 の処理時に、未審査の intake 成果物（case-close #4600 の PR 本文見出しのテンプレートマーカー残存観察）を本ドラフトの対象へ含めるか。
    resolution: |
      案C（監督回答 Q1）: 含めない。未審査の intake 成果物は backlog-auto の審査経路が正であり、req-define が採用しない。ファイル名と合流先の目安（審査で採用された場合は pr_desc.md と case-run の PR 本文作成手順を修正する後続 RU に合流できる）を申し送りとして記録する。
  - id: CR-002
    conflict: |
      Design（case-run.md 系）のフェーズ呼称（委譲フェーズ／クリーンアップフェーズ）と配布 SKILL.md の現行 3 フェーズ名（準備／実装／提出）の並存をどちらへ解消するか。
    resolution: |
      案A（監督回答 Q2）: Design 側の呼称を現行名へ統一する（4 ファイル 8 箇所）。手順の内容と STEP 構成は変えず、呼称のみを変更する。SKILL.md 側の 3 フェーズ構成・STEP 境界が現行の正である。
  - id: CR-003
    conflict: |
      LRN-13 item 22（SKILL.md から他スキル references への repo-root 相対パス規則）と item 24（docs/designs の references からのリンク階層規則・IR-008 の文言）を本 RU でどこまで扱うか。
    resolution: |
      案B（監督回答 Q3）: item 22 は src/ 側（agentdev-authoring/references/design-principles.md）のみ本 RU で対応する。item 24 と IR-008（doc triage 文言）は RU-0366 へ申し送りする（候補 Home: docs/designs/foundations/patterns.md「リポジトリ参照リンク規約」節。同 RU の対象外宣言の変更を要する）。
  - id: CR-004
    conflict: |
      LRN-13 item 14（agentdev-gh-write-guard の heredoc 内説明文の誤検知）へ文面精度の検査精緻化を入れるか。
    resolution: |
      案A（監督回答 Q4）: 不採用。過剰ブロックを容認する現行設計を維持し、文面精度のための既存統制変更は行わない。実害が再発したときは既存の「仮説に基づく既存統制変更原則」の手順で再評価する。
  - id: CR-005
    conflict: |
      RU-0364 からの申し送り「src/ の intake-from-github 記述」を旧表記として現行化するか。
    resolution: |
      変更不要。intake-from-github は現行の名前であり（Design intake-pipeline.md:17,21,43 が現行名として使用）、旧表記は learning-capture・intake-capture のみ（AG-005 で対応）。REQ-041.md:53 の learning-capture は本 RU の対象外（REQ ファイルを編集しない）とし申し送りのみ記録する。
  - id: CR-006
    conflict: |
      RU-0364 からの申し送り「targeted docs guard の 5 秒タイムアウト（RU-0355 主従）」を本 RU で扱うか。
    resolution: |
      対象外。main の repo-agentdev-integrity に 5 秒タイムアウトは存在しないため申し送りは解消済み。対応不要。

operation_units:
  - ou_id: OU-001
    source_ru: RU-0365
    target_design: docs/designs/commands/case-run.md
    operation: update
    scale: standard
    depends_on: []
    recommended_order: 1
    issue_policy: single
  - ou_id: OU-002
    source_ru: RU-0365
    target_design: docs/designs/commands/case-run/references/gate-semantics.md
    operation: update
    scale: standard
    depends_on: []
    recommended_order: 2
    issue_policy: single
  - ou_id: OU-003
    source_ru: RU-0365
    target_design: docs/designs/commands/case-run/references/adversarial-review-insertion.md
    operation: update
    scale: standard
    depends_on: []
    recommended_order: 3
    issue_policy: single
  - ou_id: OU-004
    source_ru: RU-0365
    target_design: docs/designs/commands/case-auto.md
    operation: update
    scale: standard
    depends_on: []
    recommended_order: 4
    issue_policy: single

result: {}

test_strategy:
  - id: TS-001
    target_item: AG-001
    verification: |
      agentdev-req-file-manager/references/ の 5 ファイル（save-procedure.md、matching-and-merge.md、numbering-and-validation.md、create-append-update-flow.md、restructure-operations.md）を grep し、旧索引文言（「README 索引」「README インデックス」「INDEX.md に新規行を追加」「title 列を frontmatter 値に合わせて」「整合性チェック自動修正手順」）の消失を確認する。あわせて docs/INDEX.md のリンク導線を扱う save-procedure.md:94-95・create-append-update-flow.md:17 の記述の残存を確認する。
    pass_criteria: |
      旧索引文言が 5 ファイルで 0 件であること。リンク導線記述（save-procedure.md:94-95・create-append-update-flow.md:17）が残存していること。反例: 旧文言が 1 件でも残存する場合、またはリンク導線記述が誤って削除されている場合は不合格。
  - id: TS-002
    target_item: AG-002
    verification: |
      agentdev-workflow-lifecycle/SKILL.md の該当箇所の差分を確認し、単独工程・小規模案件で Issue・PR の生成を一律に必須としない旨を含意する文言へ変更されていることを確認する。agentdev-workflow-case-run/SKILL.md を grep し「Epic orchestration は case-auto/ case-run」の消失と「Epic orchestration は case-auto」の出現を確認する。
    pass_criteria: |
      旧断言（「Issue/PR をスキップする直接完了経路は存在しない」「Epic orchestration は case-auto/ case-run」）が 0 件であること。新しい文言が単独工程・小規模案件の非強制と Epic orchestration の case-auto 単一所有を含意していること。反例: 旧断言の残存、または文言が標準経路の基本を否定する場合は不合格。
  - id: TS-003
    target_item: AG-003
    verification: |
      command-authoring-standards.md と review-checklist.md を grep し「必須抽出」「抽出必須」の消失を確認する。変更後の文言が目安表現であることを本文読取で確認する。あわせて本変更で数値上限を検査するテスト・checker のコード増分がないことを git diff で確認する。
    pass_criteria: |
      「必須抽出」「抽出必須」が 2 ファイルで 0 件であること。数値上限検査の統制の新設がないこと。反例: 旧文言の残存、または行数上限を検査するコード・テストの追加を検出した場合は不合格。
  - id: TS-004
    target_item: AG-004
    verification: |
      src/ と docs/guides を grep し「Findings/ Capture候補」（スラッシュ前に空白なしの形式）の消失を確認する。docs/reports 配下の履歴記録領域は対象外とする。
    pass_criteria: |
      src/・docs/guides で旧表記が 0 件であること。case-run SKILL.md の「Findings / Capture候補」と表記が一致していること。反例: 旧表記が 1 件でも残存すれば不合格。
  - id: TS-005
    target_item: AG-005
    verification: |
      src/ を grep し「learning-capture」「intake-capture」旧表記の消失を確認する（commands_e2e.test.ts からのエントリ・fixture 除去後）。bun test を repo root から実行し、repo-agentdev-integrity の scripts tests（commands_e2e.test.ts を含む）が pass することを確認する。
    pass_criteria: |
      src/ で旧表記が 0 件であること（intake-from-github は現行名のため対象外）。bun test の該当 suite が pass し、本変更起因の fail 増分がないこと。skillRefAllowList 機構（VALID_SKILL_REFS）が維持されていること。反例: 旧表記の残存、または e2e 検査の fail。
  - id: TS-006
    target_item: AG-006
    verification: |
      git-common-procedures.md を読み取り、merge-tree --write-tree による事前競合検出（Level 1 前置）、pin の存在集合基準の前置（Level 2）、force-with-lease の旧 tip 記録と `<branch>:<旧tip>` 形式の 3 手順が追記されていることを確認する。既存の rebase・push 手順との整合を確認する。
    pass_criteria: |
      3 手順の追記があること。追記が既存手順の順序・前提と矛盾しないこと。反例: 3 手順のいずれかの欠落、または既存手順との矛盾を検出した場合は不合格。
  - id: TS-007
    target_item: AG-007
    verification: |
      issue-resolution-and-qg4.md を読み取り、連続 merge 時の検証集約基準（full suite は最終 HEAD へ集約、共有ファイルの重複検査は merge ごとに都度実行）が追記されていることを確認する。既存の QG-4 検証実行手順との整合を確認する。
    pass_criteria: |
      集約基準の追記があること。既存 QG-4 手順の検証義務を弱めないこと。反例: 基準の欠落、または検証義務の縮小を検出した場合は不合格。
  - id: TS-008
    target_item: AG-008
    verification: |
      agentdev-gh README.md と src/codex/README.md を読み取り、pr_update の title 省略時の扱い、pr_merge の verification-incomplete 応答仕様、plugin_call 構造化引数の直接受け渡しの追記を確認する。追記内容が実装契約（tools/agentdev-gh の contracts・specs-pr.ts の応答仕様）と矛盾しないことを確認する。
    pass_criteria: |
      3 点の追記があること。追記が実装契約と一致すること。反例: 追記の欠落、または README 記述と実装の挙動の不一致を検出した場合は不合格。
  - id: TS-009
    target_item: AG-009
    verification: |
      pr_desc.md と verification-diff-section.md を読み取り、数値主張の指標名明示と実測証跡との突合、マージ順序の非断定（競合の有無のみ申告）の追記を確認する。
    pass_criteria: |
      2 点の追記があること。テンプレートの既存セクション構成を壊さないこと。反例: 追記の欠落、または既存セクション参照の断絶を検出した場合は不合格。
  - id: TS-010
    target_item: AG-010
    verification: |
      placement-and-granularity.md（逐語移動と規範保持監査・旧案内段落掃引）、design-principles.md（repo-root 相対の明示パス規則）、design-restructuring.md（見出し削除・改名時の残存検索範囲に src/ を含める）、matching-and-merge.md「整合性チェック」節（既存規定との両立確認）の追記を本文読取で確認する。
    pass_criteria: |
      5 点の追記があること。追記が既存の authoring・REQ 管理規則と矛盾しないこと。反例: 追記の欠落、または既存規則との矛盾を検出した場合は不合格。
  - id: TS-011
    target_item: AG-011
    verification: |
      docs/designs を grep し、case-run のフェーズとしての「委譲フェーズ」「クリーンアップフェーズ」言及が 0 件であることを確認する。変更後の case-run.md のフェーズ構成が agentdev-workflow-case-run SKILL.md:94-96 の 3 フェーズ名と一致することを確認する。設計PR 適用後の worktree HEAD で traceability check（bun src/common/skills/agentdev-traceability/scripts/src/check.ts --root .）を全体 scope で実行し、全量整合性チェック（bun src/common/skills/repo-agentdev-integrity/scripts/cli.ts --json）を実行する。
    pass_criteria: |
      docs/designs 内で case-run フェーズとしての旧呼称が 0 件であること。3 フェーズ名が SKILL.md と一致すること。traceability check の 12 検査の findings 識別子集合が基準点（pass 10 / fail 2、missing-implementation 36・missing-verification 27・missing-design 0・その他 9 検査 0 件。b101cb81e で実測）と一致し増分がないこと。全量整合性チェックが OK 24 / NG 0 / Warning 0 / Error 0 であること。反例: 旧呼称の残存、検出の増分、または整合性チェックの NG が 1 件でもあれば不合格。

realization_actions:
  - id: RA-001
    concern: req-file-manager references の旧索引契約記述の現行化
    responsibility: |
      agentdev-req-file-manager の references が定める保存・再構成・再編手順の記述を、REQ-129-002 が定める現行の索引契約（docs/requirements/INDEX.md は基準構造と過去版との関係の記述のみ、docs/INDEX.md はリンクの導線のみ）へ適合させる。
    ownership_hints:
      - "save-procedure.md:72（再構成根拠の「README 索引への登録有無」）"
      - "save-procedure.md:92-93（INDEX.md への REQ 行追加・title 列更新の指示）"
      - "save-procedure.md:96（実在しない「整合性チェック自動修正手順」→ 実在する決定的検証への付け替え）"
      - "matching-and-merge.md:110-115（README.md ↔ REQ 節）"
      - "numbering-and-validation.md:76（ディレクトリ図の README.md # REQインデックス）"
      - "create-append-update-flow.md:16（README 行）"
      - "restructure-operations.md:21・:51（README インデックス）"
    intent: |
      手順が現行契約と矛盾しないこと。docs/INDEX.md のリンク導線（save-procedure.md:94-95・create-append-update-flow.md:17）と check-entry-existence.ts への委譲記述（matching-and-merge.md:116-117）は維持する。8 編集・5 ファイル。
    verification_refs: ["TS-001"]
    source_items: ["AG-001"]
  - id: RA-002
    concern: lifecycle・case-run の経路・責務記述の現行化
    responsibility: |
      agentdev-workflow-lifecycle SKILL.md の work_type 経路記述と agentdev-workflow-case-run SKILL.md のチェックボックス責務分担記述を、REQ-108-003/025/027 と REQ-031-006/015・DEC-075 の定める状態へ適合させる。
    ownership_hints:
      - "agentdev-workflow-lifecycle/SKILL.md:40-41（全 work_type の Issue/PR 標準経路・直接完了経路不存在の断言）"
      - "agentdev-workflow-case-run/SKILL.md:160（Epic orchestration は case-auto/ case-run）"
    intent: |
      配布 SKILL の記述が正規要件・決定と矛盾しないこと。文言の根拠識別子は配布物へ混入しない。2 編集・2 ファイル。
    verification_refs: ["TS-002"]
    source_items: ["AG-002"]
  - id: RA-003
    concern: authoring 基準のサイズ文言の緩和
    responsibility: |
      agentdev-authoring references の行数目安表と Review Checklist の数値文言を、REQ-125-015（数値上限によらない削除可能性と入口統制、数値上限検査統制の新設禁止）へ適合させる。
    ownership_hints:
      - "command-authoring-standards.md:8-13（行数目安表の判定・アクション列）"
      - "review-checklist.md:11（総行数 250 行以内の確認項目）"
    intent: |
      「必須抽出」「抽出必須」を目安表現へ改める。数値上限を検査する統制・テストは新設しない。2 編集・2 ファイル。
    verification_refs: ["TS-003"]
    source_items: ["AG-003"]
  - id: RA-004
    concern: PR 本文テンプレートとガイドの見出し綴り統一
    responsibility: |
      agentdev-workflow-templates の pr_desc.md・verification-diff-section.md と docs/guides/troubleshooting.md の見出し表記を case-run SKILL.md が使う「Findings / Capture候補」へ統一する。
    ownership_hints:
      - "agentdev-workflow-templates/templates/pr_desc.md:89・:96・:111"
      - "agentdev-workflow-templates/references/verification-diff-section.md:13・:59"
      - "docs/guides/troubleshooting.md:68"
    intent: |
      テンプレート本文と実手順の見出し参照の一致（INT-13-01）。6 編集・3 ファイル。
    verification_refs: ["TS-004"]
    source_items: ["AG-004"]
  - id: RA-005
    concern: learning-capture 旧表記の現行化と e2e 検査の整理
    responsibility: |
      src/ の旧 capture コマンド表記を現行の capture 呼称へ現行化し、backlog-auto references の「本コマンド」呼称を明示呼称へ修正し、repo-agentdev-integrity の e2e 検査から実使用 0 件の learning-capture エントリを除去する。
    ownership_hints:
      - "agentdev-quality-gates/SKILL.md:34-35（intake-capture/ learning-capture）"
      - "agentdev-workflow-backlog-auto/SKILL.md:206（learning-capture）"
      - "agentdev-req-file-manager/references/numbering-and-validation.md:195（learning-capture 経由）"
      - "agentdev-workflow-backlog-auto/references/integration-knowledge.md:32（本コマンドが確定しない）"
      - "repo-agentdev-integrity/scripts/tests/commands_e2e.test.ts:271-274・:427（VALID_SKILL_REFS エントリと fixture）"
    intent: |
      旧コマンド名の残存除去。skillRefAllowList 機構は維持し、intake-from-github は現行名のため変更しない。6 編集・5 ファイル。
    verification_refs: ["TS-005"]
    source_items: ["AG-005"]
  - id: RA-006
    concern: git rebase・push 手順の補強
    responsibility: |
      agentdev-git-worktree の git-common-procedures.md へ、merge-tree --write-tree による事前競合検出（Level 1 rebase 前置）、Level 2 競合解消の pin 存在集合基準の前置、force-with-lease の旧 tip 記録（<branch>:<旧tip> 形式）を手順として追記する。
    ownership_hints:
      - "agentdev-git-worktree/references/git-common-procedures.md（Level 1 rebase・Level 2 競合解消・push の各手順節）"
    intent: |
      rebase 実行後の中断・復旧コストの前置防止と、競合解消の基準明示。3 編集・1 ファイル。
    verification_refs: ["TS-006"]
    source_items: ["AG-006"]
  - id: RA-007
    concern: 連続 merge 時の検証集約基準の明文化
    responsibility: |
      agentdev-workflow-case-close の issue-resolution-and-qg4.md へ、同一マシンでの連続 PR merge 時に検証スイートの全量実行を最終 HEAD へ集約し、共有ファイルの重複検査は merge ごとに都度実行する基準を追記する。
    ownership_hints:
      - "agentdev-workflow-case-close/references/issue-resolution-and-qg4.md（QG-4 検証実行手順の節）"
    intent: |
      検証コストと検出力の両立基準の明文化。1 編集・1 ファイル。
    verification_refs: ["TS-007"]
    source_items: ["AG-007"]
  - id: RA-008
    concern: agentdev-gh・codex README の操作契約記述の追記
    responsibility: |
      agentdev-gh README.md へ pr_update の title 省略時の扱いと pr_merge の verification-incomplete 応答仕様を追記し、src/codex/README.md へ plugin_call 構造化引数の直接受け渡し手順を追記する。
    ownership_hints:
      - "src/common/tools/agentdev-gh/README.md（pr_update・pr_merge の操作契約記述）"
      - "src/codex/README.md（GitHub 接続・仲介案内）"
    intent: |
      実装契約と README 記述の一致（title 上書き事故、verification-incomplete の誤解、構造化引数の再入力事故の防止）。3 編集・2 ファイル。
    verification_refs: ["TS-008"]
    source_items: ["AG-008"]
  - id: RA-009
    concern: PR 本文の検証記録の指標名明示とマージ順序の非断定
    responsibility: |
      agentdev-workflow-templates の pr_desc.md・verification-diff-section.md へ、数値主張の指標名明示と実測証跡との突合、PR 本文作成時点ではマージ順序を確定表記せず競合の有無のみを申告する旨を追記する。
    ownership_hints:
      - "agentdev-workflow-templates/templates/pr_desc.md（品質メトリクス・検証差分関連節）"
      - "agentdev-workflow-templates/references/verification-diff-section.md"
    intent: |
      findings 件数と該当行数の取り違え・集計範囲の解釈差・マージ順序の実施乖離の防止。3 編集・2 ファイル。
    verification_refs: ["TS-009"]
    source_items: ["AG-009"]
  - id: RA-010
    concern: authoring・req-file-manager references の分割・統合・参照手順の補強
    responsibility: |
      placement-and-granularity.md へ SKILL.md 分割時の逐語移動と規範保持監査の 2 段手順と統合時の旧案内段落掃引を、design-principles.md へ SKILL.md から他スキル references を repo-root 相対の明示パスで参照する規則を、design-restructuring.md へ Design の見出し削除・改名時の残存検索範囲に src/ 配下を含める手順を、matching-and-merge.md「整合性チェック」節へ同一対象を扱う既存規定との両立確認を、それぞれ追記する。
    ownership_hints:
      - "agentdev-authoring/references/placement-and-granularity.md（分割・統合手順）"
      - "agentdev-authoring/references/design-principles.md（参照パス規則）"
      - "agentdev-authoring/references/design-restructuring.md（見出し改名・削除時の残存確認）"
      - "agentdev-req-file-manager/references/matching-and-merge.md:99（整合性チェック節）"
    intent: |
      分割時の規範欠落、統合時の旧案内残存、参照断絶、追加規定の内部緊張の防止。5 編集・4 ファイル。
    verification_refs: ["TS-010"]
    source_items: ["AG-010"]

review_dispositions:
  - id: RD-001
    source_ru: RU-0365
    source_item: ISP-REQ-05
    disposition: covered
    reason_code: covered_by_agreed_item
    reason: |
      AG-001 が対応する。req-file-manager references 5 ファイルの旧索引契約記述（README インデックス・INDEX.md 行管理・存在しない自動修正手順への言及）を REQ-129-002 の現行契約へ現行化する。
    evidence:
      path: src/common/skills/agentdev-req-file-manager/references/save-procedure.md
      section: インデックス、ハブ更新
      checked_at_commit: null
    related_removed_items: []
  - id: RD-002
    source_ru: RU-0365
    source_item: ISP-DESIGN-05
    disposition: covered
    reason_code: covered_by_agreed_item
    reason: |
      AG-002 が対応する。lifecycle SKILL.md:40-41 の全 work_type 標準経路・直接完了経路不存在の断言は REQ-108-003/025/027（単独工程・小規模案件の非強制）と矛盾するため修正する。
    evidence:
      path: src/common/skills/agentdev-workflow-lifecycle/SKILL.md
      section: work_type とコマンド経路
      checked_at_commit: null
    related_removed_items: []
  - id: RD-003
    source_ru: RU-0365
    source_item: ISP-DESIGN-08
    disposition: covered
    reason_code: covered_by_agreed_item
    reason: |
      AG-002 が対応する。case-run SKILL.md:160 の「Epic orchestration は case-auto/ case-run」は Epic orchestration の case-auto 単一所有（REQ-031-006/015、DEC-075）と矛盾するため修正する。
    evidence:
      path: src/common/skills/agentdev-workflow-case-run/SKILL.md
      section: null
      checked_at_commit: null
    related_removed_items: []
  - id: RD-004
    source_ru: RU-0365
    source_item: INT-05-01
    disposition: covered
    reason_code: covered_by_agreed_item
    reason: |
      AG-003 が対応する。command-authoring-standards.md:8-13 の「>250行 必須抽出」等と review-checklist.md:11 の「抽出必須」は REQ-125-015（数値上限によらない削除可能性と入口統制）と矛盾するため、目安表現へ修正する。
    evidence:
      path: src/common/skills/agentdev-authoring/references/command-authoring-standards.md
      section: 行数目安
      checked_at_commit: null
    related_removed_items: []
  - id: RD-005
    source_ru: RU-0365
    source_item: INT-13-01
    disposition: covered
    reason_code: covered_by_agreed_item
    reason: |
      AG-004 が対応する。pr_desc.md:89・:96・:111、verification-diff-section.md:13・:59、docs/guides/troubleshooting.md:68 の「Findings/ Capture候補」を case-run SKILL.md と同一の「Findings / Capture候補」へ統一する。
    evidence:
      path: src/common/skills/agentdev-workflow-templates/templates/pr_desc.md
      section: null
      checked_at_commit: null
    related_removed_items: []
  - id: RD-006
    source_ru: RU-0365
    source_item: LRN-13-01
    disposition: covered
    reason_code: already_satisfied
    reason: |
      bun test の件数サマリー stderr 退避は QG-4 検証記録（:347-348）と close_mechanical_steps.ts:1958 の件数突合で充足済み（RU-0359 で対応）。
    evidence:
      path: src/common/skills/agentdev-quality-gates/references/qg-4-final-acceptance.md
      section: null
      checked_at_commit: null
    related_removed_items: []
  - id: RD-007
    source_ru: RU-0365
    source_item: LRN-13-02
    disposition: covered
    reason_code: already_satisfied
    reason: |
      checker の link profile --json の絶対パス必須は trusted-distribution-gate README:25,33 と agentdev-traceability scripts README:48,53-54 に記載済み。
    evidence:
      path: src/common/skills/repo-agentdev-integrity/trusted-distribution-gate/README.md
      section: null
      checked_at_commit: null
    related_removed_items: []
  - id: RD-008
    source_ru: RU-0365
    source_item: LRN-13-03
    disposition: covered
    reason_code: covered_by_agreed_item
    reason: |
      AG-006 が対応する。git-common-procedures.md へ Level 1 rebase 前置の merge-tree --write-tree による事前競合検出を追記する。
    evidence:
      path: src/common/skills/agentdev-git-worktree/references/git-common-procedures.md
      section: null
      checked_at_commit: null
    related_removed_items: []
  - id: RD-009
    source_ru: RU-0365
    source_item: LRN-13-04
    disposition: covered
    reason_code: already_satisfied
    reason: |
      検証記録の環境ラベル（起動 cwd・起動経路）必須化は QG-4 検証記録（:368,390,395-397,429）で充足済み。
    evidence:
      path: src/common/skills/agentdev-quality-gates/references/qg-4-final-acceptance.md
      section: null
      checked_at_commit: null
    related_removed_items: []
  - id: RD-010
    source_ru: RU-0365
    source_item: LRN-13-05
    disposition: covered
    reason_code: covered_by_agreed_item
    reason: |
      AG-007 が対応する。連続 merge 時の full suite 最終 HEAD 集約と共有ファイル重複検査の都度実行の基準を issue-resolution-and-qg4.md へ追記する。
    evidence:
      path: src/common/skills/agentdev-workflow-case-close/references/issue-resolution-and-qg4.md
      section: null
      checked_at_commit: null
    related_removed_items: []
  - id: RD-011
    source_ru: RU-0365
    source_item: LRN-13-06
    disposition: covered
    reason_code: covered_by_agreed_item
    reason: |
      AG-008 が対応する。pr_update の本文のみ更新時に title を入力欄へ与えず上書きを防ぐ利用契約を agentdev-gh README.md へ追記する。
    evidence:
      path: src/common/tools/agentdev-gh/README.md
      section: null
      checked_at_commit: null
    related_removed_items: []
  - id: RD-012
    source_ru: RU-0365
    source_item: LRN-13-07
    disposition: covered
    reason_code: covered_by_agreed_item
    reason: |
      AG-006 が対応する。Level 2 競合解消手順へ、競合行の所在ではなく pin が検査する存在集合の正を基準に解消する前置を追記する。
    evidence:
      path: src/common/skills/agentdev-git-worktree/references/git-common-procedures.md
      section: null
      checked_at_commit: null
    related_removed_items: []
  - id: RD-013
    source_ru: RU-0365
    source_item: LRN-13-08
    disposition: covered
    reason_code: covered_by_agreed_item
    reason: |
      AG-006 が対応する。force-with-lease 使用時の旧 tip 記録と <branch>:<旧tip> 形式の明示手順を追記する。
    evidence:
      path: src/common/skills/agentdev-git-worktree/references/git-common-procedures.md
      section: null
      checked_at_commit: null
    related_removed_items: []
  - id: RD-014
    source_ru: RU-0365
    source_item: LRN-13-09
    disposition: covered
    reason_code: covered_by_agreed_item
    reason: |
      AG-010 が対応する。REQ 行や Design 規定の追加時に同一対象を扱う既存規定との両立確認を matching-and-merge.md「整合性チェック」節へ追記する。
    evidence:
      path: src/common/skills/agentdev-req-file-manager/references/matching-and-merge.md
      section: 整合性チェック
      checked_at_commit: null
    related_removed_items: []
  - id: RD-015
    source_ru: RU-0365
    source_item: LRN-13-10
    disposition: covered
    reason_code: already_satisfied
    reason: |
      GitHub 側の末尾改行正規化の許容規則は agentdev-gh README:13 と specs-pr.ts:174 の検証で充足済み。
    evidence:
      path: src/common/tools/agentdev-gh/README.md
      section: null
      checked_at_commit: null
    related_removed_items: []
  - id: RD-016
    source_ru: RU-0365
    source_item: LRN-13-11
    disposition: covered
    reason_code: covered_by_agreed_item
    reason: |
      AG-009 が対応する。PR 本文の数値主張の指標名明示と実測証跡との突合を pr_desc.md・verification-diff-section.md へ追記する（部分充足の残部）。
    evidence:
      path: src/common/skills/agentdev-workflow-templates/templates/pr_desc.md
      section: null
      checked_at_commit: null
    related_removed_items: []
  - id: RD-017
    source_ru: RU-0365
    source_item: LRN-13-12
    disposition: covered
    reason_code: covered_by_agreed_item
    reason: |
      AG-009 が対応する。PR 本文作成時点のマージ順序非断定（競合の有無のみ申告）を pr_desc.md へ追記する。
    evidence:
      path: src/common/skills/agentdev-workflow-templates/templates/pr_desc.md
      section: null
      checked_at_commit: null
    related_removed_items: []
  - id: RD-018
    source_ru: RU-0365
    source_item: LRN-13-13
    disposition: covered
    reason_code: covered_by_agreed_item
    reason: |
      AG-008 が対応する。Codex の GitHub 接続・仲介案内へ plugin_call 構造化引数の直接受け渡し手順を src/codex/README.md へ追記する。
    evidence:
      path: src/codex/README.md
      section: null
      checked_at_commit: null
    related_removed_items: []
  - id: RD-019
    source_ru: RU-0365
    source_item: LRN-13-14
    disposition: rejected
    reason_code: rejected_by_supervisor
    reason: |
      監督回答 Q4=案A により不採用。agentdev-gh-write-guard の heredoc 内説明文の誤検知は過剰ブロック容認の現行設計の範囲であり、文面精度のための既存統制変更は行わない。実害が再発したときは既存の「仮説に基づく既存統制変更原則」の手順で再評価する。
    evidence:
      path: null
      section: null
      checked_at_commit: null
    related_removed_items: []
  - id: RD-020
    source_ru: RU-0365
    source_item: LRN-13-15
    disposition: covered
    reason_code: covered_by_agreed_item
    reason: |
      AG-008 が対応する。pr_merge の verification-incomplete 応答仕様（merge 成功時でも検証記録未充足なら verification-incomplete を返す fail-closed 契約）を agentdev-gh README.md へ記述化する。
    evidence:
      path: src/common/tools/agentdev-gh/README.md
      section: null
      checked_at_commit: null
    related_removed_items: []
  - id: RD-021
    source_ru: RU-0365
    source_item: LRN-13-16
    disposition: covered
    reason_code: already_satisfied
    reason: |
      機械工程 runner の stdout 件数欠落の補完運用（同一 HEAD 実測値）は QG-4 検証記録（:347-348,356）で充足済み。
    evidence:
      path: src/common/skills/agentdev-quality-gates/references/qg-4-final-acceptance.md
      section: null
      checked_at_commit: null
    related_removed_items: []
  - id: RD-022
    source_ru: RU-0365
    source_item: LRN-13-17
    disposition: covered
    reason_code: covered_by_agreed_item
    reason: |
      AG-010 が対応する。SKILL.md 分割時の逐語移動と規範保持監査の 2 段手順を placement-and-granularity.md へ追記する。
    evidence:
      path: src/common/skills/agentdev-authoring/references/placement-and-granularity.md
      section: null
      checked_at_commit: null
    related_removed_items: []
  - id: RD-023
    source_ru: RU-0365
    source_item: LRN-13-18
    disposition: not_applicable
    reason_code: stale_target
    reason: |
      対象の agentdev-textlint-guard の build:engine 前置は main に存在しない（textlint guard・engine は不在。docs/reports の履歴記録のみ）。依存パッケージ対象集合に追記すべき対象が存在しないため対応不要。
    evidence:
      path: null
      section: null
      checked_at_commit: null
    related_removed_items: []
  - id: RD-024
    source_ru: RU-0365
    source_item: LRN-13-19
    disposition: covered
    reason_code: already_satisfied
    reason: |
      src から .opencode/skills への投影の tests 除外は lint_skills.ts の projection 走査（:364-383）と投影検査（projection-entrypoints.test.ts、unmanaged_projection.test.ts）で充足済み。
    evidence:
      path: src/common/skills/repo-agentdev-integrity/scripts/lint_skills.ts
      section: null
      checked_at_commit: null
    related_removed_items: []
  - id: RD-025
    source_ru: RU-0365
    source_item: LRN-13-20
    disposition: covered
    reason_code: already_satisfied
    reason: |
      Design create 時の frontmatter 付与は design-file-manager の Design ライフサイクル適用規則（「新規 Design 作成時（operation: create）は frontmatter に status: draft を必ず付与する」:17、frontmatter 完全性 4 フィールド:19）で充足済み。
    evidence:
      path: src/common/skills/agentdev-design-file-manager/references/design-lifecycle-application.md
      section: null
      checked_at_commit: null
    related_removed_items: []
  - id: RD-026
    source_ru: RU-0365
    source_item: LRN-13-21
    disposition: covered
    reason_code: already_satisfied
    reason: |
      bun --cwd 誤用による usage 出力 exit 0 の虚偽 pass 対策は docs/knowledge/bun-test-execution-form-drift-signals.md（:11 検知条件、:15 cwd 起因の切り分け、:19 正規実行形態の統一）で充足済み。
    evidence:
      path: docs/knowledge/bun-test-execution-form-drift-signals.md
      section: null
      checked_at_commit: null
    related_removed_items: []
  - id: RD-027
    source_ru: RU-0365
    source_item: LRN-13-22
    disposition: covered
    reason_code: covered_by_agreed_item
    reason: |
      AG-010 が対応する（src/ 側のみ。監督回答 Q3=案B）。SKILL.md から他スキル references を repo-root 相対の明示パスで参照する規則を design-principles.md へ追記する。IR-008 remediation 側とリンク階層規則（item 24）は RU-0366 へ申し送りする。
    evidence:
      path: src/common/skills/agentdev-authoring/references/design-principles.md
      section: null
      checked_at_commit: null
    related_removed_items: []
  - id: RD-028
    source_ru: RU-0365
    source_item: LRN-13-23
    disposition: covered
    reason_code: covered_by_agreed_item
    reason: |
      AG-010 が対応する。ドキュメント統合時の残存掃引対象へ廃止ファイル名に加えて旧案内文の段落を含める手順を placement-and-granularity.md へ追記する。
    evidence:
      path: src/common/skills/agentdev-authoring/references/placement-and-granularity.md
      section: null
      checked_at_commit: null
    related_removed_items: []
  - id: RD-029
    source_ru: RU-0365
    source_item: LRN-13-24
    disposition: not_applicable
    reason_code: out_of_scope
    reason: |
      監督回答 Q3=案B により RU-0366 へ申し送り。docs/designs 配下 references からのリンク階層ルール（../../../）とリンク検査の resolved 先実確認の正の置き場所（候補: docs/designs/foundations/patterns.md「リポジトリ参照リンク規約」節。同 RU の対象外宣言の変更を要する）は Design 側の判断を要するため本 RU では扱わない。
    evidence:
      path: null
      section: null
      checked_at_commit: null
    related_removed_items: []
  - id: RD-030
    source_ru: RU-0365
    source_item: LRN-13-25
    disposition: covered
    reason_code: covered_by_agreed_item
    reason: |
      AG-010 が対応する。Design の見出し削除・改名時の残存検索範囲に src/ 配下（テンプレート等）を含める手順を design-restructuring.md へ追記する。
    evidence:
      path: src/common/skills/agentdev-authoring/references/design-restructuring.md
      section: null
      checked_at_commit: null
    related_removed_items: []
  - id: RD-031
    source_ru: RU-0365
    source_item: LRN-13-26
    disposition: covered
    reason_code: already_satisfied
    reason: |
      除去系要件の識別子 0 件合格条件からの定義箇所・履歴除外は steps-requirement-development.md:99（履歴記録領域は対象外の残存確認・網羅範囲と修正対象列挙の一致確認）で充足済み。
    evidence:
      path: src/common/skills/agentdev-workflow-req-define/references/steps-requirement-development.md
      section: Completion Verification
      checked_at_commit: null
    related_removed_items: []
  - id: RD-032
    source_ru: RU-0365
    source_item: LRN-13-27
    disposition: covered
    reason_code: already_satisfied
    reason: |
      case-run の実行着手前の照合（要件・受け入れ基準・関連 Decision・work_type の照合、採用根拠照合）は case-run SKILL.md STEP-S2（:22、:36）で充足済み。
    evidence:
      path: src/common/skills/agentdev-workflow-case-run/SKILL.md
      section: STEP-S2
      checked_at_commit: null
    related_removed_items: []
  - id: RD-033
    source_ru: RU-0365
    source_item: HANDOFF-intake-observation-2026-12-30-case-close-4600
    disposition: not_applicable
    reason_code: out_of_scope
    reason: |
      監督回答 Q1=案C により対象外。未審査の intake 成果物（.agentdev/backlog/intake/inbox/2026-12-30-case-close-4600-pr-body-heading-left-as-template-marker.md）は backlog-auto の審査経路が正である。審査で採用された場合は pr_desc.md と case-run の PR 本文作成手順を修正する後続 RU へ合流できる。
    evidence:
      path: null
      section: null
      checked_at_commit: null
    related_removed_items: []
  - id: RD-034
    source_ru: RU-0365
    source_item: HANDOFF-intake-from-github-naming
    disposition: not_applicable
    reason_code: already_satisfied
    reason: |
      src/ の intake-from-github 記述（quality-gates:34、inspect-docs:235、intake-promote:14,56）は現行の名前（Design intake-pipeline.md:17,21,43 が現行名として使用）であり変更不要。旧表記は learning-capture・intake-capture のみで AG-005 が対応する。
    evidence:
      path: docs/designs/commands/intake-promote/references/intake-pipeline.md
      section: null
      checked_at_commit: null
    related_removed_items: []
  - id: RD-035
    source_ru: RU-0365
    source_item: HANDOFF-REQ-041-53-learning-capture
    disposition: not_applicable
    reason_code: out_of_scope
    reason: |
      docs/requirements/REQ-041.md:53 の「learning-capture」は本 RU の対象外（REQ ファイルを編集しない）。RU-0364 からの申し送りとして記録し、REQ 側の現行化は後続の判断に委ねる。
    evidence:
      path: docs/requirements/REQ-041.md
      section: null
      checked_at_commit: null
    related_removed_items: []
  - id: RD-036
    source_ru: RU-0365
    source_item: HANDOFF-RU-0364-5s-timeout
    disposition: not_applicable
    reason_code: already_satisfied
    reason: |
      RU-0364 からの申し送り「targeted docs guard の 5 秒タイムアウト（RU-0355 主従）」は main の repo-agentdev-integrity に 5 秒タイムアウトが存在しないため解消済み。対応不要。
    evidence:
      path: null
      section: null
      checked_at_commit: null
    related_removed_items: []

assembly_evidence:
  - target_file: docs/designs/commands/case-run.md
    target_content_sha256: 10bc3fc02ec1fd32b6f865316de113f2e33a09462b42e4498c15dd51d27bab7f
    check_scope:
      heading: "## 承認・HITL 境界"
      start_line: 46
      end_line: 51
    execution_conditions:
      operation: replace
      old_text_sha256: 549bc54d2e09d8ac28722d0b5edecf1c17882d2f85baa7715387e8c993fc7ec3
      new_text_sha256: 42d2331a1b766e0f22aaf881ac7086558399ba2bdca3640b25a7838a79c04be5
      expected_old_count: 1
    checker:
      name: assemble-draft-section
      version: "0.3.0"
      settings:
        heading_match: exact-after-normalization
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
    executed_at: "2026-12-30T03:21:43.739Z"
  - target_file: docs/designs/commands/case-run.md
    target_content_sha256: 10bc3fc02ec1fd32b6f865316de113f2e33a09462b42e4498c15dd51d27bab7f
    check_scope:
      heading: "### 準備フェーズ"
      start_line: 86
      end_line: 95
    execution_conditions:
      operation: replace
      old_text_sha256: 713ff6b2b779b89ca422f4fd62c53f4edd80005305a74a1801d0d1522d2c9b33
      new_text_sha256: 8c3148c5b7175dece0a4fd1aae3e0a302b6e8e6797c2dbe0f1c1ab43f4d53615
      expected_old_count: 1
    checker:
      name: assemble-draft-section
      version: "0.3.0"
      settings:
        heading_match: exact-after-normalization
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
    executed_at: "2026-12-30T03:21:43.876Z"
  - target_file: docs/designs/commands/case-run.md
    target_content_sha256: 10bc3fc02ec1fd32b6f865316de113f2e33a09462b42e4498c15dd51d27bab7f
    check_scope:
      heading: "## 現在の動作"
      start_line: 73
      end_line: 122
    execution_conditions:
      operation: replace
      old_text_sha256: 6f2b96e9a6c8395dcfc9e5bfa212f851209e1c453d0ea20e1e465a4e2ab9b950
      new_text_sha256: 048f7a957d1736b59175b0621b96110a620af60d37c799758508a746ea0dd411
      expected_old_count: 1
    checker:
      name: assemble-draft-section
      version: "0.3.0"
      settings:
        heading_match: exact-after-normalization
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
    executed_at: "2026-12-30T03:21:44.002Z"
  - target_file: docs/designs/commands/case-run.md
    target_content_sha256: 10bc3fc02ec1fd32b6f865316de113f2e33a09462b42e4498c15dd51d27bab7f
    check_scope:
      heading: "### 実行担当サブエージェント委譲フェーズ"
      start_line: 96
      end_line: 113
    execution_conditions:
      operation: replace
      old_text_sha256: 4fbd1a6edd95e2e3d78c3fcb54e57886adeb160bdbb25fb78f17872007a7a0f6
      new_text_sha256: 047e140d2f8fa1ccc10195999150db1cafa17ec8bfb2089a1b26ada8336de2de
      expected_old_count: 1
    checker:
      name: assemble-draft-section
      version: "0.3.0"
      settings:
        heading_match: exact-after-normalization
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
    executed_at: "2026-12-30T03:21:44.157Z"
  - target_file: docs/designs/commands/case-run.md
    target_content_sha256: 10bc3fc02ec1fd32b6f865316de113f2e33a09462b42e4498c15dd51d27bab7f
    check_scope:
      heading: "## 現在の動作"
      start_line: 73
      end_line: 122
    execution_conditions:
      operation: replace
      old_text_sha256: e5087a5e0ccecf3be9215b3219a70218d1855a099d0558403fca6c7fae81f194
      new_text_sha256: a31d576e927f654ef29b54db56a20e2e1903ecb2227b4e1bf103571afc5b6d40
      expected_old_count: 1
    checker:
      name: assemble-draft-section
      version: "0.3.0"
      settings:
        heading_match: exact-after-normalization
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
    executed_at: "2026-12-30T03:21:44.277Z"
  - target_file: docs/designs/commands/case-run/references/adversarial-review-insertion.md
    target_content_sha256: 82fb0d8825e9ca647df1d8d14ae3533fed7aad5ac28de65d9b87bb3481467ebf
    check_scope:
      heading: "### 従来フロー維持（REQ-015-003）"
      start_line: 66
      end_line: 71
    execution_conditions:
      operation: replace
      old_text_sha256: 4fbd1a6edd95e2e3d78c3fcb54e57886adeb160bdbb25fb78f17872007a7a0f6
      new_text_sha256: 047e140d2f8fa1ccc10195999150db1cafa17ec8bfb2089a1b26ada8336de2de
      expected_old_count: 1
    checker:
      name: assemble-draft-section
      version: "0.3.0"
      settings:
        heading_match: exact-after-normalization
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
    executed_at: "2026-12-30T03:21:44.381Z"
  - target_file: docs/designs/commands/case-auto.md
    target_content_sha256: 7d7c13793d652a74518642705b1963255237f8ea076284d393387ea230eaefaf
    check_scope:
      heading: "## 現在の動作"
      start_line: 61
      end_line: 112
    execution_conditions:
      operation: replace
      old_text_sha256: 69202a104bb7cb488cdcd342bfab570f01821635c7f232c50efae448923410d4
      new_text_sha256: 7f6409238903b85c116bb65ca84f9f17b085b07f2632f42f9a0595782247c9a3
      expected_old_count: 1
    checker:
      name: assemble-draft-section
      version: "0.3.0"
      settings:
        heading_match: exact-after-normalization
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
    executed_at: "2026-12-30T03:21:44.490Z"

case_open_hints:
  epic_needed: true
  decomposition: |
    Definition は Design 4 ファイル 8 編集（ACT-DESIGN-001〜008、OU-001〜004）を単一の設計PR で適用する。実現面 39 編集・23 ファイル（RA-001〜010）は Definition PR の merge を前提とし、編集対象領域ごとに子 Issue へ割り当てる（案: req-file-manager 索引面〔RA-001〕、lifecycle・case-run・authoring 基準面〔RA-002〜003〕、templates・guides 文言面〔RA-004〜005・RA-009〕、git-worktree・case-close 手順面〔RA-006〜007〕、tools・codex README 面〔RA-008〕、authoring・req-file-manager references 手順面〔RA-010〕）。Epic サイズ上限（1 親 10 件）に収める。TS-001〜TS-011 は各 1 件の子 Issue が担当する（TS-011 は設計PR の検証を含む）。
    Case 横断の完了条件候補: src/ への REQ-ID・DEC-ID・docs/ 参照の混入 0 件（配布物ゼロ汚染）、全量整合性チェック（cli.ts --json）OK 24 / NG 0 / Warning 0 / Error 0、トレーサビリティ check の前後比較（基準点 b101cb81e: pass 10 / fail 2、missing-implementation 36・missing-verification 27・missing-design 0・その他 9 検査 0 件）で増分なし、bun test 影響範囲 pass、ADF-COVERS 宣言・traceability sidecar・policy の不改変、REQ 行・Decision の新規作成なし。
  wave_hints:
    - "Wave 1: 設計PR（ACT-DESIGN-001〜008）の merge 後に、実現面編集（RA-001〜010）と TS-001〜TS-011 の検証を子 Issue へ割り当てる。RA は Definition PR の merge のみを前提とし、子 Issue 間に必須依存はない（単一 Wave で構成可能）。"
```

# summary

RU-0365（配布 SKILL/references・authoring 基準の現行化）の req-define 下書きである。入力は ISP 3 件（REQ-05・DESIGN-05・DESIGN-08）、intake 2 件（INT-05・INT-13-01）、learning 統合 27 項目（LRN-13）と RU-0364 からの申し送り。Definition 編集 8 件（Design 4 ファイルの case-run フェーズ呼称統一。ACT-DESIGN-001〜008）と実現面編集 39 件・23 ファイル（RA-001〜010。src/ 22 + docs/guides 1）として構成した。work_type は maintenance、scale は large。REQ 行・Decision の操作は行わない。
