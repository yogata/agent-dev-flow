---
draft_type: req_draft
topic_slug: phase2b-consolidate-over-fragmented-skills
status: draft
created_at: 2026-12-05T07:05:00+09:00
source_rus: [RU-0341]
---

# draft-data

```yaml
# work_type: 要件の分類（bugfix / feature / maintenance / docs_chore）
work_type: maintenance

# scale: standard / large
scale: large

# summary: 当該 draft が何を合意したかの1段落要約
summary: |
  Phase 2b として、本来同一の関心事・単一ワークフローに属する内部専用・純 Markdown スキル 15 件を廃止し、対応する既存スキル 8 件へ統合する（src/common/skills/ 配下のスキル数は 51 から 36）。
  統合先は既存のスキル名を維持し、吸収スキルの必須契約・references/ は統合先の SKILL.md / references/ へ重複を整理して統合し、統合先の description を更新して全 36 スキルの description 合計を 4,200 文字以下に収める。
  内部 workflow の名前（backlog-review、inspect-promote、inspect-skills、learning-capture 等）は統合先スキルが所有する内部 workflow の呼称として存続させ、スキル単位を指す参照（スキル名、ディレクトリ、Design のパス）だけを統合先へ張り替える。
  Workflow Skill が同一の workflow 系の内部工程と他の Workflow Skill または Capability Skill から名レベルで参照される公開知識を節単位の境界を明示して併せ持てる例外を REQ-002-003・REQ-002-018・REQ-027-001 と workflow-skill-model Design に設け、backlog-auto の工程順序と昇格3系統の並列構成を維持したまま inspect-promote を inspect-docs の処分工程、backlog-review を backlog-auto の内部工程として配置する。
  廃止スキルの Design は内容を維持して統合先の親 Design と同じディレクトリの <親 Design の slug>/references/ 配下へ移設し（backlog-review と inspect-promote の Design は内部 workflow の Design として現位置に残す）、契約が変わる節（workflow-skill-model、backlog-auto の Skill Design、backlog-auto と inspect-docs の各 Design）と廃止スキル名を含む REQ 行を本 Definition で更新する。新規の REQ は作らず、Decision は DEC-076 の決定2・3・5 を部分置換する後継 Decision を 1 件だけ作り、accepted な Decision は更新しない。廃止スキル配下の試験と側車の検証対応は統合先へ引き継ぐ。
  実装はコード・テスト参照、配布・投影・トレーサビリティ、Design の移設と docs 全体の参照張替えを単一の変更で行い、スキル数 51 → 36、廃止スキルへの未解決参照 0 件、厳密な YAML 解析と description 合計 4,200 文字以下、self-sync 差分なし、pre-push と同等の 3 検査エラー 0 を受け入れ条件とする。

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
      内部専用・純 Markdown スキル 15 件を廃止し、対応する既存スキル 8 件へ統合する（src/common/skills/ 配下のスキル数は 51 から 36 となる）。統合先は既存のスキル名を維持し、グループ内で scripts/ を持つスキルは最大 1 つとする。対応は次のとおりである。
      - agentdev-workflow-case-run が agentdev-case-run-execution-adapter と agentdev-workflow-orchestration を吸収する。
      - agentdev-workflow-learning-promote が agentdev-learning-capture と agentdev-learning-pipeline を吸収する。
      - agentdev-workflow-intake-promote が agentdev-intake-pipeline を吸収する。
      - agentdev-workflow-backlog-auto が agentdev-workflow-backlog-review と agentdev-backlog-integration を吸収する。
      - agentdev-workflow-inspect-docs が agentdev-workflow-inspect-promote、agentdev-doc-diagnostics、agentdev-req-structure-diagnostics、agentdev-inspect-skills を吸収する。
      - agentdev-workflow-req-define が agentdev-req-analysis を吸収する。
      - agentdev-workflow-lifecycle が agentdev-workflow-routing を吸収する。
      - agentdev-issue-management が agentdev-issue-tracking と agentdev-host-github-guidance を吸収する。
      公開コマンド 9 件に対応する agentdev-workflow-* 9 スキルの廃止・統合、独立した共有モジュール・スクリプト保有スキル同士の統合（req/decision/design-file-manager、artifact-semantics/validation/adopted-conventions、epic-tracker、skill-resolution/project-extensions は分離を維持）、case-open / case-ready / case-revise / case-close の統合は行わない。
  - id: AG-002
    content: |
      吸収するスキルの必須契約・references/ は統合先の SKILL.md / references/ へ重複を整理して統合する。吸収スキルの SKILL.md のうち統合先の制御に必須の手順とゲートは統合先の SKILL.md へ統合し、詳細な知識は統合先の references/ 配下へ移す。大規模な本文リライトや稀事象パッチの一掃は行わない。吸収スキルが tests/ を持つときは、試験が読む参照先を移設先に合わせて統合先の tests/ 配下へ移し、検証対応を欠落させない。
      統合先 8 スキルの description は統合後の責務を簡潔に表す 1〜2 文へ更新し、frontmatter の厳密な YAML 解析適合を維持する。残存する全 36 スキルの description 合計文字数は 4,200 文字以下とする（Phase 2a 完了時点の 5,457 文字からさらに削減する）。文字数は YAML 解析後の description の文字列長の合計で測る。新たな数値上限ハードゲートは設けない（DEC-080 準拠）。
      後方互換性・エイリアススキル・移行シムは残さない。廃止 15 スキルのディレクトリと参照は同一変更で完全に整理・張り替える。配布物（src/）内に REQ-ID や docs/ 参照等のトレーサビリティ情報を混入させない。
  - id: AG-003
    content: |
      吸収されたスキルが担っていた内部 workflow の名前（backlog-review、inspect-promote、inspect-skills、learning-capture、intake capture 等）は、統合先スキルが所有する内部 workflow または知識の呼称として存続させる。スキル単位を指する参照（agentdev-* のスキル名、スキルのディレクトリとファイルのパス、Design のパス）だけを AG-001 の対応に従って統合先へ張り替え、内部 workflow 名の一括改名は行わない。
      未解決参照とは、スキル単位を指す言及（起動や委譲先としてのスキル名、スキルのディレクトリとファイルの旧パス、Design の旧パス）のうち移設先へ張り替えられていないものを指す。Design 名への言及（agentdev-issue-tracking Design など）と移設後の実在パスは解決済みであり、内部 workflow 名も対象外である。docs/reports/（履歴領域）と accepted な Decision（docs/decisions/）は検出対象外とする。
      統合先や参照元の Design、skill 本文、REQ、guides、正規参照表が廃止スキルを別単位として述べる境界文は、張り替え後に矛盾する場合は統合後の単位に合わせて修正する。agentdev-workflow-lifecycle の route 表の「Capability Skill agentdev-inspect-skills」はその一例であり、inspect-docs の公開知識節を指す記述へ修正する。例えば agentdev-issue-management Design の対象外にあげた追跡Issueの論理スキーマは、統合後に自スキルの Design 配下へ移るため対象外の記述を解消する。
      廃止 15 スキルへの dead link と未解決参照が src/、.opencode/、docs/、traceability/、skill-projection-manifest.yaml、workflow_trigger.ts に残存しないこと。検出対象には .agentdev/README.md、README-INSTALL.md、ローカル投影の .agents/skills/ も含める。
  - id: AG-004
    content: |
      Workflow Skill は、同一の workflow 系に属する内部工程と、他の Workflow Skill または Capability Skill から名レベルで参照される公開知識を、節単位で責務境界と判断モデルを明示して併せ持つことができる。公開知識節は workflow STEP を持たず、宣言的定義と判断基準のみを持ち、制御構造（STEP 順序、分岐、停止条件）を持たない。内部工程は同じ Workflow Skill の SKILL.md または references/ 配下に工程別の節として配置し、開始条件、入出力、停止条件を工程単位で宣言する。参照元の Workflow Skill と Capability Skill は、公開知識節と内部工程を提供する Workflow Skill の名前と用途だけを知り、節の内部構造（references/ 配下のファイル、見出し、Step 名）へ依存しない。
      この例外を REQ-002-003・REQ-002-018・REQ-027-001 にただし書きとして追記し、宣言方法を workflow-skill-model Design の新規節「Workflow Skill の公開知識節」に定め、同 Design の責務境界節、Capability Skill の判定基準節、依存方向節を整合させる。例外と DEC-076 決定2・3 との整合は、同 Decision を部分置換する後継 Decision 1 件に記録する（CR-001 の Q1 で利用者が確定）。これにより、agentdev-learning-capture と agentdev-intake-pipeline（capture の境界と学びの検知）、agentdev-case-run-execution-adapter と agentdev-workflow-orchestration（case-run の実行担当サブエージェント委譲契約と状態機械）は、統合先 Workflow Skill の公開知識節または内部工程として提供される。Workflow Skill へ統合する 12 件の配置区分は、公開知識節（workflow STEP を持たず、他の Workflow Skill または Capability Skill から名レベルで参照される宣言的定義と判断基準）が agentdev-learning-capture、agentdev-intake-pipeline、agentdev-case-run-execution-adapter、agentdev-workflow-orchestration、agentdev-req-analysis、agentdev-req-structure-diagnostics、内部工程（STEP model の resume point を持つ）が agentdev-workflow-backlog-review と agentdev-workflow-inspect-promote、診断工程内の診断単位が agentdev-inspect-skills であり、残りの agentdev-learning-pipeline、agentdev-backlog-integration、agentdev-doc-diagnostics は他スキルからの名レベル参照の有無に応じて公開知識節または通常の references/ に置く。Capability Skill の判定基準のうち複数 workflow からの参照を満たす能力であっても、特定の workflow 系の入力経路または実行機構の一部として成立する能力は Capability Skill として抽出せず、当該 Workflow Skill の公開知識節または内部工程として配置する。
      単独起動防止の soft guard のトリガー項は workflow 本体（内部工程）の起動に限定する。公開知識節への参照、読み取りと診断結果の出力に限定する診断単位の利用、コマンドを持たない会話経由の入口（intake capture、learning capture、skill 構造診断）は単独起動に含めない。統合先の SKILL.md の USE FOR はこれらの入口を宣言し、DO NOT USE FOR のトリガー項は起動を禁止する工程名で限定する。
      委譲で呼出元と実行を担う側になる Workflow Skill 間の往復参照（呼出元が実行を委譲し、実行を担う側が呼出元の再開契約を参照するもの）は、循環依存の集計から除外する。Capability Skill が Workflow Skill を参照し、その Workflow Skill の公開知識節を同じ Capability Skill が参照する往復も、循環依存の集計から除外する。他の Workflow Skill の references/ 内部への相対リンクは置かず、公開知識節と内部工程を名レベルで参照する。
  - id: AG-005
    content: |
      backlog-auto の backlog 整理サイクルの工程順序（inspect-docs → 昇格3系統 → backlog-review）と並列構成は維持する。agentdev-workflow-inspect-docs は診断工程と処分工程（inspect-promote）を内部工程として持つ標準型の Workflow Skill となり、診断工程は読み取りと診断結果の出力に限定する工程として read-only-diagnostic 型と同じ節構成と冪等性を工程単位で宣言し、処分工程は STEP model の resume point を持つ。backlog-auto は stage 1 で診断工程を実行し、stage 2 の昇格3系統のうち inspect 系統として処分工程を再開委譲する。
      backlog-review は agentdev-workflow-backlog-auto の内部工程となり、orchestration stage は backlog-review 工程を名レベルで委譲して、その内部ロジック（分類、評価、昇格、RU 生成）を orchestration stage の STEP に取り込まない。通常の backlog-auto 実行によって inspect-promote --auto を暗黙的に有効化しない。
      この配置を REQ-041-003・REQ-041-016・REQ-036-002 と REQ-036 の目的節に反映し、backlog-auto の Workflow Skill Design と command Design、inspect-docs の Design を更新する。
      skill 構造診断（inspect-skills）は診断工程の内側に置く読み取りと診断結果の出力に限定する診断単位として統合し（工程単位の節構成は診断工程について宣言し、診断単位は独立の工程としない）、会話経由と docs-check からの route の入口を維持する。
  - id: AG-006
    content: |
      workflow-skill-model Design の型分類において、標準型の対象から inspect-promote と backlog-review を除き inspect-docs を加える。read-only-diagnostic 型の対象は空となり、型の定義と節構成は維持する。単独起動防止の soft guard を維持する Workflow Skill は、内部 lifecycle の 5 件（case-open、case-ready、case-revise、case-run、case-close）と backlog 駆動の 3 件（intake-promote、learning-promote、inspect-docs）の計 8 件とする。backlog-review と inspect-promote は単独で起動できる skill を持たない内部工程となるため、soft guard の対象には含めない。DEC-076 決定5 の列挙は、AG-004 の例外を記録する後継 Decision と同じ 1 件で置き換える（CR-004 の Q4 で利用者が確定）。
      agentdev-workflow-* プレフィックスを持つ Capability Skill 的スキルは agentdev-workflow-lifecycle と agentdev-workflow-templates の 2 件となり、agentdev-workflow-lifecycle は agentdev-workflow-routing が提供していた review NG 時の次コマンド推論と拒否タイプ分類を併せて提供する。
  - id: AG-007
    content: |
      廃止スキルの Design は内容を維持して、統合先の Design ファイルと同じディレクトリにある親 Design の references/ 配下へ移設する。移設先は <親 Design のあるディレクトリ>/<親 Design の slug>/references/<移設元のファイル名> とする。親 Design が docs/designs/commands/ にある case-run、learning-promote、intake-promote、inspect-docs、req-define の 5 統合先では docs/designs/commands/<workflow>/references/ となり、親 Design が docs/designs/skills/ にある backlog-auto、lifecycle、issue-management の 3 統合先では docs/designs/skills/<統合先スキル名>/references/ となる。移設元が references/ を持つときはそのファイルも同じく移設先の references/ 配下へ移す。移設した Design 内の相対リンクは移設先の階層で解決できるように修正する。
      docs/designs/commands/ 配下の backlog-review と inspect-promote の Design は、統合後も内部 workflow の Design として現位置に残し、スキル単位を指す参照だけを張り替える。agentdev-workflow-backlog-auto と agentdev-workflow-inspect-docs の各 Skill Design は、backlog-review 工程と処分工程の契約の正規情報源として両 Design を参照する。agentdev-host-github-guidance は Design ファイルを持たないため移設の対象外である。
      移設時に廃止スキル名を AG-001 の対応と AG-003 の規則で張り替え、単位の境界を述べる文（単独起動、親 Skill への参照、委譲先）だけを移設先の単位に合わせて修正し、本文の大規模な書き換えは行わない。内容が移った旧 Design は現行ツリーから除外し、docs 全体の旧 Design と廃止スキルへの参照の張替え、Design 一覧（docs/designs/INDEX.md）の更新、ADF-COVERS 宣言とトレーサビリティ側車（traceability/*.yaml）の追随を移設と同一の変更で行う。移設した references/ の Design は INDEX.md の親 Design 行の責務欄で言及し、独立行としては登録しない。
      契約が変わる節（AG-004〜AG-006 が挙げる workflow-skill-model、agentdev-workflow-backlog-auto の Skill Design、backlog-auto と inspect-docs の command Design の各節）は本 Definition で更新する。accepted な Decision（DEC-076、DEC-011、DEC-020 等）は更新せず、DEC-076 の決定2・3・5 を部分置換する後継 Decision を新規に 1 件だけ作る。Decision は原則のみを所有し、現行の一覧は Design が所有する。
  - id: AG-008
    content: |
      src/common/skills/repo-agentdev-integrity/lib/workflow_trigger.ts と workflow_trigger.test.ts の CAPABILITY_WORKFLOW_PREFIX_SKILLS から agentdev-workflow-orchestration と agentdev-workflow-routing を除去する。skills_structure.test.ts の soft guard 対象 Workflow Skill の件数と名簿を AG-006 の 8 件に同期する。traceability_workflow.test.ts、agentdev-gh-adapter.ts 等、廃止 15 スキルを参照する .ts ファイル群の参照を統合先へ張り替える。参照には agentdev-workflow-${base} のように組み立てる派生名を含め、lib/extensions-integrity.ts の INTERNAL_LIFECYCLE_COMMANDS から inspect-promote と backlog-review を除く。
      廃止スキル配下の tests/ は AG-002 の規則で統合先へ移設する。統合先の試験のうち廃止パスを直接読むものも参照を張り替える。対象となる試験は実現面の変更方針（RA-004）に列記する。
      .agentdev/extensions/skills/ には廃止 15 スキルに対応する拡張ファイルが存在しないことを確認のうえ、拡張の追加は行わない。
  - id: AG-009
    content: |
      src/common/skills/repo-agentdev-integrity/data/skill-projection-manifest.yaml と .opencode/skills/ 投影を同期し、廃止 15 スキルを投影から削除する。traceability/*.yaml の参照と ADF-COVERS の整合を更新する。.agentdev/README.md の状態表とディレクトリ構成の記述、コマンド正規参照表（src/common/commands/agentdev/README.md）の内部 workflow と Workflow Skill の対応を統合後の構成へ更新する。docs/designs/INDEX.md と AUTOGEN インデックスを再生成する。
      廃止 15 スキルへの dead link と未解決参照が src/、.opencode/、docs/、traceability/、skill-projection-manifest.yaml、workflow_trigger.ts に残存しないこと。
      廃止スキルの側車（traceability/*.yaml）は統合先スキルの側車へ統合し、移設前の検証対応の REQ 行が統合先の側車で欠落しないようにする。ローカル投影（.agents/skills/）は self-sync の apply で同期する。.opencode/skills/repo-agentdev-integrity/ の copy 投影は self-sync の管理対象外であって src との一致を IR-016 が要求するため、src 側の変更後に src から再コピーする。docs/guides/ の内部 workflow と Workflow Skill の対応も統合後の構成へ更新する。
  - id: AG-010
    content: |
      廃止スキル名を含む既存の REQ 行と、AG-004〜AG-006 で契約が変わる Design の節を更新する。新規の REQ は作らない。Decision は DEC-076 の決定2・3・5 を部分置換する後継 Decision を 1 件だけ新規に作り、それ以外の Decision は作らない。
      REQ-002-003、REQ-002-018、REQ-027-001 は AG-004 の例外を記録するため更新し、REQ-041-003、REQ-041-016、REQ-036-002 と REQ-036 の目的節は AG-005 の配置を記録するため更新し、REQ-027-003、REQ-036-006、REQ-036-011、REQ-036-029 は inspect-docs が診断工程と処分工程を持つ構成に合わせて更新する。REQ-123-004・REQ-123-006 と REQ-123 適用範囲は完了済みの作業単位の記述であるが、廃止スキル名が残るため skill 構造診断を指す中性表現へ置き換える。それ以外の REQ はスキル単位を指す参照の張替え（AG-003）に限定し、REQ-005-031、REQ-006-109、REQ-006-111、REQ-009-031、REQ-015-010 と各 REQ の目的・適用範囲にある廃止スキル名を統合先スキル名へ張り替える。REQ-021-021 とその適用範囲は、agentdev-doc-diagnostics が inspect-docs に統合されることに合わせて対象の一覧を更新する。REQ-095-001 と REQ-101 は agentdev-issue-tracking のスキルと Design の参照を統合先へ張り替える。Design は workflow-skill-model の Capability Skill の判定基準節に AG-004 の例外を記録し、agentdev-workflow-backlog-auto の Skill Design の提供する判断、操作、fan-in 判定、resume 契約、委譲の各節を AG-005 の配置に合わせて更新する。
  - id: AG-011
    content: |
      次は対象外とする。agentdev-textlint-guard プラグインの廃止と他ガード群の見直し（Phase 3 前半で実施）。コアワークフロー本文からの並列・待機・リトライ・稀事象パッチ・空参照の一掃（Phase 3 後半で実施）。req-analysis 等に由来する一般論本文の抜本削減と docs/designs/ の全面簡素化（Phase 4 で実施）。本変更はスキルの統合と参照整合に集中し、これらの本文変更を含まない。

# artifact_actions: REQ/Decision/Design への保存対象
artifact_actions:
  - id: ACT-REQ-001
    artifact: req
    operation: update
    target: docs/requirements/REQ-002.md
    source_items: ["AG-004"]
    content: |
      | REQ-002-003 | skill は再利用可能な判断基準、共通知識、宣言的ルールに加え、workflow 実装本体（Workflow Skill）または複数workflow 共通能力（Capability Skill）を一次情報として所有すること。Workflow Skill と Capability Skill は異なる責務境界・判断モデルを持ち、同一skill として混在させないこと（REQ-002-018 拡張）。ただし、同一の workflow 系に属する内部工程と、他の Workflow Skill または Capability Skill から名レベルで参照される公開知識を、節単位で責務境界と判断モデルを明示して Workflow Skill 内に併せ持つことは、workflow 実装本体の一部として許容する（境界の宣言方法は Design が所有する） |
  - id: ACT-REQ-002
    artifact: req
    operation: update
    target: docs/requirements/REQ-005.md
    source_items: ["AG-003", "AG-010"]
    content: |
      | REQ-005-031 | 汎用 Issue 操作は追跡Issue操作能力（`agentdev-issue-management` スキル）と共通 Issue I/O 能力（agentdev_gh）で処理し、汎用 Issue 更新用の公開コマンドを新設しないこと |
  - id: ACT-REQ-003
    artifact: req
    operation: update
    target: docs/requirements/REQ-006.md
    source_items: ["AG-003", "AG-010"]
    content: |
      | REQ-006-109 | 各工程 command の deviation capture は、agentdev-workflow-learning-promote skill または agentdev-workflow-intake-promote への委譲で行い、別 command を直接呼ばないこと。完了報告には、保存した capture 成果物のパス・分類・保存結果のみを含めること |
      | REQ-006-111 | Definition 保存内部責務の deviation capture ガードレールは deviation capture が Skill（agentdev-workflow-learning-promote または agentdev-workflow-intake-promote）への委譲である旨を明示すること。責務境界は変更せず、Design 副作用セクション（capture-boundaries.md）と整合すること |
  - id: ACT-REQ-004
    artifact: req
    operation: update
    target: docs/requirements/REQ-006.md
    target_area: "## 適用範囲"
    source_items: ["AG-003", "AG-010"]
    content: |
      ## 適用範囲

      - 対象:
      - 工程横断 capture 責務（Definition 保存、case-open、case-close は自工程の逸脱を記録し、case-auto は保存結果の参照と集計を行う。振り分けは capture-boundaries.md の Split Rule、保存は agentdev-workflow-learning-promote または agentdev-workflow-intake-promote が担う）
        - Case 実行オーケストレーション体系の統括参照（分割先 REQ の境界整合、分割元/分割先の記録）
      - 対象外:
        - case-open、case-run、case-close、case-ready、case-revise、case-auto の各実行契約（分割先 REQ）
        - Epic Issue を実行順序 SSoT とする Epic/Wave 実行モデル（分割先 REQ）
        - ワークフローのマクロフェーズ構成、SSoT 遷移、work_type 分類、scale 評価、公開 command 分類（REQ-005）
        - 委譲時の最終判断、ユーザー承認、永続化と外部更新、制御された副作用の発動契約（REQ-003）
        - 配布成果物の責務境界、subagent 委譲プロトコルの配布物側正規所有（REQ-002）
        - 機械横断是正の完了証明と成果物品質ゲート（REQ-007）
        - draft、RU、要件doc の構造化契約と lifecycle（REQ-008）
        - execution contract の事前確定責務（REQ-017）
        - external execution boundary（REQ-011-017）、harness execution mechanism（REQ-011-018）
        - REQ と Design の責務分離の一般原則と文書種別配置基準（REQ-001）
        - capture の Split Rule、委譲契約の詳細実装（Design）
  - id: ACT-REQ-005
    artifact: req
    operation: update
    target: docs/requirements/REQ-009.md
    source_items: ["AG-003", "AG-010"]
    content: |
      | REQ-009-031 | ローカル版 case-open、case-run、case-close および追跡Issue操作（`agentdev-issue-management` スキル）は、ローカルIssueの作成、更新、完了更新を Tool 操作契約経由で行い、GitHub Issue/PR 操作を行わないこと |
  - id: ACT-REQ-006
    artifact: req
    operation: update
    target: docs/requirements/REQ-009.md
    target_area: "## 適用範囲"
    source_items: ["AG-003", "AG-010"]
    content: |
      ## 適用範囲

      - **対象**:
        - 同期基盤（原本と配置先の乖離検出、同期、移行手段、3モード分離）、シンボリックリンク健全性検出、リポジトリ種別定義と .opencode/ の意味の切替、プロジェクト固有命名規則、symlink または junction ベースの link mode による導入モデル、具体化された release projection（別個の配布・検証 projection）と link projection の区別、導入先インストール対象と推奨 .gitignore
        - ローカル版導入方式（link mode、共通原本側 Tool engine 領域（agentdev_gh Local 実現）、link target 確認、unlink/relink による更新運用、変換スクリプト不使用、generated_by 非主制御化、runtime-overrides/ 不設置）
        - ローカルIssueの基本構造（共通メタデータ、role 条件付きスキーマ、単一採番空間）、status、labels、必須セクション、ローカル版 case-open/run/close と追跡Issue操作（agentdev-issue-management スキル）の動作、マージ結果記録、GitHub 固有参照の違反基準
      - **対象外**:
        - 配布成果物の原本配置、配置先の宣言、正規名前空間、repo-local 名前空間、ドメイン状態ディレクトリ、配布物依存スキルの src 昇格（REQ-002）
        - GitHub I/O を担う Custom Tool（agentdev_gh）の I/O 境界、手続き委譲基盤、外部実行バックエンド連携（REQ-011）
        - link mode の接続手順の技術詳細、ローカルIssueの詳細スキーマ、role ごとの状態値・許可操作、labels 値域、見出し一覧、マージ結果スキーマ（Design）
        - 導入済み環境の既存ローカルCaseファイル実データの新方式への移行（利用者判断）
        - ローカル版と GitHub 版の同一 .opencode/ 内での同居、複数利用者による同時実行排他制御、GitHub 版との双方向同期、link 接続された .opencode/ 配下成果物のリポジトリ管理、バックエンド抽象化、GitHub 互換ローカルサーバ、コピーベースインストール、npm/package 化
  - id: ACT-REQ-007
    artifact: req
    operation: update
    target: docs/requirements/REQ-015.md
    source_items: ["AG-003", "AG-010"]
    content: |
      | REQ-015-010 | case-run 本体は実装方針を生成・審査せず、実装方針の形成、adversarial-review、結果反映は agentdev-workflow-case-run の委譲契約内で最初の実装変更前に実施すること。実装方針は既確定 Issue/REQ/Decision/Design を実現する内部選択に限定し、それらの変更が必要な場合は blocked へ遷移すること |
  - id: ACT-REQ-008
    artifact: req
    operation: update
    target: docs/requirements/REQ-015.md
    target_area: "## 適用範囲"
    source_items: ["AG-003", "AG-010"]
    content: |
      ## 適用範囲

      - **対象**:
        - 7コマンド（req-define, case-open, case-run, inspect-promote, intake-promote, learning-promote, backlog-review）の review 挿入境界、発動条件、採用後戻り先
        - case-auto の停止伝播（user-decision-required + decision_context 受領、resume point）
        - case-run から agentdev-workflow-case-run への委譲内 review 統合
        - 各経路の最初の副作用（Issue 作成、要件doc保存、実装変更等）との順序
      - **対象外**:
        - 共通 caller integration 契約（REQ-014）
        - 横断整合確認（廃止済み REQ-016・完了時点検証として記録）
        - 各 command の既存手続き詳細（各 command Design）
        - 各経路の具体Step番号、入力フィールド構成（各 command Design、各 domain skill Design）
  - id: ACT-REQ-009
    artifact: req
    operation: update
    target: docs/requirements/REQ-021.md
    source_items: ["AG-003", "AG-010"]
    content: |
      | REQ-021-021 | inspect-docs（docs 横断診断を含む）、inspect-skills、backlog-review、agentdev-adversarial-review は、agentdev-traceability の coverage、impact、check を一般文書探索、構造診断、依存関係探索の用途に利用しないこと。これらの工程の候補探索は README 索引、正規成果物の直接読取、rg 等の独立探索手段によって行うこと |
  - id: ACT-REQ-010
    artifact: req
    operation: update
    target: docs/requirements/REQ-021.md
    target_area: "## 適用範囲"
    source_items: ["AG-003", "AG-010"]
    content: |
      ## 適用範囲

      **対象**: req-define、Definition 保存内部責務、case-open、case-ready、case-run、case-close / QG-4 のトレーサビリティ能力の利用・作成・検査の割り当て、Design 対応とトレーサビリティポリシーを基盤とする工程ゲート、検証手段と検証実行結果の分離、診断・レビュー系コマンド（inspect-docs、inspect-skills、backlog-review、agentdev-adversarial-review。docs 横断診断は inspect-docs に統合）の一般探索用途でのトレーサビリティ能力利用の禁止と独立探索手段への切替

      **対象外**: TIM の定義と agentdev-traceability の公開契約（REQ-012）、case-open への新しい対象範囲決定権の追加、case-run 本体への意味判断の追加、case-close による自動修正、変更ファイルからの対応関係自動推定、LLM による恒久的な対応関係の自動確定、個々の検証結果を TIM へ保存する仕組み、check 呼出位置や対応宣言の内部データ形式の設計（Design）
  - id: ACT-REQ-011
    artifact: req
    operation: update
    target: docs/requirements/REQ-027.md
    source_items: ["AG-006", "AG-010"]
    content: |
      | REQ-027-003 | 代表ケース（case-run / case-auto・req-define・case-open / case-ready・case-revise・intake-promote）で新workflow モデルの妥当性を検証すること。検証結果を pass / fail / blocked / not applicable で記録すること。capture-only型（capture 等）・read-only-diagnostic型は STEP model 対象外（resume point / export / import を持たない）とし、代表ケースから除外すること。標準型の Workflow Skill が持つ読み取りと診断結果の出力に限定する工程も同様に扱い、代表ケースから除外する |
  - id: ACT-REQ-012
    artifact: req
    operation: update
    target: docs/requirements/REQ-036.md
    source_items: ["AG-005", "AG-010"]
    content: |
      | REQ-036-006 | inspect-docs の診断工程は REQ 体系の意味診断を担当し、操作スコープを読み取りと診断結果の出力に限定すること。検出事項の分類と処分は処分工程（inspect-promote）が行うこと |
      | REQ-036-011 | inspect-docs の診断工程は、診断カテゴリ、証拠構造、出力契約、文書種別別診断へのルーティングを diagnostics 系の知識を一次情報として定めること |
      | REQ-036-029 | inspect-docs の STEP-2 の意味診断（REQ 体系/6観点、Design、Decision/guides/README）は、範囲が重複しない診断担当へ分割して並列に実行できること。配布物診断は並列化の対象外とし、STEP-2 完了後の後続工程で従来どおり実行して結果品質を維持すること。大きすぎる範囲は完了できる単位に切り分けること。各診断担当は検査対象ファイルを変更せず、候補・file:line 形式の根拠・正規情報源・不確実性を返すこと。現行の工程順序と診断工程の read-only-diagnostic 型と同じ節構成・冪等性（REQ-027-003）を維持し、工程間の横断並列化は行わないこと |
  - id: ACT-REQ-013
    artifact: req
    operation: update
    target: docs/requirements/REQ-041.md
    source_items: ["AG-005", "AG-010"]
    content: |
      | REQ-041-003 | オーケストレータは工程間の順序制御のみを所有し、子ワークフロー内部の分類、評価、昇格、RU 生成ロジックを保持しないこと。backlog-review を backlog-auto の Workflow Skill 内の内部工程として配置する場合も、orchestration stage は backlog-review 工程を名レベルで委譲し、その内部ロジックを orchestration stage の STEP に取り込まないこと |
      | REQ-041-016 | 子処理（inspect・learning・intake 系5処理、backlog-review）は backlog-auto が駆動する内部 workflow であり（learning-promote、intake-promote、inspect-docs は Workflow Skill、inspect-promote は inspect-docs の処分工程、backlog-review は backlog-auto の内部工程である）、backlog-auto がその公開契約を変更しないこと（子 workflow 自身の契約変更は各所有 REQ の正規変更経路による）。通常の backlog-auto 実行によって inspect-promote --auto を暗黙的に有効化しないこと |
  - id: ACT-REQ-014
    artifact: req
    operation: update
    target: docs/requirements/REQ-095.md
    source_items: ["AG-003", "AG-010"]
    content: |
      | REQ-095-001 | agentdev_gh の起票・読取操作の呼出側は、操作・role 別の受理フィールド対応表（role は issue_create/issue_list 専用、Case Issue の work_type は物理ラベルを labels へ指定）を運用文書（配布 skill reference issue-operation-safety.md、agentdev-issue-management SKILL.md 配下の追跡Issue操作を定義する reference）から参照できること |
  - id: ACT-REQ-015
    artifact: req
    operation: update
    target: docs/requirements/REQ-101.md
    target_area: "### 対象外"
    source_items: ["AG-003", "AG-010"]
    content: |
      ### 対象外

      - execution contract の確定と消費（REQ-017）
      - case-auto/case-ready/case-run/case-close/case-revise 等の各工程実行契約とその内部状態機械（REQ-034/REQ-031/REQ-032/REQ-061/REQ-062）
      - Epic/Wave 実行モデルの実行制御（Wave 構成、収束判定、実行順序 SSoT、Wave 状態の導出、全 Wave 完了後の一括確定反映）（REQ-035-002/003/005/007/013/016、agentdev-epic-tracker Design の追跡テーブル更新手続き）
      - Root Case 状態モデルと再開入口（REQ-006）
      - 子 Issue 状態モデルと実行構成表の構成（REQ-035-004/019。実行構成の生成は REQ-061-007）
      - 追跡Issueの本文構造と論理スキーマ（REQ-049、agentdev-issue-management Design 配下の追跡Issue操作 Design）
      - RU・ドラフトの削除契約自体（REQ-008-010/011、REQ-061-025）
      - 過去 Issue の一括遡及更新、常時監視・定期投稿、全ログの GitHub 複製、別の状態管理基盤の新設、専用管理エージェント・公開コマンドの新設
  - id: ACT-REQ-016
    artifact: req
    operation: update
    target: docs/requirements/REQ-123.md
    source_items: ["AG-003", "AG-010"]
    content: |
      | REQ-123-004 | 大型スクリプトの分割と廃止コマンド由来の残存資産の確認・インデックス最新化を行うこと。generate_indexes.ts（60,412バイト）を責務別モジュール（ファイル走査・メタデータ抽出、各インデックスのMarkdown生成、書き込み・鮮度比較）と薄いCLI入口（scripts/generate_indexes.ts）へ分割し（モジュール構成は実行側の裁量）、使われなくなったインデックス種別向けのデッドコードがあれば削除し、generate_indexes.test.ts を代表ケースへスリム化し、分割前後で出力がバイト単位で一致することを確認すること。リポジトリ全体を skill 構造診断（inspect-skills）で検索し、残存資産が実体スキル・内部参照の存在しない不要な残骸であれば当該残存資産の Design と関連項目（skill-projection-manifest.yaml・インデックス等）を削除・整合更新し、実利用されている場合は削除せず維持して維持理由と参照箇所を報告すること（判定は実行側の裁量、報告は義務）。generate_indexes.ts を実行し 第1〜第4フェーズの変更をすべての自動生成README・カタログへ反映すること | generate_indexes.ts が薄いCLI入口と lib 側モジュール群の構成であり分割前後の出力がバイト単位で一致していること。skill 構造診断の残存資産の扱い（削除根拠または維持理由と参照箇所）が報告されていること。自動生成インデックスが最新化されていること | TS-004, TS-005 |
      | REQ-123-006 | Phase ごとに独立したコミット（Conventional Commits 形式）を作成し、Phase 終了ごとに該当範囲の試験・型検査・整合性検査を実行してから次の Phase へ進むこと。完了報告に、skill 構造診断の残存資産の扱い（削除した場合は根拠、維持した場合は維持理由と参照箇所）、意図的に残した試験・設計記述があればその根拠、コミット履歴（git log --oneline a0c0384..HEAD）、変更前後の定量比較表、検証結果サマリー、判断ログを含めること（DEC-067 決定4） | Phase 数分の独立コミットが存在し各 Phase 終了時点で該当範囲の検証が PASS していること。完了報告に上記全項目が含まれること | TS-006, TS-007 |
  - id: ACT-REQ-017
    artifact: req
    operation: update
    target: docs/requirements/REQ-123.md
    target_area: "## 適用範囲"
    source_items: ["AG-003", "AG-010"]
    content: |
      ## 適用範囲

      - 対象: trusted-distribution-gate の実装・試験資産、traceability 試験（scripts/tests/）、巨大設計書3件と責務重複解消、generate_indexes.ts の分割と generate_indexes.test.ts のスリム化、skill 構造診断の残存資産の判定、自動生成インデックスの最新化、Phase 別コミットと最終一括検証
      - 対象外: 旧構成との互換シム、廃止資産の再監視テスト、履歴パッチ単位の試験ファイル（*-gaps.test.ts・*-extra.test.ts・*-regression.test.ts 等）の新規作成。.agentdev/backlog/learning/inbox/・.agentdev/backlog/learning/deferred/ 等への、処理されないまま残るファイルの追加・残置。試験失敗や整合性チェック違反（IR-*・check_autogen_freshness.ts・check_knowledge_docs.ts）のスキップ・無効化（test.skip・ルール緩和）による誤魔化し。配布境界検査の基本機能（開発用ファイル・内部参照の配布物混入検知、保護パス違反検知、アーカイブ生成検証）と IR-058 / IR-059 の実行契約の破壊
  - id: ACT-REQ-018
    artifact: req
    operation: update
    target: docs/requirements/REQ-002.md
    source_items: ["AG-004", "AG-010"]
    content: |
      | REQ-002-018 | skill は同一関心、同一責務境界、同一判断モデルを共有する単位とすること。USE FOR と DO NOT USE FOR を宣言する場合は、それらも矛盾なく共有すること。Workflow Skill が内部工程と公開知識節を併せ持つ場合は、節単位で責務境界と判断モデルを宣言し（REQ-002-003）、USE FOR と DO NOT USE FOR が併せ持つ節と矛盾しないこと |
  - id: ACT-REQ-019
    artifact: req
    operation: update
    target: docs/requirements/REQ-027.md
    source_items: ["AG-004", "AG-010"]
    content: |
      | REQ-027-001 | 複数workflow で共通する能力を Capability Skill として横断的に抽出し、workflow 固有STEP の過剰な共通reference 化を回避すること。Capability Skill の定義・配置・参照契約は Design（`docs/designs/workflows/workflow-skill-model.md`）が正規所有者として定義すること。ただし、特定の workflow 系の入力経路または実行機構の一部として成立し、単独の制御構造を持たない能力は Capability Skill として抽出せず、当該 Workflow Skill の公開知識節または内部工程として配置すること（REQ-002-003） |
  - id: ACT-REQ-020
    artifact: req
    operation: update
    target: docs/requirements/REQ-036.md
    source_items: ["AG-005", "AG-010"]
    content: |
      | REQ-036-002 | 公開コマンド集合の正は正規参照表（公開8コマンド・inspect/learning/intake 系5処理は backlog-auto が駆動する内部 workflow であり、learning-promote、intake-promote、inspect-docs は Workflow Skill、inspect-promote は inspect-docs の処分工程、backlog-review は backlog-auto の内部工程である）とすること。inspect 系処理の責務分離（決定的検査を IR-056 / docs-check、意味診断を inspect-skills、finding 処分を inspect-promote workflow）を維持すること |
  - id: ACT-REQ-021
    artifact: req
    operation: update
    target: docs/requirements/REQ-036.md
    target_area: "## 目的"
    source_items: ["AG-005", "AG-010"]
    content: |
      ## 目的

      本 REQ は、検出処理群（inspect-docs、inspect-skills、inspect-promote）と検出ドメインの命名・用語基盤を所有し、docs と配布物の意味診断、検出事項の分類・昇格の実行責務を担う。検出処理は agentdev-workflow-inspect-docs（Workflow Skill）が診断工程と処分工程として所有する内部 workflow であり、backlog-auto がこれを駆動する。公開コマンド集合の正は正規参照表（src/common/commands/agentdev/README.md）である。
      inspect 系処理の責務分離（決定的検査・意味診断・処分）の原則は DEC-006 の部分置換注記（v5 再編後の現行モデルへの後継参照）と整合して維持され、本 REQ の関心単位とする。
      機械的検査は docs-check（REQ-010）が担当し、本系 command は対象を直接修正せず機械的検出と意味診断を分離して候補報告に徹する。
      検出事項の分類と採用済み成果物への昇格は REQ-096（ADF判断アーキテクチャ）の確定権限3分類に基づき（正規契約からの導出または委譲された裁量の範囲で判定できる事項は自律確定し、人間に留保された判断となる事項のみ HITL を経る）、自動的な要件化を行わない。
      検出事項の inbox、採用済み成果物の配置とライフサイクルは REQ-008 が、パイプライン全体の共通契約は lifecycle-state-machine Designが、採用済み成果物の RU 化は backlog-review を所有する REQ が所有する。
  - id: ACT-DESIGN-001
    artifact: design
    operation: update
    target: docs/designs/workflows/workflow-skill-model.md
    target_design:
      operation: update
      domain: workflows
      slug: workflow-skill-model
    target_area: "### Workflow 型分類と標準構成（STEP model 対象型と対象外型）"
    source_items: ["AG-005", "AG-006"]
    content: |
      ### Workflow 型分類と標準構成（STEP model 対象型と対象外型）

      Workflow Skill は STEP model の適用有無により次の4型に分類される（REQ-027-003）。

      | 型 | 対象 | STEP model | resume point / export / import |
      |---|---|---|---|
      | 標準型 | req-define、case-open、case-ready、case-revise、case-run、case-close、case-auto、intake-promote、learning-promote、backlog-auto、inspect-docs | 対象 | 持つ（DEC-011）。backlog-auto は backlog-review 工程を、inspect-docs は診断工程と処分工程（inspect-promote）を内部工程として持つ |
      | capture-only 型 | third-party-sync | 対象外 | 持たない。工程は逐次実行し、中断時は先頭から再実行する。intake capture 前段処理は intake-promote 内部 workflow の入力経路であり、単独 command としては存在しない |
      | read-only-diagnostic 型 | なし（型の定義は維持する） | 対象外 | 持たない。工程一覧のラベルは順序ラベルであり、中断時は先頭から再実行する |
      | 対話操作完結型 | issue、migrate | 対象外 | 持たない。各操作が1完結単位であり、追跡Issue自体が durable state（管理単位・永続状態）であるため、中断時は同一指示から再実行して現在状態を再構成できる。migrate の移行操作は1完結単位であり、移行の実態（.agentdev/ 配下の配置）が durable state であるため、中断後の同一要求再実行では実在配置の再観測から現状を再構成する |

      read-only-diagnostic 型の SKILL.md、および標準型の Workflow Skill が持つ読み取りと診断結果の出力に限定する工程（inspect-docs の診断工程。skill 構造診断（inspect-skills）はその工程内の診断単位であり、独立の節構成は持たない）は、次の標準セクション構成を工程単位で持つ。

      1. 型判定節（read-only-diagnostic 型の SKILL.md は read-only-diagnostic 型である旨と、STEP model 対象外である旨を、標準型内の工程は読み取りと診断結果の出力に限定する工程である旨と STEP model 対象外である旨を宣言する）
      2. 工程一覧（STEP ラベルは順序ラベルであり resume point ではない旨の宣言を伴う）
      3. 冪等性の根拠（診断が読み取りと検出事項ファイル生成のみの副作用であり、中断時は先頭から再実行できる根拠）
      4. 終了条件（termination）

      capture-only 型も同様に型判定節と工程一覧を持ち、保存専用 workflow であることを宣言する。
      対話操作完結型も同様に型判定節と工程一覧を持ち、対話操作完結型（STEP model 対象外）であることを宣言する。
  - id: ACT-DESIGN-002
    artifact: design
    operation: update
    target: docs/designs/workflows/workflow-skill-model.md
    target_design:
      operation: update
      domain: workflows
      slug: workflow-skill-model
    target_area: "## Capability Skill と Workflow Skill の責務境界（REQ-002-018）"
    source_items: ["AG-004"]
    content: |
      ## Capability Skill と Workflow Skill の責務境界（REQ-002-018）

      Capability Skill と Workflow Skill は異なる責務境界・判断モデルを持ち、同一 skill として混在させない（REQ-002-003、REQ-002-018）。

      | 側面 | Workflow Skill | Capability Skill |
      |---|---|---|
      | workflow STEP | 所有する（resume point、control plane） | 所有しない |
      | 対応 Command | 1:1 または 1:N | N:N（複数 Workflow Skill から参照） |
      | 制御構造 | STEP 順序、分岐、停止条件 | なし（宣言的定義、判断基準。決定的処理は script/Tool として参照） |
      | 責務境界 | 特定 workflow の実装本体 | 複数 workflow 共通能力 |
      | 判断モデル | workflow 状態遷移に基づく制御判断 | 宣言的ルール、分類基準（決定的変換は script/Tool 参照） |

      1つの skill が両側面を持つ場合、責務境界を明示的に分離し、2つの skill へ分割する。ただし、同一の workflow 系に属する内部工程と、他の Workflow Skill から名レベルで参照される公開知識を、節単位で責務境界と判断モデルを明示して Workflow Skill 内に併せ持つ場合は分割の対象外とする（「Workflow Skill の公開知識節」節、REQ-002-003）。
      新規に作成する skill は作成時にどちらの層へ属するかを判定基準（「Capability Skill の判定基準」節）に照らして確定する。

      ### Workflow Skill の公開知識節（REQ-002-003）

      Workflow Skill は、同一の workflow 系に属する内部工程と、他の Workflow Skill または Capability Skill から名レベルで参照される公開知識を、節単位で責務境界と判断モデルを明示して併せ持つことができる（REQ-002-003 の例外）。

      公開知識節は workflow STEP を持たず、宣言的定義と判断基準のみを持つ。制御構造（STEP 順序、分岐、停止条件）を持つ部分は公開知識節に含めず、内部工程として区分する。

      内部工程は同じ Workflow Skill の SKILL.md または references/ 配下に工程別の節として配置し、開始条件、入出力、停止条件を工程単位で宣言する。同じ Workflow Skill 内の工程間の委譲も名レベルで行い、呼出側の工程は委譲先工程の内部構造に依存しない。

      節を追加する Workflow Skill は、節の先頭にその節が公開知識節（STEP を持たない）か内部工程（STEP を持つ）かの別と、担当する workflow 名を宣言する。SKILL.md の USE FOR / DO NOT USE FOR は併せ持つ節の責務境界と矛盾しない（REQ-002-018）。DO NOT USE FOR の単独起動防止のトリガー項は workflow 本体（内部工程）の起動に限定し、公開知識節への参照とコマンドを持たない会話経由の入口は USE FOR に宣言する。

      参照元の Workflow Skill と Capability Skill は、公開知識節と内部工程を提供する Workflow Skill の名前と用途のみを知り、節の内部構造（references/ 配下のファイル、見出し、Step 名）へ直接依存しない（REQ-002-017。Capability Skill の参照契約と同じ拘束力を持つ）。

      Capability Skill の判定基準のうち「複数 workflow からの参照」を満たす能力であっても、特定の workflow 系の入力経路または実行機構の一部として成立し、単独の制御構造を持たない能力は、Capability Skill として抽出せず、当該 Workflow Skill の公開知識節または内部工程として配置する（REQ-027-001 の例外。「Capability Skill の判定基準」節）。

      ### Workflow / Capability 機械分類規則

      決定的 checker（check_extensions.ts）が適用する Workflow Skill / Capability Skill の機械判定規則を次の分類表として正規所有する。
      checker 実装と本表は同一規則を反映し、乖離は検査で検出対象とする。

      | 判定要素 | Workflow Skill | Capability Skill |
      |---|---|---|
      | workflow STEP の所有 | SKILL.md に STEP 一覧と遷移を記述する | 記述しない（宣言的定義のみ） |
      | 対応 Command | dispatch 元 Command を1以上に持つ | 特定 Command 固有の dispatch を持たない |
      | 制御構造の記述 | STEP 順序、分岐、停止条件を本文で所有する | workflow 制御構造を本文に持たない |
      | 呼称の例外 | なし | `agentdev-workflow-*` プレフィックスの一部スキルは Capability Skill として運用する（「workflow-* プレフィックスを持つ Capability Skill 的スキル」節） |

      case-open、case-ready、case-revise、case-run、case-close は内部工程であり（DEC-055）、公開コマンドがなくても Workflow Skill に分類する。
  - id: ACT-DESIGN-003
    artifact: design
    operation: update
    target: docs/designs/workflows/workflow-skill-model.md
    target_design:
      operation: update
      domain: workflows
      slug: workflow-skill-model
    target_area: "### 共通 Capability 領域と既存 Capability Skill"
    source_items: ["AG-001", "AG-004"]
    content: |
      ### 共通 Capability 領域と既存 Capability Skill

      複数 workflow 共通能力は既存 Capability Skill として既に集約されている領域が大半である。
      新規 Capability Skill 抽出を検討する前に、既存 Capability Skill の再利用を優先する。

      | 共通領域 | 既存 Capability Skill | 利用 Workflow Skill |
      |---|---|---|
      | git worktree 並列実行安全ステージング | `agentdev-git-worktree` | case-open、case-close、case-auto、case-run |
      | project extension 読込（5セクション、fail-open） | `agentdev-project-extensions` | 全 Workflow Skill |
      | commit message 規約 | `agentdev-workflow-lifecycle` | case-close、case-run を含む全 commit 発行 workflow |
      | REQ/Decision ファイル管理 | `agentdev-req-file-manager`、`agentdev-decision-file-manager` | case-open、case-close（RU 削除、Form Zero）、req-define、case-ready、case-revise（Definition 保存内部責務） |
      | Design ファイル管理 | `agentdev-design-file-manager` | case-close（Design status 昇格）、case-ready、case-revise（Design 保存内部責務） |
      | 決定的検証スクリプト | `agentdev-artifact-validation` | Definition 保存 / Design 保存内部責務、inspect-docs を含む品質検証 workflow |
      | GitHub I/O（Issue/PR 操作） | Custom Tool `agentdev_gh`（Tool 操作契約。Capability Skill ではなく、正規 Design は responsibilities/custom-tool-contracts.md） | 全 GitHub 操作を行う workflow |
      | Issue 操作の安全手続き | `agentdev-issue-management` | case-open、case-ready、case-revise、case-close |
      | Epic 進捗・Wave 構成 | `agentdev-epic-tracker` | case-open、case-close、case-auto |
      | 品質ゲート | `agentdev-quality-gates` | case-open（QG-2）、case-close（QG-4）、req-define |
      | Capture 境界・学び検知 | `agentdev-workflow-intake-promote`、`agentdev-workflow-learning-promote`（公開知識節） | case-close、case-auto、intake-from-github、intake-promote |
      | 対論型レビュー | `agentdev-adversarial-review` | req-define、inspect-promote、intake-promote、learning-promote、backlog-review、case-open、case-run の実行担当サブエージェント委譲内（7呼出元）。case-auto は停止伝播のみ受領 |
      | case-run 実行担当サブエージェント委譲契約 | `agentdev-workflow-case-run`（内部工程の委譲契約） | case-run、case-auto |
      | 要件分析の品質基準 | `agentdev-workflow-req-define`（公開知識節） | req-define、agentdev-quality-gates（QG-1） |
      | REQ 構造診断・docs 横断診断 | `agentdev-workflow-inspect-docs`（公開知識節） | inspect-docs の診断工程、req-define（REQ 構造診断の SPLIT 観点） |

      公開知識節・内部工程を提供元に持つ行は Capability Skill ではなく、Workflow Skill が公開知識節または内部工程として提供する能力である（「Workflow Skill の公開知識節」節）。
  - id: ACT-DESIGN-004
    artifact: design
    operation: update
    target: docs/designs/workflows/workflow-skill-model.md
    target_design:
      operation: update
      domain: workflows
      slug: workflow-skill-model
    target_area: "### workflow-* プレフィックスを持つ Capability Skill 的スキル"
    source_items: ["AG-001", "AG-006"]
    content: |
      ### workflow-* プレフィックスを持つ Capability Skill 的スキル

      以下のスキルは `agentdev-workflow-*` プレフィックスを持つが、実態は Capability Skill の判定基準（workflow STEP 非所有、複数 workflow からの参照、workflow 制御構造からの分離）を満たす。
      各スキルは本文で「本スキル自身は workflow STEP を所有せず、各 command の Workflow Skill が所有する STEP から参照される」と宣言する。
      現行のスキル名を維持し、Capability Skill として運用する。

      | スキル | 提供能力 | 参照元 Workflow Skill |
      |---|---|---|
      | `agentdev-workflow-lifecycle` | work_type/scale 判定、SSoT 遷移、上位引き継ぎ停止判定、review NG 時の次コマンド推論、拒否タイプ分類 | req-define、case-open、case-revise、case-run、case-close、case-auto |
      | `agentdev-workflow-templates` | Issue/PR/comment template 選定とセクション規約 | case-open、case-ready、case-revise、case-close |
  - id: ACT-DESIGN-005
    artifact: design
    operation: update
    target: docs/designs/workflows/workflow-skill-model.md
    target_design:
      operation: update
      domain: workflows
      slug: workflow-skill-model
    target_area: "## 依存方向"
    source_items: ["AG-004"]
    content: |
      ## 依存方向

      Command → Workflow Skill（名レベル参照）→ STEP reference（references/ 配下）。
      Workflow Skill → Capability Skill（名レベル参照）。
      Workflow Skill → 他の Workflow Skill の公開知識節・内部工程（名レベル参照。節の内部構造には依存しない）。
      循環依存禁止。委譲で呼出元と実行を担う側になる Workflow Skill 間の往復参照（呼出元が実行を委譲し、実行を担う側が呼出元の再開契約を参照するもの）は循環依存の集計から除外する。Capability Skill が Workflow Skill を参照し、その Workflow Skill の公開知識節を同じ Capability Skill が参照する往復も循環依存の集計から除外する。他の Workflow Skill の references/ 内部への相対リンクは置かない。
      Capability Skill → Capability Skill（名レベル参照、循環依存禁止）。
      Capability Skill → Workflow Skill の公開知識節（名レベル参照。節の内部構造には依存しない）。
  - id: ACT-DESIGN-006
    artifact: design
    operation: update
    target: docs/designs/workflows/workflow-skill-model.md
    target_design:
      operation: update
      domain: workflows
      slug: workflow-skill-model
    target_area: "## soft guard の二層様式"
    source_items: ["AG-006"]
    content: |
      ## soft guard の二層様式

      Workflow Skill の単独起動防止（soft guard）は OpenCode 1.18.15 が skill 直接起動を機械的に防止できないため、宣言による様式で担保する。
      guard の適用対象は Workflow Skill の公開性で区分する（REQ-002-001、REQ-027-002）。
      公開操作に対応する 9 公開 Workflow Skill（req-define、case-auto、phase-tasks-create、phase-tasks-update、phase-artifacts-update、phase-review、phase-transition、backlog-auto、migrate）は soft guard を持たず、直接起動できる。公開操作の集合の正は正規参照表（src/common/commands/agentdev/README.md）である。
      内部 lifecycle 5 Workflow Skill（case-open、case-ready、case-revise、case-run、case-close）と backlog 駆動 3 Workflow Skill（intake-promote、learning-promote、inspect-docs）は単独起動防止の soft guard を維持する。backlog-review は公開 Workflow Skill である backlog-auto の内部工程、inspect-promote は guard を維持する inspect-docs の処分工程であり、いずれも単独で起動できる skill を持たない。両工程に対して新たな guard は設けない。両者は単独で起動できる単位を持たず、guard の目的は構造的に成立する。8 件の列挙の原則は DEC-076 決定5 を部分置換する後継 Decision が所有し、この節は現行の一覧を所有する。
      guard を維持する Workflow Skill の実効層は次のとおりである。

      | 層 | 実装 | guard 維持 Workflow Skill（8）での実装有無 |
      |---|---|---|
      | Skill 層 | Workflow Skill description の DO NOT USE FOR に置く簡潔なトリガー項（「単独起動（対応する /agentdev/* コマンド経由で利用すること）」） | guard 維持対象の 8 Workflow Skill で実装（実効の主層） |
      | Command 層 | command 定義本文 workflow 節の soft guard 宣言節（grep 可能な `soft guard` マーカー） | guard 維持対象の 8 Workflow Skill は case-auto または backlog-auto が駆動する内部 workflow であり、対応する command 定義本文を持たない。Skill 層のみで実効する |

      マーカー語、内部 ID、運用規則の散文は description に置かない。

      command 定義本文に宣言節を持たない構成でも Skill 層の DO NOT USE FOR トリガーにより soft guard は実効する。
      トリガー項の適用範囲は workflow 本体（内部工程）の起動に限定する。公開知識節への参照、読み取りと診断結果の出力に限定する診断単位の利用、コマンドを持たない会話経由の入口（intake capture、learning capture、skill 構造診断）は単独起動に含めない。該当する Workflow Skill の description は USE FOR に入口を宣言し、DO NOT USE FOR のトリガー項は起動を禁止する工程名で限定する。
      Command Design の delegated responsibility 記述は、当該 command の実効層構成（二層または Skill 層のみ）を反映する。
  - id: ACT-DESIGN-007
    artifact: design
    operation: update
    target: docs/designs/skills/agentdev-workflow-backlog-auto.md
    target_design:
      operation: update
      domain: skills
      slug: agentdev-workflow-backlog-auto
    target_area: "## 目的"
    source_items: ["AG-005"]
    content: |
      ## 目的

      backlog-auto command の workflow 実装本体。
      工程間制御（順序、並列と直列化、fan-in、停止伝播、再開）を所有し、子ワークフロー内部の分類、評価、昇格、RU 生成ロジックを保持しない。

      backlog-review は本 Workflow Skill が所有する内部工程であり、その本体は references/ 配下に配置する。orchestration stage は backlog-review 工程を名レベルで委譲し、その内部ロジックを orchestration stage の STEP に取り込まない。
  - id: ACT-DESIGN-008
    artifact: design
    operation: update
    target: docs/designs/skills/agentdev-workflow-backlog-auto.md
    target_design:
      operation: update
      domain: skills
      slug: agentdev-workflow-backlog-auto
    target_area: "## 適用対象"
    source_items: ["AG-005"]
    content: |
      ## 適用対象

      - USE FOR: `/agentdev/backlog-auto` コマンド起動時の workflow 制御（工程間順序制御、昇格3系統の並行実行と競合処理の直列化、fan-in 判定、停止伝播、再開）
      - DO NOT USE FOR: orchestration stage による子ワークフロー内部の分類、評価、昇格、RU 生成ロジックの所有（学習・取り込み・診断・処分の各処理は各子 Workflow Skill が、backlog-review は本 Skill の backlog-review 工程が正規の処理主体）
  - id: ACT-DESIGN-009
    artifact: design
    operation: update
    target: docs/designs/skills/agentdev-workflow-backlog-auto.md
    target_design:
      operation: update
      domain: skills
      slug: agentdev-workflow-backlog-auto
    target_area: "### orchestration stage 構成"
    source_items: ["AG-005"]
    content: |
      ### orchestration stage 構成

      - stage 1: inspect-docs（単独、直列実行。`agentdev-workflow-inspect-docs` の診断工程を実行し、処分工程は stage 2 で再開する）
      - stage 2: 昇格3系統（learning-promote、intake-promote、inspect-promote〔`agentdev-workflow-inspect-docs` の処分工程の再開〕。安全に並行可能な処理は並行実行、Git 操作、共有成果物への競合書き込み、ユーザー対話は直列化）
      - stage 3: backlog-review（本 Workflow Skill の内部工程。stage 2 全系統の正常完了または対象なし終了後に開始）
      - stage 4: 要件定義接続（単一 req-define 実行、入力は一式 RU の明示列挙、単一要件doc 確定）
      - stage 5: 実行接続（要件doc 明示指定の単一 case-auto 実行）
      - stage 6: 全体完了判定（set-state 義務スナップショットと要件定義・実行対象・検証結果の突合）
      - stage 7: リリース（基準点再確認、版番導出、タグ付与、追加公開物準備、結果記録）
  - id: ACT-DESIGN-010
    artifact: design
    operation: update
    target: docs/designs/skills/agentdev-workflow-backlog-auto.md
    target_design:
      operation: update
      domain: skills
      slug: agentdev-workflow-backlog-auto
    target_area: "## 対象外"
    source_items: ["AG-005"]
    content: |
      ## 対象外

      - orchestration stage による子ワークフロー内部の分類基準、評価基準、昇格基準、RU 生成ロジックの所有（学習・取り込み・診断・処分の各処理は各子 Workflow Skill の責務。backlog-review は本 Skill の backlog-review 工程の責務であり、orchestration stage の対象外）
      - 既存5処理（内部 workflow）の廃止、置換、単独実行契約の変更
      - capture 系コマンド（learning-capture、intake-capture、intake-from-github）、inspect-skills の自動起動
  - id: ACT-DESIGN-011
    artifact: design
    operation: update
    target: docs/designs/commands/backlog-auto.md
    target_design:
      operation: update
      domain: commands
      slug: backlog-auto
    target_area: "## 目的"
    source_items: ["AG-005"]
    content: |
      ## 目的

      `/agentdev/backlog-auto` 公開コマンド。backlog 整理サイクル（inspect-docs → 昇格3系統 → backlog-review）を1 回起動で実行する薄いオーケストレータの利用者向け入口、引数の受渡し、Workflow Skill への委譲宣言を定義する。入出力契約と確認境界は対応する公開 Workflow Skill（`agentdev-workflow-backlog-auto`）が正規所有する。workflow 実装本体は `agentdev-workflow-backlog-auto` Workflow Skill が所有する。対象は、backlog 整理サイクルに加えて RU 一式の要件定義・実行・検証・統合・全体完了判定・パッチリリース作成への接続（一気通貫実行）まで拡張する。一気通貫実行の実行契約は REQ-114 が所有する。

      既存5処理（内部 workflow: inspect-docs、learning-promote、intake-promote、inspect-promote、backlog-review）は置換しない。backlog-review は `agentdev-workflow-backlog-auto` の内部工程、inspect-promote は `agentdev-workflow-inspect-docs` の処分工程として実現される。backlog-auto は backlog-driven の要求入口であり、整理結果（RU）は req-define → case-auto へ接続する。
  - id: ACT-DESIGN-012
    artifact: design
    operation: update
    target: docs/designs/commands/inspect-docs.md
    target_design:
      operation: update
      domain: commands
      slug: inspect-docs
    target_area: "## 目的"
    source_items: ["AG-005"]
    content: |
      ## 目的

      docs 全体（REQ/Decision/Design/guides）の意味整合性を診断し、検出事項を `.agentdev/backlog/inspect/inbox/` へ出力する。
      検査対象を直接修正しない診断専用コマンド。
      REQ structure review（SPLIT/MERGE/MOVE/DUPLICATE/RETIRE/DRIFT）に加えて Design、Decision、guides、README の意味診断を含む。
      本 Design は診断工程を対象とする。検出事項の分類と処分（inspect-promote）は同じ Workflow Skill（`agentdev-workflow-inspect-docs`）の処分工程が担い、その契約は内部 workflow の Design である docs/designs/commands/inspect-promote.md が正規情報源である。
  - id: ACT-DESIGN-013
    artifact: design
    operation: update
    target: docs/designs/commands/inspect-docs.md
    target_design:
      operation: update
      domain: commands
      slug: inspect-docs
    target_area: "## 承認・HITL 境界"
    source_items: ["AG-005"]
    content: |
      ## 承認・HITL 境界

      - 診断工程は承認点を持たない（診断と検出事項出力のみ。採用、分類の判断は同じ Workflow Skill の処分工程（inspect-promote。backlog-auto stage 2 駆動）が担う）。処分工程の承認・HITL 境界は処分工程の Design（docs/designs/commands/inspect-promote.md）が正規情報源である。
  - id: ACT-DESIGN-014
    artifact: design
    operation: update
    target: docs/designs/commands/inspect-docs.md
    target_design:
      operation: update
      domain: commands
      slug: inspect-docs
    target_area: "## 副作用"
    source_items: ["AG-005"]
    content: |
      ## 副作用

      本節は診断工程の副作用を定める。処分工程が行う採用済み成果物の保存、inbox からの削除、git 永続化の副作用は処分工程の Design（docs/designs/commands/inspect-promote.md）が正規情報源である。

      - ファイル作成: `.agentdev/backlog/inspect/inbox/inspect-docs-finding-*.md` のみ（診断専用の例外許可）
      - git commit/push: `.agentdev/backlog/inspect/` 配下のみ（commit message: `chore(agentdev): capture inspect-docs finding`）
      - 実行前同期: `git pull --ff-only`
      - 検査対象（docs/, .opencode/）のファイル変更: 禁止
      - GitHub Issue/PR 作成、更新: 禁止
      - worktree/ブランチ作成: 禁止
      - intake/learning/RU 処理: 禁止
  - id: ACT-DESIGN-015
    artifact: design
    operation: update
    target: docs/designs/commands/inspect-docs.md
    target_design:
      operation: update
      domain: commands
      slug: inspect-docs
    target_area: "## 現在の動作"
    source_items: ["AG-003", "AG-005"]
    content: |
      ## 現在の動作

      処理段階（外部から意味のある順序）。
      各段階の詳細手順は Workflow Skill（`agentdev-workflow-inspect-docs`）が正規情報源である（本 Design の対象は診断工程であり、read-only-diagnostic 型と同じ節構成の読み取り専用工程として REQ-027-003 により STEP model 対象外）。

      - スキャン対象の収集（`docs/requirements/`, `docs/decisions/`, `docs/designs/`, `docs/guides/`, `README.md`, `.opencode/`）
      - REQ 参照 ID 整合性確認（`agentdev-workflow-inspect-docs`）
      - 第一参照導線確認（`agentdev-workflow-inspect-docs`）
      - 現行/廃止/世代境界確認（`agentdev-workflow-inspect-docs`）
      - Design 意味診断（Design が REQ/Decision/guides の代替、将来計画の混入、実行時依存先としての不適切扱いを確認）
      - Decision 意味診断（承認済み Decision のみを現行判断の根拠として扱っているか確認）
      - guides 意味診断（guides が navigation layer の範囲を超えていないか確認）。履歴混入検出時は route 追加（guides 意味診断契約は REQ-036-029 系）
      - README 索引診断（README 索引が導線の範囲を超えていないか確認）。内容過多検出時は分割誘導
      - REQ structure review（6観点）（SPLIT/MERGE/MOVE/DUPLICATE/RETIRE/DRIFT（`agentdev-workflow-inspect-docs`））
      - 文書分類一貫性検査（`docs/designs/foundations/document-model.md` の classification policy への適合確認）。REQ 要件行への Design 分離基準違反残留（スキーマ field、enum 値一覧、判定表、file pattern、テンプレート種別、report format、内部アルゴリズム、作業履歴、実装パラメータ等）自動検出
      - 配布物整合性検査。配布物（`src/common/commands/agentdev/`、`src/common/skills/agentdev-*/`）について、`docs/designs/integrity/docs-spec-rebuild-integrity.md` が定義する検査パターンに従い、構文健全性（frontmatter 重複、見出し重複、Markdown 構文破損）、文意保持（壊れた括弧、壊れた参照表現、主語/目的語欠落文）、責務整合（command 本体と Design 間の責務説明照合、case-open/run/close/auto の責務境界一致）を診断する（`agentdev-workflow-inspect-docs` 参照）
      - docs-check route 判定（意味的疑いのうち機械的検査に落とせるものを docs-check ルール／検査データ候補として提示）

      意味診断系の段階（REQ 参照 ID 整合性確認から文書分類一貫性検査までの、Workflow Skill の工程定義において STEP-2 に属する意味診断・構造診断群）は、範囲が重複しない診断担当への並列委譲で実行できる。各診断担当は読取専用で候補・file:line 形式の根拠・正規情報源・不確実性を親へ返し、親が fan-in して横断矛盾判定・候補の重複排除・6観点の網羅確認を行う。配布物整合性検査は並列化の対象外とし、STEP-2 完了後の後続工程（Workflow Skill の工程定義において STEP-3 に相当）で従来どおり実行して結果品質を維持する。委譲は同期方式（同期委譲で完了できる単位）または非同期方式（子の完了まで親の実行コンテキストを維持）を選択し、失敗した診断担当のみを識別して再実行または取得済みの結果から回収する。finding の生成と .agentdev/backlog/inspect/ 配下の git 永続化は親の単一 writer のまま維持する。担当分割、同期/非同期の選択基準、fan-in と再実行の詳細な実行手順は Workflow Skill（agentdev-workflow-inspect-docs）が正規情報源であり、本 Design は複製しない。

      - 未処理 artifact 確認（`agentdev-workflow-inspect-docs`）
      - 検出事項出力（`.agentdev/backlog/inspect/inbox/inspect-docs-finding-{timestamp}.md`）。source-of-truth priority: 現行 REQ > 承認済み Decision > Design > guides
      - 実行前同期（`git pull --ff-only`、失敗時は git-error-messages template で停止）
      - `.agentdev/backlog/inspect/` 変更の commit と push（変更なし時は commit/push せず「変更なし」報告、変更あり時は `.agentdev/backlog/inspect/` のみ `git add`、commit、push、push 失敗時は停止）
      - 完了報告
  - id: ACT-DESIGN-016
    artifact: design
    operation: update
    target: docs/designs/commands/inspect-docs.md
    target_design:
      operation: update
      domain: commands
      slug: inspect-docs
    target_area: "## 所有関係と委譲"
    source_items: ["AG-005"]
    content: |
      ## 所有関係と委譲

      - public contract（公開目的、入力、出力、副作用、安全境界、承認・HITL 境界、停止状態、外部から意味のある順序）の正規文書は本 Design である（DEC-076）。Phase B で公開コマンド定義は廃止され、本 workflow は backlog-auto stage 1 が駆動する内部 workflow となった。
      - workflow 実装本体（工程構成、各診断観点の実行手順、reference 構成）は Workflow Skill（`agentdev-workflow-inspect-docs`）が所有し、本 Design はこれらを複製しない。Workflow Skill（`agentdev-workflow-inspect-docs`）は標準型であり、診断工程と処分工程を内部工程として持つ。診断工程は読み取りと診断結果の出力に限定する工程であり、read-only-diagnostic 型と同じ節構成を持ち、STEP model の対象外である（REQ-027-003）。診断工程は resume point、export、import を持たず、工程一覧のラベルは順序ラベルであり、中断時は先頭から再実行する。処分工程は STEP model の resume point を持つ。
      - Workflow Skill の単独起動防止（soft guard）は Workflow Skill description の DO NOT USE FOR トリガーにより実効する（Phase B で公開コマンド定義は廃止済み。soft guard 宣言節の二層構成は解消）。
      - Capability Skill は See Also 記載のとおり名レベルで参照し、その内部構造へ依存しない。
  - id: ACT-DESIGN-017
    artifact: design
    operation: update
    target: docs/designs/workflows/workflow-skill-model.md
    target_design:
      operation: update
      domain: workflows
      slug: workflow-skill-model
    target_area: "### Capability Skill の判定基準"
    source_items: ["AG-004"]
    content: |
      ### Capability Skill の判定基準

      ある skill が以下の3要件を全て満たす場合、Capability Skill として分類する。

      1. **workflow STEP 非所有**: workflow の STEP transition、resume point、control plane を所有しない
      2. **複数 workflow からの参照**: 2つ以上の Workflow Skill から参照される、または参照予定である
      3. **workflow 制御構造からの分離**: workflow 制御（STEP 順序、分岐、停止条件）から独立して記述できる能力である

      要件 1 は Workflow Skill との区別（REQ-002-018）を担保する。
      要件 2 は1Workflow で完結する能力を Workflow Skill 内 `references/` 配下へ配置する基準との区別を担保する。
      要件 3 は workflow 制御と混在しない単一責務境界を担保する。
      3要件を満たす場合でも、特定の workflow 系の入力経路または実行機構の一部として成立し、単独の制御構造を持たない能力は、Capability Skill として抽出せず、当該 Workflow Skill の公開知識節または内部工程として配置する（REQ-002-003、REQ-027-001。「Capability Skill と Workflow Skill の責務境界」節の「Workflow Skill の公開知識節」）。この例外は、複数の Workflow Skill または Capability Skill から名レベルで参照される公開知識節として当該 Workflow Skill が提供することを前提とし、1Workflow で完結する能力を Workflow Skill 内 `references/` 配下へ配置する基準を替えるものではない。
      要件 3 への照合にあたり、当該能力が閉じた意味評価・開いた推論として所有すべき判断（判断方法3分類の正典: DEC-048、foundations/responsibility-boundaries Design「v4 責務分類語彙の後継」節）のいずれにも該当しない場合、その能力は決定的処理側（script / Custom Tool）または知識提供層（[../foundations/responsibility-boundaries.md](../foundations/responsibility-boundaries.md)）への配置を検討する（新要件は設けない。語彙の正典は DEC-048 と同 Design「v4 責務分類語彙の後継」節が所有する）。
  - id: ACT-DESIGN-018
    artifact: design
    operation: update
    target: docs/designs/skills/agentdev-workflow-backlog-auto.md
    target_design:
      operation: update
      domain: skills
      slug: agentdev-workflow-backlog-auto
    target_area: "## 提供する判断、操作"
    source_items: ["AG-005"]
    content: |
      ## 提供する判断、操作

      - orchestration stage 構成（stage 1: inspect-docs 単独直列実行、stage 2: 昇格3系統、stage 3: backlog-review、stage 4〜7: 一気通貫実行の接続）
      - 直列化契約（Git 同期、commit、push、共有成果物への競合書き込み、ユーザー対話の排他）
      - fan-in 判定（backlog-review 開始条件、部分停止時の独立系統継続）
      - resume 契約（子ワークフローと内部工程の既存再開契約の利用、トップレベル進行状態の管理）
      - 停止条件の伝播（inspect-docs 失敗時の下流工程非開始、全系統完了前の backlog-review 非開始、全体完了報告の抑制）
  - id: ACT-DESIGN-019
    artifact: design
    operation: update
    target: docs/designs/skills/agentdev-workflow-backlog-auto.md
    target_design:
      operation: update
      domain: skills
      slug: agentdev-workflow-backlog-auto
    target_area: "### fan-in 判定"
    source_items: ["AG-005"]
    content: |
      ### fan-in 判定

      - 3系統すべてが正常完了または対象なし終了: backlog-review を開始する
      - 1系統でも blocked / failed / 未完了: backlog-review を開始せず、工程別結果と停止理由を報告する
      - 部分停止時に独立系統を連鎖停止しない

      系統別の結果状態は次の読み替え表に従って fan-in 判定へ入力する（Design 本文の契約として正規所有する）。

      | 子コマンドの報告状態 | fan-in 判定上の取扱い |
      |---|---|
      | 正常完了（promote 採用 0 件を含む） | 正常完了 |
      | 対象なし終了（inbox 不在等） | 対象なし終了 |
      | learning-promote の inbox/ 不在時の子コマンドエラー報告 | 対象なし終了へ読み替える（障害扱いしない） |
      | blocked（user-decision-required 含む） | blocked |
      | failed（実行失敗、external failure） | failed |
      | 未完了（タイムアウト、中断） | 未完了 |

      直列化キューの実行単位（子ワークフロー定義の永続化ポイント = commit 単位）は、子ワークフロー（learning-promote、intake-promote、inspect-docs の処分工程）の工程定義の reference 詳細に従い、本 Design では再定義しない。
  - id: ACT-DESIGN-020
    artifact: design
    operation: update
    target: docs/designs/skills/agentdev-workflow-backlog-auto.md
    target_design:
      operation: update
      domain: skills
      slug: agentdev-workflow-backlog-auto
    target_area: "### resume 契約"
    source_items: ["AG-005"]
    content: |
      ### resume 契約

      - 各工程は子ワークフロー（req-define、case-auto、整理サイクルの learning-promote、intake-promote、inspect-docs の処分工程）の既存再開契約（durable state、STEP model）を利用する
      - backlog-review 工程は同じ Workflow Skill 内の内部工程として宣言した工程単位の開始条件と停止条件に従い、工程単位の resume point を持つ
      - トップレベルの進行状態は既存 STEP model / durable state 契約に従い管理する
      - inspect-docs の診断工程は STEP model 対象外（中断時は先頭から再実行）。stage 2 の inspect 系統で再開委譲する処分工程は STEP model の resume point を持つ
  - id: ACT-DESIGN-021
    artifact: design
    operation: update
    target: docs/designs/skills/agentdev-workflow-backlog-auto.md
    target_design:
      operation: update
      domain: skills
      slug: agentdev-workflow-backlog-auto
    target_area: "### 委譲"
    source_items: ["AG-005"]
    content: |
      ### 委譲

      - 子ワークフロー（req-define、case-auto、整理サイクルの learning-promote、intake-promote、inspect-docs の処分工程）への委譲は既存の委譲契約に従う。backlog-review 工程は同じ Workflow Skill 内の内部工程として名レベルで委譲し、orchestration stage はその内部ロジック（分類、評価、昇格、RU 生成）を取り込まない（REQ-041-003）。backlog-review 工程の契約の正規情報源は docs/designs/commands/backlog-review.md である
      - Release 公開の実行は Custom Tool カタログの公開操作（release_publish）経由で行う（承認根拠を入力契約に必須とする）。カタログに含まれない操作はワークフローが準備までを行い、実行は承認後の所定経路とし、その場合の公開実行形態は例外経路として set-state へ記録する

  - id: ACT-DEC-001
    artifact: adr
    operation: create
    target_decision: new:workflow-skill-public-knowledge-and-soft-guard-scope
    canonical_owner: "Decision（docs/decisions/。採番と保存は case-ready の Definition 保存内部責務）"
    source_items: ["AG-004", "AG-006", "AG-007"]
    content: |
      ---
      title: "Workflow Skill の公開知識節と内部工程の併持、および soft guard 対象の現行化"
      status: proposed
      related_reqs: [REQ-002, REQ-027, REQ-041]
      relations:
        - type: relates-to
          target: DEC-076
          reason: "決定2・3（Workflow Skill と Capability Skill の原則）と決定5（soft guard を維持する Workflow Skill の列挙）を部分置換する"
        - type: relates-to
          target: DEC-006
          reason: "部分置換記録が示す検出系処理の現行の正（各 Workflow Skill の soft guard）の所在を明確化する。DEC-006 は置き換えない"
      ---

      # Workflow Skill の公開知識節と内部工程の併持、および soft guard 対象の現行化

      ## 背景

      DEC-076 は Command、Workflow Skill、Capability Skill の責務3層分化を定め、複数 workflow に共通する能力を Capability Skill として横断抽出する原則を設けた。内部専用のスキルを公開 Workflow Skill へ統合すると、capture の境界と学びの検知、case-run の実行担当サブエージェント委譲契約と状態機械、要件分析、REQ 構造診断、docs 横断診断は、特定の workflow 系の入力経路または実行機構の一部として成立する知識となり、単独の制御構造を持たない。これらを Capability Skill として残すことは、単一の workflow 系で完結する知識の横断抽出となる。一方、backlog-review と inspect-promote は統合後に単独で起動できる skill を持たない内部工程となり、DEC-076 決定5 の列挙と実際の単位が一致しなくなる。

      ## 決定

      1. **公開知識節と内部工程の併持**: Workflow Skill は、同一の workflow 系に属する内部工程と、他の Workflow Skill または Capability Skill から名レベルで参照される公開知識を、節単位で責務境界と判断モデルを明示して併せ持つことができる。公開知識節は workflow STEP を持たず、宣言的定義と判断基準のみを持ち、制御構造を持たない。内部工程は開始条件、入出力、停止条件を工程単位で宣言する。本項は DEC-076 決定2・3 の原則に例外を加える（REQ-002-003、REQ-002-018）。
      2. **横断抽出の判定**: 複数 workflow からの参照を満たす能力であっても、特定の workflow 系の入力経路または実行機構の一部として成立し、単独の制御構造を持たない能力は、Capability Skill として抽出せず、当該 Workflow Skill の公開知識節または内部工程として配置する（REQ-027-001）。1Workflow で完結する能力を Workflow Skill 内の references/ 配下へ配置する基準は変わらない。
      3. **参照契約**: 参照元の Workflow Skill と Capability Skill は、公開知識節と内部工程を提供する Workflow Skill の名前と用途のみを知り、節の内部構造に依存しない（REQ-002-017 と同じ拘束力）。Capability Skill が Workflow Skill を参照し、その Workflow Skill の公開知識節を同じ Capability Skill が参照する往復は、循環依存の集計から除外する。
      4. **soft guard の対象**: 単独起動防止の soft guard を維持する Workflow Skill は、内部 lifecycle の 5 件（case-open、case-ready、case-revise、case-run、case-close）と backlog 駆動の 3 件（intake-promote、learning-promote、inspect-docs）の計 8 件とする。本項は DEC-076 決定5 の列挙を置き換える。公開入口と Workflow Skill の対応の正がコマンド正規参照表であることは DEC-076 決定5 のまま維持する。backlog-review と inspect-promote は単独で起動できる skill を持たない内部工程であり、soft guard の対象に含めない。
      5. **所有境界**: 節の宣言方法、型分類、現行の一覧は workflow-skill-model Design が所有する。本 Decision は原則のみを所有する。DEC-076 の決定1・4 と「Inventory による裏付け」節は維持する。DEC-006 の部分置換記録が示す検出系処理の現行の正（各 Workflow Skill の soft guard）は、本決定4 と同 Design の soft guard 節が担う。

      ## 代替案

      - 例外を設けず REQ と Decision を更新しない: 統合後の構成と REQ-002-003・REQ-027-001 が正面矛盾し、Design に Capability Skill への抽出指示が残るため不採用。
      - 該当する知識を Capability Skill として分離したまま維持する: 単一の workflow 系で使われる知識が独立の skill として残り、参照元と提供元の往復が増えるため不採用。
      - REQ と Design のみを更新し Decision を更新しない: accepted な Decision の列挙と Design の記述が一致しない状態が残るため不採用。

      ## 結果、影響

      - DEC-076 の決定2・3 と決定5 は本 Decision により部分置換される。
      - REQ-002-003・REQ-002-018・REQ-027-001 と workflow-skill-model Design の責務境界節、Capability Skill の判定基準節、依存方向節、soft guard 節が本 Decision と整合するよう更新される。
      - soft guard の機械検査（lint_skills.ts と skills_structure.test.ts）の名簿は 8 件となり、read-only-diagnostic 型の対象は空となる。

      ## 関連する決定

      - DEC-076: 本 Decision が決定2・3・5 を部分置換する。
      - DEC-006: 部分置換記録の示す soft guard の所在を明確化する（置き換えない）。

# conflict_resolutions: 壁打ちで解消された衝突の記録
conflict_resolutions:
  - id: CR-001
    conflict: |
      REQ-002-003・REQ-002-018・REQ-027-001 と workflow-skill-model Design の責務境界節、Capability Skill の判定基準節は、Workflow Skill と Capability Skill を同一 skill として混在させず、両側面を持つ skill は 2 つの skill へ分割することを定める。一方、capture の境界と学びの検知、case-run の実行担当サブエージェント委譲契約、req-define の分析知識は、他の workflow からも参照される知識でありながら AG-001 で Workflow Skill へ統合される。
    resolution: |
      公開知識節と内部工程を節単位の境界を明示して Workflow Skill が併せ持てる例外を REQ-002-003・REQ-002-018・REQ-027-001 と workflow-skill-model Design の公開知識節と判定基準節に設ける。Q1: 例外の採用形態を (A) REQ と Design の更新のみ、(B) (A) に加えて DEC-076 を部分置換する後継 Decision の作成、(C) REQ・Design・Decision の更新なし、のどれにするか。
      A（判断の出所: 利用者。2026-12-05 10:50、監督が利用者へ照会して得た回答）: (B)。(A) の REQ 3 行へのただし書きと workflow-skill-model Design の新規節に加えて、DEC-076 を部分置換する後継 Decision を作る。後継 Decision は Q4 と同じ 1 件とする。これに伴い AG-007 と AG-010 の「新規 Decision は作らない」を改め、TS-011 の許可領域に後継 Decision の新規作成を加え、後継 Decision の artifact_action（ACT-DEC-001）を新設した。
  - id: CR-002
    conflict: |
      REQ-041-003 はオーケストレータが工程間の順序制御のみを所有し、RU 生成ロジックを保持しないと定める。一方、AG-001 は agentdev-workflow-backlog-review を agentdev-workflow-backlog-auto へ統合する。
    resolution: |
      backlog-review を agentdev-workflow-backlog-auto の内部工程として references/ 配下に配置し、orchestration stage は backlog-review 工程を名レベルで委譲する。REQ-041-003・REQ-041-016 にこの配置を追記する。
  - id: CR-003
    conflict: |
      agentdev-workflow-inspect-promote を agentdev-workflow-inspect-docs へ統合すると、昇格3系統の並列実行（REQ-041-005・REQ-041-017）と部分停止時の独立系統の継続（REQ-041-009）を維持したまま処分をどこで実行するかが定まらない。stage 1 の inspect-docs で処分まで完結させれば構造は単純になるが、並列性と故障隔離が変わる。
    resolution: |
      inspect-docs に診断工程と処分工程の 2 つの内部工程を持たせ、backlog-auto は stage 1 で診断工程を、stage 2 の inspect 系統で処分工程を再開委譲する。工程順序と並列構成は変わらない。Q2: この配置（昇格3系統の維持と処分工程への再開委譲）と昇格2系統化（stage 1 の inspect-docs で診断と処分を完結させる）のどちらにするか。
      A（判断の出所: 利用者。2026-12-05 10:50、監督が利用者へ照会して得た回答）: (A)。昇格3系統を維持し、stage 2 の inspect 系統を inspect-docs の処分工程への再開委譲とする。本文の構成は変更しない。
  - id: CR-004
    conflict: |
      DEC-011 と DEC-020 は、廃止する Workflow Skill と Capability Skill を現行の適用対象として列挙する。DEC-076 決定5 は backlog-review と inspect-promote を、単独起動防止の soft guard を維持する Workflow Skill として列挙する。accepted な Decision の意味変更は直接更新できず、後継の Decision が必要になる。
    resolution: |
      DEC-076 は「Inventory による裏付け」節で、Capability Skill 横断抽出候補と機械分類表の現行の一覧は workflow-skill-model Design が所有し、Decision は原則のみを所有すると定める。現行の一覧は Design と REQ を更新して整合させる（この Design 委譲の対象は決定5 の列挙に含まれない）。決定5 が列挙する backlog-review と inspect-promote は統合後に単独で起動できる単位を持たない内部工程となるため、soft guard 節に guard の目的が構造的に成立する根拠を記載する。DEC-006 の部分置換記録（検出系処理の現行の正を各 Workflow Skill の soft guard に求める）は後継 Decision がその所在を明確化し、DEC-006 自体は置き換えない。
      Q4: DEC-076 決定5 が soft guard 維持の Workflow Skill として列挙する backlog-review と inspect-promote が統合後に内部工程となることへの対応を (A) Decision を更新せず soft guard 節に構造的根拠を記載する、(B) 決定5 の列挙を部分置換する後継 Decision を作る、のどちらにするか。
      A（判断の出所: 利用者。2026-12-05 10:50、監督が利用者へ照会して得た回答）: (B)。Q1 と同じ後継 Decision 1 件で決定5 も合わせて部分置換する。後継 Decision は新規に 1 件だけ作る。これに伴い ACT-DESIGN-006 の soft guard 節は、DEC-076 決定5 との相違を説明する記述から、後継 Decision が 8 件の列挙の原則を所有し Design が現行の一覧を所有する記述に変えた。DEC-011 と DEC-020 は更新しない（Q5）。
  - id: CR-005
    conflict: |
      受け入れ条件は docs/ に廃止 15 スキルへの未解決参照を残さないことを求めるが、完了済みの作業単位の行 REQ-123-004・REQ-123-006 と REQ-123 適用範囲は agentdev-inspect-skills の名前と Design のパスを残す。
    resolution: |
      行が要求する実質（廃止コマンド由来の残存資産の判定と報告）を変えず、検索手段のスキル名とパスを skill 構造診断を指す中性表現へ置き換え、削除・整合更新の対象が残存資産の Design と関連項目であることを明確にする。Q3: 上記の置き換えを行うか、行を変更せず受け入れ条件 2 の明示的な例外として扱うか。
      A（判断の出所: 利用者。2026-12-05 10:50、監督が利用者へ照会して得た回答）: 置き換える。3 箇所を中性表現にする。行が要求する実質は変えない。
  - id: CR-006
    conflict: |
      REQ-039、REQ-041、REQ-114 等、多くの REQ 行と Design は backlog-review、inspect-promote、inspect-skills、learning-capture の名前で内部 workflow を参照する。これらの名前を統合先スキル名へ一括に置き換えると、内部 workflow とスキル単位の区別が失われ、統合と参照整合の範囲を超えて本文の書き換えが発生する。
    resolution: |
      内部 workflow 名は統合先スキルが所有する内部 workflow の呼称として存続させ、スキル単位を指す参照だけを張り替える（AG-003）。
  - id: CR-007
    conflict: |
      受け入れ条件 2 は docs/ への廃止スキルの未解決参照 0 件を求めるが、docs/reports/（監査履歴の履歴領域、13 ファイル）と accepted な Decision（docs/decisions/。該当は DEC-020 の 1 行で Design 名への言及）に廃止スキル名が残る。RU は docs/ 全域を挙げている。
    resolution: |
      Q5: 未解決参照の検出対象から docs/reports/ と accepted Decision を除外し、Design 名への言及と移設後の実在パスを解決済みと解釈するか、除外を設けず歴史領域の言及を張り替え DEC-020 を部分置換する後継 Decision を作るか。
      A（判断の出所: 利用者。2026-12-05 10:50、監督が利用者へ照会して得た回答）: 除外する。docs/reports/ と accepted Decision を検出対象外とする。本文の解釈を確定内容とし、TS-003 は対象外とした件数を報告に記載する。

# operation_units
operation_units:
  - ou_id: OU-001
    source_ru: RU-0341
    target_req: REQ-002
    target_design: docs/designs/workflows/workflow-skill-model.md
    operation: update
    scale: large
    depends_on: []
    recommended_order: 1
    issue_policy: single
    result: {}

# test_strategy
test_strategy:
  - id: TS-001
    target_item: AG-001
    verification: |
      src/common/skills/ 配下のスキルディレクトリを列挙して件数を数え、AG-001 の対応表と突合する。各グループで scripts/ を持つスキルの件数を確認する。廃止 15 スキルのディレクトリと、エイリアススキル・移行シムに相当するファイルの有無を確認する。
    pass_criteria: |
      スキル数が 36 であり、8 グループの吸収関係が対応表と一致し、各グループで scripts/ を持つスキルが 1 以下であること。廃止ディレクトリ、エイリアススキル、移行シムが存在しないこと。公開コマンド 9 件に対応する agentdev-workflow-* 9 スキルと、分離を維持するスキル群のディレクトリが残存すること。
    on_failure: |
      fix-and-reverify。統合を修正して再検証する。
  - id: TS-002
    target_item: AG-002
    verification: |
      残存する全 36 の SKILL.md の frontmatter を厳密な YAML パーサーで解析し、description の文字列長（JavaScript の文字列長。Phase 2a 完了時点の 5,457 文字と同じ測定方法）を合計する。廃止 15 スキルの references/ と tests/ の全ファイルについて、AG-001 の対応表の統合先の references/ と tests/ に同名ファイルが存在することを突合する。統合先に同名ファイルが既に存在する場合は RU の「重複を整理して統合する」に従って内容を統合し、その対応を報告する。統合先 8 スキルの SKILL.md を読み、吸収スキルの必須契約が統合先の SKILL.md または references/ のどの節とファイルに置かれたかを対応づけられることを確認する。src/ 配下の変更差分を検索し、REQ-ID と docs/ 参照の追加を確認する。
    pass_criteria: |
      全 36 ファイルの frontmatter が厳密な YAML 解析を通過し、description の合計が 4,200 文字以下であること（統合先 8 スキルの合計は 1,215 文字以下になる。現在の統合先 8 スキルは 899 文字、廃止 15 スキルは 1,573 文字である）。統合先 8 スキルの description が統合後の責務を表す 1〜2 文であること。吸収元の references/ と tests/ の全ファイルが統合先に存在するか同名ファイルとの統合として対応づけられ、吸収スキルの必須契約の行き先が SKILL.md と references/ のどの節とファイルであるかを対応づけられること（大規模なリライトが生じていないこと）。src/ の変更差分に REQ-ID や docs/ 参照を新たに追加していないこと。
    on_failure: |
      fix-and-reverify。SKILL.md と references/ を修正して再検証する。
  - id: TS-003
    target_item: AG-003
    verification: |
      AG-001 の廃止 15 スキルのスキル名を、src/、.opencode/、docs/（docs/reports/ と docs/decisions/ を除く）、traceability/、skill-projection-manifest.yaml、workflow_trigger.ts、.agentdev/README.md、README-INSTALL.md のファイル本文から検索する。旧ディレクトリと旧 Design のパスは正規表現で機械判定し、スキル名の直後に Design を伴う言及を Design 名への言及として扱ったうえで、残るヒットを個別に読み、未解決参照（AG-003 の定義）と Design 名への言及を区別する。.opencode/ と .agents/skills/ の投影は junction のため、main への反映と self-sync apply の後に測る。旧 Design のパスを docs/ と traceability/ から検索する。backlog-review、inspect-promote、inspect-skills、learning-capture の名前が内部 workflow の呼称として残存していることを REQ-039・REQ-041 で確認する。
    pass_criteria: |
      スキル単位を指す未解決参照（起動や委譲先としてのスキル名、スキルのディレクトリとファイルの旧パス、Design の旧パス）が 0 件であること。残る言及が Design 名への言及か移設後の実在パスのいずれかであること。旧 Design のパスへの参照が 0 件であること。docs/reports/ と accepted な Decision は検出対象外であり、対象外とした件数を報告に記載すること。REQ-123 の 3 箇所が中性表現に置き換えられていること。内部 workflow 名が内部 workflow の呼称として残存していること。
    on_failure: |
      fix-and-reverify。参照を張り替えて再検証する。
  - id: TS-004
    target_item: AG-004
    verification: |
      更新後の REQ-002-003・REQ-002-018・REQ-027-001 と workflow-skill-model Design の「Workflow Skill の公開知識節」節、責務境界節、Capability Skill の判定基準節、依存方向節、soft guard 節を読む。capture の境界、case-run の委譲契約、REQ 構造診断を参照する Workflow Skill（case-open、case-close、case-auto、case-run、req-define）と、統合先 Workflow Skill の公開知識節を参照する Capability Skill（agentdev-workflow-lifecycle、agentdev-quality-gates）が、提供側の references/ 内部パス、見出し、Step 名に依存していないことを検索で確認する。guard を維持する 3 Workflow Skill（learning-promote、intake-promote、inspect-docs）の USE FOR と DO NOT USE FOR を読む。
    pass_criteria: |
      例外が REQ-002-003・REQ-002-018・REQ-027-001 と Design に記載され、3 行と判定基準節と責務境界節の記述が相互に矛盾しないこと。Design が公開知識節と内部工程の宣言方法を定めていること。参照元が提供側のスキル名レベルで参照していること。依存方向節に Capability Skill から Workflow Skill の公開知識節への参照と、往復参照の循環集計からの除外が記載されていること（循環を検査する checker はなく、TS-004 は循環を機械検査しない）。guard を維持する 3 Workflow Skill の USE FOR に会話経由の入口が宣言され、DO NOT USE FOR のトリガー項が workflow 本体の起動を工程名で限定していること。
    on_failure: |
      fix-and-reverify。REQ 行、Design、参照元を修正して再検証する。
  - id: TS-005
    target_item: AG-005
    verification: |
      agentdev-workflow-inspect-docs と agentdev-workflow-backlog-auto の SKILL.md を読み、診断工程と処分工程の宣言、backlog-review 工程の配置を確認する。更新後の backlog-auto の Workflow Skill Design（提供する判断、操作、orchestration stage 構成、fan-in 判定、resume 契約、委譲）、command Design、inspect-docs の Design と処分工程の Design（docs/designs/commands/inspect-promote.md）を読む。backlog-auto の工程順序と fan-in 判定を検証する既存の試験を実行する。
    pass_criteria: |
      診断工程に読み取りと診断結果の出力への限定、順序ラベルである旨、先頭から再実行できる冪等性の根拠が宣言されていること。処分工程に resume point があること。stage 1 が診断工程を実行し、stage 2 の inspect 系統が処分工程の再開委譲として記載されていること。orchestration stage に backlog-review の内部ロジックがなく、backlog-review 工程が名レベルで委譲されていること。工程順序（inspect-docs → 昇格3系統 → backlog-review）が変わらず、試験が合格すること。skill 構造診断の入口（会話経由と docs-check からの route）が維持されていること。
    on_failure: |
      fix-and-reverify。工程構成を修正して再検証する。
  - id: TS-006
    target_item: AG-006
    verification: |
      workflow-skill-model Design の型分類節と soft guard 節を読み、skills_structure.test.ts の soft guard 対象の名簿と突合する。guard 維持対象の全 Workflow Skill の description を読んで確認する。機械検査（lint_skills.ts と skills_structure.test.ts）は DO NOT USE FOR の部分文字列「単独起動」の有無だけを見るため、トリガー項が workflow 本体の起動を工程名で限定し、USE FOR に会話経由の入口が残っていることは読み取りで確認する。
    pass_criteria: |
      標準型の対象に inspect-docs があり、inspect-promote と backlog-review がないこと。read-only-diagnostic 型の対象が空で、型の定義と節構成が残っていること。guard 維持対象が 8 件であり、試験の名簿と一致し、8 件すべてに単独起動防止のトリガー項があること。guard を維持する 3 Workflow Skill（learning-promote、intake-promote、inspect-docs）の USE FOR に会話経由の入口が宣言されていること。agentdev-workflow-* プレフィックスを持つ Capability Skill 的スキルが 2 件であること。
    on_failure: |
      fix-and-reverify。Design、description、試験を修正して再検証する。
  - id: TS-007
    target_item: AG-007
    verification: |
      移設後の各 Design を、git 履歴上の移設元の内容と差分比較する。旧 Design のパスを docs/ と traceability/ から検索する。docs/designs/INDEX.md の親 Design 行、ADF-COVERS 宣言、トレーサビリティ側車が移設先を指すことを確認する。docs/designs/commands/ 配下の backlog-review と inspect-promote の Design が現位置に残ることを確認する。
    pass_criteria: |
      移設先のファイル（references/ を持つ移設元を含む）が AG-007 の規則どおりの配置で存在すること。差分がスキル名の張替え、単位境界文の修正、移設先の階層で解決するための相対リンクの修正に限定されていること。backlog-review と inspect-promote の Design が docs/designs/commands/ に残り、スキル単位を指す参照が張り替えられていること。旧 Design のパスへの参照が 0 件であること。INDEX.md の親 Design 行の責務欄が references/ を言及し、ADF-COVERS と側車が移設先のファイルを指すこと。
    on_failure: |
      fix-and-reverify。移設と参照を修正して再検証する。
  - id: TS-008
    target_item: AG-008
    verification: |
      src/ 配下の .ts ファイルを検索し、bun test ./src/common/skills/repo-agentdev-integrity/scripts/ と、QG-4 正規形（agentdev-quality-gates Design「full integrity suite 合格基準（QG-4）における bun test 実行形態契約」）によるフル suite を実行する。移設した試験が読む参照先と、統合先の側車の検証対応を確認する。.agentdev/extensions/skills/ の内容を確認する。
    pass_criteria: |
      CAPABILITY_WORKFLOW_PREFIX_SKILLS から agentdev-workflow-orchestration と agentdev-workflow-routing が除去されていること。廃止 15 スキルを参照する .ts ファイルが 0 件であり、派生名 (agentdev-workflow-${base}) を組み立てる INTERNAL_LIFECYCLE_COMMANDS に inspect-promote と backlog-review が含まれないこと。repo-agentdev-integrity の試験とフル suite がすべて合格すること。移設した試験が移設先の references/ を読み、廃止スキルの側車 4 件（agentdev-case-run-execution-adapter、agentdev-backlog-integration、agentdev-learning-pipeline、agentdev-issue-tracking）の検証対応 13 行（REQ-003-030、REQ-038-007、REQ-039-007、REQ-100-001・002・003・006、REQ-117-009、REQ-118-001・002・004、REQ-125-003・012）が統合先の側車に残っていること。廃止スキルに対応する拡張ファイルが存在しないこと。
    on_failure: |
      fix-and-reverify。コードと試験を修正して再検証する。
  - id: TS-009
    target_item: AG-009
    verification: |
      worktree では scripts/git-hooks/pre-push と同等の 3 検査（check_autogen_freshness.ts、repo-agentdev-integrity 全量整合性検査、bun test ./src/common/skills/repo-agentdev-integrity/scripts/）を実行し、skill-projection-manifest.yaml と .opencode/skills/ の投影を突合する（manifest の対象は repo-* を除く 35 件であり、IR-068 の比較規則に従う）。src/common/skills/ のスキル数が 36 であることを確認する。.agents/skills/ は junction のため main で junction を列挙して確かめる。ローカル投影への junction を持つ main で scripts/self-sync.ps1 の apply を実行した後に -Mode check を実行する。.agentdev/README.md、コマンド正規参照表、docs/guides/ を読む。
    pass_criteria: |
      3 検査がすべてエラー 0 で通過すること。投影と skill-projection-manifest.yaml に廃止スキルがなく、両者が一致し（35 件）、src/common/skills/ が 36 スキルであること。main で apply 後の self-sync -Mode check が差分なし（No divergence detected）であること（廃止 15 スキルの orphaned junction が除去されていること）。.agentdev/README.md の状態表とディレクトリ構成、コマンド正規参照表、docs/guides/ の内部 workflow と Workflow Skill の対応が統合後の構成と一致すること。INDEX.md と AUTOGEN インデックスが最新であること。
    on_failure: |
      fix-and-reverify。投影、文書、索引を修正して再検証する。
  - id: TS-010
    target_item: AG-010
    verification: |
      更新後の REQ-002、REQ-027、REQ-036、REQ-041、REQ-123 を読む。workflow-skill-model の判定基準節と agentdev-workflow-backlog-auto の Skill Design の更新節を読む。新規に作成された後継 Decision の relations と本文を読む。docs の整合性検査（全量）と traceability の check を実行する。
    pass_criteria: |
      各更新行が保存され、AG-004 の例外が REQ-002-003・REQ-002-018・REQ-027-001 に、AG-005 の配置が REQ-041-003・REQ-041-016・REQ-036-002 と REQ-036 の目的節に記載されていること。意味変更のある REQ 行（REQ-002-003・018、REQ-027-001・003、REQ-036-002・006・011・029、REQ-041-003・016）の design 対応が欠落していないこと（REQ-002 の 2 行と REQ-027 の 2 行は workflow-skill-model Design、REQ-041 の 2 行は backlog-auto の Skill Design、REQ-036-002 は inspect-docs の command Design が対応する）。整合性検査がエラー 0 であること。REQ-123 の 3 箇所が中性表現に置き換えられ、REQ-123 に廃止スキル名が残っていないこと。新規の REQ が作成されておらず、Decision は DEC-076 の決定2・3・5 を部分置換する後継 Decision 1 件だけが新規に作成され（初期 status は proposed）、relations が DEC-076 の部分置換を宣言していること。
    on_failure: |
      fix-and-reverify。REQ 行と Design を修正して再検証する。
  - id: TS-011
    target_item: AG-011
    verification: |
      変更差分のファイル一覧を確認する。許可される変更領域は、src/common/skills/ の廃止 15 スキルと統合先 8 スキル、参照を含む src/ 配下と .opencode/ の各種ファイル（textlint-guard は参照の張替えに必要な試験の修正に限る）、docs/（docs/reports/ と docs/decisions/ を除く。後継 Decision の新規作成 1 件と AUTOGEN インデックス docs/decisions/INDEX.md の再生成を含む）、traceability/、.agentdev/README.md、README-INSTALL.md、本 Definition で更新した REQ と Design と新規作成した後継 Decision である。公開コマンド 9 件に対応する agentdev-workflow-* 9 スキル、分離を維持するスキル群、case-open / case-ready / case-revise / case-close の本文については、変更が参照の張替え（廃止スキルのパスと名前を統合先へ置き換える差分）に限定されるかを確認する。
    pass_criteria: |
      許可される変更領域に変更が収まっていること。agentdev-textlint-guard、公開コマンド 9 件に対応する agentdev-workflow-* 9 スキル、分離を維持するスキル群、case-open / case-ready / case-revise / case-close の本文に、参照の張替えと統合に必要な範囲を超える変更がないこと。
    on_failure: |
      fix-and-reverify。範囲を超える変更を戻して再検証する。

# realization_actions: 実現面の変更方針
realization_actions:
  - id: RA-001
    concern: 15 スキルの廃止と 8 スキルへの統合
    responsibility: src/common/skills/ 配下の Workflow Skill と Capability Skill（スキルモデルは workflow-skill-model Design が正規所有）
    ownership_hints:
      - 廃止: src/common/skills/agentdev-case-run-execution-adapter、agentdev-workflow-orchestration、agentdev-learning-capture、agentdev-learning-pipeline、agentdev-intake-pipeline、agentdev-workflow-backlog-review、agentdev-backlog-integration、agentdev-workflow-inspect-promote、agentdev-doc-diagnostics、agentdev-req-structure-diagnostics、agentdev-inspect-skills、agentdev-req-analysis、agentdev-workflow-routing、agentdev-issue-tracking、agentdev-host-github-guidance
      - 統合先: src/common/skills/agentdev-workflow-case-run、agentdev-workflow-learning-promote、agentdev-workflow-intake-promote、agentdev-workflow-backlog-auto、agentdev-workflow-inspect-docs、agentdev-workflow-req-define、agentdev-workflow-lifecycle、agentdev-issue-management
      - 後継 Decision: docs/decisions/ に新規 1 件（DEC-076 の決定2・3・5 を部分置換。採番と保存は Definition 保存内部責務。AUTOGEN インデックス docs/decisions/INDEX.md の再生成を含む）
    intent: |
      AG-001 の対応で吸収スキルの必須契約と references/ を統合先へ移し、統合先の description を更新する。内部工程と公開知識節は AG-004 の境界で配置し、他の Workflow Skill の references/ 内部への相対リンクを名レベル参照へ置き換える。廃止ディレクトリ、エイリアス、移行シムを残さない。Workflow Skill が公開知識節と内部工程を併せ持つ例外と soft guard 対象の 8 件は、DEC-076 を部分置換する後継 Decision に記録する。
    verification_refs: ["TS-001", "TS-002", "TS-003", "TS-010"]
    source_items: ["AG-001", "AG-002", "AG-003", "AG-004"]
  - id: RA-002
    concern: backlog-auto と inspect-docs の工程構成
    responsibility: agentdev-workflow-backlog-auto と agentdev-workflow-inspect-docs の Workflow Skill、各 command Design
    ownership_hints:
      - src/common/skills/agentdev-workflow-inspect-docs/SKILL.md（診断工程と処分工程の宣言）
      - src/common/skills/agentdev-workflow-backlog-auto/SKILL.md と references/（orchestration stage 構成、backlog-review 工程の配置）
      - src/common/commands/agentdev/backlog-auto.md
      - docs/designs/skills/agentdev-workflow-backlog-auto.md（提供する判断、操作、fan-in 判定、resume 契約、委譲）
      - docs/designs/commands/backlog-auto.md、docs/designs/commands/inspect-docs.md、docs/designs/commands/inspect-promote.md
    intent: |
      AG-005 のとおり診断工程と処分工程を宣言し、stage 2 の inspect 系統を処分工程の再開委譲に、stage 3 を backlog-auto の内部工程の委譲にする。工程順序と fan-in 判定は変えない。
    verification_refs: ["TS-005"]
    source_items: ["AG-005"]
  - id: RA-003
    concern: Design の移設と docs 全体の参照張替え
    responsibility: docs/designs/（Design 一覧と ADF-COVERS を含む）と traceability/*.yaml（agentdev-traceability が側車の操作を所有）
    ownership_hints:
      - 移設元: docs/designs/skills/agentdev-case-run-execution-adapter.md、agentdev-workflow-orchestration.md、agentdev-learning-capture.md、agentdev-learning-pipeline.md、agentdev-intake-pipeline.md、agentdev-backlog-integration.md、agentdev-doc-diagnostics.md（references/perspective-registry.md を含む）、agentdev-req-structure-diagnostics.md、agentdev-inspect-skills.md、agentdev-req-analysis.md、agentdev-workflow-routing.md、agentdev-issue-tracking.md
      - 移設先: docs/designs/commands/{case-run,learning-promote,intake-promote,inspect-docs,req-define}/references/ と docs/designs/skills/{agentdev-workflow-backlog-auto,agentdev-workflow-lifecycle,agentdev-issue-management}/references/
      - 現位置に残す内部 workflow の Design: docs/designs/commands/backlog-review.md、docs/designs/commands/inspect-promote.md
      - docs/designs/INDEX.md（親 Design 行の責務欄）、docs/designs/integrity/integrity-contracts.md、docs/designs/responsibilities/artifact-quality-control-routing.md、docs/designs/foundations/system.md、docs/designs/workflows/capture-boundaries.md 等、廃止スキルを参照する Design。docs/designs/skills/agentdev-issue-management.md と agentdev-workflow-lifecycle.md は、廃止スキルを別単位として述べる境界文と See Also のリンクの修正を含む
    intent: |
      AG-007 の規則で Design を移設し、AG-003 の規則でスキル単位の参照を張り替える。Design の移設と旧 Design の除外、参照の張替え、INDEX.md、ADF-COVERS、側車の追随を単一の変更で行う。Design 本文の大規模な書き換えはしない。
    verification_refs: ["TS-003", "TS-007"]
    source_items: ["AG-003", "AG-007"]
  - id: RA-004
    concern: コードと試験の参照張替え
    responsibility: src/common/skills/repo-agentdev-integrity/（workflow_trigger.ts、skill-projection-manifest.yaml、試験群）
    ownership_hints:
      - src/common/skills/repo-agentdev-integrity/lib/workflow_trigger.ts
      - src/common/skills/repo-agentdev-integrity/scripts/tests/workflow_trigger.test.ts、skills_structure.test.ts、traceability_workflow.test.ts、issue_tracking_list.test.ts
      - src/common/skills/repo-agentdev-integrity/lib/extensions-integrity.ts（INTERNAL_LIFECYCLE_COMMANDS。派生名 agentdev-workflow-${base} の参照元）
      - src/codex/github/agentdev-gh-adapter.ts、src/antigravity/github/agentdev-gh-adapter.ts、src/codex/README.md、src/antigravity/README.md、src/common/tools/agentdev-gh/README.md、src/common/tools/agentdev-gh/local/case-schema/case-file.md と rules/ 配下
      - 移設する試験: src/common/skills/agentdev-case-run-execution-adapter/tests/startup-cadence-pins.test.ts（agentdev-workflow-case-run/tests/ へ）、src/common/skills/agentdev-backlog-integration/tests/ru-numbering-history.test.ts（agentdev-workflow-backlog-auto/tests/ へ）
      - 廃止パスを読む統合先と周辺の試験: src/common/skills/agentdev-workflow-case-run/scripts/tests/process-conformance.test.ts、record-comments.test.ts、split-routing-pins.test.ts、src/common/skills/agentdev-project-extensions/scripts/tests/extension_state.test.ts、src/opencode/plugins/agentdev-textlint-guard/tests/gate.test.ts
      - 検証対応を引き継ぐ側車（検証対応 13 行）: traceability/agentdev-case-run-execution-adapter.yaml（REQ-003-030、REQ-118-001・002・004、REQ-125-003・012）、traceability/agentdev-backlog-integration.yaml（REQ-039-007、REQ-117-009）、traceability/agentdev-learning-pipeline.yaml（REQ-038-007）、traceability/agentdev-issue-tracking.yaml（REQ-100-001・002・003・006）
      - 本文 pin の読込先: traceability_workflow.test.ts は backlog-review の SKILL.md と references/ を連結して REQ-021-021 の本文を pin している。統合先の agentdev-workflow-backlog-auto は連結対象外のため、パスだけを替えると pin が失敗する。読込先を統合先の SKILL.md と references/ の連結へ替え、pin された文言が連結範囲内で読めることを保つ
    intent: |
      AG-008 のとおり参照を張り替え、soft guard 対象の名簿を 8 件に同期する。廃止スキル配下の試験は読み先を移設先に合わせて統合先へ移し、側車の検証対応は統合先の側車へ引き継ぐ。
    verification_refs: ["TS-008"]
    source_items: ["AG-008", "AG-009"]
  - id: RA-005
    concern: 配布・投影・文書の同期
    responsibility: スキル投影（skill-projection-manifest.yaml と .opencode/skills/）、.agentdev/README.md、コマンド正規参照表、guides
    ownership_hints:
      - src/common/skills/repo-agentdev-integrity/data/skill-projection-manifest.yaml と .opencode/skills/（.opencode/skills/repo-agentdev-integrity/ は self-sync 管理外の copy 投影であり、src から再コピーする）
      - .agentdev/README.md（状態表とディレクトリ構成）
      - src/common/commands/agentdev/README.md（コマンド正規参照表）
      - README-INSTALL.md、.opencode/commands/repo/docs-check.md（src 側に原本を持たないコマンド）
      - docs/guides/ の 7 ファイル（artifacts-and-state、command-selection、glossary、intake-learning-backlog-flow、multi-host-operations、req-case-flow、troubleshooting）
      - 廃止スキルの側車（統合先スキルの側車への統合。検証対応の引き継ぎは RA-004）
      - docs/designs/INDEX.md と AUTOGEN インデックス
    intent: |
      AG-009 のとおり投影、状態表、正規参照表、guides を統合後の構成へ更新する。内部 workflow 名は存続させ、Workflow Skill との対応だけを更新する。copy 投影は self-sync で同期されないため src から再コピーする。
    verification_refs: ["TS-003", "TS-009"]
    source_items: ["AG-009"]

# review_dispositions: 採否判断（RU の入力内容は AG-001〜AG-011 に反映済み）
review_dispositions: []

# assembly_evidence: 局所修正・追記の組立検査証拠
assembly_evidence:
  - target_file: "docs/requirements/REQ-002.md"
    target_content_sha256: "91786a2393719829a3457e409a1147ac30d259d09395f45f1b496d287e75a619"
    check_scope:
      heading: "## 要件"
      start_line: 16
      end_line: 61
    execution_conditions:
      operation: "replace"
      old_text_sha256: "a05835326f3e18847066b53454d42aacbc6fe0c1896d5d801206b68f8d850683"
      new_text_sha256: "e4b6fde7a30e2ba2e23eeaf2c3823c89b9017b9f5d78ec879422724807cee0ae"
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
    executed_at: "2026-12-04T22:18:20.026Z"
  - target_file: "docs/requirements/REQ-005.md"
    target_content_sha256: "ef0701665bcde825b281aa160737e19a1a905628f39e1d963553224e506858a7"
    check_scope:
      heading: "## 要件"
      start_line: 13
      end_line: 47
    execution_conditions:
      operation: "replace"
      old_text_sha256: "83b46b2c84789c0f643595077c76cf8e0dcbfe2d92102df112df6b521beb0b4a"
      new_text_sha256: "c5c45250bd115cb7c0eaa3cd889c6dc3ad3d81f2c717255f8489a61f99aead61"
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
    executed_at: "2026-12-04T22:10:49.047Z"
  - target_file: "docs/requirements/REQ-006.md"
    target_content_sha256: "1fb871333b67a89ec035bc77f85a84c138c5ae8396c55003dd3066d521abca6f"
    check_scope:
      heading: "## 要件"
      start_line: 21
      end_line: 34
    execution_conditions:
      operation: "replace"
      old_text_sha256: "9553c0ffba8f93c3c756be4c26eb2bdb48898f46f72c67f89ac60207cb2b1038"
      new_text_sha256: "f1555b8bbfc0c81f909a5336bb12a0c134e932a93f0383c17517605fa3dca2b5"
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
    executed_at: "2026-12-04T22:10:49.231Z"
  - target_file: "docs/requirements/REQ-006.md"
    target_content_sha256: "1fb871333b67a89ec035bc77f85a84c138c5ae8396c55003dd3066d521abca6f"
    check_scope:
      heading: "## 適用範囲"
      start_line: 35
      end_line: 52
    execution_conditions:
      operation: "replace"
      old_text_sha256: "57274bdda09165bc1d859a384950242840401c39d13a26ea9648d5a163a379ff"
      new_text_sha256: "ffa2098568f80384756a1a0b9861326a78b101b3f05a43b7273a3917787c10a6"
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
    executed_at: "2026-12-04T22:10:49.521Z"
  - target_file: "docs/requirements/REQ-009.md"
    target_content_sha256: "202f0813cc72ff94d39715e45652913512e03b79a42d8b32b920f6b930de7777"
    check_scope:
      heading: "## 要件"
      start_line: 18
      end_line: 76
    execution_conditions:
      operation: "replace"
      old_text_sha256: "15ef310653c1b5e4790b0660a70b24019c0af1e6e0e06d6bdc5de9c0585c13a8"
      new_text_sha256: "56ba08d2fcc5521adaf165697c16c6fb6f5296feb8a54f84a1095303274e3cc9"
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
    executed_at: "2026-12-04T22:10:49.822Z"
  - target_file: "docs/requirements/REQ-009.md"
    target_content_sha256: "202f0813cc72ff94d39715e45652913512e03b79a42d8b32b920f6b930de7777"
    check_scope:
      heading: "## 適用範囲"
      start_line: 77
      end_line: 89
    execution_conditions:
      operation: "replace"
      old_text_sha256: "a60e2f3759256f9132ecea1e9032afd3b43ed3c69c9cdc17b971d43011796d62"
      new_text_sha256: "dba5756c74081c14468ced4efd14e2d6a86f4245d04448e0a3ca91acf6f7aebe"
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
    executed_at: "2026-12-04T22:10:50.105Z"
  - target_file: "docs/requirements/REQ-015.md"
    target_content_sha256: "3bcb9e2451c3a44e7723f88cf2db621c91c1aae9d9470fc4e3f969d13f537ee5"
    check_scope:
      heading: "## 要件"
      start_line: 20
      end_line: 36
    execution_conditions:
      operation: "replace"
      old_text_sha256: "ada19c12c7e0a1bf064dd753d4b48aca279ff73a7362fcb52ac94f272c3fad50"
      new_text_sha256: "f23e1deb1701c6be73069a49af6ae9dbe6ffc22b3dfab068a10cd75aa33f3a08"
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
    executed_at: "2026-12-04T22:10:50.445Z"
  - target_file: "docs/requirements/REQ-015.md"
    target_content_sha256: "3bcb9e2451c3a44e7723f88cf2db621c91c1aae9d9470fc4e3f969d13f537ee5"
    check_scope:
      heading: "## 適用範囲"
      start_line: 37
      end_line: 49
    execution_conditions:
      operation: "replace"
      old_text_sha256: "7e94494005223bf22317f4afc97bfe9ff755d6f9248666451350128c5badce74"
      new_text_sha256: "e8fe6b814c5bbefad7be7a71f167c78e96436d6d7167bf42850db06fb5b5f84e"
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
    executed_at: "2026-12-04T22:10:50.708Z"
  - target_file: "docs/requirements/REQ-021.md"
    target_content_sha256: "22c0122c0eaca54cf1573fd35c1500958e258501af3dddb6f63c86c985ec7653"
    check_scope:
      heading: "## 要件"
      start_line: 16
      end_line: 42
    execution_conditions:
      operation: "replace"
      old_text_sha256: "3ba9f97df872f94176baf0f016af436faec024d4f982ed60333c7d22a5a219fe"
      new_text_sha256: "6055b7a6719a902087e1bed0a48a04c6d5a98981da4c03cc5b6564efd2da16f9"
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
    executed_at: "2026-12-04T22:18:20.271Z"
  - target_file: "docs/requirements/REQ-021.md"
    target_content_sha256: "22c0122c0eaca54cf1573fd35c1500958e258501af3dddb6f63c86c985ec7653"
    check_scope:
      heading: "## 適用範囲"
      start_line: 43
      end_line: 48
    execution_conditions:
      operation: "replace"
      old_text_sha256: "15cae43f437c53c7f2a5a26b8074ff3cd02fea31718a4a0e6dc767562b5c12a6"
      new_text_sha256: "c920c3d877a169c727f655b50ac66b3f96632d0c2696accdc6a5da0d9930af5b"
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
    executed_at: "2026-12-04T22:18:20.552Z"
  - target_file: "docs/requirements/REQ-027.md"
    target_content_sha256: "4d78c4dd3525861c39039b42523c223b7926034831434118eb6fdd2d2ad6554c"
    check_scope:
      heading: "## 要件"
      start_line: 19
      end_line: 26
    execution_conditions:
      operation: "replace"
      old_text_sha256: "6f16b1b87e934e23cc170496b6d10d2504f85e7b4cce712d0a16bd4fda0e18cf"
      new_text_sha256: "e773264a4d76599f805a62f7e70b32dd5a3fb52f571b6b3d7de5909f86cd7e96"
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
    executed_at: "2026-12-04T22:18:20.895Z"
  - target_file: "docs/requirements/REQ-036.md"
    target_content_sha256: "b641da8fe79f52bd419a9edca0999e52326189e1129c374424d12e52be0b5015"
    check_scope:
      heading: "## 要件"
      start_line: 16
      end_line: 53
    execution_conditions:
      operation: "replace"
      old_text_sha256: "430ae51daaa0ddd9a8c9a45ebee5d26544e054e36e148beea1c274aeaa28d61b"
      new_text_sha256: "0bd274b7fec8b82f9d9be0683e74f03ecf08f5e3fcc660e29e07c2a7317f984a"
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
      changed_lines_count: 23
      added: 23
      removed: 23
    executed_at: "2026-12-04T22:18:21.137Z"
  - target_file: "docs/requirements/REQ-041.md"
    target_content_sha256: "18292c210d630cc5cd935d69aaaf1d8d1dcb3061d6c12a8b1c6f9bb3912a57b3"
    check_scope:
      heading: "## 要件"
      start_line: 20
      end_line: 41
    execution_conditions:
      operation: "replace"
      old_text_sha256: "4631a103f3e69e5af209024dd01e0d6c7d0ebfebe0dd24ce8d110ea24ac24d96"
      new_text_sha256: "2f975d7001175da9cd8a78c278a9bebbd0766ba63fcd8f9bcc812bb2273082df"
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
      changed_lines_count: 14
      added: 14
      removed: 14
    executed_at: "2026-12-04T22:18:21.398Z"
  - target_file: "docs/requirements/REQ-095.md"
    target_content_sha256: "c8d51ea29857f15849e78d32967646f820fc3e6533f975ae91b4d77656072fbb"
    check_scope:
      heading: "## 要件"
      start_line: 16
      end_line: 24
    execution_conditions:
      operation: "replace"
      old_text_sha256: "ae109fac68489a7c4496a2df5daa1dd438ffc635efbd4f9dfe2982811a55237c"
      new_text_sha256: "4dddd66cbe8c6060115671191020768fb68c368a6cde44c936bcab41c6cb6f9c"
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
    executed_at: "2026-12-04T22:18:21.724Z"
  - target_file: "docs/requirements/REQ-101.md"
    target_content_sha256: "ab4c89e62438cbfdb4cdd3a3af3ac47927236d9dd2916b10b8e5f1ba84f39cf9"
    check_scope:
      heading: "### 対象外"
      start_line: 48
      end_line: 58
    execution_conditions:
      operation: "replace"
      old_text_sha256: "9ef20b46586b6ab9b4696b32b4239c177a0089e8646cebd2d4837f8c224756cd"
      new_text_sha256: "4dbff1c217dafd28aeba782d2ded5b95592a89c02ff079787495098342f246cb"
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
    executed_at: "2026-12-04T22:18:21.970Z"
  - target_file: "docs/requirements/REQ-123.md"
    target_content_sha256: "43f1b98cb59af19cf72dc70b2987021faa8143a8c4be7c4776783add03449d00"
    check_scope:
      heading: "## 要件"
      start_line: 14
      end_line: 24
    execution_conditions:
      operation: "replace"
      old_text_sha256: "efbb5f409fa6ab016ac53467e8b62ee0f41e8df546be9424245d08a9bc032ce2"
      new_text_sha256: "f8e18c30ecc8d66d75ed80a1f3b4262049988decc576d8c952b42841d181c90e"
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
      removed: 3
    executed_at: "2026-12-04T22:18:22.218Z"
  - target_file: "docs/requirements/REQ-123.md"
    target_content_sha256: "43f1b98cb59af19cf72dc70b2987021faa8143a8c4be7c4776783add03449d00"
    check_scope:
      heading: "## 適用範囲"
      start_line: 25
      end_line: 29
    execution_conditions:
      operation: "replace"
      old_text_sha256: "2642c518f3e97b096a33659f7a1dc42fa4a522df947713036b70355a5816e5d2"
      new_text_sha256: "936d2f6132eb84a78e612cb960b4f5551727710833f7ddcea1862aa522fcb3ed"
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
    executed_at: "2026-12-04T22:18:22.539Z"
  - target_file: "docs/requirements/REQ-002.md"
    target_content_sha256: "91786a2393719829a3457e409a1147ac30d259d09395f45f1b496d287e75a619"
    check_scope:
      heading: "## 要件"
      start_line: 16
      end_line: 61
    execution_conditions:
      operation: "replace"
      old_text_sha256: "bd4ebae07a4eb72143a4af2f75d08f021ef9b3e622deeaf53b2b6ae88f33c90b"
      new_text_sha256: "e289d469914134aab7b50ba4031eee0abe73d6b39756262040dc355a44f6b606"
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
    executed_at: "2026-12-05T00:03:23.274Z"
  - target_file: "docs/requirements/REQ-027.md"
    target_content_sha256: "4d78c4dd3525861c39039b42523c223b7926034831434118eb6fdd2d2ad6554c"
    check_scope:
      heading: "## 要件"
      start_line: 19
      end_line: 26
    execution_conditions:
      operation: "replace"
      old_text_sha256: "a5f44ae20e99bc107dac5b086ba7c66c8283a1d253c0d1019fd3b01e2cf822da"
      new_text_sha256: "40de0a4279f85c2c08518d0ed293a6c72b4c95c1bd9222e9fba36ca330a3f9df"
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
    executed_at: "2026-12-05T00:03:23.274Z"
  - target_file: "docs/requirements/REQ-036.md"
    target_content_sha256: "b641da8fe79f52bd419a9edca0999e52326189e1129c374424d12e52be0b5015"
    check_scope:
      heading: "## 要件"
      start_line: 16
      end_line: 53
    execution_conditions:
      operation: "replace"
      old_text_sha256: "c734a0234aecf4663969782ce2808600e5287b44376b22262dc4111de56180be"
      new_text_sha256: "6ab61952b3d5fa9e77b0b8e09ecc04ca9bfb0cd257fd4d3795c95e881d218c52"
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
    executed_at: "2026-12-05T01:10:00.000Z"
  - target_file: "docs/requirements/REQ-036.md"
    target_content_sha256: "b641da8fe79f52bd419a9edca0999e52326189e1129c374424d12e52be0b5015"
    check_scope:
      heading: "## 目的"
      start_line: 8
      end_line: 15
    execution_conditions:
      operation: "replace"
      old_text_sha256: "76e716f1075356332c6c1b602762bddcd460bc5cc78bad0989a7e95163738d06"
      new_text_sha256: "56c968a9ac1e4a909d50e6476adcb9477e27988fc97b43419d21008d3b835c17"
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
    executed_at: "2026-12-05T01:10:00.000Z"
  - target_file: "docs/designs/workflows/workflow-skill-model.md"
    target_content_sha256: "37156c530f4b313229cdccc35198cd8595edd1df20310b3179b3d5343212393b"
    check_scope:
      heading: "### Workflow 型分類と標準構成（STEP model 対象型と対象外型）"
      start_line: 46
      end_line: 66
    execution_conditions:
      operation: "replace"
      old_text_sha256: "45b3ac27c7b0c6bacf4163e889d6fa6f77f34bd3da06afe0a2ad8ebbf497802a"
      new_text_sha256: "a28fb88a5c0bb632084cddc5c41b4435f5d44259d2d612465c3ddf10c3f07ce0"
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
      changed_lines_count: 8
      added: 8
      removed: 8
    executed_at: "2026-12-04T22:28:46.014Z"
  - target_file: "docs/designs/workflows/workflow-skill-model.md"
    target_content_sha256: "37156c530f4b313229cdccc35198cd8595edd1df20310b3179b3d5343212393b"
    check_scope:
      heading: "## Capability Skill と Workflow Skill の責務境界（REQ-002-018）"
      start_line: 133
      end_line: 161
    execution_conditions:
      operation: "replace"
      old_text_sha256: "606cea4107df5218ee54937df8cadd40c79efc4615f29afd5464d483fd9fafb8"
      new_text_sha256: "e970629093571c4b29dbee2e3373c867acbf94cb6efa180c6fb75924e0a05a9a"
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
      changed_lines_count: 16
      added: 16
      removed: 2
    executed_at: "2026-12-04T22:44:59.904Z"
  - target_file: "docs/designs/workflows/workflow-skill-model.md"
    target_content_sha256: "37156c530f4b313229cdccc35198cd8595edd1df20310b3179b3d5343212393b"
    check_scope:
      heading: "### 共通 Capability 領域と既存 Capability Skill"
      start_line: 181
      end_line: 201
    execution_conditions:
      operation: "replace"
      old_text_sha256: "7ff6fff4707bc8d45e8cbe066f9b30901fa7f5e01f982599d317cee360b21c08"
      new_text_sha256: "23abf67b1e5f9eda227c41d5f4bfc379c66ec296e88994335e4f6b5a372ec4dc"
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
      changed_lines_count: 7
      added: 7
      removed: 3
    executed_at: "2026-12-04T22:30:09.611Z"
  - target_file: "docs/designs/workflows/workflow-skill-model.md"
    target_content_sha256: "37156c530f4b313229cdccc35198cd8595edd1df20310b3179b3d5343212393b"
    check_scope:
      heading: "### workflow-* プレフィックスを持つ Capability Skill 的スキル"
      start_line: 202
      end_line: 214
    execution_conditions:
      operation: "replace"
      old_text_sha256: "5725fbef21f840e41eaba31c881ede11383c26bbed1ad2abddbc03c72299327b"
      new_text_sha256: "22e21c46b50417beda4c532afc73389de0cfb3d882e3902af443cbeaedd23c35"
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
      added: 1
      removed: 3
    executed_at: "2026-12-04T22:30:09.893Z"
  - target_file: "docs/designs/workflows/workflow-skill-model.md"
    target_content_sha256: "37156c530f4b313229cdccc35198cd8595edd1df20310b3179b3d5343212393b"
    check_scope:
      heading: "## 依存方向"
      start_line: 215
      end_line: 221
    execution_conditions:
      operation: "replace"
      old_text_sha256: "7768122fe9304c5d2987055a25b9213567aa0fcdb28cd0f039d6ef0d639bd2b8"
      new_text_sha256: "6408a1665373887ed2c95cdd5837a7c4d086e1cf0ce8bb584ef22fc93c1d14d6"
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
      removed: 2
    executed_at: "2026-12-04T22:30:10.174Z"
  - target_file: "docs/designs/workflows/workflow-skill-model.md"
    target_content_sha256: "37156c530f4b313229cdccc35198cd8595edd1df20310b3179b3d5343212393b"
    check_scope:
      heading: "## soft guard の二層様式"
      start_line: 222
      end_line: 239
    execution_conditions:
      operation: "replace"
      old_text_sha256: "4cfa62332086af28cddc369c571de11644681ccec041ad81f39d45aa1342a747"
      new_text_sha256: "58711968b518e9a2cb243c06e8ed6163b38afbc04b7273e4d91dd4bcf421b0e2"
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
      changed_lines_count: 12
      added: 12
      removed: 11
    executed_at: "2026-12-04T22:30:10.433Z"
  - target_file: "docs/designs/skills/agentdev-workflow-backlog-auto.md"
    target_content_sha256: "d4b566a33730dd8861f819a37e6b63a067d634d89210ac96e259d741b6c630a2"
    check_scope:
      heading: "## 目的"
      start_line: 14
      end_line: 18
    execution_conditions:
      operation: "append"
      old_text_sha256: null
      new_text_sha256: "f9d8a7e040d1f10d7f7bc67b90c61adaa39eb2586f9bfd68430208a919043ee0"
      expected_old_count: null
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
        count: 2
        all_ok: true
      post:
        count: 2
        all_ok: true
    diff_compact:
      changed_lines_count: 2
      added: 2
      removed: 0
    executed_at: "2026-12-04T22:33:39.212Z"
  - target_file: "docs/designs/skills/agentdev-workflow-backlog-auto.md"
    target_content_sha256: "d4b566a33730dd8861f819a37e6b63a067d634d89210ac96e259d741b6c630a2"
    check_scope:
      heading: "## 適用対象"
      start_line: 19
      end_line: 23
    execution_conditions:
      operation: "replace"
      old_text_sha256: "7b9f38ea05f2464aa571bf39d46607b90755002d0265064c83f6099b72173c2f"
      new_text_sha256: "d2970c75e2d0f4b75f518e1062b43a594c8db7a75b7f2eca37ca764639331601"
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
    executed_at: "2026-12-04T22:33:39.474Z"
  - target_file: "docs/designs/skills/agentdev-workflow-backlog-auto.md"
    target_content_sha256: "d4b566a33730dd8861f819a37e6b63a067d634d89210ac96e259d741b6c630a2"
    check_scope:
      heading: "### orchestration stage 構成"
      start_line: 38
      end_line: 47
    execution_conditions:
      operation: "replace"
      old_text_sha256: "a47d80468c40b64e7ec261b8cbb38568770ee77b4ce08429a718481f5445a52a"
      new_text_sha256: "9a4a921384c229c81e094d1d21f54040aa29c2bb7c6759ce2bc1e4611f9db309"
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
      removed: 3
    executed_at: "2026-12-04T22:33:39.828Z"
  - target_file: "docs/designs/skills/agentdev-workflow-backlog-auto.md"
    target_content_sha256: "d4b566a33730dd8861f819a37e6b63a067d634d89210ac96e259d741b6c630a2"
    check_scope:
      heading: "## 対象外"
      start_line: 136
      end_line: 141
    execution_conditions:
      operation: "replace"
      old_text_sha256: "6f9bc944f8f6bdb680fd865d0379f410ce1b0fd36dbda18b7d1aa1dbfb2c012a"
      new_text_sha256: "956799fde32e070b1fafa69e23a36b57a480b52e9213c7fa3a04e3b62309c9db"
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
    executed_at: "2026-12-04T22:33:40.104Z"
  - target_file: "docs/designs/commands/backlog-auto.md"
    target_content_sha256: "49cf0d2b963f6d72b558a530b2e2455b64228b95a7283eaf51563a11d76b881c"
    check_scope:
      heading: "## 目的"
      start_line: 17
      end_line: 22
    execution_conditions:
      operation: "replace"
      old_text_sha256: "7494c0dd4fe0ab91b6c1bed471dfeea626c45956dbc5f8f776e89a38b04ddda9"
      new_text_sha256: "e8febf40f69a483abbec75110d5f8c7e46a08c42f1560ec64aabcd5da570027c"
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
    executed_at: "2026-12-04T22:33:40.345Z"
  - target_file: "docs/designs/commands/inspect-docs.md"
    target_content_sha256: "c10bee692c6ad3e2589c95af6f80b4ebf70fca572440b10d838dc0cb67910a9c"
    check_scope:
      heading: "## 目的"
      start_line: 17
      end_line: 22
    execution_conditions:
      operation: "replace"
      old_text_sha256: "7b5cef0e156d695fe792af18375b485f038a0842f311ca3978d6f637147bf7f5"
      new_text_sha256: "9d6c23a6dd402bb64f56e7c82e4bce538720470e81d21ad1dd1c5b84b8e40ccc"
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
    executed_at: "2026-12-04T22:33:40.610Z"
  - target_file: "docs/designs/commands/inspect-docs.md"
    target_content_sha256: "c10bee692c6ad3e2589c95af6f80b4ebf70fca572440b10d838dc0cb67910a9c"
    check_scope:
      heading: "## 承認・HITL 境界"
      start_line: 23
      end_line: 26
    execution_conditions:
      operation: "replace"
      old_text_sha256: "570cf2246f05ddef0c7d2e43faa37f08d6793b8960af726470abf69270e6d935"
      new_text_sha256: "fc8a7abe629e8e5bf12cb82188112aba17168a7abaf371c6d586e0837973ef59"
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
    executed_at: "2026-12-04T22:33:40.866Z"
  - target_file: "docs/designs/commands/inspect-docs.md"
    target_content_sha256: "c10bee692c6ad3e2589c95af6f80b4ebf70fca572440b10d838dc0cb67910a9c"
    check_scope:
      heading: "## 副作用"
      start_line: 36
      end_line: 45
    execution_conditions:
      operation: "replace"
      old_text_sha256: "d81d2576d26505c5a5d5032693017cd9e3bf798424f1b8820f44322b1487b7c6"
      new_text_sha256: "836dd080e2919bb7fc4598485159f784448ff16236e9118d8c92b1c2b7d9f848"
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
    executed_at: "2026-12-04T22:33:41.195Z"
  - target_file: "docs/designs/commands/inspect-docs.md"
    target_content_sha256: "c10bee692c6ad3e2589c95af6f80b4ebf70fca572440b10d838dc0cb67910a9c"
    check_scope:
      heading: "## 現在の動作"
      start_line: 46
      end_line: 71
    execution_conditions:
      operation: "replace"
      old_text_sha256: "8020fa844156f86604456f97da98aa6c118619778c9ec324a500c90172516b0f"
      new_text_sha256: "20b52c9f453ef8f90a7f6e17afeeb071375ae0596d134a9c27dd7bff68d14ee9"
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
      removed: 18
    executed_at: "2026-12-04T22:33:41.447Z"
  - target_file: "docs/designs/commands/inspect-docs.md"
    target_content_sha256: "c10bee692c6ad3e2589c95af6f80b4ebf70fca572440b10d838dc0cb67910a9c"
    check_scope:
      heading: "## 所有関係と委譲"
      start_line: 72
      end_line: 78
    execution_conditions:
      operation: "replace"
      old_text_sha256: "d02ae09291dbd6273d6f4c1936ea58828171df1ae576a8e574eb0caff53b6a26"
      new_text_sha256: "bcfcf1fc48a8ec9c170b34e8e39c5e5bd6fe3ce7b7bf5cbb0634ebc24dccb8ec"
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
    executed_at: "2026-12-04T22:33:41.720Z"
  - target_file: "docs/designs/workflows/workflow-skill-model.md"
    target_content_sha256: "37156c530f4b313229cdccc35198cd8595edd1df20310b3179b3d5343212393b"
    check_scope:
      heading: "### Capability Skill の判定基準"
      start_line: 86
      end_line: 98
    execution_conditions:
      operation: "replace"
      old_text_sha256: "563d010cfa455e72b684c6b23ac15c05d57ad6424aa68c7927fc75608ed323ae"
      new_text_sha256: "031639da0171da07dc426e83a745a64dd0c38a559ecf125a0f6f296315ab15e8"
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
    executed_at: "2026-12-05T00:03:23.274Z"
  - target_file: "docs/designs/skills/agentdev-workflow-backlog-auto.md"
    target_content_sha256: "d4b566a33730dd8861f819a37e6b63a067d634d89210ac96e259d741b6c630a2"
    check_scope:
      heading: "## 提供する判断、操作"
      start_line: 24
      end_line: 31
    execution_conditions:
      operation: "replace"
      old_text_sha256: "1a5b94b06a96429d6edcb7fd445aa3723a4fe9784fc40ea4e50ffec3ff6095dc"
      new_text_sha256: "4f84d2ede269c96b0d8e7a750222de826574697cec7809b1d7c66599da08dcd7"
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
    executed_at: "2026-12-05T00:03:23.274Z"
  - target_file: "docs/designs/skills/agentdev-workflow-backlog-auto.md"
    target_content_sha256: "d4b566a33730dd8861f819a37e6b63a067d634d89210ac96e259d741b6c630a2"
    check_scope:
      heading: "### fan-in 判定"
      start_line: 54
      end_line: 72
    execution_conditions:
      operation: "replace"
      old_text_sha256: "a87b7697d03d8d33f101fa33cb4d0534aed2f65fab5113cdf70eb89e71dde044"
      new_text_sha256: "0ca28d76a9d9f00a79c71359819b2795b9c702e93b8cbbe54551c736eb4c029e"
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
    executed_at: "2026-12-05T00:03:23.274Z"
  - target_file: "docs/designs/skills/agentdev-workflow-backlog-auto.md"
    target_content_sha256: "d4b566a33730dd8861f819a37e6b63a067d634d89210ac96e259d741b6c630a2"
    check_scope:
      heading: "### resume 契約"
      start_line: 73
      end_line: 78
    execution_conditions:
      operation: "replace"
      old_text_sha256: "9aa62a84b8e93f9f42742f2399aa60b4d4eb38145d08421c79e8d698957629f5"
      new_text_sha256: "a8503bb3e72eb47c8c984b9e58ccf0698a3775c2c3d93fd1b3f7f727cb890303"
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
    executed_at: "2026-12-05T00:03:23.274Z"
  - target_file: "docs/designs/skills/agentdev-workflow-backlog-auto.md"
    target_content_sha256: "d4b566a33730dd8861f819a37e6b63a067d634d89210ac96e259d741b6c630a2"
    check_scope:
      heading: "### 委譲"
      start_line: 110
      end_line: 114
    execution_conditions:
      operation: "replace"
      old_text_sha256: "35b2b0981e8e2ff953f9b687bde37bcc4c103e6861f774bdb1ff8d77e91b80c4"
      new_text_sha256: "2969eee8eefbb48e7656e50bbf1c39a3301b61839b4af36ebe6d27d5cc46a1ab"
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
    executed_at: "2026-12-05T00:03:23.274Z"

# case_open_hints: case-open 構成生成への参考情報（Issue 階層は case-open が決定する）
case_open_hints:
  epic_needed: false
  decomposition:
    - |
      実装は単一の Issue で行う。15 スキルの廃止、36 スキル分の参照張替え、投影と Design の移設は、受け入れ条件（スキル数 51 → 36、廃止スキルへの未解決参照 0 件、全試験合格）で互いに前提となるため、グループ単位に分割すると中間状態で試験と整合性検査が通らない。
    - |
      Definition の更新（REQ 12 ファイル、Design 4 ファイル）と後継 Decision の新規作成（1 件。DEC-076 の決定2・3・5 を部分置換。初期 status は proposed）は Definition 保存内部責務の保存対象であり、実装 Issue の前提となる。契約級の Design 変更は Definition に先行させ、Design の移設と名前の張替えは実装で行う。
  qg1_viewpoint_boundary_check:
    - |
      dependency boundary: 廃止スキルを参照するコード（workflow_trigger.ts、extensions-integrity.ts の派生名）、試験、側車、Design、REQ、guides の依存切替がある。case-specific risk あり（投影先: TS-003、TS-008、TS-010）。
    - |
      client/server boundary: 該当なし（変更対象は Markdown のスキルとローカルのスクリプト・試験であり、Custom Tool の操作契約は変更しない）。case-specific risk なし。
    - |
      execution boundary: worktree と main の投影同期（junction と copy 投影）、merge 後から self-sync apply までの orphaned junction、QG-4 正規形によるフル suite の実行形態がある。case-specific risk あり（投影先: TS-008、TS-009）。
    - |
      build/runtime boundary: lint_skills.ts と skills_structure.test.ts による description と soft guard の機械検査、IR-016 による copy 投影と src の一致、試験の読込先がある。case-specific risk あり（投影先: TS-002、TS-006、TS-008）。
    - |
      environment propagation boundary: consumer project の extension（廃止スキル名を参照する拡張は strict fail となり、移行 delta は設けない）、.opencode/ と .agents/skills/ への投影伝播、配布物への REQ-ID・docs/ 参照の混入がある。case-specific risk あり（投影先: TS-002、TS-009）。
  wave_hints: []
```

