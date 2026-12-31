---
draft_type: req_draft
topic_slug: traceability-coverage-declaration-backfill
status: draft
created_at: 2026-12-31T12:17:22+09:00
source_rus: [RU-0371, RU-0374]
agentdev_handoff: true
---


# draft-data

```yaml
work_type: maintenance

scale: large

summary: >-
  RU-0371（宣言陳腐化による implementation 欠落のうち未解消 21 行）と RU-0374（verification 欠落 19 行）に監督投入の REQ-010-091（implementation 欠落）を加えた「対応宣言を足す」まとまりである。
  実装や検証の実体が main 0c7b5b6a1 に実在することを確認した行へ、対応宣言を sidecar または inline ADF-COVERS に 1 行ずつ追加する（実装 22 行、検証 9 行）。
  新しい実装・検証は作らず、REQ 行・Design・Decision・traceability/policy.yaml・traceability/derivations.yaml は変更しない。
  宣言位置は各成果物の既存宣言配置に従う（配布領域と .ps1 は sidecar のみ。inline 宣言を持つ producer-only の .test.ts は inline 追加する。copy projection の同期は生じない）。
  導出機構（traceability/derivations.yaml）との重複を避けるため、repo-agentdev-integrity の手動 verification 宣言は IR ルールファイルと IR ルールを検証する rules.test.ts へ置き、起動点 scripts/cli.ts へは置かない。REQ-010-091 の implementation は lib/check.ts へ置く。
  検証手段が起動点・実装自身である 7 行（REQ-010-005、REQ-010-012、REQ-010-079、REQ-010-083、REQ-019-001、REQ-019-002、REQ-019-003）と検証手段を特定できない 3 行（REQ-010-007、REQ-001-003、REQ-010-006）は宣言せず「検証の対応なし」に残し、optional 登録か行の廃止かの判断はまとまり②で扱う（監督決定、CR-014、CR-015）。未解決は 0 件（auto_ready は true）。
  影響ファイル 12 件・個別変更約 35 件により scale は large、Epic 構成なし・単一 Issue。Definition 変更（REQ・Decision・Design）なし。

auto_gate:
  auto_ready: true
  unresolved_questions: []
  unresolved_conflicts: []
  out_of_repo_operations: []
  stop_reasons: []

agreed_items:
  - id: AG-001
    content: |-
      RU-0371 の実装欠落 21 行と監督投入の REQ-010-091 の計 22 行について、実装の実体が main 0c7b5b6a1 に実在することを確認し、次の位置に implementation 宣言を追加する。
      既存キーがある成果物はそのキーの REQ リストへ REQ-ID を追加し、ない成果物は新規キーを置く。
      配布領域（src/common/skills/agentdev-*、src/common/guards、src/common/tools）は inline に REQ-ID を書けないため sidecar のみ。.ps1 は inline 走査対象外（走査対象は .md / .ts）のため sidecar のみ。
      | REQ 行 | 実装の実体（リポジトリ相対） | 宣言位置 |
      |---|---|---|
      | REQ-003-028 | src/common/skills/agentdev-workflow-case-auto/references/completion-report.md（工程別タイムスタンプの記録契約 :28-29） | traceability/agentdev-workflow-case-auto.yaml implementation 既存キーへ追加 |
      | REQ-010-005 | src/common/skills/repo-agentdev-integrity/scripts/cli.ts（全件検査 full と変更関連検査 --changed・--workflow --files / --base-ref の起動点 :5-12, :291-295。影響範囲検査層は scripts/check_test_impact.ts が担い、cli.ts は起動しない） | traceability/repo-agentdev-integrity.yaml implementation 既存キーへ追加 |
      | REQ-010-007 | 同 cli.ts（既知集合管理の経路を持たず全検出事項を新規扱いで報告 :353-354。lib/builtin-checks.ts :45, :69） | 同 既存キーへ追加 |
      | REQ-010-012 | src/common/skills/repo-agentdev-integrity/engine/targeted-gate.ts（変更文書限定検査・fail-closed :1-16, :644-645） | 同 新規キー |
      | REQ-010-064 | src/common/skills/repo-agentdev-integrity/rules/ir-063.ts（relatedReqs REQ-010-064 :23） | 同 新規キー |
      | REQ-010-083 | src/common/skills/repo-agentdev-integrity/lib/builtin-checks.ts（KNOWN_CORRUPTION_LITERALS :24、checkKnownCorruptionLiterals :90-114） | 同 新規キー（REQ-010-084 と共用） |
      | REQ-010-084 | 同 builtin-checks.ts（detectUntrackedResidue :48、checkUntrackedResidue :62） | 同 新規キー（REQ-010-083 と共用） |
      | REQ-010-091 | src/common/skills/agentdev-traceability/scripts/lib/check.ts（malformed-declarations 検査の集約 :163-182。重複キー検出器は lib/sidecar.ts :59-94） | traceability/agentdev-traceability.yaml implementation 既存キーへ追加（CR-001） |
      | REQ-011-019 | src/common/skills/agentdev-workflow-lifecycle/SKILL.md（STEP model 連携・SSoT 遷移定義・レビュー後ルーティング :15-32, :114-117） | traceability/agentdev-workflow-lifecycle.yaml implementation 既存キーへ追加 |
      | REQ-031-034 | src/common/skills/repo-agentdev-integrity/scripts/cli.ts（printHelp の usage・TARGETED DOCS GUARD・EXIT CODES :140-190） | traceability/repo-agentdev-integrity.yaml implementation 既存キーへ追加 |
      | REQ-036-012 | src/common/skills/agentdev-workflow-inspect-docs/SKILL.md（診断単位: skill 構造診断 :167-169） | traceability/agentdev-workflow-inspect-docs.yaml implementation 既存キーへ追加 |
      | REQ-036-016 | 同 SKILL.md（制約 :173-175） | 同 既存キーへ追加 |
      | REQ-037-002 | src/common/skills/agentdev-workflow-intake-promote/SKILL.md（会話経由の intake capture :38-43） | traceability/agentdev-workflow-intake-promote.yaml implementation 既存キーへ追加 |
      | REQ-049-004、REQ-049-009、REQ-049-010、REQ-049-011、REQ-049-015、REQ-049-016 | src/common/skills/agentdev-issue-management/SKILL.md（:64-66, :82, :109-113, :134, :136） | traceability/agentdev-issue-management.yaml implementation 既存キーへ追加 |
      | REQ-050-002 | scripts/install.ps1（ValidateSet による apply / check / dry-run :161） | traceability/installer-host-projection.yaml implementation の scripts/install.ps1 既存キーへ追加 |
      | REQ-050-003 | scripts/self-sync.ps1（:10, :88 の 3 モード） | 同 scripts/self-sync.ps1 既存キーへ追加 |
      | REQ-050-005 | scripts/install.ps1 と scripts/self-sync.ps1（check / dry-run の非破壊。self-sync.ps1 :11-14） | 同 両既存キーへ追加 |
  - id: AG-002
    content: |-
      RU-0374 の検証欠落 19 行のうち 9 行について、検証手段の実体を確認し、次の位置に verification 宣言を追加する。
      REQ-010-005、REQ-010-012、REQ-010-079、REQ-010-083、REQ-019-001、REQ-019-002、REQ-019-003 の 7 行は、候補とした cli.ts や check_test_impact.ts が要件の実現そのもの（起動点・実装自身）であり検証テストではないため対象から除外する（監督決定、CR-015）。REQ-010-007、REQ-001-003、REQ-010-006 の 3 行は検証手段を特定できなかったため対象から除外する（CR-014）。この 10 行は宣言せず「検証の対応なし」に残し、optional 登録か行の廃止かの判断はまとまり②で扱う。
      | REQ 行 | 検証手段の実体 | 宣言位置 |
      |---|---|---|
      | REQ-001-002、REQ-010-002 | src/common/skills/repo-agentdev-integrity/rules/ir-044.ts（REQ 要件行への Design 詳細混入を機械検出。relatedReqs :75） | traceability/repo-agentdev-integrity.yaml verification 新規キー |
      | REQ-010-003 | src/common/skills/repo-agentdev-integrity/rules/ir-024.ts（relatedReqs REQ-010-003 :38） | 同 verification 新規キー |
      | REQ-010-008 | src/common/skills/repo-agentdev-integrity/scripts/rules/rules.test.ts（保持 3 能力の回帰。docs/designs/integrity/references/docs-check-scope.md :110-116 の責務分担表） | 同 verification 既存キーへ追加 |
      | REQ-010-060 | src/common/skills/repo-agentdev-integrity/trusted-distribution-gate/distribution_boundary_routing_contract.test.ts（最終 gate が case-close の 2 経路と case-run の最終 gate に同一に配線されることを固定 :2-29） | 同ファイル 1 行目の inline 宣言 `// ADF-COVERS(verification): REQ-029-008` へ `, REQ-010-060` を追記（CR-007） |
      | REQ-011-002、REQ-011-014 | src/common/guards/gh-write/tests/gh-command-detector.test.ts（raw gh WRITE 迂回検出器の回帰 :1-11） | traceability/multi-host-canonical-structure.yaml verification 既存キーへ追加 |
      | REQ-044-002 | src/common/skills/agentdev-project-extensions/scripts/tests/extension_state.test.ts（保証 YAML スコープの固定 :8-9） | traceability/agentdev-project-extensions.yaml verification 既存キーへ追加 |
      | REQ-050-010 | scripts/self/release/scripts-layout.test.ts（RETIRED_ENTRIES による archive installer 不在の固定 :32-41, :88-92） | traceability/installer-host-projection.yaml verification 既存キーへ追加 |
      注記（対論型レビュー F-A04）: REQ-010-002 と REQ-010-003 は docs-check 全体の振る舞い要件であり、IR ルールメタデータ（relatedReqs）に基づく宣言である。IR ルールは恒常的な機械検出手段だが、docs-check 全体の非破壊・機械限定を検証する独立手段ではない。独立手段の要否はまとまり②に委ねる。
  - id: AG-003
    content: |-
      導出機構との整合の規則を次のように定める。本項は既存規則（traceability/derivations.yaml、REQ-012-061、check の duplicate 検出）の適用であり、新規の規範ではない。
      traceability/derivations.yaml の tests-dirs（src/common/skills/repo-agentdev-integrity/scripts/tests、scripts/rules、trusted-distribution-gate の直下 .test.ts）配下のテストは、import 先モジュールへの手動宣言（inline と sidecar、全役割）から verification 対応が導出される。
      導出された対応は missing-verification の充足根拠にならず（REQ-012-061）、導出集合と同じ論理関係の手動宣言は derived-declaration-conflicts（重複）となる。
      1. 起動点 src/common/skills/repo-agentdev-integrity/scripts/cli.ts を手動 verification 宣言先としない。cli.ts は tests-dirs 配下の .test.ts のいずれからも import されていないが、要件の実現そのものであり検証テストではないためである（監督決定、CR-015）。cli.ts の既存キーは implementation の宣言先としてのみ使う（AG-001）。
      2. IR ルールファイル（rules/ir-044.ts、rules/ir-024.ts）は verification の新規キーとする。scripts/rules/rules.test.ts はこれらを import するため導出集合に加わるが、rules.test.ts の手動 verification（REQ-010-091 と本追加の REQ-010-008）と交差しない。
      3. REQ-010-091 の implementation は lib/sidecar.ts に置かない（rules.test.ts が sidecar.ts を import し手動 verification REQ-010-091 を持つため重複となる）。malformed-declarations 検査を集約する lib/check.ts へ宣言する（CR-001）。
      4. REQ-010-083 の implementation を lib/builtin-checks.ts に置くと rules.test.ts の導出集合に REQ-010-083 が入るため、verification を rules.test.ts に手動宣言しない（CR-002）。REQ-010-083 の verification 宣言は今回行わない（CR-015）。REQ-010-084 は scripts/rules/untracked-residue.test.ts が subprocess 実行で builtin-checks.ts を import しないため、既存の手動 verification と重複しない（CR-004）。
      5. REQ-010-012 の implementation を engine/targeted-gate.ts に置くと scripts/tests/targeted-gate.test.ts に導出 verification が生じるが、導出は充足根拠にならない。targeted-gate.test.ts には手動宣言を置かない（CR-003）。REQ-010-012 の verification 宣言は今回行わない（CR-015）。
      6. 起動点・実装自身（cli.ts: REQ-010-005・012・079・083、scripts/check_test_impact.ts: REQ-019-001〜003）による verification 宣言は行わない。これらは要件の実現そのものであり、これらの行を検証するテストではない。Q1 の (b) を対論型レビューが「実装を検証として宣言する役割混同」と却下した理由（F-A05）がそのまま当てはまるためである（監督決定、CR-015）。真の検証テスト（rules.test.ts:743 の REQ-010-083、targeted-gate.test.ts:262, :283 の REQ-010-012）は導出機構上そこへ手動宣言できず、check_test_impact.ts は専用テストを持たない。独立した検証手段の成立はまとまり②または導出機構 Design の課題である。
      7. REQ-010-060 の verification は distribution_boundary_routing_contract.test.ts の inline 宣言へ置く。同テストの相対 import は ./distribution-boundary.ts のみで、その宣言は REQ-029-001, 002, 003, 005, 006, 007 の verification に限られ、同テストの手動 verification（REQ-029-008 と REQ-010-060）と交差しない。trusted-distribution-gate/check_distribution_boundary.test.ts は check_distribution_boundary.ts を import し、その inline 宣言に REQ-010-060（implementation）があるため、こちらには手動宣言しない。
  - id: AG-004
    content: |-
      宣言の書き方を次のように定める。
      1. 既存キーがある成果物はそのキーの REQ リストへ追加し、同名キーのブロックを末尾へ新設しない（YAML の last-wins による shadow と check の malformed-declarations 検出を避ける。agentdev-traceability references/sidecar-and-policy.md「重複キーの事前統合ルール」）。
      2. 新規キーは既存エントリと同じ様式（2 スペースで artifact パス、4 スペースで `- REQ-...`）で implementation / verification セクションの末尾へ置く。パスは canonical 側の src/common/skills/repo-agentdev-integrity/... で記述し、copy projection である .opencode/skills/repo-agentdev-integrity/... は宣言キーにしない。
      3. inline 宣言は、既存の inline 宣言を持つ producer-only の .ts（trusted-distribution-gate/distribution_boundary_routing_contract.test.ts）に限る。行頭 `//` コメント 1 行で記述する。.test.ts は copy projection に含まれない（IR-016 の除外。projection 配下に .test.ts は 0 件）ため同期は生じない。copy projection に含まれる scripts/check_test_impact.ts へは inline 宣言を追加しない（CR-015）。
      4. 配布領域（src/common/skills/agentdev-*、src/common/guards、src/common/tools）へ inline 宣言を書かない（AGENTS.md 最上位制約 10、docs/designs/integrity/distribution-boundary.md）。
      5. 同一論理関係（artifact × role × REQ）を inline と sidecar の双方に書かない（check の duplicate-inconsistencies）。
  - id: AG-005
    content: |-
      変更しない対象を次のように定める。
      1. docs/requirements/*.md の要件行テキストと要件文書内の ADF-COVERS 宣言コメントは変更しない。Design・Decision も変更しない。
      2. traceability/policy.yaml と traceability/derivations.yaml は変更しない。対象 9 行は verification.optional に未登録（required）、対象 22 行は implementation.optional に未登録であり、軸ごとの「宣言が実在する行は optional に登録しない」規則に触れない。
      3. 既存の対応宣言（REQ リストの既存項目、inline 宣言の既存行）は削除・移動しない。distribution_boundary_routing_contract.test.ts 1 行目の追記は既存の REQ-029-008 を残したまま末尾へ加える。
      4. まとまり②（行の廃止と方針の判断）が所有する行（implementation: REQ-003-029、REQ-051-003、REQ-051-004、REQ-094-008、REQ-094-009、REQ-094-012、REQ-103-016、REQ-103-017、REQ-103-020、REQ-103-021、REQ-103-026。verification: REQ-001-062、REQ-010-009、REQ-034-007、REQ-094-006、REQ-103-020、REQ-103-021）と、RU-0371 が挙げるうち既に解消済みの 4 行（REQ-051-005、REQ-051-006、REQ-051-009、REQ-117-006）には宣言を追加しない。
      5. ルールファイルの relatedReqs、IR 文書の related_req、docs/designs/integrity/rule-ownership.md、docs/designs/responsibilities/req-impact-map.md は変更しない（これらは対応宣言ではなく、これらを sidecar と突合する checker は現行に存在しない）。
  - id: AG-006
    content: |-
      構成を次のように定める。
      影響ファイルは sidecar 10 件（traceability/repo-agentdev-integrity.yaml、agentdev-traceability.yaml、agentdev-workflow-lifecycle.yaml、agentdev-workflow-inspect-docs.yaml、agentdev-workflow-intake-promote.yaml、agentdev-issue-management.yaml、agentdev-workflow-case-auto.yaml、installer-host-projection.yaml、multi-host-canonical-structure.yaml、agentdev-project-extensions.yaml）と、inline 宣言の canonical 1 件（distribution_boundary_routing_contract.test.ts）の計 12 件である。copy projection の同期は生じない（.test.ts は projection 対象外。scripts/check_test_impact.ts は変更しない。CR-015）。
      個別変更は REQ 追加・追記行が実装軸 23 行（REQ-050-005 は 2 キーに二重計上）・検証軸 7 編集（REQ 数 9。新規キー 2 件で REQ 3 行、既存キー 4 件で REQ 5 行、inline 既存行への追記 1 件で REQ 1 行）、新規キーのパス行 5 行を含む約 35 件である。
      実装スコープシグナル（影響ファイル数 10 超、個別変更件数 30 超）により scale は large とする。
      宣言追加は同質であり Definition 変更を伴わないため、Epic 構成と子 Issue への分割は行わず単一 Issue（direct_case）で実施する。

conflict_resolutions:
  - id: CR-001
    conflict: >-
      REQ-010-091（sidecar の重複パスキー検出）の実体は src/common/skills/agentdev-traceability/scripts/lib/sidecar.ts の detectDuplicateSidecarKeys（:59-94）であるが、scripts/rules/rules.test.ts は sidecar.ts を import（:10）し、手動 verification 宣言として rules.test.ts: REQ-010-091 を持つ。sidecar.ts へ REQ-010-091 を宣言すると rules.test.ts の導出集合に REQ-010-091 が入り、既存の手動宣言と重複して derived-declaration-conflicts となる。
    resolution: >-
      malformed-declarations 検査を集約する lib/check.ts（agentdev-traceability.yaml implementation の既存キー。rules.test.ts は import しない）へ implementation 宣言する。監督が挙げた実体（check.ts の malformed-declarations 検査）と一致する。sidecar.ts へは宣言せず、既存の rules.test.ts の手動 verification はそのまま残す。
  - id: CR-002
    conflict: >-
      REQ-010-083（known-corruption-literal 検出）の implementation を実体どおり lib/builtin-checks.ts に置くと、builtin-checks.ts を import する rules.test.ts（:9）の導出集合に REQ-010-083 が入る。rules.test.ts:743 の回帰を verification として rules.test.ts へ手動宣言すると導出と重複する。
    resolution: >-
      implementation は lib/builtin-checks.ts（新規キー）へ置き、rules.test.ts へ verification を手動宣言しない（導出集合との重複回避）。REQ-010-083 の verification 宣言は今回行わない（cli.ts は起動点であり検証手段ではない。CR-015）。
  - id: CR-003
    conflict: >-
      REQ-010-012 の implementation を engine/targeted-gate.ts に置くと、targeted-gate.ts を import する scripts/tests/targeted-gate.test.ts に verification 導出が生じる。導出は missing-verification の充足根拠にならない（REQ-012-061）。
    resolution: >-
      implementation は engine/targeted-gate.ts（新規キー）へ置く。targeted-gate.test.ts には手動宣言を置かない（導出との重複回避。導出は充足根拠にならない）。REQ-010-012 の verification 宣言は今回行わない（cli.ts は起動点であり検証手段ではない。CR-015）。
  - id: CR-004
    conflict: >-
      REQ-010-084（未追跡かつ gitignore 管理対象外の検出）は scripts/rules/untracked-residue.test.ts に手動 verification（既存）を持つ。builtin-checks.ts へ implementation を宣言することが既存の手動宣言と重複するか。
    resolution: >-
      untracked-residue.test.ts は execFileSync / spawnSync による subprocess 実行で builtin-checks.ts を import しないため導出集合は空のまま残り、重複しない。REQ-010-084 の implementation は実体どおり lib/builtin-checks.ts（REQ-010-083 と共用の新規キー）へ置く。
  - id: CR-005
    conflict: >-
      REQ-010-005（全件検査・変更関連検査・影響範囲検査の 3 層）と REQ-010-007（baseline 非導入）は、単一ファイルでなく checker 全体の挙動として実現されており、宣言先の成果物を 1 つに定めにくい（候補: cli.ts、engine/targeted-gate.ts、scripts/check_test_impact.ts、lib/builtin-checks.ts）。
    resolution: >-
      2 行とも起動点 scripts/cli.ts（既存キー）へ implementation 宣言する。cli.ts は全件検査（full）と変更関連検査（--changed、--workflow と --files / --base-ref）の起動点であり（:5-12, :291-295）、影響範囲検査層は scripts/check_test_impact.ts（REQ-019 の gate）が担う。baseline 承認の経路を持たず warnings > 0 で非ゼロ終了する（:353-354）ことが REQ-010-007 の実現に当たる。実装対応は 1 成果物の宣言で充足する。REQ-010-007 の verification は宣言せず「検証の対応なし」に残す（CR-014）。
  - id: CR-006
    conflict: >-
      REQ-003-028（工程別の可観測壁時計タイムスタンプ）は、記録契約（agentdev-workflow-case-auto/references/completion-report.md）と記録機構（agentdev-workflow-case-run/scripts/run-gate.ts の startedAt / finishedAt）の 2 成果物に跨る。run-gate.ts の sidecar キーは traceability/context-budget.yaml:17 が implementation で既に持つ。
    resolution: >-
      design 所有（docs/designs/commands/case-auto/references/observability-and-commit-scope.md）と同じ case-auto 側の記録契約 completion-report.md（agentdev-workflow-case-auto.yaml implementation の既存キー）1 件に宣言を集約する。run-gate.ts の既存キー（context-budget.yaml）へ追記すれば duplicate-inconsistencies にはならないが、component 命名（context-budget）が本行の関心（工程別タイムスタンプ）と乖離しているため今回は触れない。実装対応は 1 成果物の宣言で充足する。
  - id: CR-007
    conflict: >-
      REQ-010-060（配布境界検査の合格前に永続成果物を確定しない経路要件）の verification 宣言先。候補は (1) gate 本体 check_distribution_boundary.ts の inline 宣言群へ追加、(2) 経路を固定する distribution_boundary_routing_contract.test.ts の inline 宣言へ追記、(3) sidecar の新規キー。
    resolution: >-
      対論型レビュー（F-A03）により REQ-010-060 は (2) に確定。gate 本体は REQ-010-060 の implementation（同ファイル 4 行目で宣言済み）であり、経路要件の検証手段は routing contract test（:2-29 が case-close の 2 経路と case-run 最終 gate の配線を固定）である。同テストの相対 import は ./distribution-boundary.ts のみで、その宣言は REQ-029-001, 002, 003, 005, 006, 007 の verification に限られ、同テストの手動 verification（REQ-029-008 と REQ-010-060）と交差しない（AG-003.7）。check_distribution_boundary.test.ts への手動宣言は check_distribution_boundary.ts の inline 宣言（REQ-010-060 implementation）と導出重複するため取らない。REQ-019-001〜003 の verification 宣言は今回行わない（check_test_impact.ts は gate 本体であり実装自身で、専用テストを持たない。CR-015）。監督指示「領域の内外は既存の宣言の配置で確認する」は inline か sidecar かの配置の話であり、同一ファイルへの追加を意味しない。
  - id: CR-008
    conflict: >-
      scale の判定。影響ファイル 12 件・個別変更約 35 件は実装スコープシグナルの閾値（10 ファイル超、30 件超）を超えるが、各変更は sidecarへの REQ-ID 追加という同質の作業である。
    resolution: >-
      agentdev-workflow-lifecycle SKILL.md の判定基準どおり large とする。Epic 構成は取らず単一 Issue（issue_policy: single）とし、Definition 変更がないため設計PR なしの direct_case で実施する。
  - id: CR-009
    conflict: >-
      REQ-049-015（追跡Issue 操作能力の workflow 間共有）は agentdev-issue-management SKILL.md（:109 共有能力の規範）と src/common/tools/agentdev-gh/operation-catalog.ts（操作カタログ）の両方で実現される。
    resolution: >-
      他の 5 行（REQ-049-004、009、010、011、016）と同じ agentdev-issue-management SKILL.md の既存キー 1 件に集約する。公開コマンド入口を持たない共有能力の規範を SKILL.md が記述しているため。
  - id: CR-010
    conflict: >-
      policy.yaml の追随要否。実装軸の対象 22 行のうち 8 行（REQ-003-028、REQ-010-064、REQ-011-019、REQ-031-034、REQ-036-012、REQ-036-016、REQ-037-002、REQ-049-004）は verification.optional に、多数が design.optional に登録されている。
    resolution: >-
      「宣言が実在する行は optional に登録しない」規則は軸ごとに適用される（traceability_policy_content.test.ts:39-50 は軸ごとの overlap 検査）。本まとまりは verification.optional 登録行へ implementation 宣言を、design.optional 登録行へ implementation / verification 宣言を足すのみで、同一軸で宣言が実在する optional 行は生じない。検証軸の対象 9 行は verification.optional に未登録のため、policy.yaml は変更しない。
  - id: CR-011
    conflict: >-
      監督指示の「まとまり②の対象 12 行」は列挙された ID（REQ-003-029、REQ-051-003、REQ-051-004、REQ-094-008、REQ-094-009、REQ-094-012、REQ-103-016、REQ-103-017、REQ-103-020、REQ-103-021、REQ-103-026）では 11 行である。
    resolution: >-
      列挙された ID を対象外とする。実装の対応なし 33 行からまとまり② の 11 行を除いた 22 行が RU-0371 の未解消 21 行と REQ-010-091 に一致し、監督の実測（25 行のうち 21 行が残存）と整合するため範囲に影響はない。監督は 2026-12-31 に投入文の「12 行」が誤りで列挙 ID は 11 行であることを確認した。
  - id: CR-012
    conflict: >-
      REQ-001-003（設計文書の記述対象外）を RU-0374 の挙げる ir-044.ts で verification 宣言できるか。rules/ir-044.ts:75 の relatedReqs は REQ-001-003 を含むが、走査対象は docs/requirements/*.md のみ（ir-044.ts:76）で、IR-044 文書は REQ-001-003 を除外判定の参照元（REQ/Design 文書種別定義の正規形）として挙げるのみである。
    resolution: >-
      対論型レビュー（F-A01）により ir-044.ts を REQ-001-003 の検証手段とみなすのは誤宣言（要件文書しか走査しない）と確定。REQ-001-003 は宣言せず「検証の対応なし」に残す（CR-014）。ir-044.ts の verification 新規キーは REQ-001-002 と REQ-010-002 のみとする。
  - id: CR-013
    conflict: >-
      REQ-010-006（severity 分類）を engine/reporter.ts で verification 宣言できるか。RU-0374 は「engine の severity 分類」を挙げるが、reporter.ts:27-39 の集計と types.ts:30-31 の区分値は分類の実装であり、reporter.ts を import する .test.ts は現行にない。
    resolution: >-
      対論型レビュー（F-A02）により実装を検証手段として宣言するのは役割混同と確定。REQ-010-006 は宣言せず「検証の対応なし」に残す（検証の実体の有無・optional 登録・行の廃止の判断はまとまり②。CR-014）。
  - id: CR-014
    conflict: >-
      RU-0374 の検証欠落 19 行のうち REQ-010-007、REQ-001-003、REQ-010-006 の 3 行は、要件を検証する恒続的な手段を main 0c7b5b6a1 に特定できず（CR-005、CR-012、CR-013）、宣言せず残すかどうかが未決だった（Q1）。
    resolution: >-
      監督回答（2026-12-31。利用者の確定した方針と main 0c7b5b6a1 の実測から導いたもの。利用者へは差し戻し可能な決定として報告する）により (a) を採用。3 行への宣言は今回行わず「検証の対応なし」に残し、検証の実体の有無、policy.yaml の optional 登録、行の廃止の判断はまとまり②で扱う。(b) は実装を検証の実体と数えることで対応宣言の意味が崩れるため採用しない（対論型レビュー F-A02、F-A05 の指摘どおり）。(c) は 2026-12-30 の確定方針「新しい実装は作らない」の範囲外。まとまり②は「検証の対応なしの行について、いまも有効な原則なら policy.yaml の optional 登録で閉じ、一回限りの過去作業なら廃止する」方針（2026-12-31 利用者確定）で進むため、3 行はそこで処理する。本まとまりの完了後に残る検証の対応なしは 16 行（まとまり②の 6 行 REQ-001-062、REQ-010-009、REQ-034-007、REQ-094-006、REQ-103-020、REQ-103-021、この 3 行、CR-015 で外した 7 行）。実装の対応なしはまとまり②の 11 行のみが残る（CR-011）。
  - id: CR-015
    conflict: >-
      AG-003 が起動点・実装自身による verification 宣言として位置づけていた 7 行（REQ-010-005、REQ-010-012、REQ-010-079、REQ-010-083 は宣言位置を scripts/cli.ts、REQ-019-001、REQ-019-002、REQ-019-003 は宣言位置を scripts/check_test_impact.ts の inline 追加）を、verification 宣言の対象に含めるか。
    resolution: >-
      監督決定（2026-12-31。利用者の確定した方針から導いたもの。利用者へは差し戻し可能な決定として報告する）により、7 行への verification 宣言は行わない。7 行は Q1 の 3 行（REQ-010-007、REQ-001-003、REQ-010-006。CR-014）と同じ扱いとし、今回は宣言せず「検証の対応なし」に残し、optional 登録か行の廃止かの判断はまとまり②で行う。根拠: (1) Q1 の (b) を対論型レビューが「実装を検証として宣言する役割混同」と却下した理由はこの 7 行にもそのまま当てはまる。cli.ts と check_test_impact.ts は要件の実現そのものであり、これらの行を検証するテストではない（AG-003 の 6）。(2) 利用者が 2026-12-30 に決め 2026-12-31 に確定した方針では、恒続的な機械検証を持たない行の検証側は policy.yaml の optional 登録で閉じる（REQ-021-028）。実装への宣言で閉じるのは実装側だけである。(3) verification 宣言を足すと同じ行を optional に登録できなくなる（CR-010、R-4）。ここで宣言すればまとまり②での判断の選択肢を失う。(4) 既存の宣言（cli.ts の既存の verification キーなど）は AG-005 の 3 のとおり触れない。既存の宣言の見直しは今回のまとまりの範囲外とする。AG-002 は 9 行（REQ-001-002、REQ-010-002、REQ-010-003、REQ-010-008、REQ-010-060、REQ-011-002、REQ-011-014、REQ-044-002、REQ-050-010）となり、実装 22 行は変更しない。scripts/check_test_impact.ts への inline 追加と copy projection の同期は不要になる（影響ファイル 12 件）。CR-002・CR-003 は implementation の置き場所と導出の重複回避の説明として残す。本まとまりの完了後に残る検証の対応なしは 16 行（まとまり②の 6 行と、今回は外した 10 行）。

artifact_actions: []

operation_units:
  - ou_id: OU-001
    source_ru: [RU-0371, RU-0374]
    operation: update
    scale: large
    depends_on: []
    recommended_order: 1
    issue_policy: single
    note: >-
      Definition 保存を伴わない direct_case（artifact_actions は空）。対象 REQ は変更しないため target_req と target_design は意図的に省略する。operation: update は対応宣言（traceability sidecar と inline 宣言）の更新を指す。Issue 構成案は RA-001〜RA-009 と RU-0371・RU-0374 を単位とする。2 つの RU は「対応宣言を足す」まとまりとして統合する。
result: {}

test_strategy:
  - id: TS-001
    target_item: AG-001
    verification: |-
      1. cwd を src/common/skills/agentdev-traceability/scripts とし、`bun src/check.ts --root C:/Users/ogatay/work/agent-dev-flow` を全量実行して JSON の checks を読む（まとまり② の行が残るため終了コード 2 は想定内。ルートは `C:/...` 形式の絶対パス）。
      2. 同じ cwd で `bun src/check.ts --root C:/Users/ogatay/work/agent-dev-flow --req REQ-003-028,REQ-010-005,REQ-010-007,REQ-010-012,REQ-010-064,REQ-010-083,REQ-010-084,REQ-010-091,REQ-011-019,REQ-031-034,REQ-036-012,REQ-036-016,REQ-037-002,REQ-049-004,REQ-049-009,REQ-049-010,REQ-049-011,REQ-049-015,REQ-049-016,REQ-050-002,REQ-050-003,REQ-050-005` を実行する（`--req` は行 ID の個別カンマ指定）。
      3. `bun src/coverage.ts --root C:/Users/ogatay/work/agent-dev-flow --req REQ-010-091` と `--req REQ-010-084` を実行して implementation の対応先を読む。
    pass_criteria: |-
      1. 全量実行の missing-implementation.findings が、baseline 33 行（基準 commit 0c7b5b6a1）から宣言解消数 22 行を減じた 11 行（REQ-003-029、REQ-051-003、REQ-051-004、REQ-094-008、REQ-094-009、REQ-094-012、REQ-103-016、REQ-103-017、REQ-103-020、REQ-103-021、REQ-103-026。新規行数 0、policy 効果 0）と一致すること。反例: 対象 22 行のいずれかが残る、まとまり② の 11 行以外の行が現れる、場合は不合格。
      2. --req 指定実行の missing-implementation.findings が 0 件であること。反例: 1 行でも残れば不合格。
      3. coverage の REQ-010-091 について implementation に src/common/skills/agentdev-traceability/scripts/lib/check.ts が、lib/sidecar.ts が含まれないこと。REQ-010-084 について implementation に lib/builtin-checks.ts が含まれること。反例: sidecar.ts に REQ-010-091 が宣言されている場合は不合格（CR-001）。
  - id: TS-002
    target_item: AG-002
    verification: |-
      1. cwd を src/common/skills/agentdev-traceability/scripts とし、TS-001 手順 1 の全量実行結果の checks を読む。
      2. 同じ cwd で `bun src/check.ts --root C:/Users/ogatay/work/agent-dev-flow --req REQ-001-002,REQ-010-002,REQ-010-003,REQ-010-008,REQ-010-060,REQ-011-002,REQ-011-014,REQ-044-002,REQ-050-010` を実行する（REQ-010-007、REQ-001-003、REQ-010-006、REQ-010-005、REQ-010-012、REQ-010-079、REQ-010-083、REQ-019-001、REQ-019-002、REQ-019-003 の 10 行は宣言しないため除く。CR-014、CR-015）。
    pass_criteria: |-
      1. 全量実行の missing-verification.findings が、baseline 25 行（基準 commit 0c7b5b6a1）から宣言解消数 9 行を減じた 16 行（REQ-001-003、REQ-001-062、REQ-010-005、REQ-010-006、REQ-010-007、REQ-010-009、REQ-010-012、REQ-010-079、REQ-010-083、REQ-019-001、REQ-019-002、REQ-019-003、REQ-034-007、REQ-094-006、REQ-103-020、REQ-103-021。うち 6 行はまとまり②、3 行は CR-014、7 行は CR-015 で宣言しないと確定した行）と一致すること。反例: 対象 9 行のいずれかが残る場合、上記 16 行以外の行が現れる場合は不合格。
      2. --req 指定実行の missing-verification.findings が 0 件であること。反例: 1 行でも残れば不合格。
      3. CR-014 の 3 行と CR-015 の 7 行は宣言しない。この 10 行が missing-verification に残ることは合格条件であり、まとまり②で扱う。
  - id: TS-003
    target_item: AG-003
    verification: |-
      1. cwd を src/common/skills/agentdev-traceability/scripts とし、`bun src/derivations.ts --root C:/Users/ogatay/work/agent-dev-flow` を実行して終了コードと conflicts を読む。
      2. TS-001 手順 1 の全量実行結果の checks のうち derived-declaration-conflicts を読む。
      3. `bun src/derivations.ts` の derivedDeclarations のうち scripts/rules/rules.test.ts、scripts/tests/targeted-gate.test.ts、trusted-distribution-gate/distribution_boundary_routing_contract.test.ts の要件行 ID 集合を読む。
    pass_criteria: |-
      1. derivations の conflicts が 0 件で終了コード 0 であること。check の derived-declaration-conflicts に findings がないこと。反例: rules.test.ts の手動 verification（REQ-010-091、REQ-010-008）が導出集合に含まれる、targeted-gate.test.ts について REQ-010-012 の手動宣言が導出と重複する、routing_contract.test.ts について REQ-010-060 が導出集合に含まれる、場合は不合格。
      2. derivedDeclarations の rules.test.ts の集合に REQ-010-091 と REQ-010-008 が含まれないこと（lib/check.ts は rules.test.ts が import しない）。targeted-gate.test.ts の集合に REQ-010-012 が含まれること（engine/targeted-gate.ts の implementation 宣言からの導出。手動宣言とは別 artifact のため重複にならない）。routing_contract.test.ts の集合が REQ-029-001, 002, 003, 005, 006, 007 のみで REQ-010-060 を含まないこと（import 先は ./distribution-boundary.ts のみ）。反例: rules.test.ts の導出集合に REQ-010-091 が現れる場合は不合格（CR-001）。
  - id: TS-004
    target_item: AG-004
    verification: |-
      1. TS-001 手順 1 の全量実行結果の checks のうち malformed-declarations、duplicate-inconsistencies、invalid-artifact-paths、unknown-req-refs、policy-invalid を読む。
      2. `git grep -n -E "^  (src/common/skills/repo-agentdev-integrity/(engine/targeted-gate|rules/ir-063|lib/builtin-checks|rules/ir-044|rules/ir-024)\.ts|src/common/skills/agentdev-traceability/scripts/lib/check\.ts):" -- traceability/*.yaml` を実行し、新規キーが各 role で 1 回ずつ現れることを読む。
    pass_criteria: |-
      1. 5 検査すべてに findings がないこと（sidecar の重複キーなし、パス実在、REQ-ID 実在、policy 不正なし）。反例: 既存ブロックとは別に同名キーを末尾へ新設し malformed-declarations が fail、新規キーのパス誤りにより invalid-artifact-paths が fail、場合は不合格。
      2. 新規キー 5 件（implementation: targeted-gate.ts、ir-063.ts、builtin-checks.ts。verification: ir-044.ts、ir-024.ts）が指定どおりの role で各 1 回現れ、check.ts キーが 1 回現れること。反例: 同一パスのキーが 2 回現れる場合は不合格。
  - id: TS-005
    target_item: AG-004
    verification: |-
      1. `git diff --quiet 0c7b5b6a1 -- src/common/skills/repo-agentdev-integrity/scripts/check_test_impact.ts .opencode/skills/repo-agentdev-integrity/scripts/check_test_impact.ts` を実行する。
      2. `git grep -n -F "ADF-COVERS(verification): REQ-029-008, REQ-010-060" -- src/common/skills/repo-agentdev-integrity/trusted-distribution-gate/distribution_boundary_routing_contract.test.ts` を実行する。
      3. cwd をリポジトリルートとし、`bun src/common/skills/repo-agentdev-integrity/scripts/cli.ts --root C:/Users/ogatay/work/agent-dev-flow --json` を全量実行する（IR-016 の投影整合と配布境界の検査を含む。`--json` により .agentdev/integrity/reports/ へのレポート書き出しを避ける）。
    pass_criteria: |-
      1. 終了コード 0（check_test_impact.ts の canonical と copy projection ともに基準 commit から差分なし）であること。反例: 片側または両側に差分があれば不合格（CR-015 で inline 追加を行わないため）。
      2. grep のヒットが 1 行目の 1 件であること（.test.ts は copy projection に含まれない）。行頭 `//` コメント形式で、既存の REQ-029-008 が残っていること。反例: ヒット 0 件、既存の REQ-029-008 が抜け落ちる、場合は不合格。
      3. cli.ts の全量実行が終了コード 0 であること。反例: IR-016 違反、配布対象領域への REQ-ID 混入による check_distribution_boundary の違反、場合は不合格。ただしリポジトリに未追跡ファイル（消去前の draft 等）があると builtin の untracked-residue 検出が exit 1 となるため、draft が消去・追跡済みの時点で実行すること。
  - id: TS-006
    target_item: AG-005
    verification: |-
      1. `git diff --quiet 0c7b5b6a1 -- docs/requirements docs/designs docs/decisions traceability/policy.yaml traceability/derivations.yaml` を実行する。
      2. `bun test src/common/skills/repo-agentdev-integrity/scripts/tests/traceability_policy_content.test.ts` を実行する。
      3. TS-001・TS-002 の全量実行の missing-design.findings が 0 件であることを読む。
    pass_criteria: |-
      1. 終了コード 0（上記パスに差分なし）であること。反例: 要件行テキスト、Design、policy.yaml に差分があれば不合格。
      2. テストが合格すること（optional 登録行はすべて現行要件行で、同一軸で宣言が実在する optional 行がない）。反例: policy.yaml の verification.optional を誤って変更した場合は不合格。
      3. missing-design.findings が 0 件のままであること。

realization_actions:
  - id: RA-001
    concern: repo-agentdev-integrity sidecar への実装の対応宣言の付与（cli.ts 既存キー 3 行、新規キー 3 件）
    responsibility: >-
      component 単位 sidecar（traceability/repo-agentdev-integrity.yaml）は implementation と verification の 2 セクションを持ち、ファイルパス → REQ 行 ID のリスト形式で対応関係を保持する（配置規則の正は docs/designs/commands/case-run/references/traceability-usage.md「対応宣言の作成先は成果物の配布境界で決定する」、docs/designs/integrity/rule-ownership.md）。src/common/skills/repo-agentdev-integrity/ は配布走査対象外の producer-only skill であり、既存宣言は sidecar に置く慣行（ir-076〜080 等）に従う。
    ownership_hints:
      - >-
        traceability/repo-agentdev-integrity.yaml implementation の既存キー `src/common/skills/repo-agentdev-integrity/scripts/cli.ts:`（14〜18 行。REQ-010-087、REQ-129-007、REQ-010-092、REQ-010-093）へ `- REQ-010-005`、`- REQ-010-007`、`- REQ-031-034` を追加
      - >-
        同 implementation セクション末尾（`rules/ir-079.ts:` ブロック 71〜72 行の後）へ新規キー `src/common/skills/repo-agentdev-integrity/engine/targeted-gate.ts:` `- REQ-010-012`、`src/common/skills/repo-agentdev-integrity/rules/ir-063.ts:` `- REQ-010-064`、`src/common/skills/repo-agentdev-integrity/lib/builtin-checks.ts:` `- REQ-010-083` `- REQ-010-084` を既存エントリと同じ様式（2 スペースでパス、4 スペースで REQ）で追加
    intent: >-
      REQ-010-005、REQ-010-007、REQ-010-012、REQ-010-064、REQ-010-083、REQ-010-084、REQ-031-034 を「実装の対応なし」から解消する。既存キーへの追加は既存 REQ リストを並べ替えず末尾へ足す。新規キーのパスは canonical 側で記述する。
    verification_refs: ["TS-001", "TS-004"]
    source_items: ["AG-001", "AG-004"]
  - id: RA-002
    concern: repo-agentdev-integrity sidecar への検証の対応宣言の付与（rules.test.ts 既存キー、新規キー 2 件）
    responsibility: >-
      verification の手動宣言は、検証手段そのものの IR ルールファイルと、IR ルールを検証する rules.test.ts へ置く（traceability-model Design「永続情報と導出可能情報の分離」、REQ-012-061）。導出スコープの .test.ts へ手動宣言を置く場合は導出集合との非交差を前提とする。起動点 scripts/cli.ts への verification 宣言は行わない（cli.ts は要件の実現そのものであり検証テストではない。CR-015）。
    ownership_hints:
      - >-
        traceability/repo-agentdev-integrity.yaml verification の既存キー `src/common/skills/repo-agentdev-integrity/scripts/rules/rules.test.ts:`（95〜96 行。REQ-010-091）へ `- REQ-010-008` を追加（docs/designs/integrity/references/docs-check-scope.md :110-116 の責務分担表による。REQ-010-083 は同表の対象外のため追加しない）
      - >-
        同 verification セクション末尾へ新規キー `src/common/skills/repo-agentdev-integrity/rules/ir-044.ts:` `- REQ-001-002` `- REQ-010-002`、`src/common/skills/repo-agentdev-integrity/rules/ir-024.ts:` `- REQ-010-003` を追加（REQ-001-003 は ir-044.ts の走査対象外のため含めない。CR-012）
    intent: >-
      REQ-001-002、REQ-010-002、REQ-010-003、REQ-010-008 を「検証の対応なし」から解消する。REQ-010-005、REQ-010-012、REQ-010-079、REQ-010-083、REQ-010-007、REQ-001-003、REQ-010-006 は宣言しない（CR-014、CR-015。検証の対応なしに残し、まとまり②で扱う）。
    verification_refs: ["TS-002", "TS-003", "TS-004"]
    source_items: ["AG-002", "AG-003", "AG-004"]
  - id: RA-003
    concern: agentdev-traceability sidecar の lib/check.ts への REQ-010-091 の実装宣言
    responsibility: >-
      src/common/skills/agentdev-traceability/scripts/lib/** の対応関係は traceability/agentdev-traceability.yaml が保持する。lib/check.ts は check の 12 種検査（malformed-declarations を含む）を実装する解析コアであり、同ファイルは配布 skill のため inline に REQ-ID を書けない。
    ownership_hints:
      - >-
        traceability/agentdev-traceability.yaml implementation の既存キー `src/common/skills/agentdev-traceability/scripts/lib/check.ts:`（27〜35 行。REQ-012-056、REQ-012-061、REQ-021-031、REQ-021-032、REQ-107-004〜007）へ `- REQ-010-091` を追加。`scripts/lib/sidecar.ts:`（66〜67 行）には追加しない（CR-001）
    intent: REQ-010-091 を「実装の対応なし」から解消する。検出器 sidecar.ts への宣言は rules.test.ts の手動 verification と導出重複するため置かない。
    verification_refs: ["TS-001", "TS-003"]
    source_items: ["AG-001", "AG-003"]
  - id: RA-004
    concern: workflow skill の 4 sidecar への SKILL.md 実装宣言（lifecycle、inspect-docs、intake-promote、issue-management）
    responsibility: >-
      src/common/skills/agentdev-*/ は配布 skill のため inline に REQ-ID を書けず、各 component の sidecar（traceability/agentdev-workflow-*.yaml、agentdev-issue-management.yaml）の implementation セクションが対応関係を保持する。各 SKILL.md は既に implementation の既存キーとして登録されている。
    ownership_hints:
      - >-
        traceability/agentdev-workflow-lifecycle.yaml implementation の `src/common/skills/agentdev-workflow-lifecycle/SKILL.md:`（6 行）へ `- REQ-011-019`
      - >-
        traceability/agentdev-workflow-inspect-docs.yaml implementation の `src/common/skills/agentdev-workflow-inspect-docs/SKILL.md:`（3 行）へ `- REQ-036-012`、`- REQ-036-016`
      - >-
        traceability/agentdev-workflow-intake-promote.yaml implementation の `src/common/skills/agentdev-workflow-intake-promote/SKILL.md:`（3 行）へ `- REQ-037-002`
      - >-
        traceability/agentdev-issue-management.yaml implementation（47 行）の `src/common/skills/agentdev-issue-management/SKILL.md:` へ `- REQ-049-004`、`- REQ-049-009`、`- REQ-049-010`、`- REQ-049-011`、`- REQ-049-015`、`- REQ-049-016`（verification 側の同パスキー 90 行には追加しない）
    intent: REQ-011-019、REQ-036-012、REQ-036-016、REQ-037-002、REQ-049-004、REQ-049-009、REQ-049-010、REQ-049-011、REQ-049-015、REQ-049-016 を「実装の対応なし」から解消する。SKILL.md 本体は編集しない。
    verification_refs: ["TS-001", "TS-004"]
    source_items: ["AG-001", "AG-004"]
  - id: RA-005
    concern: agentdev-workflow-case-auto sidecar の completion-report.md への REQ-003-028 の実装宣言
    responsibility: >-
      src/common/skills/agentdev-workflow-case-auto/** の対応関係は traceability/agentdev-workflow-case-auto.yaml が保持する。工程別タイムスタンプの記録契約は references/completion-report.md が所有し、design は docs/designs/commands/case-auto/references/observability-and-commit-scope.md が所有する。
    ownership_hints:
      - >-
        traceability/agentdev-workflow-case-auto.yaml implementation の既存キー `src/common/skills/agentdev-workflow-case-auto/references/completion-report.md:`（97 行）へ `- REQ-003-028`。agentdev-workflow-case-run/scripts/run-gate.ts の既存キー（traceability/context-budget.yaml:17）には追加しない（CR-006）
    intent: REQ-003-028 を「実装の対応なし」から解消する。
    verification_refs: ["TS-001", "TS-004"]
    source_items: ["AG-001"]
  - id: RA-006
    concern: installer-host-projection sidecar への REQ-050 系の実装・検証宣言
    responsibility: >-
      scripts/install.ps1、scripts/self-sync.ps1、scripts/self/** の対応関係は traceability/installer-host-projection.yaml が保持する。.ps1 は inline 走査対象外のため sidecar のみで宣言する。
    ownership_hints:
      - >-
        traceability/installer-host-projection.yaml implementation の既存キー `scripts/install.ps1:`（3 行）へ `- REQ-050-002`、`- REQ-050-005`
      - >-
        同 implementation の既存キー `scripts/self-sync.ps1:`（26 行）へ `- REQ-050-003`、`- REQ-050-005`
      - >-
        同 verification の既存キー `scripts/self/release/scripts-layout.test.ts:`（83 行）へ `- REQ-050-010`
    intent: REQ-050-002、REQ-050-003、REQ-050-005 を「実装の対応なし」から、REQ-050-010 を「検証の対応なし」から解消する。
    verification_refs: ["TS-001", "TS-002", "TS-004"]
    source_items: ["AG-001", "AG-002"]
  - id: RA-007
    concern: multi-host-canonical-structure sidecar の gh-command-detector.test.ts への REQ-011-002・REQ-011-014 の検証宣言
    responsibility: >-
      src/common/guards/gh-write/** の対応関係は traceability/multi-host-canonical-structure.yaml が保持する。配布領域のため inline は使えない。導出 tests-dirs は repo-agentdev-integrity 配下のみのため手動宣言が要る。
    ownership_hints:
      - >-
        traceability/multi-host-canonical-structure.yaml verification の既存キー `src/common/guards/gh-write/tests/gh-command-detector.test.ts:`（99〜101 行。REQ-099-013、REQ-099-014）へ `- REQ-011-002`、`- REQ-011-014`
    intent: REQ-011-002、REQ-011-014 を「検証の対応なし」から解消する。
    verification_refs: ["TS-002", "TS-004"]
    source_items: ["AG-002"]
  - id: RA-008
    concern: agentdev-project-extensions sidecar の extension_state.test.ts への REQ-044-002 の検証宣言
    responsibility: >-
      src/common/skills/agentdev-project-extensions/** の対応関係は traceability/agentdev-project-extensions.yaml が保持する。配布 skill のため inline は使えない。導出 tests-dirs 外のため手動宣言が要る。
    ownership_hints:
      - >-
        traceability/agentdev-project-extensions.yaml verification の既存キー `src/common/skills/agentdev-project-extensions/scripts/tests/extension_state.test.ts:`（REQ-002-030、REQ-002-031）へ `- REQ-044-002`
    intent: REQ-044-002 を「検証の対応なし」から解消する。
    verification_refs: ["TS-002", "TS-004"]
    source_items: ["AG-002"]
  - id: RA-009
    concern: producer-only の .test.ts への inline 検証宣言 1 箇所
    responsibility: >-
      src/common/skills/repo-agentdev-integrity/ は copy projection（.opencode/skills/repo-agentdev-integrity/。DEC-065 決定3）を持つ producer-only skill であり、trusted-distribution-gate/distribution_boundary_routing_contract.test.ts（1 行目）は既に inline ADF-COVERS 宣言を持つ。inline 宣言は行頭 `//` コメントの行単位パターン照合で解析される（agentdev-traceability scripts/lib/declarations.ts）。.test.ts は projection 対象外（projection 配下に .test.ts 0 件）のため同期は生じない。copy projection 対象の scripts/check_test_impact.ts（1〜3 行に inline 宣言を持つ）へは追加しない（CR-015）。
    ownership_hints:
      - >-
        src/common/skills/repo-agentdev-integrity/trusted-distribution-gate/distribution_boundary_routing_contract.test.ts の 1 行目 `// ADF-COVERS(verification): REQ-029-008` を `// ADF-COVERS(verification): REQ-029-008, REQ-010-060` へ更新（同期不要。check_distribution_boundary.ts へは追加しない。CR-007）
    intent: >-
      REQ-010-060 を「検証の対応なし」から解消する。既存の inline 宣言と同じ形式で記述し、コード本体は変更しない。traceability/repo-agentdev-integrity.yaml に同ファイルの新規キーを置かない（CR-007）。REQ-019-001〜003 は宣言しない（CR-015）。scripts/check_test_impact.ts とその copy projection は変更しない。
    verification_refs: ["TS-002", "TS-005"]
    source_items: ["AG-002", "AG-003", "AG-004"]

review_dispositions:
  - id: RD-001
    source_ru: RU-0371
    source_item: REQ-003-028 実装対応宣言の欠落（run-gate.ts の meta と workflow 文書の記録契約）
    disposition: covered
    reason_code: covered_by_draft
    reason: AG-001 が対応する。completion-report.md（記録契約）の既存キーへ implementation 宣言を追加する（RA-005、CR-006）。
    evidence:
      path: traceability/agentdev-workflow-case-auto.yaml
      section: implementation
      checked_at_commit: null
    related_removed_items: []
  - id: RD-002
    source_ru: RU-0371
    source_item: REQ-010-005・007・012・064・083・084 実装対応宣言の欠落（integrity checker 3 形態、baseline 非導入設計、targeted-gate.ts、ir-063、builtin-checks）
    disposition: covered
    reason_code: covered_by_draft
    reason: AG-001 が対応する。cli.ts 既存キーへ 005・007、targeted-gate.ts・ir-063.ts・builtin-checks.ts を新規キーとして宣言する（RA-001、CR-004、CR-005）。
    evidence:
      path: traceability/repo-agentdev-integrity.yaml
      section: implementation
      checked_at_commit: null
    related_removed_items: []
  - id: RD-003
    source_ru: RU-0371
    source_item: REQ-011-019 実装対応宣言の欠落（workflow-lifecycle SKILL）
    disposition: covered
    reason_code: covered_by_draft
    reason: AG-001 が対応する。lifecycle SKILL.md は SSoT 遷移定義と STEP resume point の規範を持ち、既存キーへ宣言する（RA-004）。
    evidence:
      path: src/common/skills/agentdev-workflow-lifecycle/SKILL.md
      section: "STEP model 連携（workflow STEP 契約・STEP resume point と会話記憶非依存）"
      checked_at_commit: null
    related_removed_items: []
  - id: RD-004
    source_ru: RU-0371
    source_item: REQ-031-034 実装対応宣言の欠落（targeted-gate.ts CLI 表示）
    disposition: covered
    reason_code: covered_by_draft
    reason: AG-001 が対応する。CLI 表示（printHelp）の実体は scripts/cli.ts であり、既存キーへ宣言する（RA-001）。
    evidence:
      path: src/common/skills/repo-agentdev-integrity/scripts/cli.ts
      section: printHelp（TARGETED DOCS GUARD・EXIT CODES）
      checked_at_commit: null
    related_removed_items: []
  - id: RD-005
    source_ru: RU-0371
    source_item: REQ-036-012・REQ-036-016 実装対応宣言の欠落（inspect-docs SKILL の skill 構造診断）
    disposition: covered
    reason_code: covered_by_draft
    reason: AG-001 が対応する。inspect-docs SKILL.md の既存キーへ宣言する（RA-004）。
    evidence:
      path: src/common/skills/agentdev-workflow-inspect-docs/SKILL.md
      section: "診断単位: skill 構造診断"
      checked_at_commit: null
    related_removed_items: []
  - id: RD-006
    source_ru: RU-0371
    source_item: REQ-037-002 実装対応宣言の欠落（intake-promote SKILL の capture 入口）
    disposition: covered
    reason_code: covered_by_draft
    reason: AG-001 が対応する。会話経由の intake capture の規範を持つ intake-promote SKILL.md の既存キーへ宣言する（RA-004）。REQ 行が指す intake-capture command は src/common/commands/agentdev/ に現存せず（glob 0 件）、SKILL.md:42 の公開知識節が実体である。行名称と実態の乖離（改名・廃止）はまとまり②の候補として記録する。
    evidence:
      path: src/common/skills/agentdev-workflow-intake-promote/SKILL.md
      section: 公開知識節（intake pipeline）対象 workflow・入口
      checked_at_commit: null
    related_removed_items: []
  - id: RD-007
    source_ru: RU-0371
    source_item: REQ-049-004・009・010・011・015・016 実装対応宣言の欠落（agentdev_gh Custom Tool と issue-management skill）
    disposition: covered
    reason_code: covered_by_draft
    reason: AG-001 が対応する。6 行とも agentdev-issue-management SKILL.md の既存キーへ宣言する（RA-004、CR-009）。
    evidence:
      path: src/common/skills/agentdev-issue-management/SKILL.md
      section: Custom Tool agentdev_gh の操作契約・起票時の判定
      checked_at_commit: null
    related_removed_items: []
  - id: RD-008
    source_ru: RU-0371
    source_item: REQ-050-002・003・005 実装対応宣言の欠落（scripts/install.ps1・self-sync.ps1）
    disposition: covered
    reason_code: covered_by_draft
    reason: AG-001 が対応する。installer-host-projection.yaml の install.ps1・self-sync.ps1 の既存キーへ宣言する（RA-006）。
    evidence:
      path: traceability/installer-host-projection.yaml
      section: implementation
      checked_at_commit: null
    related_removed_items: []
  - id: RD-009
    source_ru: RU-0371
    source_item: REQ-051-005・006・009 実装対応宣言の欠落
    disposition: already_satisfied
    reason_code: resolved_before_this_draft
    reason: main 0c7b5b6a1 の traceability check で 3 行とも missing-implementation に含まれない（監督の実測と一致）。本 draft では宣言を追加しない。
    evidence:
      path: traceability/repo-agentdev-integrity.yaml
      section: implementation
      checked_at_commit: null
    related_removed_items: []
  - id: RD-010
    source_ru: RU-0371
    source_item: REQ-117-006 実装対応宣言の欠落
    disposition: already_satisfied
    reason_code: resolved_before_this_draft
    reason: main 0c7b5b6a1 の traceability check で missing-implementation に含まれない（監督の実測と一致）。本 draft では宣言を追加しない。
    evidence:
      path: docs/requirements/REQ-117.md
      section: "要件（REQ-117-006）"
      checked_at_commit: null
    related_removed_items: []
  - id: RD-011
    source_ru: RU-0374
    source_item: REQ-001-002・REQ-001-003 検証対応宣言の欠落（ir-044）
    disposition: partially_covered
    reason_code: deferred_to_follow_up
    reason: REQ-001-002 は AG-002 が対応する（rules/ir-044.ts を verification の新規キーとして宣言。RA-002）。REQ-001-003 は ir-044.ts の走査対象（docs/requirements/*.md）が設計文書を含まないため宣言せず「検証の対応なし」に残し、まとまり②で扱う（CR-012、CR-014）。
    evidence:
      path: src/common/skills/repo-agentdev-integrity/rules/ir-044.ts
      section: relatedReqs と targetGlobs（75〜76 行）
      checked_at_commit: null
    related_removed_items: []
  - id: RD-012
    source_ru: RU-0374
    source_item: REQ-010-002・003・005・006・007・008・012 検証対応宣言の欠落（ir-044・ir-024・integrity checker 3 形態・engine severity 分類・baseline 非導入設計）
    disposition: partially_covered
    reason_code: deferred_to_follow_up
    reason: 3 行（REQ-010-002、REQ-010-003、REQ-010-008）は AG-002 が対応する（ir-044.ts、ir-024.ts、rules.test.ts。RA-002）。REQ-010-005 と REQ-010-012 は候補の cli.ts が起動点としての実装自身であるため宣言しない（CR-015）。REQ-010-006 と REQ-010-007 は検証手段を特定できず宣言しない（CR-013、CR-014）。いずれも「検証の対応なし」に残し、まとまり②で扱う。
    evidence:
      path: docs/requirements/REQ-010.md
      section: "要件（REQ-010-006、REQ-010-007）"
      checked_at_commit: null
    related_removed_items: []
  - id: RD-013
    source_ru: RU-0374
    source_item: REQ-010-060 検証対応宣言の欠落（check_distribution_boundary.ts）
    disposition: covered
    reason_code: covered_by_draft
    reason: AG-002 が対応する。経路を固定する distribution_boundary_routing_contract.test.ts の既存 inline 宣言へ REQ-010-060 を追記する（RA-009、CR-007）。
    evidence:
      path: src/common/skills/repo-agentdev-integrity/trusted-distribution-gate/distribution_boundary_routing_contract.test.ts
      section: 1 行目の inline ADF-COVERS 宣言
      checked_at_commit: null
    related_removed_items: []
  - id: RD-014
    source_ru: RU-0374
    source_item: REQ-010-079 検証対応宣言の欠落（integrity 終了コード規約と全検出事項報告規律）
    disposition: deferred
    reason_code: deferred_to_follow_up
    reason: 本 draft では宣言しない。候補の cli.ts は終了コード契約の実現そのものであり検証テストではないため（監督決定、CR-015）。「検証の対応なし」に残し、optional 登録か行の廃止かの判断はまとまり②で扱う。
    evidence:
      path: src/common/skills/repo-agentdev-integrity/scripts/cli.ts
      section: "Exit codes（353〜354 行）"
      checked_at_commit: null
    related_removed_items: []
  - id: RD-015
    source_ru: RU-0374
    source_item: REQ-010-083 検証対応宣言の欠落（builtin-checks known-corruption-literal）
    disposition: deferred
    reason_code: deferred_to_follow_up
    reason: 本 draft では宣言しない。候補の cli.ts は全量実行の起動点であり検証テストではないため（監督決定、CR-015）。真の検証テスト rules.test.ts:743 は導出機構上、手動宣言できない（CR-002）。「検証の対応なし」に残し、まとまり②で扱う。
    evidence:
      path: src/common/skills/repo-agentdev-integrity/scripts/rules/rules.test.ts
      section: "保持能力の回帰: known-corruption-literal（743 行）"
      checked_at_commit: null
    related_removed_items: []
  - id: RD-016
    source_ru: RU-0374
    source_item: REQ-011-002・REQ-011-014 検証対応宣言の欠落（gh-command-detector.ts）
    disposition: covered
    reason_code: covered_by_draft
    reason: AG-002 が対応する。検出器の回帰テスト gh-command-detector.test.ts の既存キーへ宣言する（RA-007）。
    evidence:
      path: traceability/multi-host-canonical-structure.yaml
      section: verification
      checked_at_commit: null
    related_removed_items: []
  - id: RD-017
    source_ru: RU-0374
    source_item: REQ-019-001・002・003 検証対応宣言の欠落（check_test_impact.ts）
    disposition: deferred
    reason_code: deferred_to_follow_up
    reason: 本 draft では宣言しない。check_test_impact.ts は gate 本体（実装自身）であり専用テストを持たないため（監督決定、CR-015）。「検証の対応なし」に残し、まとまり②で扱う。
    evidence:
      path: src/common/skills/repo-agentdev-integrity/scripts/check_test_impact.ts
      section: 1〜3 行の inline ADF-COVERS 宣言
      checked_at_commit: null
    related_removed_items: []
  - id: RD-018
    source_ru: RU-0374
    source_item: REQ-044-002 検証対応宣言の欠落（check_extensions）
    disposition: covered
    reason_code: covered_by_draft
    reason: AG-002 が対応する。保証 YAML スコープを固定する extension_state.test.ts の既存キーへ宣言する（RA-008）。旧 check_extensions.ts は lib/extensions-integrity.ts へ移植済みで、checker 単体は REQ-044-002 を保持しない。
    evidence:
      path: src/common/skills/agentdev-project-extensions/scripts/tests/extension_state.test.ts
      section: "8〜9 行（Guaranteed YAML scope only）"
      checked_at_commit: null
    related_removed_items: []
  - id: RD-019
    source_ru: RU-0374
    source_item: REQ-050-010 検証対応宣言の欠落（install.ps1 -Mode check）
    disposition: covered
    reason_code: covered_by_draft
    reason: AG-002 が対応する。archive installer 不在を固定する scripts-layout.test.ts の既存キーへ宣言する（RA-006）。
    evidence:
      path: scripts/self/release/scripts-layout.test.ts
      section: "RETIRED_ENTRIES（32〜41 行）"
      checked_at_commit: null
    related_removed_items: []
  - id: RD-020
    source_item: 監督投入 REQ-010-091 実装対応宣言の欠落（agentdev-traceability check.ts の malformed-declarations 検査）
    disposition: covered
    reason_code: covered_by_draft
    reason: AG-001 が対応する。lib/check.ts の既存キーへ宣言する（RA-003、CR-001）。RU-0371・RU-0374 のいずれにも含まれない監督投入の行である。
    evidence:
      path: src/common/skills/agentdev-traceability/scripts/lib/check.ts
      section: malformed-declarations 検査（163〜182 行）
      checked_at_commit: null
    related_removed_items: []

assembly_evidence: []

case_open_hints:
  epic_needed: false
  decomposition:
    scale_reason: >-
      実装スコープシグナル（agentdev-workflow-lifecycle SKILL.md: 影響ファイル数 10 超、個別変更件数 30 超）に該当するため large。影響ファイル 12 件 = sidecar 10 件 + inline 宣言の canonical 1 件（copy projection の同期は生じない）。個別変更は REQ 追加・追記が実装軸 23 行・検証軸 7 編集（REQ 数 9）に新規キーのパス行 5 行を含む約 35 件。
    plan: >-
      Epic 構成なし・単一 Issue（operation_units は OU-001 の 1 件、issue_policy: single）。Definition 変更がないため設計PR はなく、case-open → case-run（実装PR 1 件）→ case-close の direct_case で実施する。実装PR 内では RA-001〜RA-008（sidecar 10 件への追記）と RA-009（inline 1 箇所）を同一 PR で適用し、TS-001〜TS-006 で検証する。REQ-010-007、REQ-001-003、REQ-010-006（CR-014）と REQ-010-005、REQ-010-012、REQ-010-079、REQ-010-083、REQ-019-001〜003（CR-015）は宣言しないため、RA への追加はない。
    waves: []
  wave_hints:
    - "RA-009 の inline 追加は distribution_boundary_routing_contract.test.ts のみで、projection 対象外のため同期は生じない。scripts/check_test_impact.ts とその copy projection には inline 宣言を追加しない（CR-015）。"
    - "RA-001・RA-002 で新規キーを置く位置は各セクション末尾とし、既存キーのブロックを複製しない（YAML の重複キーは check の malformed-declarations で検出される）。"
    - "REQ-010-007、REQ-001-003、REQ-010-006（CR-014）と REQ-010-005、REQ-010-012、REQ-010-079、REQ-010-083、REQ-019-001、REQ-019-002、REQ-019-003（CR-015）は宣言しない（検証の対応なしに残し、まとまり②で扱う）。"
    - "TS-005 手順 3 の cli.ts 全量実行は、未追跡ファイルがあると builtin の untracked-residue 検出で exit 1 となる。draft が消去・追跡済みの時点で実行する。"
  risk_analysis:
    five_boundary_check:
      dependency_boundary: >-
        導出機構（traceability/derivations.yaml の tests-dirs 配下 .test.ts）が import 先モジュールの手動宣言に依存する。lib/builtin-checks.ts、engine/targeted-gate.ts、rules/ir-044.ts、ir-024.ts、ir-063.ts への宣言は rules.test.ts と targeted-gate.test.ts の導出集合を変える。既存の手動 verification（rules.test.ts: REQ-010-091、untracked-residue.test.ts: REQ-010-084、runner-rule-selection.test.ts: REQ-010-087、routing_contract.test.ts: REQ-029-008）との交差を CR-001〜004 と AG-003.7 で回避している。
      client_server_boundary: "該当なし（API や I/O 契約の変更がない）。"
      execution_boundary: >-
        traceability check と derivations CLI が宣言追加後の合格判定を担う。check は構造検査であり pass は要求内容の充足を証明しない（structuralOnly）。inline 宣言の解析は行頭 `//` コメントの行単位照合に限定され、形式を外れる宣言は計上されない。cli.ts（repo-agentdev-integrity）の全量実行は未追跡ファイルがあると untracked-residue で exit 1 となる。
      build_runtime_boundary: >-
        bun test の実行構成に変更なし。inline 宣言はコメント行のため実行時挙動に影響しない。traceability_policy_content.test.ts が policy.yaml の optional 行と宣言の整合を検証する。
      environment_propagation_boundary: >-
        今回変更する inline 宣言は .test.ts のみで copy projection 対象外のため、src/common/skills/repo-agentdev-integrity/ と .opencode/skills/repo-agentdev-integrity/ の copy projection 間の同期は生じない（IR-016）。scripts/check_test_impact.ts は変更しない（CR-015）。.agents/skills/* の junction 経由で配布物を読む環境では sidecar の変更は影響しない。
    case_specific_risks:
      - id: R-1
        boundary: dependency boundary
        risk: >-
          REQ-010-091 を lib/sidecar.ts へ宣言すると rules.test.ts の手動 verification（REQ-010-091）が導出と重複し derived-declaration-conflicts が fail する。REQ-010-083 を rules.test.ts へ手動宣言すると、REQ-010-060 を check_distribution_boundary.test.ts へ手動宣言すると同様に重複する。
        projected_to: ["TS-003"]
      - id: R-2
        boundary: execution boundary
        risk: >-
          既存キーとは別に同名パスのブロックを新設すると YAML の last-wins で既存の対応関係が shadow され、check の malformed-declarations が fail する（REQ-010-091 が要求する検査そのもの）。
        projected_to: ["TS-004"]
      - id: R-3
        boundary: environment propagation boundary, build_runtime boundary
        risk: >-
          copy projection 対象の .ts（scripts/check_test_impact.ts 等）へ inline 宣言を追加すると canonical と copy projection の同期が必要になり、片側だけの変更は IR-016 違反となる（今回は追加しない。CR-015）。配布領域へ誤って inline 宣言を書くと check_distribution_boundary が producer-metadata として違反を検出する。
        projected_to: ["TS-005"]
      - id: R-4
        boundary: execution boundary
        risk: >-
          対象行が verification.optional に登録された状態で verification 宣言を追加すると traceability_policy_content.test.ts が不合格となる。対象 9 行は verification.optional に未登録であることを確認済み。宣言から外した 10 行は optional 登録の選択肢を残すため宣言しない（CR-014、CR-015）。
        projected_to: ["TS-006"]
  significant_change_notice:
    notified_before_save: true
    items:
      - "本 draft は REQ・Decision・Design を変更しない（artifact_actions は空）。要件行テキストと要件文書内の ADF-COVERS 宣言は編集しない。"
      - "scale を large とし、Epic 構成は取らない（単一 Issue、direct_case）。"
      - "検証手段が起動点・実装自身である 7 行（REQ-010-005、REQ-010-012、REQ-010-079、REQ-010-083、REQ-019-001、REQ-019-002、REQ-019-003）と検証手段を特定できない 3 行（REQ-010-007、REQ-001-003、REQ-010-006）は宣言せず「検証の対応なし」に残す（監督決定、CR-014、CR-015）。完了後の検証の対応なしは 16 行（まとまり②の 6 行と今回外した 10 行）。"
  design_coverage_precheck: >-
    REQ 行テキストを変更しないため REQ-021-034（宣言コメント行の追加は意味変更に当たらない）により design 対応事前確認は不要。design 軸の任意登録（design.optional）は宣言追加の範囲外として維持する。
  decision_judgment: >-
    Decision は不要。既存の traceability モデル（sidecar と inline 宣言、導出機構、検証スコープポリシー）に従う対応宣言の追加であり、仕様変更・責務境界変更・既存 REQ・Decision・Design との衝突のいずれもない。Decision 禁止ゲートの 1（仕様変更のみ）と 5（運用ルール）に該当する。AG-003 は既存規則（derivations.yaml・REQ-012-061・duplicate 検出）の適用であり新規範ではない。規則の恒久化が必要ならまとまり②で agentdev-traceability references または Design へ反映する。アーキテクチャ助言サブエージェントの実行条件（Decision 候補、責務境界変更、衝突可能性）はいずれも該当しないため未起動。
  adversarial_review:
    executed: true
    mode: "読み取り専用サブエージェント（oracle）による独立 2 stream（A: 行別の意味正当性 41 行、B: 機械的健全性）"
    findings_total: 14
    accepted: 14
    partially_accepted: 0
    main_reflections:
      - "F-A01 受理: REQ-001-003 を ir-044.ts の verification から外し宣言対象外とする（走査対象が docs/requirements/*.md のみ。CR-012、CR-014）"
      - "F-A02 受理: REQ-010-006 を reporter.ts の verification から外し宣言対象外とする（実装を検証として宣言する役割混同。CR-013、CR-014）"
      - "F-A03 受理: REQ-010-060 の verification を check_distribution_boundary.ts から distribution_boundary_routing_contract.test.ts の inline 宣言追記へ変更（CR-007、AG-003.7）。レビューの「相対 import なし」は誤りで ./distribution-boundary.ts を import するが、その宣言は REQ-029-001〜007 のみのため結論は不変"
      - "F-A05・F-A04 受理: 起動点・実装自身による verification 宣言は行わないこととした（AG-003 の 6、CR-015）。relatedReqs に基づく宣言の性質を AG-002 注記に明記"
      - "F-B01 受理: TS-005 手順 3 の cli.ts 起動コマンドを修正（cwd はリポジトリルート、--json 付与、未追跡ファイルによる exit 1 の注記）"
      - "F-A06・F-A08・F-B02・F-B03・F-B04・F-A07 受理: 説明文・件数・OU 注記・decision_judgment の修正"
      - "F-B05 受理: Q1 は監督回答により (a) に確定（CR-014）。unresolved_questions は 0 件、auto_ready は true"
```

# summary

RU-0371（実装の対応なし 21 行）と RU-0374（検証の対応なし 19 行）に監督投入の REQ-010-091 を加え、実体が main `0c7b5b6a1` に実在することを確認した行へ対応宣言を 1 行ずつ追加するまとまり（work_type: maintenance、scale: large、単一 Issue）。REQ・Design・Decision・policy.yaml・derivations.yaml は変更しない。

- 実装 22 行: sidecar 10 件の既存キーへの追加と、`traceability/repo-agentdev-integrity.yaml` の新規キー 3 件（engine/targeted-gate.ts、rules/ir-063.ts、lib/builtin-checks.ts）。REQ-010-091 は `lib/check.ts` へ（CR-001）。
- 検証 9 行: `scripts/rules/rules.test.ts` へ 1 行、新規キー 2 件（rules/ir-044.ts、rules/ir-024.ts）で 3 行、inline 1 箇所（distribution_boundary_routing_contract.test.ts の既存行へ追記）で 1 行、ほか 3 sidecar の既存キーで 4 行。
- 導出機構との整合: `scripts/rules/rules.test.ts` は `lib/builtin-checks.ts`、`lib/sidecar.ts`、`ir-024.ts`、`ir-044.ts`、`ir-063.ts` を import するため、rules.test.ts の手動 verification は導出集合と交差しない REQ-010-008 のみを追加し、REQ-010-091 の implementation は lib/check.ts へ置く。起動点 `scripts/cli.ts` は verification 宣言先としない（AG-003、CR-001〜004、CR-015）。
- 検証の宣言対象外 10 行: Q1 の 3 行（REQ-010-007、REQ-001-003、REQ-010-006。CR-014）と起動点・実装自身の 7 行（REQ-010-005、REQ-010-012、REQ-010-079、REQ-010-083、REQ-019-001〜003。CR-015）は宣言せず「検証の対応なし」に残し、まとまり②で扱う。未解決 0 件、auto_ready: true。完了後の検証の対応なしは 16 行（まとまり②の 6 行とこの 10 行）。
- 対論型レビュー（STEP-8）: 独立 2 stream・finding 14 件（受理 14）を反映。主な変更は REQ-001-003・REQ-010-006 の宣言取りやめ、REQ-010-060 の宣言先変更、TS-005 のコマンド修正。