# summary

Phase 2b として、内部専用の純 Markdown スキル 15 件を廃止し、既存スキル 8 件へ統合する（スキル数 51 → 36）。

- 吸収スキルの必須契約と references/ は統合先へ統合し、統合先の description を更新して全 36 スキルの description 合計を 4,200 文字以下に収める。
- 内部 workflow の名前は統合先スキルが所有する内部 workflow の呼称として存続させ、スキル単位を指す参照だけを張り替える。
- Workflow Skill が内部工程と公開知識を節単位の境界で併せ持つ例外を REQ-002-003・REQ-002-018・REQ-027-001 と workflow-skill-model Design に設ける。DEC-076 の決定2・3 は後継 Decision が部分置換する。
- backlog-auto の工程順序と昇格3系統は維持し、inspect-promote は inspect-docs の処分工程、backlog-review は backlog-auto の内部工程として配置する。
- 廃止スキルの Design は内容を維持して統合先の親 Design と同じディレクトリの <親 Design の slug>/references/ へ移設し（backlog-review と inspect-promote の Design は現位置に残す）、契約が変わる節と廃止スキル名を含む REQ 行を本 Definition で更新する。新規の REQ は作らず、Decision は DEC-076 の決定2・3・5 を部分置換する後継 Decision を 1 件だけ作る。
- 実装はコード・テスト参照、配布・投影・トレーサビリティ、Design の移設と参照張替えを単一の Issue で行う。
