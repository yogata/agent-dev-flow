---
draft_type: req_draft
topic_slug: reference-wording-residue-batch-repair
status: draft
created_at: 2026-12-30T00:28:00+09:00
source_rus: [RU-0364]
---


# draft-data

```yaml
# RU-0364（docs・配布物・scripts の参照・文言・残渣一括是正）の要件ドラフト。
# status は draft（利用者判断 Q1〜Q6 の回答を反映済み。合意項目 15 件・Definition 編集 90 件〔Design 83 件、Decision 5 件、REQ 2 件〕・実現面編集 13 件・実行単位 32 件）。
# Q1〜Q6 の回答（Q1=1a、Q2=2a、Q3=3a、Q4-1=A、Q4-2=A、Q4-3=A、Q5=5a、Q6=6a）を agreed_items・artifact_actions・realization_actions・test_strategy・review_dispositions へ反映済み（決定内容は CR-009）。
# それ以外の合意項目（AG-001〜AG-009、AG-011、AG-012）は、既存の契約（AGENTS.md 最上位制約 9・10、REQ-001-030、document-model Design の旧世代の扱い、ir-governance.md の baseline 撤廃、
# accepted-decision-update-rules、配布 command README の公開 9 コマンド基準、配布 Workflow Skill の命名）と配布物の現行の実在から一意に定まる編集であり、
# 節内編集は assemble-draft-section による組立検査（assembly_evidence 86 件）を通過している。H1 改名 2 件と frontmatter 1 件は組立スクリプトの対象外（一意性はファイル全体の照合で確認）。
# RU は agentdev_handoff: true であり、本ドラフトはその引継ぎ先である（配布物 src/ の文言是正を含む）。REQ・Decision の新規作成は行わない。
work_type: docs_chore

# 対象は docs/designs 32 ファイル（Design 編集 83 件）、docs/decisions 2 ファイル（5 件）、docs/requirements 1 ファイル（2 件）、実現面 13 件のため large。
scale: large

summary: |-
  RU-0364 の検出事項（ISP 19 件、intake 2 成果物 16 item）のうち、既存の契約と実在から一意に定まるものを Design 83 編集・Decision 5 編集・REQ 2 編集・実現面 13 編集として処理する。
  rule-ownership.md の Issue・PR・RU 識別子と旧世代引用、INDEX.md の履歴叙述、IR-064・067 の撤廃済み NG baseline への指示、stale な SSoT ポインタ（document-model.md、case-run.md、workflow-orchestration.md、worktree-test-fallback.md、req-draft-output.md）を現行の所有者へ付け替え、
  内部 lifecycle 段階・内部 workflow の「コマンド」呼称を 13 ファイル 30 編集で統一し、delegation-contracts.md へのフラグメント不一致リンク 6 件を解消し、learning capture 入口の旧表記と処分区分の件数を現行化し、DEC-066 の DEC-071 部分置換の残存記録を除去して決定2 を原文へ復元し、DEC-022 と REQ-009-002 の同型の「4本」を是正し、欠番表へ 18 行を追記する。REQ-099-036 を要約化して REQ-099-010 との重複を解消する。quality-specs.md の空殻節を削除する。
  REQ-23（REQ-099-010 と -036 の重複）は Q1=1a、DESIGN-19（quality-specs.md の空殻節と DEC-001 決定6-4）は Q2=2a として処理し、欠番表の範囲（Q3=3a）、src/ 変更の帰属（Q4-1=A、Q4-2=A、Q4-3=A）、ローカル残存ファイルの削除（Q5=5a）、同型残存の処理範囲（Q6=6a）は利用者の回答どおり確定した。
  RU は agentdev_handoff: true であり、配布物 src/ の文言是正を実現面編集として含む。

auto_gate:
  auto_ready: true
  unresolved_questions: []
  unresolved_conflicts: []
  out_of_repo_operations: []
  stop_reasons: []

agreed_items:
  - id: AG-001
    content: |-
      docs/designs/integrity/rule-ownership.md を現行化する。DESIGN-04 は「ルールドメイン一覧」表の行 34（local-transform。確定廃止済みで現行のルールドメインを持たない）を行削除し、行 36・38・39・40 の Issue・PR・RU 識別子と廃止経緯（「（Issue #1406 移行完了時）。旧機構から extensions 移行で再実装」「RU-0018 / PR #2184」「（Issue #2429、REQ-051）」「Issue #2372」）を除去する。行 39 は「廃止済み Gxx 表記の残存検出。」へ縮める（Gxx 残存検出を定義した REQ-051-005 は取消済みで、現行の所有行は REQ-010-064。Canonical REQ 列は既に REQ-010 (064, 068) を示す）。
      DESIGN-14 は Canonical REQ 列と補足列に混入した旧世代引用（行 10 の「v2:REQ-0107 (013, 022)」、行 29〜31 の「v2:REQ-0115」「v2:REQ-0140」、「重複ルールの解消状況」表の「v2:REQ-0107-013/022」）を除去する。
      DESIGN-21 は「req-impact-map.md との関係」節の IR 削除手順へ、docs/designs/responsibilities/req-impact-map.md:19 が定める「交叉参照の履歴は本ファイルの『## Retired cross-references』節へ再配置する」を加え、現行文書の dangling 参照を除く手順「現行文書の参照も削除する」は保持して両対応表の手順を整合させる（両者は対象が異なる手順であり、置換すると後者が失われる）。
      根拠: AGENTS.md 最上位制約 9（Working Tree ＝「現在の姿」。履歴は Git ログが唯一の原本）、REQ-001-030（永続文書の根拠参照は一時成果物識別子を含まない）、docs/designs/foundations/document-model.md の旧世代要件 ID の扱い（旧世代は履歴参照専用とし、現行判断の根拠として引用しない。REQ-001-013）。行 34 の削除は docs/designs 配下に local-transform への参照が当該行のみであることに基づく。行番号は再採番せず欠番を残す（表は既に欠番を残す運用）。
      REQ 識別子の変化: 行 34 から REQ-009-028/029/032 の 3 件を除去する。対応宣言（ADF-COVERS）は変更しないため、対応宣言の集合は変わらない。
      対象外: RU が挙げる :71-76 のうち行 37（:73）は Issue・PR・RU 識別子を含まないが、「DEC-013 AG-008/009 適用後の IR モデルを所有」「現行 IR 属性から削除し」「一時移行検査 registry」など移行の叙述を含む。現行の IR モデルの記述への書き換えは「一時移行検査 registry」の現行性の判断を要するため変更しない（申し送り）。
  - id: AG-002
    content: |-
      docs/designs/integrity/rules/IR-067-referenced-req-row-existence.md:24 の「導入時点の既知違反（要件分割由来の旧行 ID 引用）は NG baseline で管理する」と、同ファイル :27 の「新規検出（baseline 超過分）」、および同一の撤廃済み機構への指示を持つ docs/designs/integrity/rules/IR-064-unresolved-placeholder.md:24「、baseline で既知を管理する」、:27「既知 48 件は NG baseline（provenance `issue-2372-ir064-initial-baseline`）で管理」を除去する。
      根拠: docs/designs/integrity/references/ir-governance.md:47-51 は NG baseline・IR-055 baseline による免除管理・delta 運用の撤廃を定め（REQ-010-074/079）、全件を新規扱いの直接修正とする。廃止済み機構への指示は現行の検証と矛盾する。IR-064 と IR-067:27 は RU の指摘行外だが同一の撤廃済み機構への指示のため同一処分とする。
      対象外: IR-063-common-policy-identifier-invariant.md:47 は前身検査の廃止の履歴叙述（過去形）であり RU の指摘行外のため変更しない（申し送り）。docs/designs/commands/case-close/references/script-invocation.md:32 の「provenance 付き NG baseline」は case-close の既知欠陥登録の契約（checker 登録経路）であり RU の指摘行外のため変更しない。同箇所は撤廃済み baseline を参照する現行指示として本原則を適用しない唯一の箇所であり、代替経路の決定を要するため本 RU では扱わず、完了報告の申し送りへ挙げる（担当 RU は本 RU では定めない）。
  - id: AG-003
    content: |-
      stale な参照を現行の所有者へ付け替える。DESIGN-12: docs/designs/foundations/document-model.md:101 の「`docs/designs/responsibilities/artifact-contracts.md`「req_draft consumer 4 集合」節」を、当該節が実在する `docs/designs/responsibilities/references/draft-artifacts.md` へ。
      DESIGN-20: docs/designs/skills/agentdev-git-worktree-test-fallback.md:35 の「ir035 」（現行ルール一覧にない識別子）を除去する。RU の「正しい現行 IR への置換先要確認」に対しては、置換先を特定せず識別子を除去する（IR-068 は当該記述の直接の同定根拠にならない）。
      DESIGN-09: docs/designs/commands/case-run.md:138 の「要件の SSoT は REQ-010-012 である。」を REQ-031-029（completed-pr の PR 実在契約）と REQ-010-076（files_checked 空の検査見逃し扱い）へ付け替え、:146 の「REQ-010-012 に基づく」を「REQ-010-076 に基づく」へ付ける。:138 には verify-only closure（PR を作成しない完了経路。lifecycle-state-machine.md:43）との弁別の括弧を加え、用語対の改名は行わない。連動して docs/designs/skills/agentdev-workflow-templates.md:55 の旧節名参照「（v2:REQ-0158-002）」を除去し、case-close 側の参照を現行の節名「targeted docs guard」へ付ける。
      DESIGN-10: docs/designs/commands/case-run/references/workflow-orchestration.md:47 の「（case-run コマンド定義参照）」を「（Workflow Skill `agentdev-workflow-case-run` 参照）」へ。
      INT-08: doc-diagnostics.md:77 の不在 ID「REQ-036-012-151」を REQ-036-006 へ、draft-artifacts.md:61 の同 ID を REQ-036-015 へ。req-draft-output.md:45・69 の分離後の陳腐な自己参照「`artifact-contracts.md`「req_draft 出力構造」節」を「本ファイル「req_draft 出力構造」節」へ。observability-and-commit-scope.md:20 の「（REQ-003-010）」を REQ-003-029 へ付け替える（REQ-003-010 は実在するが壁打ち差戻しを定義する別内容の行で、旧採番由来の家族外参照。L3＝委譲先内部メトリクスの対象外は REQ-003-029「ハーネス内部メトリクス…は ADF 標準の管理対象外」が定義する）。
      REQ 識別子の変化: case-run.md に REQ-031-029 と REQ-010-076 の引用が増え、REQ-010-012 の引用が 2 件減る。doc-diagnostics.md と draft-artifacts.md の REQ-036-012-151 がそれぞれ REQ-036-006、REQ-036-015 になる（いずれも本文の引用であり ADF-COVERS 宣言ではない）。observability-and-commit-scope.md の REQ-003-010 の引用 1 件が REQ-003-029 に入れ替わる。対応宣言の集合は変わらない。
      対象外: docs/designs/integrity/targeted-docs-guard-implementation.md:133・143・146 の REQ-010-012 と同種の誤帰属は RU の範囲外のため変更しない（申し送り）。
  - id: AG-004
    content: |-
      docs/designs/INDEX.md を現行化する。DESIGN-16: :164 のホスト別接続領域の列挙を 4 領域（src/opencode/、src/senpi/、src/codex/、src/antigravity/）へ現行化し、バックエンド×ホスト接続構成の詳細が references/backend-host-connection.md にあることを記す。根拠は docs/designs/foundations/multi-host-canonical-model.md:16・:28 と src/ の実在（4 領域）。
      DESIGN-17: :24 の「本 README」を「本ファイル」へ修正し「（旧 draft 放置検出ルールは Epic #4126 Phase 4 で削除済み）」を除去する。INDEX.md は README ではないため :62「Report の分離」節の「本 README」も「本ファイル」へ修正する。:170 の移行期の履歴叙述（旧 crosswalk の削除処分、joint triage の実施）を除去する。
      DESIGN-22: :221-223 の移行期の引用節（「移送完了まで旧パスと新パスが混在する期間がある」等）を、前後の空行 1 行を保って削除する（docs/designs/ 直下は INDEX.md のみで移行期は終了済み）。根拠は AGENTS.md 最上位制約 9 と REQ-001-030。
      INT-08: 「横断 Design 一覧（`designs/workflows/`）」表の末尾へ docs/designs/workflows/context-budget-execution.md 行（status accepted、責務は同ファイルの目的に基づく）を追加する。根拠は INDEX.md:54-57 の登録規定（同ファイルは docs/designs/workflows/ に実在し INDEX に未掲載）。
      対象外: :203 の「Phase 1-6 実装計画」は言及先が現行の工程体系に対応するかの判断を要するため変更しない（申し送り）。INDEX.md の軽量化（行の責務列の長文の抑制）は本 RU の検出事項に含まれず、完了済みの RU-0363 にも INDEX.md へ反映されていないため、本 RU では扱わない（申し送り）。
  - id: AG-005
    content: |-
      公開コマンドは req-define、backlog-auto、case-auto、phase 系 5 操作、migrate の 9 つであり、case-open・case-ready・case-run・case-close・case-revise は公開コマンドではなく内部 lifecycle 段階、intake・learning・inspect 系（inspect-docs、learning-promote、intake-promote、inspect-promote、backlog-review）は backlog-auto が Workflow Skill として駆動する内部 workflow である（src/common/commands/agentdev/README.md:11・:12、REQ-017:16）。この基準へ呼称を揃える。
      DESIGN-06: docs/designs/commands/case-ready.md の H1「# case-ready Command Design」を「# case-ready Design」へ、:27 の「主フローコマンドである」を「内部 lifecycle 段階（主フロー）である」へ。docs/designs/commands/case-revise.md の H1「# case-revise Command Design」を「# case-revise Design」へ、:17 の「主フローの例外経路コマンドである」を「内部 lifecycle 段階（主フローの例外経路）である」へ。H1 は title と他の command Design の H1（「# X Design」）と同じ形に揃える。連動して docs/designs/skills/agentdev-traceability.md:74 の題名形の名前参照「case-revise Command Design「差分影響の再評価」節」を「case-revise Design「差分影響の再評価」節」へ、同行の「req-define Command Design「トレーサビリティ能力の利用」節」を req-define.md の H1 と同じ「req-define Design「…」節」へ更新する。題名形「X Command Design」で Design を参照する箇所は同所のみである。
      DESIGN-07: 内部 lifecycle 段階を指す「前段コマンド」「後続コマンド」「例外経路コマンド」「当該コマンド」「他コマンド」「構成コマンド」を「前段階」「後続段階」「例外経路段階」「当該段階」「他段階」「構成段階」へ、内部 workflow を指す「子コマンド」「本コマンド」「診断専用コマンド」「intake 系コマンド」を「子 workflow」「本 workflow」「診断専用 workflow」「intake 系 workflow」へ置き換える（13 ファイル 30 編集。case-auto.md:79 の「各コマンド委譲契約」は同文の「委譲工程」に合わせ「各工程委譲契約」へ置き換える）。RU が列挙する行に加え、編集対象ファイル内の同種の残存（review-stage.md:59、case-auto.md:144、agentdev-workflow-backlog-auto.md:65・69）も同じ置換対象とする。
      DESIGN-10: docs/designs/commands/case-run/references/workflow-orchestration.md:47 の「（case-run コマンド定義参照）」は AG-003 で付け替える。:26 のフェーズ名（準備フェーズ、実装フェーズ、提出フェーズ）は配布 Workflow Skill（src/common/skills/agentdev-workflow-case-run/SKILL.md:94-96 の prepare / execute / submit）と一致する現行名であり、RU の「旧フェーズ名」は誤検出のため変更しない（CR-005）。
      対象外: 小文字の「X command Design」は commands/ 領域の Design のカテゴリ名（docs/designs/INDEX.md:82「### command Design 一覧」、docs/designs/foundations/system.md:90「コマンド / 内部 lifecycle 段階 | command Design」）であり題名形の名前参照ではないため、case-run-execution-adapter.md:77・87・130・156・157 と workflows/capture-boundaries.md:153-154 は変更しない。「コマンド」呼称の git grep（本コマンド|子コマンド|前段コマンド|後続コマンド|構成コマンド|例外経路コマンド）は全編集の適用後も docs/designs に 5 行を残すが、いずれも正当な文言のため変更しない: intake-promote.md:134 の「前段コマンドの Design は現行構造では存在せず」（存在しない旧 command Design についての否定文であり :135 の修正の前提として正確）、case-open.md:178 と review-stage.md:186（公開コマンド req-define への言及）、IR-078-named-reference-resolution.md:45（所有者表現のパターン例「本 Gate・本コマンド 等」）、completion-report.md:26（完了報告の共通必須フィールド「次のコマンド / 後続コマンド / 終端コマンド」。値は公開コマンドのパス）。stop-propagation.md:42 のフェーズ名も SKILL と一致するため変更しない。case-run.md と配布 SKILL.md のフェーズ名の並存は申し送り。配布側の同文 src/common/skills/agentdev-workflow-backlog-auto/references/integration-knowledge.md:32「本コマンドが確定しない」は src/（配布物）にあり RU の列挙にないため RU-0365 へ申し送る（Q4-3=A）。
      H1 の改名（ACT-DESIGN-033・ACT-DESIGN-035）は見出し自体の編集であり組立スクリプトの対象外。oldText の一意性はファイル全体の照合で確認している。REQ 識別子は増減しない。
  - id: AG-006
    content: |-
      docs/designs/commands/backlog-auto.md:29、case-auto.md:194、case-close.md:62・66、case-run.md:59、req-define.md:141 の委譲結果サマリへのリンク 6 件を、「../workflows/delegation-contracts.md#親セッション向け委譲結果サマリ」から、当該 H1 が実在する「../workflows/references/result-summary-and-fallback.md#親セッション向け委譲結果サマリ」（:8）へ付け替える。
      根拠: delegation-contracts.md には当該 H1 がなく、references/result-summary-and-fallback.md:8 にのみ実在する。RU の 7 件のうち traceability-usage.md:53 は現行 corpus に該当リンクがない（解消済み）ため変更しない。
  - id: AG-007
    content: |-
      learning-capture はコマンドでも skill でもなく会話経由の learning capture であり、inbox 記録は `agentdev-workflow-learning-promote` スキル「公開知識節（learning capture 入口と learning pipeline 共通知識）」節が担う（src/common/commands/agentdev/README.md:12、.agentdev/README.md:13 の intake capture の記述様式と同一）。この様式へ旧表記「learning-capture（スキル）」「`learning-capture`」を置き換える。対象は Design の docs/designs/integrity/integrity-contracts.md:55・56、docs/designs/skills/agentdev-workflow-backlog-auto.md:144（ACT-DESIGN-075〜077）と、Design 領域外の docs/guides/glossary.md:17、docs/guides/command-selection.md:18、docs/guides/intake-learning-backlog-flow.md:71・78、.agentdev/README.md:13・51（RA-001）。
      learning-promote.md Design の処分区分の件数を現行化する。docs/designs/commands/learning-promote.md:23「11廃棄判定カテゴリ」を「処分区分 7カテゴリ」へ、:70「（11カテゴリ + duplicate）」を「（処分区分 7カテゴリ + duplicate）」へ。根拠は配布 references の処分区分「7カテゴリ + duplicate」（src/common/skills/agentdev-workflow-learning-promote/references/disposition-and-artifacts.md:18）。
      docs/designs/commands/intake-promote/references/intake-pipeline.md:111 の廃止済み commands/intake-from-github.md への案内を行削除する（当該ファイルは不存在）。
      対象外: Design 名 learning-capture（references/learning-capture.md）とそのリンク・参照（learning-promote.md:138、learning-pipeline.md:62・75、learning-capture.md 自身、docs/designs/INDEX.md:95、docs/designs/foundations/system.md:62）は変更しない。docs/requirements/REQ-038.md:26（要件行 REQ-038-008）の「learning-capture」は活動名（現行語 learning capture のハイフン形）であり旧スキル名の残渣ではないため変更しない。REQ-041.md:53 の「learning-capture」は一括処理対象の列挙であり本 RU では変更しない（申し送り）。docs/reports/** の記述は履歴領域であり対象外。src/ の learning-capture 旧表記 3 件（agentdev-quality-gates/SKILL.md:35、agentdev-workflow-backlog-auto/SKILL.md:206、agentdev-req-file-manager/references/numbering-and-validation.md:195）は RU 本文が挙げておらず、RU-0365 へ申し送る（Q4-2=A）。
      Design 領域外の編集（docs/guides、.agentdev/README.md）は artifact_actions に含めず realization_actions RA-001 に記録する。
  - id: AG-008
    content: |-
      docs/designs/responsibilities/references/terminology-policy.md:115 の「実測立証を前提とする（DEC-047 の限定例外）。」から「（DEC-047 の限定例外）」を除去する。
      根拠: DEC-047 は status: superseded（superseded_by: DEC-082）であり、DEC-082 は同例外の解消を明記する。prh 辞書は consumer 側の資産であり（REQ-053-001、REQ-094:36）本文の「実測立証を前提とする」規定は維持する。
  - id: AG-009
    content: |-
      docs/decisions/DEC-066.md から DEC-071 による部分置換の記録を除去し、決定2 を原文へ復元する。対象は frontmatter の supersede_note（:8）、本文冒頭の部分置換記録（:13-14）、決定2 の括弧（:25-27）、結果と影響の「（当時の3本化、現行は DEC-071 部分置換後の REQ-050-001 の4本）」（:41-42）。決定2 は「2. scripts/setup-hooks.ts を scripts/ 直下の公開入口に追加する。DEC-021（scripts 公開入口の2本固定）を3本へ拡張する限定変更とし、REQ-050-001 を更新する。セットアップは worktree 環境で冪等に動作する。」へ、結果と影響は「REQ-050-001 の3本化、.gitattributes の eol=lf 追加、」へ戻す。同種の現行断言「（現行の正は REQ-050-001 の4本）」が docs/decisions/DEC-022.md:53（決定9）に残るため、AG-013 で 3本 へ合わせる（Q6=6a）。
      根拠: DEC-079 は DEC-071 を supersede して切替入口（scripts/switch-github-route.ps1）を廃止し公開入口を 3 本とし、DEC-071 による DEC-066 決定2 の部分置換は失効した（部分置換にまたがる整理は DEC-079 による統合整理で完了している）。DEC-066 に残るのは (i) 部分置換を現行のものとして記す履歴注記（supersede_note、本文冒頭の部分置換記録）と (ii) 決定2 に挿入された「DEC-071 により部分置換済み。現行の公開入口集合の正は REQ-050-001 の4本」の無効条項である。(i) は非意味修正 6（履歴注記の修正）、(ii) は単一 Decision 内の無効条項の除去（原文への復元）であり、いずれも accepted-decision-update-rules.md:23・:27-28 の直接更新の範囲で、:29・:46 の「複数 Decision にまたがる部分置換の整理」には該当しない（編集は DEC-066 の 1 本に限り、部分置換の構造は変更しない）。DEC-021:8 と DEC-049:8 の部分置換記録は置換元（DEC-066、DEC-069・077）が現に有効なため対象外とする。明示承認（:48）は本ドラフトの Definition 受入（利用者による Q6=6a の回答と case-ready での確定）とし、承認と編集箇所の記録先は case-open が作成する設計 PR の本文（DEC-066 の 4 箇所、DEC-022:53、REQ-009-002）と case-run の完了報告とする。「過去版を無言で書き換えない」（:52）は設計 PR の本文へ編集箇所と復元文の由来（commit a68e2cce5 の前の原文）を明記して満たす。Design のチェックリスト（docs/designs/skills/agentdev-decision-file-manager.md「accepted Decision 直接編集チェックリスト」）の事前確認の通過を TS-009 で記録する。復元文は部分置換記録の挿入前（commit a68e2cce5 の前）の原文と逐語一致し、決定の意味は変わらない（決定2 の「2本を3本へ拡張する限定変更」は現行の 3 本と整合する）。DEC-066 の frontmatter に DEC-071 への relations はないため追加の整理は不要。`updated` は編集に含めない（case-open 側で計測）。
      frontmatter の supersede_note 削除（ACT-DECISION-001）は見出し節を持たないため組立スクリプトの対象外。一意性はファイル全体の照合で確認している。
  - id: AG-010
    content: |-
      docs/designs/foundations/numbering-policy.md「要件行の欠番の記録」節の表へ、現行実定義が持つ既知欠番のうち RU が指名する REQ-103-002〜012（11 行）、REQ-099-025・032・033・041（4 行）、REQ-111-027・028（2 行）と、取消済みの REQ-051-009（1 行。RU-0361 で取消され、表に追記されなかった）の計 18 行を末尾へ追記する（1 行 1 欠番の既存の運用に従う）。
      引き継ぎ先: REQ-099-032 は同一親の行 035、REQ-051-009 は REQ-010 の行 069、REQ-103-002〜012 はなし（判断方法の 3 分類は DEC-048 と Design が所有し REQ 行は不在）、REQ-099-025 はなし（DEC-082）、REQ-099-033 はなし（DEC-079）、REQ-099-041 はなし、REQ-111-027・028 はなし（REQ-111.md の履歴に行としての実在がない採番欠番）。
      根拠: numbering-policy.md:63「要件行の取り消し・移管で生じた行連番の欠番は埋めず、本節の表に記録する」。表は機械消費されない（抽出器は存在しない）。
      追記範囲は利用者判断（Q3=3a）により上記 18 行とした。走査は各 REQ の 1〜最大行番号の間の欠番を数える。表に未記録の欠番はほかに 265 行あり（REQ-006 の 001〜104、REQ-010 の 013〜058、REQ-053 の 004〜039 のうち 30 行等）、本 RU では扱わない。
  - id: AG-011
    content: |-
      .gitignore:16 の `.agentdev/config/github-route.json` 規則を行削除する（DEC-079 が経路選択機構を廃止し、main に読み取りコードはない）。
      scripts/install.ps1:234 のコメント「consumer 配布経路（本入口、package-release-archive.ps1）」を「consumer 配布経路（本入口）」へ修正する（package-release-archive.ps1 は廃止済み）。
      scripts/self/release/distribution-exclusion-consistency.test.ts:34 の未使用定数 CANON_REL を行削除する（ファイル内に定義 1 件のみで参照なし）。
      src/common/skills/agentdev-workflow-case-run/scripts/README.md の構成図へ実在する試験 process-conformance.test.ts と split-routing-pins.test.ts を追加する（RU の挙げる startup-cadence-pins.test.ts は不存在のため追加しない）。
      これらは Definition 成果物でないため realization_actions（RA-002・RA-003）に記録する。ローカルの未追跡ファイル `.agentdev/config/github-route.json` の削除は承認済み（Q5=5a）のため、ignore 規則の削除と同時に RA-002 で削除する。
  - id: AG-012
    content: |-
      src/common/skills/agentdev-workflow-lifecycle/references/reference-resolution.md:4 の「source / projection 責務境界を定める Decision である」を「source / projection 責務境界を定めるマルチホスト原本モデル Design である」へ置き換え、同ファイル :69 の参照節「「OpenCode ソース・プロジェクション分離」を定める Decision（source / projection 責務境界の原本）」を「`multi-host-canonical-model` Design（source / projection 責務境界の原本）」へ置き換える（:4 のみを直すと同一ファイル内で「原本＝Design」と「原本＝Decision」が併存する）。根拠: 配置・投影モデル（配備形態）はマルチホスト原本モデル Design が定義し（docs/designs/foundations/multi-host-canonical-model.md:16・:18、INDEX.md:164）、配布物から Design は名前で参照できる（同行の `lifecycle-state-machine` Design、src/common/README.md の「マルチホスト原本モデル Design「…」節」の先例）。Decision 文書を配布物から参照する形式は制約 10（配布物ゼロ汚染）に照らして Design 名参照へ統一する。
      src/common/skills/agentdev-project-extensions/SKILL.md:146 の「判断基準は artifact-responsibilities Design「重複許容基準適用例集」の「適用パターン1: project extensions boilerplate」に準拠する。」を「判断基準は前述の適用パターンに準拠する。」へ置き換える（:145 が同じ適用パターンを参照済み。:145-146 は段落を挟まない連続行）。
      これらは Definition 成果物でないため realization_actions RA-004 に記録する。帰属は RU-0364 に含める（Q4-1=A）。
  - id: AG-013
    content: |-
      DEC-066 と同型の現行断言「REQ-050-001 の4本」を修正する。docs/decisions/DEC-022.md:53（決定9）の「（現行の正は REQ-050-001 の4本）」を「（現行の正は REQ-050-001 の3本）」へ、docs/requirements/REQ-009.md:23（REQ-009-002）の「（現行は REQ-050-001 の4本構成、モード、誤実行防止）」を「（現行は REQ-050-001 の3本構成、モード、誤実行防止）」へ修正する（ACT-DECISION-005、ACT-REQ-001）。
      根拠: REQ-050.md:21（REQ-050-001）は公開入口を 3 本と定め、DEC-079 が DEC-071 を supersede して切替入口を廃止したため、「4本」は現行と矛盾する無効条項である。repo 全域の「REQ-050-001 の4本」は DEC-022:53、DEC-066:26・42、REQ-009:23 の 4 行のみであり、scripts/・src/ に同文言を pin する試験はない。DEC-022:53 は AG-009 と同じ単一 Decision 内の無効条項の整理（accepted-decision-update-rules.md:27-28）であり、REQ-009-002 は本数を REQ-050 が所有する旨の括弧内の数値の是正で要件の意味は変わらない。いずれも RU の検出事項外であるが、本 RU で修正する（Q6=6a）。承認の記録先は AG-009 と同じ設計 PR の本文とする。対象外: DEC-022:8 の supersede_note は DEC-079.md:11 が例外の置換対象に挙げておらず、残存可否が Decision 横断の整理を要するため変更しない（申し送り）。
  - id: AG-014
    content: |-
      REQ-099-010（docs/requirements/REQ-099.md:27）と REQ-099-036（:50）の実質重複を、-036 の要約化により解消する。-036 は「導入先リポジトリには、OpenCode、Senpi、Codex、Antigravity の各単独と空でない全組み合わせを選んで導入できること。全てを外した空の選択は導入の選択肢に含めないこと」から、-010 と重複する組み合わせの列挙を除いた「導入先リポジトリの導入では、配置対象ホストの選択に空の選択を含めないこと（選択肢の集合は REQ-099-010 が所有する）」へ更新する（ACT-REQ-002 の 1 行編集）。
      根拠: -036 に固有の内容は「空の選択を導入の選択肢に含めない」の明示のみであり、選択肢の集合は REQ-099-010 が所有する。RU が第三重奏と挙げる REQ-099-020（:37）は選択された組み合わせに応じて配置・検査を行うという別の要件であり重複ではない（CR-007）。行は存続するため REQ-099-036 を参照する sidecar 4 件・試験 5 箇所・Design の ADF-COVERS 1 件は変更不要（scripts-behavior.test.ts:762・:823 は更新後も -036 に残る「空の選択を含めない」を検証しており有効）。利用者判断 Q1=1a による。
  - id: AG-015
    content: |-
      docs/designs/quality/quality-specs.md:35-39 の「## 必須シナリオ（10シナリオ）」節は「必須シナリオ（S-001..S-010）説明中の RU-xxxx 設計根拠参照を除去し…」という計画文のみを持ち、S-001..S-010 の定義は docs 全域に存在しない。節名を名前で参照する箇所はなく（「必須シナリオ」は DEC-001.md:119 と当該節のみ）、traceability にも同節を引用する宣言がないため、前後の空行を保って節を削除する（ACT-DESIGN-083。節削除のため組立スクリプトの対象外）。
      根拠: AGENTS.md 最上位制約 9（現在の姿のみを記す）。DEC-001.md:119「Design が定義する 10 件の必須シナリオをすべて通過する」の条件の無効化は意味変更であり後継 Decision が必須であるため（accepted-decision-update-rules.md:62）、本 RU には含めない。利用者判断 Q2=2a により、DEC-001 決定6-4 の整理と、10 シナリオの定義の所在を Design と記す 3 文書（document-type-responsibilities.md:122、agentdev-decision-file-manager.md:178-179、accepted-decision-update-rules.md:62-64）の記述は後継 Decision を要する別 RU として切り出す。

artifact_actions:
  - id: ACT-DESIGN-001
    artifact: design
    operation: update
    target_design:
      operation: update
      domain: integrity
      slug: rule-ownership
    target: docs/designs/integrity/rule-ownership.md
    target_area: "## req-impact-map.md との関係"
    source_items: ["AG-001"]
    oldText: "- IR の削除時: 両対応表から当該行を除去する。現行文書の参照も削除する。"
    newText: "- IR の削除時: 両対応表から当該行を除去し、現行文書の参照も削除する。交叉参照の履歴は `../responsibilities/req-impact-map.md`「Retired cross-references」節へ再配置する。"
    content: |-
      「req-impact-map.md との関係」節の IR 削除手順へ、req-impact-map.md:19 が定める履歴節への再配置規定を加え、現行文書の dangling 参照を除く手順「現行文書の参照も削除する」は保持して両対応表の手順を整合させる（両者は対象が異なる手順であり、置換すると後者が失われる）（現行 :21）。oldText はファイル全体で一意である。組立検査は assembly_evidence のとおり。
  - id: ACT-DESIGN-002
    artifact: design
    operation: update
    target_design:
      operation: update
      domain: integrity
      slug: rule-ownership
    target: docs/designs/integrity/rule-ownership.md
    target_area: "## ルールドメイン一覧"
    source_items: ["AG-001"]
    oldText: "REQ-002 (046), v2:REQ-0107 (013, 022)"
    newText: "REQ-002 (046)"
    content: |-
      行 10 の Canonical REQ 列から旧世代引用「v2:REQ-0107 (013, 022)」を除去する（現行 :49）。oldText はファイル全体で一意である。組立検査は assembly_evidence のとおり。
  - id: ACT-DESIGN-003
    artifact: design
    operation: update
    target_design:
      operation: update
      domain: integrity
      slug: rule-ownership
    target: docs/designs/integrity/rule-ownership.md
    target_area: "## ルールドメイン一覧"
    source_items: ["AG-001"]
    oldText: "規範語ではなく必達要件判定に基づく検証（v2:REQ-0115-044 から REQ-010 に移管）"
    newText: "規範語ではなく必達要件判定に基づく検証"
    content: |-
      行 29 の補足列から旧世代引用の移管記録「（v2:REQ-0115-044 から REQ-010 に移管）」を除去する（現行 :66）。oldText はファイル全体で一意である。組立検査は assembly_evidence のとおり。
  - id: ACT-DESIGN-004
    artifact: design
    operation: update
    target_design:
      operation: update
      domain: integrity
      slug: rule-ownership
    target: docs/designs/integrity/rule-ownership.md
    target_area: "## ルールドメイン一覧"
    source_items: ["AG-001"]
    oldText: "QG-1〜QG-4 定義、機械化境界、実装マッピング（v2:REQ-0115 から REQ-010 に移管）"
    newText: "QG-1〜QG-4 定義、機械化境界、実装マッピング"
    content: |-
      行 30 の補足列から旧世代引用の移管記録「（v2:REQ-0115 から REQ-010 に移管）」を除去する（現行 :67）。oldText はファイル全体で一意である。組立検査は assembly_evidence のとおり。
  - id: ACT-DESIGN-005
    artifact: design
    operation: update
    target_design:
      operation: update
      domain: integrity
      slug: rule-ownership
    target: docs/designs/integrity/rule-ownership.md
    target_area: "## ルールドメイン一覧"
    source_items: ["AG-001"]
    oldText: "v2:REQ-0140, REQ-010 (003)"
    newText: "REQ-010 (003)"
    content: |-
      行 31 の Canonical REQ 列から「v2:REQ-0140, 」を除去する（現行 :68）。oldText はファイル全体で一意である。組立検査は assembly_evidence のとおり。
  - id: ACT-DESIGN-006
    artifact: design
    operation: update
    target_design:
      operation: update
      domain: integrity
      slug: rule-ownership
    target: docs/designs/integrity/rule-ownership.md
    target_area: "## ルールドメイン一覧"
    source_items: ["AG-001"]
    oldText: "| 34 | local-transform（ローカル版変換資産） | REQ-009 (028, 029, 032) | runtime-package-boundary.md | **確定廃止**（PR#1195 で transform/ 完全削除、REQ-009-004/009/028 確定廃止昇格）。変換用プロンプト、レビュー用プロンプト、変換仕様の要件は全て廃止済み。link mode の現行契約は `runtime-package-boundary.md` が所有する |\n"
    newText: ""
    content: |-
      行 34（local-transform。確定廃止済みで現行のルールドメインを持たない）を行削除する。行番号は再採番せず欠番を残す（現行 :71）。oldText はファイル全体で一意である。組立検査は assembly_evidence のとおり。
  - id: ACT-DESIGN-007
    artifact: design
    operation: update
    target_design:
      operation: update
      domain: integrity
      slug: rule-ownership
    target: docs/designs/integrity/rule-ownership.md
    target_area: "## ルールドメイン一覧"
    source_items: ["AG-001"]
    oldText: "正常系 ok=true 確認済み（Issue #1406 移行完了時）。旧機構から extensions 移行で再実装 |"
    newText: "正常系 ok=true 確認済み |"
    content: |-
      行 36 の補足列から「（Issue #1406 移行完了時）。旧機構から extensions 移行で再実装」を除去する（現行 :72）。oldText はファイル全体で一意である。組立検査は assembly_evidence のとおり。
  - id: ACT-DESIGN-008
    artifact: design
    operation: update
    target_design:
      operation: update
      domain: integrity
      slug: rule-ownership
    target: docs/designs/integrity/rule-ownership.md
    target_area: "## ルールドメイン一覧"
    source_items: ["AG-001"]
    oldText: "（hard 6規則 + warn 1規則、RU-0018 / PR #2184）"
    newText: "（hard 6規則 + warn 1規則）"
    content: |-
      行 38 の補足列から「、RU-0018 / PR #2184」を除去する（現行 :74）。oldText はファイル全体で一意である。組立検査は assembly_evidence のとおり。
  - id: ACT-DESIGN-009
    artifact: design
    operation: update
    target_design:
      operation: update
      domain: integrity
      slug: rule-ownership
    target: docs/designs/integrity/rule-ownership.md
    target_area: "## ルールドメイン一覧"
    source_items: ["AG-001"]
    oldText: "廃止済み Gxx 表記の残存検出（Issue #2429、REQ-051）。旧 Gxx 連番検査（起点番号固定・欠番なし・重複なし、Issue #2372）は連番制度廃止に伴い置換済み。"
    newText: "廃止済み Gxx 表記の残存検出。"
    content: |-
      行 39 の補足列を「廃止済み Gxx 表記の残存検出。」へ縮め、Issue 番号と、取消済みの REQ-051 への参照（Gxx 残存検出を定義した行は取消済みで、現行の所有行は REQ-010-064。Canonical REQ 列は既に REQ-010 (064, 068) を示す）、連番制度廃止に伴い置換済みの旧 Gxx 連番検査の記述を除去する（現行 :75）。oldText はファイル全体で一意である。組立検査は assembly_evidence のとおり。
  - id: ACT-DESIGN-010
    artifact: design
    operation: update
    target_design:
      operation: update
      domain: integrity
      slug: rule-ownership
    target: docs/designs/integrity/rule-ownership.md
    target_area: "## ルールドメイン一覧"
    source_items: ["AG-001"]
    oldText: "テンプレート・code span・括弧内等の許容条件付き（Issue #2372）。"
    newText: "テンプレート・code span・括弧内等の許容条件付き。"
    content: |-
      行 40 の補足列から「（Issue #2372）」を除去する（現行 :76）。oldText はファイル全体で一意である。組立検査は assembly_evidence のとおり。
  - id: ACT-DESIGN-011
    artifact: design
    operation: update
    target_design:
      operation: update
      domain: integrity
      slug: rule-ownership
    target: docs/designs/integrity/rule-ownership.md
    target_area: "## 重複ルールの解消状況"
    source_items: ["AG-001"]
    oldText: "REQ-002-005/046, v2:REQ-0107-013/022, REQ-038-002"
    newText: "REQ-002-005/046, REQ-038-002"
    content: |-
      「重複ルールの解消状況」表の Canonical REQ 列から「v2:REQ-0107-013/022, 」を除去する（現行 :150）。oldText はファイル全体で一意である。組立検査は assembly_evidence のとおり。
  - id: ACT-DESIGN-012
    artifact: design
    operation: update
    target_design:
      operation: update
      domain: integrity
      slug: rules/IR-067-referenced-req-row-existence
    target: docs/designs/integrity/rules/IR-067-referenced-req-row-existence.md
    target_area: "# IR-067: referenced-req-row-existence"
    source_items: ["AG-002"]
    oldText: "retired ディレクトリ、`docs/reports/`。導入時点の既知違反（要件分割由来の旧行 ID 引用）は NG baseline で管理する |"
    newText: "retired ディレクトリ、`docs/reports/` |"
    content: |-
      IR-067 の Field/Value 表の末尾から、撤廃済みの NG baseline への指示「導入時点の既知違反（…）は NG baseline で管理する」を除去する（現行 :24）。oldText はファイル全体で一意である。組立検査は assembly_evidence のとおり。
  - id: ACT-DESIGN-013
    artifact: design
    operation: update
    target_design:
      operation: update
      domain: integrity
      slug: rules/IR-067-referenced-req-row-existence
    target: docs/designs/integrity/rules/IR-067-referenced-req-row-existence.md
    target_area: "# IR-067: referenced-req-row-existence"
    source_items: ["AG-002"]
    oldText: "新規検出（baseline 超過分）は引用先の再同定"
    newText: "新規検出は引用先の再同定"
    content: |-
      IR-067 の triage_action から「（baseline 超過分）」を除去する（同一の撤廃済み機構への指示が同ファイルに残存するため）（現行 :27）。oldText はファイル全体で一意である。組立検査は assembly_evidence のとおり。
  - id: ACT-DESIGN-014
    artifact: design
    operation: update
    target_design:
      operation: update
      domain: integrity
      slug: rules/IR-064-unresolved-placeholder
    target: docs/designs/integrity/rules/IR-064-unresolved-placeholder.md
    target_area: "# IR-064: unresolved-placeholder"
    source_items: ["AG-002"]
    oldText: "裸出力の様式確定（backtick 包囲の義務化等）は未確定のため heuristic とし、baseline で既知を管理する |"
    newText: "裸出力の様式確定（backtick 包囲の義務化等）は未確定のため heuristic とする |"
    content: |-
      IR-064 の Field/Value 表から「、baseline で既知を管理する」を除去する（同一の撤廃済み機構への指示）（現行 :24）。oldText はファイル全体で一意である。組立検査は assembly_evidence のとおり。
  - id: ACT-DESIGN-015
    artifact: design
    operation: update
    target_design:
      operation: update
      domain: integrity
      slug: rules/IR-064-unresolved-placeholder
    target: docs/designs/integrity/rules/IR-064-unresolved-placeholder.md
    target_area: "# IR-064: unresolved-placeholder"
    source_items: ["AG-002"]
    oldText: "ID プレースホルダー裸出力の新規検出は backtick・括弧への整形容式化または具体 ID 解決。既知 48 件は NG baseline（provenance `issue-2372-ir064-initial-baseline`）で管理 |"
    newText: "ID プレースホルダー裸出力の新規検出は backtick・括弧への整形容式化または具体 ID 解決 |"
    content: |-
      IR-064 の Field/Value 表から「既知 48 件は NG baseline（provenance …）で管理」を除去する（同一の撤廃済み機構への指示）（現行 :27）。oldText はファイル全体で一意である。組立検査は assembly_evidence のとおり。
  - id: ACT-DESIGN-016
    artifact: design
    operation: update
    target_design:
      operation: update
      domain: foundations
      slug: document-model
    target: docs/designs/foundations/document-model.md
    target_area: "## 作業領域と状態の境界"
    source_items: ["AG-003"]
    oldText: "正規定義は `docs/designs/responsibilities/artifact-contracts.md`「req_draft consumer 4 集合」節を SSoT とする"
    newText: "正規定義は `docs/designs/responsibilities/references/draft-artifacts.md`「req_draft consumer 4 集合」節を SSoT とする"
    content: |-
      req_draft consumer 4 集合の正規定義の所在を、当該節が実在する references/draft-artifacts.md へ付け替える（現行 :101）。oldText はファイル全体で一意である。組立検査は assembly_evidence のとおり。
  - id: ACT-DESIGN-017
    artifact: design
    operation: update
    target_design:
      operation: update
      domain: skills
      slug: agentdev-git-worktree-test-fallback
    target: docs/designs/skills/agentdev-git-worktree-test-fallback.md
    target_area: "## 帰属確認手順（worktree・実行形態環境差の検査失敗）"
    source_items: ["AG-003"]
    oldText: "本手順は ir035 worktree 誤検出、"
    newText: "本手順は worktree 誤検出、"
    content: |-
      「ir035 」（現行ルール一覧にない識別子）を除去する（現行 :35）。oldText はファイル全体で一意である。組立検査は assembly_evidence のとおり。
  - id: ACT-DESIGN-018
    artifact: design
    operation: update
    target_design:
      operation: update
      domain: commands
      slug: case-run
    target: docs/designs/commands/case-run.md
    target_area: "## verification-only PR（実装差分なし、検証のみ）"
    source_items: ["AG-003"]
    oldText: "PR（verification-only PR）を作成する場合がある。要件の SSoT は REQ-010-012 である。"
    newText: "PR（verification-only PR。PR を作成しない verify-only closure とは別の完了経路である）を作成する場合がある。要件の SSoT は REQ-031-029（completed-pr の PR 実在契約）と REQ-010-076（files_checked 空の検査見逃し扱い）である。"
    content: |-
      verification-only PR 節の SSoT 引用を REQ-031-029（completed-pr の PR 実在契約）と REQ-010-076（files_checked 空の検査見逃し扱い）へ付け替え、verify-only closure（PR を作成しない完了経路）との弁別を括弧で加える（現行 :138）。oldText はファイル全体で一意である。組立検査は assembly_evidence のとおり。
  - id: ACT-DESIGN-019
    artifact: design
    operation: update
    target_design:
      operation: update
      domain: commands
      slug: case-run
    target: docs/designs/commands/case-run.md
    target_area: "## verification-only PR（実装差分なし、検証のみ）"
    source_items: ["AG-003"]
    oldText: "REQ-010-012 に基づく verification-only 判定を行う"
    newText: "REQ-010-076 に基づく verification-only 判定を行う"
    content: |-
      「REQ-010-012 に基づく」を「REQ-010-076 に基づく」へ付け替える（現行 :146）。oldText はファイル全体で一意である。組立検査は assembly_evidence のとおり。
  - id: ACT-DESIGN-020
    artifact: design
    operation: update
    target_design:
      operation: update
      domain: skills
      slug: agentdev-workflow-templates
    target: docs/designs/skills/agentdev-workflow-templates.md
    target_area: "## 現在の動作"
    source_items: ["AG-003"]
    oldText: "case-run.md](../commands/case-run.md)「verification-only PR（実装差分なし、検証のみ）（v2:REQ-0158-002）」、[case-close.md](../commands/case-close.md)「verification-only PR の files_checked 空確認（v2:REQ-0158-002）」参照"
    newText: "case-run.md](../commands/case-run.md)「verification-only PR（実装差分なし、検証のみ）」、[case-close.md](../commands/case-close.md)「targeted docs guard」参照"
    content: |-
      agentdev-workflow-templates Design の名前参照から旧世代引用「（v2:REQ-0158-002）」を除去し、case-close 側の参照を現行の節名「targeted docs guard」へ付け替える（現行 :55）。oldText はファイル全体で一意である。組立検査は assembly_evidence のとおり。
  - id: ACT-DESIGN-021
    artifact: design
    operation: update
    target_design:
      operation: update
      domain: commands
      slug: inspect-docs/references/doc-diagnostics
    target: docs/designs/commands/inspect-docs/references/doc-diagnostics.md
    target_area: "## 現在の動作"
    source_items: ["AG-003"]
    oldText: "（REQ-036-012-151、inspect lifecycle 準拠）"
    newText: "（REQ-036-006、inspect lifecycle 準拠）"
    content: |-
      不在 ID「REQ-036-012-151」を、inspect-docs の診断工程の操作スコープを定義する現行の行 REQ-036-006 へ付け替える（現行 :77）。oldText はファイル全体で一意である。組立検査は assembly_evidence のとおり。
  - id: ACT-DESIGN-022
    artifact: design
    operation: update
    target_design:
      operation: update
      domain: responsibilities
      slug: references/draft-artifacts
    target: docs/designs/responsibilities/references/draft-artifacts.md
    target_area: "### inspect-skills 副作用境界"
    source_items: ["AG-003"]
    oldText: "（inspect lifecycle、REQ-036-012-151、REQ-010-007）"
    newText: "（inspect lifecycle、REQ-036-015、REQ-010-007）"
    content: |-
      不在 ID「REQ-036-012-151」を、inspect-skills の許可される副作用を定義する現行の行 REQ-036-015 へ付け替える（現行 :61）。oldText はファイル全体で一意である。組立検査は assembly_evidence のとおり。
  - id: ACT-DESIGN-023
    artifact: design
    operation: update
    target_design:
      operation: update
      domain: responsibilities
      slug: references/req-draft-output
    target: docs/designs/responsibilities/references/req-draft-output.md
    target_area: "### realization_actions 構造"
    source_items: ["AG-003"]
    oldText: "本節（`artifact-contracts.md`「req_draft 出力構造」節）が `realization_actions` のスキーマを正規所有する"
    newText: "本節（本ファイル「req_draft 出力構造」節）が `realization_actions` のスキーマを正規所有する"
    content: |-
      分離後の陳腐な自己参照「`artifact-contracts.md`「req_draft 出力構造」節」を「本ファイル「req_draft 出力構造」節」へ修正する（現行 :45）。oldText はファイル全体で一意である。組立検査は assembly_evidence のとおり。
  - id: ACT-DESIGN-024
    artifact: design
    operation: update
    target_design:
      operation: update
      domain: responsibilities
      slug: references/req-draft-output
    target: docs/designs/responsibilities/references/req-draft-output.md
    target_area: "### review_dispositions 構造"
    source_items: ["AG-003"]
    oldText: "本節（`artifact-contracts.md`「req_draft 出力構造」節）が `review_dispositions` のスキーマを正規所有する"
    newText: "本節（本ファイル「req_draft 出力構造」節）が `review_dispositions` のスキーマを正規所有する"
    content: |-
      分離後の陳腐な自己参照「`artifact-contracts.md`「req_draft 出力構造」節」を「本ファイル「req_draft 出力構造」節」へ修正する（現行 :69）。oldText はファイル全体で一意である。組立検査は assembly_evidence のとおり。
  - id: ACT-DESIGN-025
    artifact: design
    operation: update
    target_design:
      operation: update
      domain: commands
      slug: case-auto/references/observability-and-commit-scope
    target: docs/designs/commands/case-auto/references/observability-and-commit-scope.md
    target_area: "## 工程別タイムスタンプ計測と対象別・stage 別観測証跡（L1: case-auto）（REQ-003-028、REQ-034-045）"
    source_items: ["AG-003"]
    oldText: "委譲先内部メトリクス（L3）は harness 依存が強すぎるため対象外（REQ-003-010）。"
    newText: "委譲先内部メトリクス（L3）は harness 依存が強すぎるため対象外（REQ-003-029）。"
    content: |-
      家族外の stale 参照「（REQ-003-010）」を、L3（委譲先内部メトリクス＝ハーネス内部メトリクス）の対象外を定義する現行の行 REQ-003-029 へ付け替える（REQ-003-010 は実在するが壁打ち差戻しを定める別内容の行で、旧採番由来の参照である）（現行 :20）。oldText はファイル全体で一意である。組立検査は assembly_evidence のとおり。
  - id: ACT-DESIGN-026
    artifact: design
    operation: update
    target_design:
      operation: update
      domain: commands
      slug: case-run/references/workflow-orchestration
    target: docs/designs/commands/case-run/references/workflow-orchestration.md
    target_area: "## 対象外"
    source_items: ["AG-003"]
    oldText: "（case-run コマンド定義参照）"
    newText: "（Workflow Skill `agentdev-workflow-case-run` 参照）"
    content: |-
      「（case-run コマンド定義参照）」を、実在する Workflow Skill への名前参照へ付け替える（case-run のコマンド定義ファイルは存在しない）（現行 :47）。oldText はファイル全体で一意である。組立検査は assembly_evidence のとおり。
  - id: ACT-DESIGN-027
    artifact: design
    operation: update
    target: docs/designs/INDEX.md
    target_area: "## Design status 追跡情報源"
    source_items: ["AG-004"]
    oldText: "draft status の Design の放置は本 README の status 列追跡と case-close の Design 確定工程で管理する（旧 draft 放置検出ルールは Epic #4126 Phase 4 で削除済み）。"
    newText: "draft status の Design の放置は本ファイルの status 列追跡と case-close の Design 確定工程で管理する。"
    content: |-
      「本 README」を「本ファイル」へ修正し、履歴叙述「（旧 draft 放置検出ルールは Epic #4126 Phase 4 で削除済み）」を除去する（現行 :24）。oldText はファイル全体で一意である。組立検査は assembly_evidence のとおり。
  - id: ACT-DESIGN-028
    artifact: design
    operation: update
    target: docs/designs/INDEX.md
    target_area: "#### foundations/（基盤モデル）"
    source_items: ["AG-004"]
    oldText: "共通原本（src/common/）とホスト別接続領域（src/opencode/、src/senpi/）の配置契約、投影モデルと installer 対象選択、バックエンド×ホスト接続構成、guard 編集解釈の分離（REQ-099）"
    newText: "共通原本（src/common/）とホスト別接続領域（src/opencode/、src/senpi/、src/codex/、src/antigravity/）の配置契約、投影モデルと installer 対象選択、バックエンド×ホスト接続構成（references/backend-host-connection.md が詳細）、guard 編集解釈の分離（REQ-099）"
    content: |-
      ホスト別接続領域の列挙を 4 領域（src/opencode/、src/senpi/、src/codex/、src/antigravity/）へ現行化し、バックエンド×ホスト接続構成の詳細が references/backend-host-connection.md にあることを記す（現行 :164）。oldText はファイル全体で一意である。組立検査は assembly_evidence のとおり。
  - id: ACT-DESIGN-029
    artifact: design
    operation: update
    target: docs/designs/INDEX.md
    target_area: "#### foundations/（基盤モデル）"
    source_items: ["AG-004"]
    oldText: "未採用参照例を欠落と誤判定しない判定規則の定義。移行期棚卸し構造（旧 crosswalk）は 2026-11-18 に削除処分済み（記録は Git 履歴で担保）。2026-11-15 に joint triage (b) として棚卸し構造の内容更新と R-1/S-2 の再評価を実施済み（記録は Git 履歴で担保） |"
    newText: "未採用参照例を欠落と誤判定しない判定規則の定義 |"
    content: |-
      移行期の履歴叙述（旧 crosswalk の削除処分、joint triage の実施）を除去する（現行 :170）。oldText はファイル全体で一意である。組立検査は assembly_evidence のとおり。
  - id: ACT-DESIGN-030
    artifact: design
    operation: update
    target: docs/designs/INDEX.md
    target_area: "### 横断 Design 一覧（`designs/workflows/`）"
    source_items: ["AG-004"]
    oldText: "| [workflows/verification-resource-lifecycle.md](workflows/verification-resource-lifecycle.md) | accepted | 検証に伴う一時資材の取扱いと後片付け責任 | ADFと実行担当の責務分担、一時資材の作成・利用・回収・引継ぎ、実行結果と完了評価、終了操作の安全境界 |"
    newText: |-
      | [workflows/verification-resource-lifecycle.md](workflows/verification-resource-lifecycle.md) | accepted | 検証に伴う一時資材の取扱いと後片付け責任 | ADFと実行担当の責務分担、一時資材の作成・利用・回収・引継ぎ、実行結果と完了評価、終了操作の安全境界 |
      | [workflows/context-budget-execution.md](workflows/context-budget-execution.md) | accepted | 実行時のコンテキスト予算 | 配布文書のコンテキスト予算を削除可能性と入口統制の2構造で維持する契約、委譲結果と証跡の取扱い、局所読取と引き継ぎ（REQ-125） |
    content: |-
      横断 Design 一覧の末尾へ context-budget-execution.md 行を追加する。適用形は末尾行を oldText とする追記型置換であり、組立検査は append 操作で行い、追記型置換の結果と append の結果が一致することを確認している（現行 :141）。oldText はファイル全体で一意である。組立検査は assembly_evidence のとおり。
  - id: ACT-DESIGN-031
    artifact: design
    operation: update
    target: docs/designs/INDEX.md
    target_area: "#### authoring/（執筆規約）"
    source_items: ["AG-004"]
    oldText: "\n> 上記分類は段階的に適用する。\n> 既存直下Designの移送は inspect/backlog 経由で個別に行い、一括移送しない。\n> 移送完了まで旧パスと新パスが混在する期間がある。\n"
    newText: ""
    content: |-
      authoring/ 分類の移行期の引用節（3 行）を、前後の空行 1 行を保って削除する（現行 :220）。oldText はファイル全体で一意である。組立検査は assembly_evidence のとおり。
  - id: ACT-DESIGN-032
    artifact: design
    operation: update
    target: docs/designs/INDEX.md
    target_area: "### Report の分離"
    source_items: ["AG-004"]
    oldText: "Report は本 README の一覧表へ登録せず"
    newText: "Report は本ファイルの一覧表へ登録せず"
    content: |-
      「Report の分離」節の自己参照「本 README」を「本ファイル」へ修正する（INDEX.md は README ではない。:24 と同じ修正）（現行 :62）。oldText はファイル全体で一意である。組立検査は assembly_evidence のとおり。
  - id: ACT-DESIGN-033
    artifact: design
    operation: update
    target_design:
      operation: update
      domain: commands
      slug: case-ready
    target: docs/designs/commands/case-ready.md
    target_area: "# case-ready Command Design"
    source_items: ["AG-005"]
    oldText: "# case-ready Command Design"
    newText: "# case-ready Design"
    content: |-
      H1「# case-ready Command Design」を、title と他の command Design と同じ「# case-ready Design」へ改名する（見出し自体の編集）（現行 :22）。oldText はファイル全体で一意である。見出し自体または frontmatter の編集のため組立スクリプトの対象外。oldText の一意性はファイル全体の照合で確認している。
  - id: ACT-DESIGN-034
    artifact: design
    operation: update
    target_design:
      operation: update
      domain: commands
      slug: case-ready
    target: docs/designs/commands/case-ready.md
    target_area: "## 目的"
    source_items: ["AG-005"]
    oldText: "状態遷移を所有する主フローコマンドである（REQ-061）。"
    newText: "状態遷移を所有する内部 lifecycle 段階（主フロー）である（REQ-061）。"
    content: |-
      「主フローコマンドである」を「内部 lifecycle 段階（主フロー）である」へ置き換える（現行 :27）。oldText はファイル全体で一意である。組立検査は assembly_evidence のとおり。
  - id: ACT-DESIGN-035
    artifact: design
    operation: update
    target_design:
      operation: update
      domain: commands
      slug: case-revise
    target: docs/designs/commands/case-revise.md
    target_area: "# case-revise Command Design"
    source_items: ["AG-005"]
    oldText: "# case-revise Command Design"
    newText: "# case-revise Design"
    content: |-
      H1「# case-revise Command Design」を「# case-revise Design」へ改名する（見出し自体の編集）（現行 :12）。oldText はファイル全体で一意である。見出し自体または frontmatter の編集のため組立スクリプトの対象外。oldText の一意性はファイル全体の照合で確認している。
  - id: ACT-DESIGN-036
    artifact: design
    operation: update
    target_design:
      operation: update
      domain: commands
      slug: case-revise
    target: docs/designs/commands/case-revise.md
    target_area: "## 目的"
    source_items: ["AG-005"]
    oldText: "既存 Case へ反映する主フローの例外経路コマンドである（REQ-062）。"
    newText: "既存 Case へ反映する内部 lifecycle 段階（主フローの例外経路）である（REQ-062）。"
    content: |-
      「主フローの例外経路コマンドである」を「内部 lifecycle 段階（主フローの例外経路）である」へ置き換える（現行 :17）。oldText はファイル全体で一意である。組立検査は assembly_evidence のとおり。
  - id: ACT-DESIGN-037
    artifact: design
    operation: update
    target_design:
      operation: update
      domain: skills
      slug: agentdev-traceability
    target: docs/designs/skills/agentdev-traceability.md
    target_area: "### impact 拡張（差分候補）"
    source_items: ["AG-005"]
    oldText: "case-revise Command Design「差分影響の再評価」節"
    newText: "case-revise Design「差分影響の再評価」節"
    content: |-
      H1 改名に伴い、名前参照「case-revise Command Design「差分影響の再評価」節」を「case-revise Design「差分影響の再評価」節」へ更新する（現行 :74）。oldText はファイル全体で一意である。組立検査は assembly_evidence のとおり。
  - id: ACT-DESIGN-038
    artifact: design
    operation: update
    target_design:
      operation: update
      domain: skills
      slug: agentdev-traceability
    target: docs/designs/skills/agentdev-traceability.md
    target_area: "### impact 拡張（差分候補）"
    source_items: ["AG-005"]
    oldText: "req-define Command Design「トレーサビリティ能力の利用」節"
    newText: "req-define Design「トレーサビリティ能力の利用」節"
    content: |-
      同行の名前参照「req-define Command Design「トレーサビリティ能力の利用」節」を、req-define.md の H1 と同じ「req-define Design「…」節」へ更新する（H1 と異なる題名形の名前参照）（現行 :74）。oldText はファイル全体で一意である。組立検査は assembly_evidence のとおり。
  - id: ACT-DESIGN-039
    artifact: design
    operation: update
    target_design:
      operation: update
      domain: commands
      slug: case-run
    target: docs/designs/commands/case-run.md
    target_area: "## See Also"
    source_items: ["AG-005"]
    oldText: "（前段コマンド（Issue 作成））"
    newText: "（前段階（Issue 作成））"
    content: |-
      See Also の「前段コマンド」を「前段階」へ置き換える（現行 :246）。oldText はファイル全体で一意である。組立検査は assembly_evidence のとおり。
  - id: ACT-DESIGN-040
    artifact: design
    operation: update
    target_design:
      operation: update
      domain: commands
      slug: case-run
    target: docs/designs/commands/case-run.md
    target_area: "## See Also"
    source_items: ["AG-005"]
    oldText: "（後続コマンド（PR マージ、Issue クローズ））"
    newText: "（後続段階（PR マージ、Issue クローズ））"
    content: |-
      See Also の「後続コマンド」を「後続段階」へ置き換える（現行 :247）。oldText はファイル全体で一意である。組立検査は assembly_evidence のとおり。
  - id: ACT-DESIGN-041
    artifact: design
    operation: update
    target_design:
      operation: update
      domain: commands
      slug: case-close
    target: docs/designs/commands/case-close.md
    target_area: "## See Also"
    source_items: ["AG-005"]
    oldText: "（前段コマンド）"
    newText: "（前段階）"
    content: |-
      See Also の「前段コマンド」を「前段階」へ置き換える（現行 :239）。oldText はファイル全体で一意である。組立検査は assembly_evidence のとおり。
  - id: ACT-DESIGN-042
    artifact: design
    operation: update
    target_design:
      operation: update
      domain: commands
      slug: case-open
    target: docs/designs/commands/case-open.md
    target_area: "## See Also"
    source_items: ["AG-005"]
    oldText: "（後続コマンド（Definition 受入と実行準備完了））"
    newText: "（後続段階（Definition 受入と実行準備完了））"
    content: |-
      See Also の「後続コマンド」を「後続段階」へ置き換える（現行 :179）。oldText はファイル全体で一意である。組立検査は assembly_evidence のとおり。
  - id: ACT-DESIGN-043
    artifact: design
    operation: update
    target_design:
      operation: update
      domain: commands
      slug: req-define
    target: docs/designs/commands/req-define.md
    target_area: "## See Also"
    source_items: ["AG-005"]
    oldText: "（後続コマンド（Issue 作成））"
    newText: "（後続段階（Issue 作成））"
    content: |-
      See Also の case-open の「後続コマンド」を「後続段階」へ置き換える（現行 :260）。oldText はファイル全体で一意である。組立検査は assembly_evidence のとおり。
  - id: ACT-DESIGN-044
    artifact: design
    operation: update
    target_design:
      operation: update
      domain: commands
      slug: req-define
    target: docs/designs/commands/req-define.md
    target_area: "## See Also"
    source_items: ["AG-005"]
    oldText: "（後続コマンド（Definition 確定、REQ/Decision/Design 保存の内部責務実行））"
    newText: "（後続段階（Definition 確定、REQ/Decision/Design 保存の内部責務実行））"
    content: |-
      See Also の case-ready の「後続コマンド」を「後続段階」へ置き換える（現行 :261）。oldText はファイル全体で一意である。組立検査は assembly_evidence のとおり。
  - id: ACT-DESIGN-045
    artifact: design
    operation: update
    target_design:
      operation: update
      domain: commands
      slug: req-define
    target: docs/designs/commands/req-define.md
    target_area: "## See Also"
    source_items: ["AG-005"]
    oldText: "（例外経路コマンド（再合意済み Definition 変更の反映））"
    newText: "（例外経路段階（再合意済み Definition 変更の反映））"
    content: |-
      See Also の case-revise の「例外経路コマンド」を「例外経路段階」へ置き換える（現行 :262）。oldText はファイル全体で一意である。組立検査は assembly_evidence のとおり。
  - id: ACT-DESIGN-046
    artifact: design
    operation: update
    target_design:
      operation: update
      domain: commands
      slug: case-close
    target: docs/designs/commands/case-close.md
    target_area: "## git 操作と worktree クリーンアップ"
    source_items: ["AG-005"]
    oldText: "当該コマンドが所有する明示パスだけを対象とする"
    newText: "当該段階が所有する明示パスだけを対象とする"
    content: |-
      「当該コマンドが所有する」を「当該段階が所有する」へ置き換える（現行 :103）。oldText はファイル全体で一意である。組立検査は assembly_evidence のとおり。
  - id: ACT-DESIGN-047
    artifact: design
    operation: update
    target_design:
      operation: update
      domain: commands
      slug: case-close
    target: docs/designs/commands/case-close.md
    target_area: "## 対象外"
    source_items: ["AG-005"]
    oldText: "完了条件チェックボックス評価の他コマンド委譲"
    newText: "完了条件チェックボックス評価の他段階委譲"
    content: |-
      対象外の「他コマンド委譲」を「他段階委譲」へ置き換える（現行 :196）。oldText はファイル全体で一意である。組立検査は assembly_evidence のとおり。
  - id: ACT-DESIGN-048
    artifact: design
    operation: update
    target_design:
      operation: update
      domain: commands
      slug: case-close
    target: docs/designs/commands/case-close.md
    target_area: "## 対象外"
    source_items: ["AG-005"]
    oldText: "Design status 昇格の他コマンド委譲"
    newText: "Design status 昇格の他段階委譲"
    content: |-
      対象外の「他コマンド委譲」を「他段階委譲」へ置き換える（現行 :197）。oldText はファイル全体で一意である。組立検査は assembly_evidence のとおり。
  - id: ACT-DESIGN-049
    artifact: design
    operation: update
    target_design:
      operation: update
      domain: commands
      slug: case-close
    target: docs/designs/commands/case-close.md
    target_area: "## 対象外"
    source_items: ["AG-005"]
    oldText: "子状態更新の他コマンド書き込み"
    newText: "子状態更新の他段階書き込み"
    content: |-
      対象外の「他コマンド書き込み」を「他段階書き込み」へ置き換える（現行 :198）。oldText はファイル全体で一意である。組立検査は assembly_evidence のとおり。
  - id: ACT-DESIGN-050
    artifact: design
    operation: update
    target_design:
      operation: update
      domain: commands
      slug: case-auto
    target: docs/designs/commands/case-auto.md
    target_area: "## 現在の動作"
    source_items: ["AG-005"]
    oldText: "各コマンド委譲契約に従い実行担当サブエージェントとして起動"
    newText: "各工程委譲契約に従い実行担当サブエージェントとして起動"
    content: |-
      「各コマンド委譲契約」を「各工程委譲契約」へ置き換える（同文の「委譲工程」の語に合わせる）（現行 :79）。oldText はファイル全体で一意である。組立検査は assembly_evidence のとおり。
  - id: ACT-DESIGN-051
    artifact: design
    operation: update
    target_design:
      operation: update
      domain: commands
      slug: case-auto
    target: docs/designs/commands/case-auto.md
    target_area: "## 対象外"
    source_items: ["AG-005"]
    oldText: "構成コマンドの capture 責務境界"
    newText: "構成段階の capture 責務境界"
    content: |-
      対象外の「構成コマンド」を「構成段階」へ置き換える（現行 :144）。oldText はファイル全体で一意である。組立検査は assembly_evidence のとおり。
  - id: ACT-DESIGN-052
    artifact: design
    operation: update
    target_design:
      operation: update
      domain: commands
      slug: inspect-docs
    target: docs/designs/commands/inspect-docs.md
    target_area: "## 目的"
    source_items: ["AG-005"]
    oldText: "検査対象を直接修正しない診断専用コマンド。"
    newText: "検査対象を直接修正しない診断専用 workflow。"
    content: |-
      「診断専用コマンド」を「診断専用 workflow」へ置き換える（現行 :23）。oldText はファイル全体で一意である。組立検査は assembly_evidence のとおり。
  - id: ACT-DESIGN-053
    artifact: design
    operation: update
    target_design:
      operation: update
      domain: commands
      slug: inspect-docs
    target: docs/designs/commands/inspect-docs.md
    target_area: "## 入力"
    source_items: ["AG-005"]
    oldText: "（コマンド実行時に全対象成果物を自動スキャン）"
    newText: "（workflow 実行時に全対象成果物を自動スキャン）"
    content: |-
      「コマンド実行時」を「workflow 実行時」へ置き換える（現行 :33）。oldText はファイル全体で一意である。組立検査は assembly_evidence のとおり。
  - id: ACT-DESIGN-054
    artifact: design
    operation: update
    target_design:
      operation: update
      domain: commands
      slug: backlog-auto
    target: docs/designs/commands/backlog-auto.md
    target_area: "## 出力"
    source_items: ["AG-005"]
    oldText: "各子コマンドの既存出力（`.agentdev/backlog/inspect/inbox/`、各 promoted/、`.agentdev/backlog/req-units/RU-*.md` 等、子コマンド公開契約どおり）"
    newText: "各子 workflow の既存出力（`.agentdev/backlog/inspect/inbox/`、各 promoted/、`.agentdev/backlog/req-units/RU-*.md` 等、子 workflow の公開契約どおり）"
    content: |-
      出力の「各子コマンド」「子コマンド公開契約」を「各子 workflow」「子 workflow の公開契約」へ置き換える（現行 :35）。oldText はファイル全体で一意である。組立検査は assembly_evidence のとおり。
  - id: ACT-DESIGN-055
    artifact: design
    operation: update
    target_design:
      operation: update
      domain: commands
      slug: backlog-auto
    target: docs/designs/commands/backlog-auto.md
    target_area: "## 副作用"
    source_items: ["AG-005"]
    oldText: "各子コマンドの既存副作用（`.agentdev/` 配下の成果物作成・削除、git commit/push、ユーザー対話）を子コマンド公開契約どおりに発生させる"
    newText: "各子 workflow の既存副作用（`.agentdev/` 配下の成果物作成・削除、git commit/push、ユーザー対話）を子 workflow の公開契約どおりに発生させる"
    content: |-
      副作用の「各子コマンド」「子コマンド公開契約」を「各子 workflow」「子 workflow の公開契約」へ置き換える（現行 :41）。oldText はファイル全体で一意である。組立検査は assembly_evidence のとおり。
  - id: ACT-DESIGN-056
    artifact: design
    operation: update
    target_design:
      operation: update
      domain: commands
      slug: backlog-auto
    target: docs/designs/commands/backlog-auto.md
    target_area: "## 一気通貫実行の拡張（REQ-114）"
    source_items: ["AG-005"]
    oldText: "（対象状態は各子コマンドと set-state の永続状態から解決する）"
    newText: "（対象状態は各子 workflow と set-state の永続状態から解決する）"
    content: |-
      「各子コマンド」を「各子 workflow」へ置き換える（現行 :82）。oldText はファイル全体で一意である。組立検査は assembly_evidence のとおり。
  - id: ACT-DESIGN-057
    artifact: design
    operation: update
    target_design:
      operation: update
      domain: commands
      slug: backlog-auto
    target: docs/designs/commands/backlog-auto.md
    target_area: "## 一気通貫実行の拡張（REQ-114）"
    source_items: ["AG-005"]
    oldText: "既存子コマンドの公開契約に差分がないこと"
    newText: "既存子 workflow の公開契約に差分がないこと"
    content: |-
      「既存子コマンド」を「既存子 workflow」へ置き換える（現行 :88）。oldText はファイル全体で一意である。組立検査は assembly_evidence のとおり。
  - id: ACT-DESIGN-058
    artifact: design
    operation: update
    target_design:
      operation: update
      domain: commands
      slug: learning-promote
    target: docs/designs/commands/learning-promote.md
    target_area: "## 検証観点"
    source_items: ["AG-005"]
    oldText: "evaluation-report.md は本コマンドが生成、管理"
    newText: "evaluation-report.md は本 workflow が生成、管理"
    content: |-
      「本コマンド」を「本 workflow」へ置き換える（現行 :123）。oldText はファイル全体で一意である。組立検査は assembly_evidence のとおり。
  - id: ACT-DESIGN-059
    artifact: design
    operation: update
    target_design:
      operation: update
      domain: commands
      slug: learning-promote
    target: docs/designs/commands/learning-promote.md
    target_area: "## See Also"
    source_items: ["AG-005"]
    oldText: "（後続コマンド（RU 生成））"
    newText: "（後続 workflow（RU 生成））"
    content: |-
      See Also の「後続コマンド」を「後続 workflow」へ置き換える（backlog-review は内部 workflow）（現行 :135）。oldText はファイル全体で一意である。組立検査は assembly_evidence のとおり。
  - id: ACT-DESIGN-060
    artifact: design
    operation: update
    target_design:
      operation: update
      domain: commands
      slug: intake-promote
    target: docs/designs/commands/intake-promote.md
    target_area: "## See Also"
    source_items: ["AG-005"]
    oldText: "（後続コマンド（RU 生成））"
    newText: "（後続 workflow（RU 生成））"
    content: |-
      See Also の「後続コマンド」を「後続 workflow」へ置き換える（backlog-review は内部 workflow）（現行 :135）。oldText はファイル全体で一意である。組立検査は assembly_evidence のとおり。
  - id: ACT-DESIGN-061
    artifact: design
    operation: update
    target_design:
      operation: update
      domain: commands
      slug: backlog-auto/references/review-stage
    target: docs/designs/commands/backlog-auto/references/review-stage.md
    target_area: "## See Also"
    source_items: ["AG-005"]
    oldText: "（前段コマンド）"
    newText: "（前段 workflow）"
    content: |-
      See Also の「前段コマンド」を「前段 workflow」へ置き換える（現行 :185）。oldText はファイル全体で一意である。組立検査は assembly_evidence のとおり。
  - id: ACT-DESIGN-062
    artifact: design
    operation: update
    target_design:
      operation: update
      domain: commands
      slug: backlog-auto/references/review-stage
    target: docs/designs/commands/backlog-auto/references/review-stage.md
    target_area: "## 現在の動作"
    source_items: ["AG-005"]
    oldText: "本コマンドが確定しない"
    newText: "本 workflow が確定しない"
    content: |-
      「本コマンドが確定しない」を「本 workflow が確定しない」へ置き換える（同ファイルの同種残存）（現行 :59）。oldText はファイル全体で一意である。組立検査は assembly_evidence のとおり。
  - id: ACT-DESIGN-063
    artifact: design
    operation: update
    target_design:
      operation: update
      domain: commands
      slug: inspect-docs/references/disposition-stage
    target: docs/designs/commands/inspect-docs/references/disposition-stage.md
    target_area: "## See Also"
    source_items: ["AG-005"]
    oldText: "（前段コマンド（検出事項生成））"
    newText: "（前段 workflow（検出事項生成））"
    content: |-
      See Also の「前段コマンド」を「前段 workflow」へ置き換える（現行 :127）。oldText はファイル全体で一意である。組立検査は assembly_evidence のとおり。
  - id: ACT-DESIGN-064
    artifact: design
    operation: update
    target_design:
      operation: update
      domain: commands
      slug: inspect-docs/references/disposition-stage
    target: docs/designs/commands/inspect-docs/references/disposition-stage.md
    target_area: "## See Also"
    source_items: ["AG-005"]
    oldText: "（後続コマンド（RU 生成））"
    newText: "（後続 workflow（RU 生成））"
    content: |-
      See Also の「後続コマンド」を「後続 workflow」へ置き換える（現行 :128）。oldText はファイル全体で一意である。組立検査は assembly_evidence のとおり。
  - id: ACT-DESIGN-065
    artifact: design
    operation: update
    target_design:
      operation: update
      domain: commands
      slug: inspect-docs/references/disposition-stage
    target: docs/designs/commands/inspect-docs/references/disposition-stage.md
    target_area: "### review 呼出 Step（REQ-015-001）"
    source_items: ["AG-005"]
    oldText: "accepted finding は本コマンドの責務で暫定分類結果へ反映する"
    newText: "accepted finding は本 workflow の責務で暫定分類結果へ反映する"
    content: |-
      「本コマンド」を「本 workflow」へ置き換える（現行 :188）。oldText はファイル全体で一意である。組立検査は assembly_evidence のとおり。
  - id: ACT-DESIGN-066
    artifact: design
    operation: update
    target_design:
      operation: update
      domain: commands
      slug: intake-promote/references/intake-pipeline
    target: docs/designs/commands/intake-promote/references/intake-pipeline.md
    target_area: "## 現在の動作"
    source_items: ["AG-005"]
    oldText: "intake 系コマンドは `.agentdev/backlog/intake/` 更新前後に git 永続化を実行"
    newText: "intake 系 workflow は `.agentdev/backlog/intake/` 更新前後に git 永続化を実行"
    content: |-
      「intake 系コマンド」を「intake 系 workflow」へ置き換える（現行 :93）。oldText はファイル全体で一意である。組立検査は assembly_evidence のとおり。
  - id: ACT-DESIGN-067
    artifact: design
    operation: update
    target_design:
      operation: update
      domain: skills
      slug: agentdev-workflow-backlog-auto
    target: docs/designs/skills/agentdev-workflow-backlog-auto.md
    target_area: "### fan-in 判定"
    source_items: ["AG-005"]
    oldText: "| 子コマンドの報告状態 |"
    newText: "| 子 workflow の報告状態 |"
    content: |-
      fan-in 判定表の「子コマンドの報告状態」を「子 workflow の報告状態」へ置き換える（backlog-auto.md の同種の編集に揃える）（現行 :65）。oldText はファイル全体で一意である。組立検査は assembly_evidence のとおり。
  - id: ACT-DESIGN-068
    artifact: design
    operation: update
    target_design:
      operation: update
      domain: skills
      slug: agentdev-workflow-backlog-auto
    target: docs/designs/skills/agentdev-workflow-backlog-auto.md
    target_area: "### fan-in 判定"
    source_items: ["AG-005"]
    oldText: "learning-promote の inbox/ 不在時の子コマンドエラー報告"
    newText: "learning-promote の inbox/ 不在時の子 workflow エラー報告"
    content: |-
      fan-in 判定表の「子コマンドエラー報告」を「子 workflow エラー報告」へ置き換える（backlog-auto.md の同種の編集に揃える）（現行 :69）。oldText はファイル全体で一意である。組立検査は assembly_evidence のとおり。
  - id: ACT-DESIGN-069
    artifact: design
    operation: update
    target_design:
      operation: update
      domain: commands
      slug: req-define
    target: docs/designs/commands/req-define.md
    target_area: "## 探索委譲と構造化サマリ受領"
    source_items: ["AG-006"]
    oldText: "../workflows/delegation-contracts.md#親セッション向け委譲結果サマリ"
    newText: "../workflows/references/result-summary-and-fallback.md#親セッション向け委譲結果サマリ"
    content: |-
      委譲結果サマリへのリンクを、当該 H1 が実在する references/result-summary-and-fallback.md へ付け替える（delegation-contracts.md には当該 H1 がない）（現行 :141）。oldText はファイル全体で一意である。組立検査は assembly_evidence のとおり。
  - id: ACT-DESIGN-070
    artifact: design
    operation: update
    target_design:
      operation: update
      domain: commands
      slug: backlog-auto
    target: docs/designs/commands/backlog-auto.md
    target_area: "## 工程境界チェックポイント"
    source_items: ["AG-006"]
    oldText: "../workflows/delegation-contracts.md#親セッション向け委譲結果サマリ"
    newText: "../workflows/references/result-summary-and-fallback.md#親セッション向け委譲結果サマリ"
    content: |-
      委譲結果サマリへのリンクを、当該 H1 が実在する references/result-summary-and-fallback.md へ付け替える（delegation-contracts.md には当該 H1 がない）（現行 :29）。oldText はファイル全体で一意である。組立検査は assembly_evidence のとおり。
  - id: ACT-DESIGN-071
    artifact: design
    operation: update
    target_design:
      operation: update
      domain: commands
      slug: case-run
    target: docs/designs/commands/case-run.md
    target_area: "## 委譲結果サマリの受領"
    source_items: ["AG-006"]
    oldText: "../workflows/delegation-contracts.md#親セッション向け委譲結果サマリ"
    newText: "../workflows/references/result-summary-and-fallback.md#親セッション向け委譲結果サマリ"
    content: |-
      委譲結果サマリへのリンクを、当該 H1 が実在する references/result-summary-and-fallback.md へ付け替える（delegation-contracts.md には当該 H1 がない）（現行 :59）。oldText はファイル全体で一意である。組立検査は assembly_evidence のとおり。
  - id: ACT-DESIGN-072
    artifact: design
    operation: update
    target_design:
      operation: update
      domain: commands
      slug: case-close
    target: docs/designs/commands/case-close.md
    target_area: "## 完了判定と委譲結果サマリ"
    source_items: ["AG-006"]
    oldText: "子への委譲と親への返却には [委譲結果サマリ](../workflows/delegation-contracts.md#親セッション向け委譲結果サマリ)"
    newText: "子への委譲と親への返却には [委譲結果サマリ](../workflows/references/result-summary-and-fallback.md#親セッション向け委譲結果サマリ)"
    content: |-
      委譲結果サマリへのリンクを、当該 H1 が実在する references/result-summary-and-fallback.md へ付け替える（delegation-contracts.md には当該 H1 がない）（現行 :62）。oldText はファイル全体で一意である。組立検査は assembly_evidence のとおり。
  - id: ACT-DESIGN-073
    artifact: design
    operation: update
    target_design:
      operation: update
      domain: commands
      slug: case-close
    target: docs/designs/commands/case-close.md
    target_area: "## 統合・クローズ工程の実作業委譲"
    source_items: ["AG-006"]
    oldText: "case-close は [委譲結果サマリ](../workflows/delegation-contracts.md#親セッション向け委譲結果サマリ) を受領して"
    newText: "case-close は [委譲結果サマリ](../workflows/references/result-summary-and-fallback.md#親セッション向け委譲結果サマリ) を受領して"
    content: |-
      委譲結果サマリへのリンクを、当該 H1 が実在する references/result-summary-and-fallback.md へ付け替える（delegation-contracts.md には当該 H1 がない）（現行 :66）。oldText はファイル全体で一意である。組立検査は assembly_evidence のとおり。
  - id: ACT-DESIGN-074
    artifact: design
    operation: update
    target_design:
      operation: update
      domain: commands
      slug: case-auto
    target: docs/designs/commands/case-auto.md
    target_area: "## 工程・投入境界のハンドオフ"
    source_items: ["AG-006"]
    oldText: "../workflows/delegation-contracts.md#親セッション向け委譲結果サマリ"
    newText: "../workflows/references/result-summary-and-fallback.md#親セッション向け委譲結果サマリ"
    content: |-
      委譲結果サマリへのリンクを、当該 H1 が実在する references/result-summary-and-fallback.md へ付け替える（delegation-contracts.md には当該 H1 がない）（現行 :194）。oldText はファイル全体で一意である。組立検査は assembly_evidence のとおり。
  - id: ACT-DESIGN-075
    artifact: design
    operation: update
    target_design:
      operation: update
      domain: integrity
      slug: integrity-contracts
    target: docs/designs/integrity/integrity-contracts.md
    target_area: "## 検出事項経路マップ（Finding Route Map）"
    source_items: ["AG-007"]
    oldText: "+ `learning-capture` |"
    newText: "+ 会話経由の learning capture（`agentdev-workflow-learning-promote` スキル） |"
    content: |-
      経路マップ表の workflow-gap 行の「+ `learning-capture`」を「+ 会話経由の learning capture（`agentdev-workflow-learning-promote` スキル）」へ置き換える（現行 :55）。oldText はファイル全体で一意である。組立検査は assembly_evidence のとおり。
  - id: ACT-DESIGN-076
    artifact: design
    operation: update
    target_design:
      operation: update
      domain: integrity
      slug: integrity-contracts
    target: docs/designs/integrity/integrity-contracts.md
    target_area: "## 検出事項経路マップ（Finding Route Map）"
    source_items: ["AG-007"]
    oldText: "| integrity-rule-gap | learning | `learning-capture` |"
    newText: "| integrity-rule-gap | learning | 会話経由の learning capture（`agentdev-workflow-learning-promote` スキル） |"
    content: |-
      経路マップ表の integrity-rule-gap 行の「`learning-capture`」を「会話経由の learning capture（`agentdev-workflow-learning-promote` スキル）」へ置き換える（現行 :56）。oldText はファイル全体で一意である。組立検査は assembly_evidence のとおり。
  - id: ACT-DESIGN-077
    artifact: design
    operation: update
    target_design:
      operation: update
      domain: skills
      slug: agentdev-workflow-backlog-auto
    target: docs/designs/skills/agentdev-workflow-backlog-auto.md
    target_area: "## 対象外"
    source_items: ["AG-007"]
    oldText: "capture 系コマンド（learning-capture、intake-capture、intake-from-github）、inspect-skills の自動起動"
    newText: "capture 系（会話経由の intake capture、learning capture）、inspect-skills の自動起動"
    content: |-
      対象外の「capture 系コマンド（learning-capture、intake-capture、intake-from-github）」を「capture 系（会話経由の intake capture、learning capture）」へ置き換える（現行 :144）。oldText はファイル全体で一意である。組立検査は assembly_evidence のとおり。
  - id: ACT-DESIGN-078
    artifact: design
    operation: update
    target_design:
      operation: update
      domain: commands
      slug: learning-promote
    target: docs/designs/commands/learning-promote.md
    target_area: "## 目的"
    source_items: ["AG-007"]
    oldText: "deferred カテゴリ（11廃棄判定カテゴリの1つ）"
    newText: "deferred カテゴリ（処分区分 7カテゴリの1つ）"
    content: |-
      「11廃棄判定カテゴリ」を「処分区分 7カテゴリ」へ置き換える（現行 :23）。oldText はファイル全体で一意である。組立検査は assembly_evidence のとおり。
  - id: ACT-DESIGN-079
    artifact: design
    operation: update
    target_design:
      operation: update
      domain: commands
      slug: learning-promote
    target: docs/designs/commands/learning-promote.md
    target_area: "## 現在の動作"
    source_items: ["AG-007"]
    oldText: "廃棄判定（11カテゴリ + duplicate）"
    newText: "廃棄判定（処分区分 7カテゴリ + duplicate）"
    content: |-
      「11カテゴリ + duplicate」を「処分区分 7カテゴリ + duplicate」へ置き換える（現行 :70）。oldText はファイル全体で一意である。組立検査は assembly_evidence のとおり。
  - id: ACT-DESIGN-080
    artifact: design
    operation: update
    target_design:
      operation: update
      domain: commands
      slug: intake-promote/references/intake-pipeline
    target: docs/designs/commands/intake-promote/references/intake-pipeline.md
    target_area: "## See Also"
    source_items: ["AG-007"]
    oldText: "- commands/intake-from-github.md\n"
    newText: ""
    content: |-
      廃止済み commands/intake-from-github.md への案内行を行削除する（現行 :111）。oldText はファイル全体で一意である。組立検査は assembly_evidence のとおり。
  - id: ACT-DESIGN-081
    artifact: design
    operation: update
    target_design:
      operation: update
      domain: responsibilities
      slug: references/terminology-policy
    target: docs/designs/responsibilities/references/terminology-policy.md
    target_area: "### 語彙の所有境界"
    source_items: ["AG-008"]
    oldText: "実測立証を前提とする（DEC-047 の限定例外）。"
    newText: "実測立証を前提とする。"
    content: |-
      superseded な DEC-047 への例外参照「（DEC-047 の限定例外）」を除去する（現行 :115）。oldText はファイル全体で一意である。組立検査は assembly_evidence のとおり。
  - id: ACT-DECISION-001
    artifact: decision
    operation: update
    target: docs/decisions/DEC-066.md
    source_items: ["AG-009"]
    oldText: "supersede_note: 決定2 の「DEC-021（scripts 公開入口の2本固定）を3本へ拡張する限定変更」の部分は、後継 Decision「新ホストの GitHub 接続と gh 経路切替」（DEC-071）が切替スクリプトを scripts/ 直下の公開入口として加え、公開入口を4本としたことで部分置換する。現行の公開入口集合の正は REQ-050-001（4本）である。決定2 の setup-hooks.ts を scripts/ 直下の公開入口に追加する決定（現行の4本に含まれる）とその冪等動作の契約、決定1（pre-push 全量ゲート）、決定3 は維持する。\n"
    newText: ""
    content: |-
      DEC-071 による部分置換の supersede_note を行削除する（DEC-079 が DEC-071 を supersede し、現行の公開入口は 3 本）（現行 :8）。oldText はファイル全体で一意である。見出し自体または frontmatter の編集のため組立スクリプトの対象外。oldText の一意性はファイル全体の照合で確認している。
  - id: ACT-DECISION-002
    artifact: decision
    operation: update
    target: docs/decisions/DEC-066.md
    target_area: "# ローカル Git Hook による決定論的検証ゲート（CI 非依存）"
    source_items: ["AG-009"]
    oldText: "部分置換記録: 決定2 の「DEC-021（scripts 公開入口の2本固定）を3本へ拡張する限定変更」は、後継 Decision「新ホストの GitHub 接続と gh 経路切替」（DEC-071）により部分置換された。現行の公開入口集合の正は REQ-050-001（install.ps1・self-sync.ps1・setup-hooks.ts・switch-github-route.ps1 の4本）と DEC-021 本文冒頭の部分置換記録を参照する。setup-hooks.ts を scripts/ 直下の公開入口に追加する決定自体（現行の4本に含まれる）と pre-push の全量ゲート（決定1）は維持する。\n\n"
    newText: ""
    content: |-
      本文冒頭の部分置換記録（段落）を、後続する空行とともに削除する（現行 :13）。oldText はファイル全体で一意である。組立検査は assembly_evidence のとおり。
  - id: ACT-DECISION-003
    artifact: decision
    operation: update
    target: docs/decisions/DEC-066.md
    target_area: "## 決定"
    source_items: ["AG-009"]
    oldText: |-
      2. scripts/setup-hooks.ts を scripts/ 直下の公開入口に追加する（決定2 の「DEC-021 を3本へ拡張する
         限定変更」は DEC-071 により部分置換済み。現行の公開入口集合の正は REQ-050-001 の4本と本文冒頭の
         部分置換記録を参照）。セットアップは worktree 環境で冪等に動作する。
    newText: |-
      2. scripts/setup-hooks.ts を scripts/ 直下の公開入口に追加する。DEC-021（scripts 公開入口の2本固定）
         を3本へ拡張する限定変更とし、REQ-050-001 を更新する。セットアップは worktree 環境で冪等に動作する。
    content: |-
      決定2 を、部分置換記録の挿入前の原文へ復元する（現行 :25）。oldText はファイル全体で一意である。組立検査は assembly_evidence のとおり。
  - id: ACT-DECISION-004
    artifact: decision
    operation: update
    target: docs/decisions/DEC-066.md
    target_area: "## 結果と影響"
    source_items: ["AG-009"]
    oldText: |-
      REQ-050-001 の公開入口の本数（当時の3本化、
      現行は DEC-071 部分置換後の REQ-050-001 の4本）、.gitattributes の eol=lf 追加、
    newText: "REQ-050-001 の3本化、.gitattributes の eol=lf 追加、"
    content: |-
      結果と影響の「（当時の3本化、現行は DEC-071 部分置換後の REQ-050-001 の4本）」を「の3本化」へ修正する（現行 :41）。oldText はファイル全体で一意である。組立検査は assembly_evidence のとおり。
  - id: ACT-DECISION-005
    artifact: decision
    operation: update
    target: docs/decisions/DEC-022.md
    target_area: "## 決定"
    source_items: ["AG-013"]
    oldText: "（現行の正は REQ-050-001 の4本）"
    newText: "（現行の正は REQ-050-001 の3本）"
    content: |-
      決定9 の「（現行の正は REQ-050-001 の4本）」を「（現行の正は REQ-050-001 の3本）」へ現行規範に一致させる（DEC-079 が公開入口を 3 本とする。Q6=6a の回答による）（現行 :53）。oldText はファイル全体で一意である。組立検査は assembly_evidence のとおり。
  - id: ACT-REQ-001
    artifact: req
    operation: update
    target: docs/requirements/REQ-009.md
    target_area: "## 要件"
    source_items: ["AG-013"]
    oldText: "（現行は REQ-050-001 の4本構成、モード、誤実行防止）"
    newText: "（現行は REQ-050-001 の3本構成、モード、誤実行防止）"
    content: |-
      REQ-009-002 の括弧内「（現行は REQ-050-001 の4本構成、モード、誤実行防止）」を「（現行は REQ-050-001 の3本構成、モード、誤実行防止）」へ現行規範に一致させる（本数は REQ-050-001 が所有する。Q6=6a の回答による）（現行 :23）。oldText はファイル全体で一意である。組立検査は assembly_evidence のとおり。
  - id: ACT-REQ-002
    artifact: req
    operation: update
    target: docs/requirements/REQ-099.md
    target_area: "## 要件"
    source_items: ["AG-014"]
    oldText: "| REQ-099-036 | 導入先リポジトリには、OpenCode、Senpi、Codex、Antigravity の各単独と空でない全組み合わせを選んで導入できること。全てを外した空の選択は導入の選択肢に含めないこと |"
    newText: "| REQ-099-036 | 導入先リポジトリの導入では、配置対象ホストの選択に空の選択を含めないこと（選択肢の集合は REQ-099-010 が所有する） |"
    content: |-
      REQ-099-036 を、-010 と重複する組み合わせの列挙を除いた「空の選択を含めない」の明示のみへ要約化する（選択肢の集合は REQ-099-010 が所有する。Q1=1a の回答による。行は存続するため sidecar・試験・Design の参照元は変更不要）（現行 :50）。oldText はファイル全体で一意である。組立検査は assembly_evidence のとおり。
  - id: ACT-DESIGN-082
    artifact: design
    operation: update
    target_design:
      operation: update
      domain: foundations
      slug: numbering-policy
    target: docs/designs/foundations/numbering-policy.md
    target_area: "### 要件行の欠番の記録"
    source_items: ["AG-010"]
    oldText: "| 051 | 008 | なし |"
    newText: |-
      | 051 | 008 | なし |
      | 051 | 009 | REQ-010 の行 069 |
      | 099 | 025 | なし |
      | 099 | 032 | 同一親の行 035 |
      | 099 | 033 | なし |
      | 099 | 041 | なし |
      | 103 | 002 | なし |
      | 103 | 003 | なし |
      | 103 | 004 | なし |
      | 103 | 005 | なし |
      | 103 | 006 | なし |
      | 103 | 007 | なし |
      | 103 | 008 | なし |
      | 103 | 009 | なし |
      | 103 | 010 | なし |
      | 103 | 011 | なし |
      | 103 | 012 | なし |
      | 111 | 027 | なし |
      | 111 | 028 | なし |
    content: |-
      欠番表の末尾へ 18 行を追記する（RU 指名の 17 行と REQ-051-009）。適用形は末尾行を oldText とする追記型置換であり、組立検査は append 操作で行い、追記型置換の結果と append の結果が一致することを確認している。追記範囲は利用者判断（Q3=3a）による（現行 :78）。oldText はファイル全体で一意である。組立検査は assembly_evidence のとおり。
  - id: ACT-DESIGN-083
    artifact: design
    operation: update
    target_design:
      operation: update
      domain: quality
      slug: quality-specs
    target: docs/designs/quality/quality-specs.md
    target_area: "## 必須シナリオ（10シナリオ）"
    source_items: ["AG-015"]
    oldText: "\n\n## 必須シナリオ（10シナリオ）\n\n必須シナリオ（S-001..S-010）説明中の RU-xxxx 設計根拠参照を除去し、必要な意味を本文へ直接記述する。\nREQ-001-030（永続文書の根拠参照は一時成果物識別子を含まない）に基づく。\n詳細 normative は本 Design の各節と document-model Design が所有する。\n"
    newText: ""
    content: |-
      計画文のみを持ち S-001..S-010 の定義を持たない「## 必須シナリオ（10シナリオ）」節を、前後の空行を保って削除する（Q2=2a/2b の回答による。DEC-001 決定6-4 の整理は後継 Decision の別 RU）（現行 :33）。oldText はファイル全体で一意である。節の削除のため組立スクリプトの対象外（replace は対象見出しの保持を検査する）。oldText の一意性はファイル全体の照合で確認している。

conflict_resolutions:
  - id: CR-001
    conflict: |-
      REQ-13 の欠番表への追記は、取消済みの REQ-051 行（RU-0361、完了・削除済み）の記録を含む。RU-0361 は REQ-051-005〜009 を取消したが、表には 051-005〜008 のみが記録され 051-009 は追記されなかった（backlog の req-units に RU-0361 は存在しない）。
    resolution: |-
      REQ-051-009 を本 RU の追記に含める。RU-0361 は完了しているため適用順序の調整は不要。
  - id: CR-002
    conflict: |-
      src/ の 2 ファイル（reference-resolution.md、agentdev-project-extensions/SKILL.md）は RU-0365（配布 SKILL・references の現行化）が編集し得る。
    resolution: |-
      RU-0364 本文が両ファイルを挙げているため RU-0364 に含める（AG-012、RA-004。Q4-1=A）。
  - id: CR-003
    conflict: |-
      scripts/install.ps1 は RU-0367（installer 試験・文言 pin）が編集対象とする。
    resolution: |-
      本 RU は :234 のコメント 1 行のみを対象とする。RU-0367 の試験が当該コメント文言を pin する場合は RU-0367 の完了後に適用する。適用時照合で oldText の不一致は fail-closed として検出される。
  - id: CR-004
    conflict: |-
      docs/designs/integrity/rule-ownership.md、docs/designs/INDEX.md、docs/designs/commands/case-run.md、docs/designs/foundations/document-model.md は RU-0363（Design の所有・単一原本・文書構造基準の修復。完了・削除済み）も編集対象とした。
    resolution: |-
      対象行は重ならず、各編集の oldText は現行ツリーで一意のため、本 RU は単独で進める。RU-0363 の INDEX.md の軽量化は INDEX.md に反映されておらず、本 RU の検出事項に含まれないため申し送りとする。
  - id: CR-005
    conflict: |-
      RU 記述の訂正（衝突ではない）。(a) DESIGN-06 の行番号（case-ready.md:21,26,28・case-revise.md:12,17,19）は現行では H1 が :22・:12、主フロー記述が :27・:17 にあり、残りは「公開 command ではなく内部 lifecycle 段階である」の行。(b) DESIGN-10 の「旧フェーズ名（準備・実装・提出）」は配布 Workflow Skill と一致する現行名。(c) DESIGN-07 の case-run-execution-adapter.md:157 は commands/ 領域の Design のカテゴリ名「X command Design」（小文字。INDEX.md:82、system.md:90）、case-open.md:178 と review-stage.md:186 は公開コマンド req-define への言及。(d) INT-08 の 7 リンクのうち traceability-usage.md:53 と docs/requirements/INDEX.md:5 は解消済み。(e) INT-13 の startup-cadence-pins.test.ts は不存在。(f) INT-08 は「12 item 統合」だが列挙は 11 件。
    resolution: |-
      現行の実在に合わせて処理する。(a)(b)(c) は AG-005 の対象外の記録どおり、(d) は変更なし、(e) は実在する 2 本のみ構成図へ追加、(f) は列挙された 11 件を source_item として処理する。
  - id: CR-006
    conflict: |-
      DESIGN-23（workflow-orchestration.md:73「委譲先未整備の債務」）は RU が commands/_template.md:58「将来仕様、計画は書かない」への違反とするが、skills/_template.md:82 は「委譲先未整備は「債務」と明記」を決定的処理委譲先の様式として指定する。
    resolution: |-
      当該行は :82 が指定する様式で書かれており、RU の指摘の根拠（commands/_template.md:58）と skills/_template.md:82 が別ファイルで緊張するため、本 RU では :73 を変更しない（RD-017 rejected）。テンプレート間と AGENTS.md 最上位制約 9 の緊張は申し送り。
  - id: CR-007
    conflict: |-
      RU 記述の訂正（衝突ではない）。REQ-23 は REQ-099-020 を第三重奏と挙げるが、REQ-099-020 は共通原本構成を前提に選択された組み合わせに応じて配置・検査を行うという別の要件であり、選択肢集合の重複ではない。
    resolution: |-
      REQ-099-010 と REQ-099-036 の重複は Q1=1a として処理し、REQ-099-020 は変更しない。
  - id: CR-008
    conflict: |-
      req-define STEP-8 の adversarial-review（独立 2 stream の Reviewer 18 finding、Reviewee の反証、再評価、convergence audit）が提示した finding のうち、ドラフトの前提の誤り、編集対象内の同種残存、検証条件の到達可能性に関するもの。
    resolution: |-
      採用し本版へ反映した。(1) ACT-DESIGN-025 は REQ-003-010 の除去でなく REQ-003-029 への付け替え（REQ-003-010 は実在する別内容の行）。(2) ACT-DESIGN-009 の newText が取消済みの REQ-051 を指さないよう縮小。(3) ACT-DESIGN-001 は「現行文書の参照も削除する」を保持し再配置規定を加える。(4) RA-004 に reference-resolution.md:69 を加え同一ファイル内の矛盾を解消。(5) AG-009 に DEC-066 編集の分類根拠（DEC-079 による統合整理の完了、非意味修正 6 と単一 Decision 内の無効条項の除去）と承認の記録先を明記し、TS-009 にチェックリストの事前確認を加える。(6) TS-007 の合格条件を編集対象 8 ファイルの旧表記 0 件へ到達可能に修正。(7) 同ファイル内の同種残存（IR-067:27、review-stage.md:59、case-auto.md:144、agentdev-traceability.md:74 の req-define 側、agentdev-workflow-backlog-auto.md:65・69）を編集に追加。(8) DEC-066 と同型の現行断言「REQ-050-001 の4本」が DEC-022:53 と REQ-009.md:23 に残ることを AG-013 として修正（Q6=6a）。(9) TS-005 の「コマンド」呼称の合格条件を、適用後に正当に残る 5 行（intake-promote.md:134、case-open.md:178、review-stage.md:186、IR-078:45、completion-report.md:26）を許容残存とする到達可能な条件へ修正。(10) 利用者判断への質問文の行番号・走査の定義と例示・3 文書と節名・テンプレートが別ファイルである旨を修正し、選択肢番号を質問番号に揃えた（質問は回答の反映時にドラフトから除かれる）。(11) RU-0361・RU-0363 への依存記述を完了済みの事実へ改める。(12) operation_units を RU-0363 ドラフトと同じ対象 Design 1 ファイル 1 OU へ。再評価で限定したもの: scripts-behavior.test.ts:762・:823 は REQ-099-036 の要約化（Q1=1a）後も有効な検証として残る（申し送りではなく対象外）。対象外: intake-promote.md:134（存在しない旧 command Design についての否定文）、小文字の「X command Design」（commands/ 領域の Design のカテゴリ名）、REQ-038-008（活動名）。申し送り: REQ-041.md:53、DEC-022:8 の supersede_note、case-close/references/script-invocation.md:32、rule-ownership.md 行 37、INDEX.md の軽量化、配布側の同文 integration-knowledge.md:32（RU-0365 へ申し送り。Q4-3=A）、3 文書の 10 シナリオの所有記述（後継 Decision を要する別 RU。Q2=2a）。
  - id: CR-009
    conflict: |-
      Q1〜Q6 の利用者判断（REQ-099-036 の重複、quality-specs.md の空殻節と DEC-001 決定6-4、欠番表の追記範囲、src/ 変更の帰属、ローカル残存ファイルの削除、「REQ-050-001 の4本」の同型残存）。
    resolution: |-
      利用者の回答と根拠（監督による確定）: Q1=1a（REQ-099-010 と REQ-099-036 は同じ内容の重複であり、-036 を 1 行の要約にまとめても要件の意味は変わらない。取消（1b）は別の RU になるため取らない。） Q2=2a（中身のない節を残しても読めないため削除する。DEC-001 の決定 6-4 を変えることは Decision の変更なので本 Case では触れず、完了後に監督が別の RU として切り出す。） Q3=3a（RU が指名する欠番と RU-0361 の取消由来の行（計 18 行）を本 RU で追記する。未記録の全体（282 行）は別の RU とする。） Q4-1=A（2 ファイル（reference-resolution.md、agentdev-project-extensions/SKILL.md）は RU-0364 の本文が編集対象に挙げている。配布物の改善には agentdev_handoff: true が既にある。） Q4-2=A（配布する SKILL の文言は RU-0365（配布 SKILL と references、authoring 基準の現行化）の範囲であり、RU-0365 は未着手のため申し送り先として成立する。監督が RU-0365 の投入時に申し送りを含める。） Q4-3=A（配布する references の文言は RU-0365 の範囲であり、RU-0365 は未着手のため申し送り先として成立する。監督が RU-0365 の投入時に申し送りを含める。） Q5=5a（.agentdev/config/github-route.json は 47 B（codex と antigravity の 2 キーのみ）で、git に追跡されておらず参照するコードもない（.gitignore と Decision 4 文書の言及のみ）。.gitignore の規則を削除すると未追跡のまま残るため、Case の実行で削除する。削除は要件定義の段階では行わない。内容は監督の記録に残してあり復元できる。） Q6=6a（DEC-022 の 53 行と REQ-009.md の 23 行は同じ誤った本数の記述であり、scripts と src に固定する記述はない。同じ誤りを片方だけ残さないよう両方を修正する。） 回答に従い agreed_items・artifact_actions・realization_actions・test_strategy・review_dispositions を確定し、auto_ready を true とした。DEC-001 決定6-4 の整理は後継 Decision を要する別 RU とする。配布側の同文 integration-knowledge.md:32 は RU-0365 へ申し送り。src/ の learning-capture 旧表記 3 件は RU-0365 へ申し送り。

operation_units:
  - ou_id: OU-001
    source_ru: RU-0364
    target_design: docs/designs/integrity/rule-ownership.md
    operation: update
    scale: standard
    depends_on: []
    recommended_order: 1
    issue_policy: single
  - ou_id: OU-002
    source_ru: RU-0364
    target_design: docs/designs/integrity/rules/IR-067-referenced-req-row-existence.md
    operation: update
    scale: standard
    depends_on: []
    recommended_order: 1
    issue_policy: single
  - ou_id: OU-003
    source_ru: RU-0364
    target_design: docs/designs/integrity/rules/IR-064-unresolved-placeholder.md
    operation: update
    scale: standard
    depends_on: []
    recommended_order: 1
    issue_policy: single
  - ou_id: OU-004
    source_ru: RU-0364
    target_design: docs/designs/foundations/document-model.md
    operation: update
    scale: standard
    depends_on: []
    recommended_order: 1
    issue_policy: single
  - ou_id: OU-005
    source_ru: RU-0364
    target_design: docs/designs/commands/case-run/references/workflow-orchestration.md
    operation: update
    scale: standard
    depends_on: []
    recommended_order: 1
    issue_policy: single
  - ou_id: OU-006
    source_ru: RU-0364
    target_design: docs/designs/skills/agentdev-git-worktree-test-fallback.md
    operation: update
    scale: standard
    depends_on: []
    recommended_order: 1
    issue_policy: single
  - ou_id: OU-007
    source_ru: RU-0364
    target_design: docs/designs/commands/case-run.md
    operation: update
    scale: standard
    depends_on: []
    recommended_order: 1
    issue_policy: single
  - ou_id: OU-008
    source_ru: RU-0364
    target_design: docs/designs/skills/agentdev-workflow-templates.md
    operation: update
    scale: standard
    depends_on: []
    recommended_order: 1
    issue_policy: single
  - ou_id: OU-009
    source_ru: RU-0364
    target_design: docs/designs/commands/inspect-docs/references/doc-diagnostics.md
    operation: update
    scale: standard
    depends_on: []
    recommended_order: 1
    issue_policy: single
  - ou_id: OU-010
    source_ru: RU-0364
    target_design: docs/designs/responsibilities/references/draft-artifacts.md
    operation: update
    scale: standard
    depends_on: []
    recommended_order: 1
    issue_policy: single
  - ou_id: OU-011
    source_ru: RU-0364
    target_design: docs/designs/responsibilities/references/req-draft-output.md
    operation: update
    scale: standard
    depends_on: []
    recommended_order: 1
    issue_policy: single
  - ou_id: OU-012
    source_ru: RU-0364
    target_design: docs/designs/commands/case-auto/references/observability-and-commit-scope.md
    operation: update
    scale: standard
    depends_on: []
    recommended_order: 1
    issue_policy: single
  - ou_id: OU-013
    source_ru: RU-0364
    target_design: docs/designs/INDEX.md
    operation: update
    scale: standard
    depends_on: []
    recommended_order: 1
    issue_policy: single
  - ou_id: OU-014
    source_ru: RU-0364
    target_design: docs/designs/commands/case-ready.md
    operation: update
    scale: standard
    depends_on: []
    recommended_order: 1
    issue_policy: single
  - ou_id: OU-015
    source_ru: RU-0364
    target_design: docs/designs/commands/case-revise.md
    operation: update
    scale: standard
    depends_on: []
    recommended_order: 1
    issue_policy: single
  - ou_id: OU-016
    source_ru: RU-0364
    target_design: docs/designs/skills/agentdev-traceability.md
    operation: update
    scale: standard
    depends_on: []
    recommended_order: 1
    issue_policy: single
  - ou_id: OU-017
    source_ru: RU-0364
    target_design: docs/designs/commands/case-close.md
    operation: update
    scale: standard
    depends_on: []
    recommended_order: 1
    issue_policy: single
  - ou_id: OU-018
    source_ru: RU-0364
    target_design: docs/designs/commands/case-open.md
    operation: update
    scale: standard
    depends_on: []
    recommended_order: 1
    issue_policy: single
  - ou_id: OU-019
    source_ru: RU-0364
    target_design: docs/designs/commands/req-define.md
    operation: update
    scale: standard
    depends_on: []
    recommended_order: 1
    issue_policy: single
  - ou_id: OU-020
    source_ru: RU-0364
    target_design: docs/designs/commands/case-auto.md
    operation: update
    scale: standard
    depends_on: []
    recommended_order: 1
    issue_policy: single
  - ou_id: OU-021
    source_ru: RU-0364
    target_design: docs/designs/commands/inspect-docs.md
    operation: update
    scale: standard
    depends_on: []
    recommended_order: 1
    issue_policy: single
  - ou_id: OU-022
    source_ru: RU-0364
    target_design: docs/designs/commands/backlog-auto.md
    operation: update
    scale: standard
    depends_on: []
    recommended_order: 1
    issue_policy: single
  - ou_id: OU-023
    source_ru: RU-0364
    target_design: docs/designs/commands/learning-promote.md
    operation: update
    scale: standard
    depends_on: []
    recommended_order: 1
    issue_policy: single
  - ou_id: OU-024
    source_ru: RU-0364
    target_design: docs/designs/commands/intake-promote.md
    operation: update
    scale: standard
    depends_on: []
    recommended_order: 1
    issue_policy: single
  - ou_id: OU-025
    source_ru: RU-0364
    target_design: docs/designs/commands/backlog-auto/references/review-stage.md
    operation: update
    scale: standard
    depends_on: []
    recommended_order: 1
    issue_policy: single
  - ou_id: OU-026
    source_ru: RU-0364
    target_design: docs/designs/commands/inspect-docs/references/disposition-stage.md
    operation: update
    scale: standard
    depends_on: []
    recommended_order: 1
    issue_policy: single
  - ou_id: OU-027
    source_ru: RU-0364
    target_design: docs/designs/commands/intake-promote/references/intake-pipeline.md
    operation: update
    scale: standard
    depends_on: []
    recommended_order: 1
    issue_policy: single
  - ou_id: OU-028
    source_ru: RU-0364
    target_design: docs/designs/integrity/integrity-contracts.md
    operation: update
    scale: standard
    depends_on: []
    recommended_order: 1
    issue_policy: single
  - ou_id: OU-029
    source_ru: RU-0364
    target_design: docs/designs/skills/agentdev-workflow-backlog-auto.md
    operation: update
    scale: standard
    depends_on: []
    recommended_order: 1
    issue_policy: single
  - ou_id: OU-030
    source_ru: RU-0364
    target_design: docs/designs/responsibilities/references/terminology-policy.md
    operation: update
    scale: standard
    depends_on: []
    recommended_order: 1
    issue_policy: single
  - ou_id: OU-031
    source_ru: RU-0364
    target_design: docs/designs/foundations/numbering-policy.md
    operation: update
    scale: standard
    depends_on: []
    recommended_order: 1
    issue_policy: single
  - ou_id: OU-032
    source_ru: RU-0364
    target_design: docs/designs/quality/quality-specs.md
    operation: update
    scale: standard
    depends_on: []
    recommended_order: 1
    issue_policy: single
result: {}

test_strategy:
  - id: TS-001
    target_item: AG-001
    verification: |-
      docs/designs/integrity/rule-ownership.md を読み、「ルールドメイン一覧」表の行 34 がなく、行 10・29〜31・36・38〜40 のセルが ACT-DESIGN-002〜010 の newText と逐語一致すること、「req-impact-map.md との関係」節と「重複ルールの解消状況」表が ACT-DESIGN-001・011 の newText と逐語一致することを確認する。git grep -n -E "v2:REQ-0107|v2:REQ-0115|v2:REQ-0140|Issue #1406|Issue #2429|Issue #2372|RU-0018 / PR #2184|PR#1195|local-transform|（REQ-051）" -- docs/designs/integrity/rule-ownership.md を実行する。表の列数が 5 であること、行 37 の本文と :8-9 の ADF-COVERS 宣言が変わらないことを確認する。
    pass_criteria: |-
      git grep が 0 件であること。行 34 がなく行 35 以降の行番号が変わらないこと。表の列数と他行に差分がないこと。
      反例条件: 行の再採番により行番号が変わる。REQ 識別子の引用が AG-001 の記録と異なる。src/ に差分が生じる。
  - id: TS-002
    target_item: AG-002
    verification: |-
      IR-067-referenced-req-row-existence.md と IR-064-unresolved-placeholder.md を読み、4 箇所が ACT-DESIGN-012〜015 の newText と逐語一致することを確認する。git grep -n -E "NG baseline|baseline で既知|baseline 超過分" -- docs/designs/integrity/rules/IR-064-unresolved-placeholder.md docs/designs/integrity/rules/IR-067-referenced-req-row-existence.md を実行する。ir-governance.md:47-51 の撤廃規定と矛盾しないこと、Field/Value 表の列数が変わらないことを確認する。
    pass_criteria: |-
      git grep が 0 件であること。4 箇所が逐語一致すること。表の列数が保たれること。
      反例条件: 検出条件や除外条件の意味が変わる。IR-063 の履歴叙述を削除する。
  - id: TS-003
    target_item: AG-003
    verification: |-
      対象 9 ファイルを読み、11 編集（ACT-DESIGN-016〜026）が各 newText と逐語一致することを確認する。git grep -n -E "REQ-010-012" -- docs/designs/commands/case-run.md、git grep -n -F "artifact-contracts.md`「req_draft" -- docs/designs、git grep -n -F "REQ-036-012-151" -- docs、git grep -n -E "ir035|case-run コマンド定義参照" -- docs/designs、git grep -n -F "v2:REQ-0158-002" -- docs/designs/skills/agentdev-workflow-templates.md、git grep -n -E "REQ-003-010|REQ-003-029" -- docs/designs/commands/case-auto/references/observability-and-commit-scope.md を実行する。付け替え先の実在（docs/designs/responsibilities/references/draft-artifacts.md の「req_draft consumer 4 集合」節、src/common/skills/agentdev-workflow-case-run/SKILL.md、docs/requirements/REQ-031.md の行 029、REQ-010.md の行 076、REQ-003.md の行 029、REQ-036.md の行 006・015、docs/designs/commands/case-close.md の「targeted docs guard」節）を確認する。
    pass_criteria: |-
      各 git grep が 0 件であること（observability-and-commit-scope.md は REQ-003-010 が 0 件、REQ-003-029 が 1 件）。11 編集が逐語一致すること。付け替え先が実在すること。case-run.md の verification-only PR 節に verify-only closure との弁別の括弧があること。
      反例条件: verify-only closure または verification-only PR の改名により lifecycle-state-machine Design の用語と一致しなくなる。targeted-docs-guard-implementation.md に差分が生じる。
  - id: TS-004
    target_item: AG-004
    verification: |-
      docs/designs/INDEX.md を読み、:24・:62・:164・:170 と横断 Design 一覧の末尾行、authoring/ 分類の節が ACT-DESIGN-027〜032 の newText と逐語一致することを確認する。git grep -n -E "Epic #4126|crosswalk|joint triage|混在する期間|本 README" -- docs/designs/INDEX.md を実行する。INDEX.md の各 Design 行の相対リンクを node 等で列挙し、解決しないリンクが 0 件であること（新設行の workflows/context-budget-execution.md を含む）、docs/designs 配下の頂層の Design ファイル（references/・rules/ 配下を除く）で INDEX に掲載のないものが 0 件であることを確認する。全量整合性チェック（bun run src/common/skills/repo-agentdev-integrity/scripts/cli.ts --json）が exit 0 であることを確認する。
    pass_criteria: |-
      git grep が 0 件であること。6 編集が逐語一致すること。相対リンクの解決しないものが 0 件であること。頂層 Design の INDEX 掲載漏れが 0 件であること。全量整合性チェックが exit 0 であること。
      反例条件: Design 行の登録内容（Design パス、status、タイトル、責務の概要）が :54-57 の規定を外れる。:203 に差分が生じる。
  - id: TS-005
    target_item: AG-005
    verification: |-
      対象 16 ファイルを読み、36 編集（ACT-DESIGN-033〜068）が各 newText と逐語一致することを確認する。case-ready.md と case-revise.md の H1 が「# case-ready Design」「# case-revise Design」であること、frontmatter の title が変わらないことを確認する。git grep -n -E "case-(ready|revise) Command Design|req-define Command Design" -- docs src を実行する。ACT-DESIGN-034〜068 の各 oldText が対象ファイルに残らないことを確認する。git grep -n -E "本コマンド|子コマンド|前段コマンド|後続コマンド|構成コマンド|例外経路コマンド" -- docs/designs を実行し、残りが AG-005 の対象外の 5 行（intake-promote.md:134、case-open.md:178、review-stage.md:186、IR-078-named-reference-resolution.md:45、completion-report.md:26）のみであることを確認する。配布 Workflow Skill（src/common/skills/agentdev-workflow-case-run/SKILL.md、agentdev-workflow-case-ready/SKILL.md）が名前で参照する Design の節名に差分がないことを確認する。
    pass_criteria: |-
      H1 が 2 ファイルとも変わっていること。題名形の名前参照の git grep が 0 件であること。36 編集が逐語一致し、各 oldText の残存が 0 件であること。「コマンド」呼称の残存が対象外の 5 行のみであること。配布 Skill の名前参照が解決すること。
      反例条件: 公開コマンド（req-define、backlog-auto、case-auto、phase 系、migrate）への言及を「段階」へ置き換える。カテゴリ名「X command Design」（小文字）を変更する。対象外の 5 行（intake-promote.md:134、IR-078:45、completion-report.md:26 を含む）を変更する。src/ に差分が生じる。
  - id: TS-006
    target_item: AG-006
    verification: |-
      対象 5 ファイルを読み、6 箇所のリンクが ACT-DESIGN-069〜074 の newText と逐語一致することを確認する。git grep -n -F "delegation-contracts.md#" -- docs/designs を実行する。docs/designs/workflows/references/result-summary-and-fallback.md の :8 に H1「親セッション向け委譲結果サマリ」があること、6 リンクの相対パスが各ファイルから解決することを確認する。
    pass_criteria: |-
      git grep が 0 件であること。6 リンクの付け替え先 H1 が実在し、リンクが解決すること。
      反例条件: リンク文字列（[委譲結果サマリ]）が変わる。フラグメント以外の参照先が変わる。
  - id: TS-007
    target_item: AG-007
    verification: |-
      docs/designs/integrity/integrity-contracts.md、docs/designs/skills/agentdev-workflow-backlog-auto.md、docs/designs/commands/learning-promote.md、docs/designs/commands/intake-promote/references/intake-pipeline.md、docs/guides/glossary.md、docs/guides/command-selection.md、docs/guides/intake-learning-backlog-flow.md、.agentdev/README.md を読み、12 編集（ACT-DESIGN-075〜080 と RA-001 の 6 編集）が各 newText と逐語一致することを確認する。git grep -n -E "11カテゴリ|11廃棄判定カテゴリ" -- docs/designs/commands/learning-promote.md と git grep -n -F "commands/intake-from-github.md" -- docs/designs/commands/intake-promote/references/intake-pipeline.md を実行する。旧表記の残存は git grep -n -E "learning-capture（スキル）|learning-capture`（skill）|capture 系コマンド" -- docs .agentdev/README.md と、上記 8 ファイルへの git grep -n -F "learning-capture" で確認し、8 ファイル内の残存が learning-promote.md:138 の Design 参照（`learning-capture` Design）のみであることを確認する。Design 名 learning-capture.md とそのリンク、docs/requirements/REQ-038.md:26（REQ-038-008）、REQ-041.md:53、docs/reports/** の記述は対象外であり残る。learning-promote.md:23・70 の件数が disposition-and-artifacts.md:18 の「7カテゴリ + duplicate」と一致することを確認する。
    pass_criteria: |-
      各 git grep（11カテゴリ、commands/intake-from-github.md、旧表記パターン）が 0 件であること。8 ファイル内の learning-capture の残存が learning-promote.md:138 の Design 参照のみであること。12 編集が逐語一致すること。
      反例条件: references/learning-capture.md への Design 参照を削除する。REQ-038-008 と REQ-041.md:53 を変更する。src/ の配布 Skill に差分が生じる。
  - id: TS-008
    target_item: AG-008
    verification: |-
      docs/designs/responsibilities/references/terminology-policy.md:115 を読み、ACT-DESIGN-081 の newText と逐語一致することを確認する。git grep -n -F "DEC-047" -- docs/designs/responsibilities/references/terminology-policy.md を実行する。「実測立証を前提とする。」の規定が残ることを確認する。
    pass_criteria: |-
      git grep が 0 件であること。実測立証の規定が残ること。
      反例条件: prh 辞書の consumer 側である旨の規定が変わる。
  - id: TS-009
    target_item: AG-009
    verification: |-
      docs/decisions/DEC-066.md を読み、決定2 と結果と影響が ACT-DECISION-003・004 の newText と逐語一致すること、frontmatter に supersede_note がなく本文冒頭に部分置換記録がないことを確認する。git grep -n -E "supersede_note|部分置換|DEC-071|4本" -- docs/decisions/DEC-066.md を実行する。DEC-066 の 4 編集が accepted-decision-update-rules.md:23・:27-28（非意味修正 6、単一 Decision 内の無効条項の整理）に分類されることを docs/designs/skills/agentdev-decision-file-manager.md「accepted Decision 直接編集チェックリスト」の事前確認項目で確認し、承認の記録（設計 PR の本文への編集箇所と復元文の由来の明記）とその確認結果を case-run の完了報告へ記録する。frontmatter が YAML として解析でき、supersede_note を除く 6 キーを保つことを確認する。DEC-079.md、DEC-021.md、DEC-049.md に差分がないこと、全量整合性チェックが exit 0 であることを確認する。
    pass_criteria: |-
      git grep が 0 件であること。決定2 と結果と影響が逐語一致すること。frontmatter が有効で 6 キーを保つこと。チェックリストの事前確認と承認の記録がされていること。他の Decision に差分がないこと。
      反例条件: 決定1・決定3 または背景・代替案に差分が生じる。`updated` を編集する。
  - id: TS-013
    target_item: AG-013
    verification: |-
      git grep -n -F "REQ-050-001 の4本" -- docs を実行する（期待値は 0 件）。docs/decisions/DEC-022.md:53 が ACT-DECISION-005 の newText と、docs/requirements/REQ-009.md:23 が ACT-REQ-001 の newText と逐語一致することを確認する。適用前に git grep -n -F "4本構成" -- scripts src が 0 件（REQ 行を逐語 pin する試験がないこと）であることを確認する。DEC-022 の 1 編集が AG-009 と同じ単一 Decision 内の無効条項の整理であることを docs/designs/skills/agentdev-decision-file-manager.md「accepted Decision 直接編集チェックリスト」の事前確認項目で確認し、承認の記録（設計 PR の本文）と確認結果を case-run の完了報告へ記録する。DEC-022 の frontmatter が YAML として解析できキーを保つこと、全量整合性チェックが exit 0 であることを確認する。docs/requirements は REQ-009.md:23 のみに差分があることを確認する。
    pass_criteria: |-
      git grep が 0 件であること。DEC-022:53 と REQ-009:23 が逐語一致すること。frontmatter が有効でキーを保つこと。他の Decision と REQ 行に差分がないこと。
      反例条件: DEC-022:8 の supersede_note を直接編集する。REQ-009-002 の要件本文（括弧内の本数以外）を変更する。`updated` を編集する。
  - id: TS-010
    target_item: AG-010
    verification: |-
      docs/designs/foundations/numbering-policy.md「要件行の欠番の記録」節を読み、表が 30 行（既存 12 行と追記 18 行）で各列数 3 であること、追記行が ACT-DESIGN-082 の newText と逐語一致することを確認する。追記した欠番（REQ-051-009、REQ-099-025/032/033/041、REQ-103-002〜012、REQ-111-027/028）が docs/requirements の各 REQ に行として存在しないこと、引き継ぎ先の REQ-099-035 と REQ-010-069 が実在することを確認する。「### 採番ミスの是正」節が残ることを確認する。
    pass_criteria: |-
      表が 30 行で列数 3 であること。追記行が逐語一致すること。欠番が実在せず引き継ぎ先が実在すること。次節が残ること。
      反例条件: 既存 12 行に差分が生じる。Q3=3a の回答を超える行を追記する。
  - id: TS-011
    target_item: AG-011
    verification: |-
      .gitignore に github-route.json の規則がないことを確認する。scripts/install.ps1:234 のコメントが「consumer 配布経路（本入口）」であること、git grep -n -F "package-release-archive" -- scripts/install.ps1 の結果を確認する。distribution-exclusion-consistency.test.ts に CANON_REL がないことを確認し、bun test ./scripts/self/release/distribution-exclusion-consistency.test.ts を実行する。src/common/skills/agentdev-workflow-case-run/scripts/README.md の構成図が tests/ 配下の実在する 4 本（process-conformance、record-comments、run-gate、split-routing-pins）と一致することを確認する。.agentdev/config/github-route.json が削除されていること（Q5=5a の承認による）を確認する。
    pass_criteria: |-
      bun test が合格すること。CANON_REL と ignore 規則が 0 件であること。構成図と tests/ の実在が一致すること。
      反例条件: 試験の意味を変える。承認なくローカルファイルを削除する。startup-cadence-pins.test.ts を構成図へ加える。
  - id: TS-012
    target_item: AG-012
    verification: |-
      src/common/skills/agentdev-workflow-lifecycle/references/reference-resolution.md:4 と :69 が「マルチホスト原本モデル Design」を含み、git grep -n -F "を定める Decision" -- src/common/skills/agentdev-workflow-lifecycle/references/reference-resolution.md が 0 件であること、src/common/skills/agentdev-project-extensions/SKILL.md:146 が「判断基準は前述の適用パターンに準拠する。」であることを確認する。git grep -n -F "artifact-responsibilities Design" -- src/common/skills/agentdev-project-extensions/SKILL.md が 1 件（:145）であることを確認する。全量整合性チェック（bun run src/common/skills/repo-agentdev-integrity/scripts/cli.ts --json。配布物参照境界を含む）が exit 0 であることを確認する。
    pass_criteria: |-
      3 編集が逐語一致すること。Decision への参照が 0 件、名前参照が 1 件であること。全量整合性チェックが exit 0 であること。
      反例条件: 配布物へ REQ-ID や docs/ パスを追加する。:145 の適用パターン参照を削除する。
  - id: TS-014
    target_item: AG-014
    verification: |-
      docs/requirements/REQ-099.md を読み、行 050 が ACT-REQ-002 の newText と逐語一致すること、要件行数と frontmatter・ADF-COVERS 宣言が変わらないことを確認する。git grep -n -F "導入先リポジトリには、OpenCode、Senpi、Codex、Antigravity" -- docs/requirements/REQ-099.md が 0 件、git grep -n -F "空の選択を含めないこと" -- docs/requirements/REQ-099.md が 1 件であることを確認する。REQ-099-036 を参照する traceability/installer-host-projection.yaml（4 件）、scripts/self/release/scripts-behavior.test.ts（:39・:762・:823）、scripts/self/release/distribution-exclusion-consistency.test.ts（:47・:226）、docs/designs/foundations/multi-host-canonical-model.md:7 の ADF-COVERS が変更不要で解析できること、全量整合性チェックが exit 0 であることを確認する。
    pass_criteria: |-
      行 050 が逐語一致し、REQ-099.md の要件行数と ADF-COVERS 宣言が変わらないこと。-036 の参照元 10 箇所がそのまま解決すること。全量整合性チェックが exit 0 であること。
      反例条件: REQ-099-010 を変更する。REQ-099-036 を取消す（REQ-099-010 への統合案）。参照元 10 箇所を付け替える。
  - id: TS-015
    target_item: AG-015
    verification: |-
      docs/designs/quality/quality-specs.md を読み、「## 必須シナリオ（10シナリオ）」節がなく、ファイルが「## 文書品質ルール」節の最終行（- 執筆完了基準（Authoring DoD）: …）で終わること、ACT-DESIGN-083 の oldText が残らないこと、「## 品質ゲート（QG-1〜QG-4）」節から「## 文書品質ルール」節までに差分がないことを確認する。git grep -n -F "必須シナリオ" -- docs/designs/quality/quality-specs.md が 0 件であること。docs/decisions/DEC-001.md に差分がないこと（DEC-001 決定6-4 の整理は本 RU に含めない）、全量整合性チェックが exit 0 であることを確認する。
    pass_criteria: |-
      節が削除され、前節までの内容に差分がないこと。DEC-001.md に差分がないこと。全量整合性チェックが exit 0 であること。
      反例条件: ## 文書品質ルール節の内容を変更する。DEC-001 を直接編集する。S-001..S-010 を定義する。

realization_actions:
  - id: RA-001
    concern: |-
      docs/guides と .agentdev/README.md の learning capture 入口の旧表記
    responsibility: |-
      案内層（docs/guides）と .agentdev/ の状態表の文言は docs_chore の実現面として case-run が変更する。正規の定義は配布 Workflow Skill agentdev-workflow-learning-promote の公開知識節と src/common/commands/agentdev/README.md が所有する
    ownership_hints: [docs/guides/glossary.md, docs/guides/command-selection.md, docs/guides/intake-learning-backlog-flow.md, ".agentdev/README.md"]
    intent: |-
      learning-capture を「会話経由の learning capture（`agentdev-workflow-learning-promote` スキル「公開知識節（learning capture 入口と learning pipeline 共通知識）」節）」へ置き換える。各 oldText はファイル全体で一意である。
      - 対象: .agentdev/README.md:13
        oldText: "| `learning-capture`（skill） | learning-promote workflow（backlog-auto stage 2 駆動） |"
        newText: "| 会話経由の learning capture（`agentdev-workflow-learning-promote` スキル「公開知識節（learning capture 入口と learning pipeline 共通知識）」節） | learning-promote workflow（backlog-auto stage 2 駆動） |"
      - 対象: .agentdev/README.md:51
        oldText: "← learning-capture が生学びを1トピック1ファイルで保存"
        newText: "← 会話経由の learning capture が生学びを1トピック1ファイルで保存"
      - 対象: docs/guides/glossary.md:17
        oldText: "| learning-capture（スキル） | ラーニング、キャプチャ | 観測から再発防止知見を inbox/ に蓄積するスキル（コマンドではなくスキルとして提供される） |"
        newText: "| learning capture | ラーニング、キャプチャ | 観測から再発防止知見を inbox/ に蓄積する入口。inbox 記録は会話経由の learning capture（`agentdev-workflow-learning-promote` スキル「公開知識節（learning capture 入口と learning pipeline 共通知識）」節）が担う |"
      - 対象: docs/guides/command-selection.md:18
        oldText: "| 再発防止知見を蓄積したい | `learning-capture`（スキル） | inbox/ エントリ |"
        newText: "| 再発防止知見を蓄積したい | 会話で learning entry として蓄積（`agentdev-workflow-learning-promote` スキル「公開知識節（learning capture 入口と learning pipeline 共通知識）」節。backlog-auto の learning 系統で処理） | inbox/ エントリ |"
      - 対象: docs/guides/intake-learning-backlog-flow.md:71
        oldText: "| 観測（case-run 中等） | `learning-capture`（スキル） | `inbox/` |"
        newText: "| 観測（case-run 中等） | 会話経由の learning capture（`agentdev-workflow-learning-promote` スキル「公開知識節（learning capture 入口と learning pipeline 共通知識）」節） | `inbox/` |"
      - 対象: docs/guides/intake-learning-backlog-flow.md:78
        oldText: "`learning-capture` で蓄積し、採用判断完了後に処理済みファイルが削除される"
        newText: "会話経由の learning capture で蓄積し、採用判断完了後に処理済みファイルが削除される"
    verification_refs: [TS-007]
    source_items: [AG-007]
  - id: RA-002
    concern: |-
      scripts 配下の廃止済み機構の残渣（ignore 規則、コメント、未使用定数）
    responsibility: |-
      agent-dev-flow 専用の scripts（install.ps1、scripts/self/release、.gitignore）の保守は本リポジトリの実現面として case-run が行う
    ownership_hints: [".gitignore", scripts/install.ps1, scripts/self/release/distribution-exclusion-consistency.test.ts]
    intent: |-
      3 編集を適用する。各 oldText はファイル全体で一意である。ローカルの未追跡ファイル .agentdev/config/github-route.json は削除承認済み（Q5=5a）のため ignore 規則の削除と同時に削除する。
      - 対象: .gitignore:16
        oldText: ".agentdev/config/github-route.json\n"
        newText: ""
      - 対象: scripts/install.ps1:234
        oldText: "consumer 配布経路（本入口、package-release-archive.ps1）"
        newText: "consumer 配布経路（本入口）"
      - 対象: scripts/self/release/distribution-exclusion-consistency.test.ts:34
        oldText: "const CANON_REL = \"scripts/consumer/distribution-exclusion.ps1\";\n"
        newText: ""
    verification_refs: [TS-011]
    source_items: [AG-011]
  - id: RA-003
    concern: |-
      agentdev-workflow-case-run の scripts/README.md の構成図の欠落
    responsibility: |-
      配布 Skill agentdev-workflow-case-run の scripts/README.md は同 Skill が所有する
    ownership_hints: [src/common/skills/agentdev-workflow-case-run/scripts/README.md]
    intent: |-
      構成図の tests/ 配下へ実在する process-conformance.test.ts と split-routing-pins.test.ts を加える。
      - 対象: src/common/skills/agentdev-workflow-case-run/scripts/README.md:13
        oldText: "└── tests/\n    ├── record-comments.test.ts\n    └── run-gate.test.ts\n"
        newText: "└── tests/\n    ├── process-conformance.test.ts\n    ├── record-comments.test.ts\n    ├── run-gate.test.ts\n    └── split-routing-pins.test.ts\n"
    verification_refs: [TS-011]
    source_items: [AG-011]
  - id: RA-004
    concern: |-
      配布物 src/ の参照の付け替え（Decision 未特定言及、Design pattern 参照の重複）
    responsibility: |-
      配布 Skill agentdev-workflow-lifecycle と agentdev-project-extensions の本文は各 Skill が所有する。配布物は Design を名前で参照し、Decision 文書や docs/ パスを参照しない（AGENTS.md 最上位制約 10）
    ownership_hints: [src/common/skills/agentdev-workflow-lifecycle/references/reference-resolution.md, src/common/skills/agentdev-project-extensions/SKILL.md]
    intent: |-
      3 編集を適用する。各 oldText はファイル全体で一意である。帰属は RU-0364 とする（Q4-1=A）。
      - 対象: src/common/skills/agentdev-workflow-lifecycle/references/reference-resolution.md:4
        oldText: "source / projection 責務境界を定める Decision である"
        newText: "source / projection 責務境界を定めるマルチホスト原本モデル Design である"
      - 対象: src/common/skills/agentdev-workflow-lifecycle/references/reference-resolution.md:69
        oldText: "- 「OpenCode ソース・プロジェクション分離」を定める Decision（source / projection 責務境界の原本）"
        newText: "- `multi-host-canonical-model` Design（source / projection 責務境界の原本）"
      - 対象: src/common/skills/agentdev-project-extensions/SKILL.md:146
        oldText: "判断基準は artifact-responsibilities Design「重複許容基準適用例集」の「適用パターン1: project extensions boilerplate」に準拠する。"
        newText: "判断基準は前述の適用パターンに準拠する。"
    verification_refs: [TS-012]
    source_items: [AG-012]

review_dispositions:
  - id: RD-001
    source_ru: RU-0364
    source_item: REQ-13
    disposition: covered
    reason_code: covered_by_agreed_item
    reason: |-
      RU 指名の 17 行と RU-0361 由来の REQ-051-009 を欠番表へ追記する（AG-010、ACT-DESIGN-082。Q3=3a）。
    evidence:
      path: docs/designs/foundations/numbering-policy.md
      section: "要件行の欠番の記録"
      checked_at_commit: null
    related_removed_items: []
  - id: RD-002
    source_ru: RU-0364
    source_item: REQ-23
    disposition: covered
    reason_code: covered_by_agreed_item
    reason: |-
      REQ-099-010 と REQ-099-036 の実質重複を -036 の要約化により解消する（AG-014、ACT-REQ-002。Q1=1a）。REQ-099-020 は重複ではない（CR-007）。
    evidence:
      path: docs/requirements/REQ-099.md
      section: "要件"
      checked_at_commit: null
    related_removed_items: []
  - id: RD-003
    source_ru: RU-0364
    source_item: DESIGN-04
    disposition: partially_covered
    reason_code: partially_deferred
    reason: |-
      rule-ownership.md の行 34 を行削除し、行 36・38〜40 の Issue・PR・RU 識別子と廃止経緯を除去する（AG-001、ACT-DESIGN-006〜010）。行 37（:73）の移行の叙述（「DEC-013 AG-008/009 適用後」「現行 IR 属性から削除し」「一時移行検査 registry」）は「一時移行検査 registry」の現行性の判断を要するため申し送り。
    evidence:
      path: docs/designs/integrity/rule-ownership.md
      section: "ルールドメイン一覧"
      checked_at_commit: null
    related_removed_items: []
  - id: RD-004
    source_ru: RU-0364
    source_item: DESIGN-06
    disposition: covered
    reason_code: covered_by_agreed_item
    reason: |-
      case-ready.md と case-revise.md の H1 と主フロー記述を内部 lifecycle 段階の呼称へ揃える（AG-005、ACT-DESIGN-033〜036）。連動して agentdev-traceability.md:74 の題名形の名前参照 2 件を更新する（ACT-DESIGN-037・038）。
    evidence:
      path: docs/designs/commands/case-ready.md
      section: "目的"
      checked_at_commit: null
    related_removed_items: []
  - id: RD-005
    source_ru: RU-0364
    source_item: DESIGN-07
    disposition: covered
    reason_code: covered_by_agreed_item
    reason: |-
      内部 lifecycle 段階と内部 workflow の「コマンド」呼称を 13 ファイル 30 編集で統一する（AG-005、ACT-DESIGN-039〜068）。小文字の「X command Design」（commands/ 領域の Design のカテゴリ名）と公開コマンド req-define への言及は対象外（CR-005）。
    evidence:
      path: src/common/commands/agentdev/README.md
      section: "コマンド一覧"
      checked_at_commit: null
    related_removed_items: []
  - id: RD-006
    source_ru: RU-0364
    source_item: DESIGN-09
    disposition: covered
    reason_code: covered_by_agreed_item
    reason: |-
      case-run.md:138・146 の SSoT 引用を REQ-031-029 と REQ-010-076 へ付け替え、verify-only closure との弁別を加える（AG-003、ACT-DESIGN-018・019）。用語対の改名は行わない。連動して agentdev-workflow-templates.md:55 を修正する（ACT-DESIGN-020）。
    evidence:
      path: docs/designs/commands/case-run.md
      section: "verification-only PR（実装差分なし、検証のみ）"
      checked_at_commit: null
    related_removed_items: []
  - id: RD-007
    source_ru: RU-0364
    source_item: DESIGN-10
    disposition: partially_covered
    reason_code: partially_false_positive
    reason: |-
      workflow-orchestration.md:47 の「case-run コマンド定義参照」を Workflow Skill への名前参照へ付け替える（AG-003、ACT-DESIGN-026）。:26 のフェーズ名は配布 Workflow Skill と一致する現行名のため変更しない（CR-005）。
    evidence:
      path: src/common/skills/agentdev-workflow-case-run/SKILL.md
      section: "Steps"
      checked_at_commit: null
    related_removed_items: []
  - id: RD-008
    source_ru: RU-0364
    source_item: DESIGN-12
    disposition: covered
    reason_code: covered_by_agreed_item
    reason: |-
      document-model.md:101 の stale SSoT ポインタを references/draft-artifacts.md へ付け替える（AG-003、ACT-DESIGN-016）。
    evidence:
      path: docs/designs/foundations/document-model.md
      section: "作業領域と状態の境界"
      checked_at_commit: null
    related_removed_items: []
  - id: RD-009
    source_ru: RU-0364
    source_item: DESIGN-14
    disposition: covered
    reason_code: covered_by_agreed_item
    reason: |-
      rule-ownership.md の Canonical REQ 列と補足列から旧世代引用 5 件を除去する（AG-001、ACT-DESIGN-002〜005・011）。
    evidence:
      path: docs/designs/integrity/rule-ownership.md
      section: "ルールドメイン一覧"
      checked_at_commit: null
    related_removed_items: []
  - id: RD-010
    source_ru: RU-0364
    source_item: DESIGN-15
    disposition: covered
    reason_code: covered_by_agreed_item
    reason: |-
      IR-067:24 の NG baseline への指示と同ファイル :27 の「（baseline 超過分）」を除去し、同種の指示を持つ IR-064:24・27 も同一処分とする（AG-002、ACT-DESIGN-012〜015）。
    evidence:
      path: docs/designs/integrity/references/ir-governance.md
      section: "NG baseline の撤廃"
      checked_at_commit: null
    related_removed_items: []
  - id: RD-011
    source_ru: RU-0364
    source_item: DESIGN-16
    disposition: covered
    reason_code: covered_by_agreed_item
    reason: |-
      INDEX.md:164 のホスト別接続領域を 4 領域へ現行化する（AG-004、ACT-DESIGN-028）。
    evidence:
      path: docs/designs/INDEX.md
      section: "foundations/（基盤モデル）"
      checked_at_commit: null
    related_removed_items: []
  - id: RD-012
    source_ru: RU-0364
    source_item: DESIGN-17
    disposition: covered
    reason_code: covered_by_agreed_item
    reason: |-
      INDEX.md:24・62・170 の履歴叙述・自己参照と一時識別子を除去する（AG-004、ACT-DESIGN-027・029・032）。
    evidence:
      path: docs/designs/INDEX.md
      section: "Design status 追跡情報源"
      checked_at_commit: null
    related_removed_items: []
  - id: RD-013
    source_ru: RU-0364
    source_item: DESIGN-19
    disposition: covered
    reason_code: covered_by_agreed_item
    reason: |-
      quality-specs.md「必須シナリオ（10シナリオ）」節を削除する（AG-015、ACT-DESIGN-083。Q2=2a）。DEC-001 決定6-4 の整理は後継 Decision を要する別 RU として切り出す。
    evidence:
      path: docs/designs/quality/quality-specs.md
      section: "必須シナリオ（10シナリオ）"
      checked_at_commit: null
    related_removed_items: []
  - id: RD-014
    source_ru: RU-0364
    source_item: DESIGN-20
    disposition: covered
    reason_code: covered_by_agreed_item
    reason: |-
      agentdev-git-worktree-test-fallback.md:35 の「ir035 」を除去する（AG-003、ACT-DESIGN-017）。置換先は特定せず識別子を除く。
    evidence:
      path: docs/designs/skills/agentdev-git-worktree-test-fallback.md
      section: "帰属確認手順（worktree・実行形態環境差の検査失敗）"
      checked_at_commit: null
    related_removed_items: []
  - id: RD-015
    source_ru: RU-0364
    source_item: DESIGN-21
    disposition: covered
    reason_code: covered_by_agreed_item
    reason: |-
      rule-ownership.md:21 の IR 削除手順へ req-impact-map.md:19 の再配置規定を加え、現行文書の参照除去の手順は保持する（AG-001、ACT-DESIGN-001）。
    evidence:
      path: docs/designs/responsibilities/req-impact-map.md
      section: "Retired cross-references"
      checked_at_commit: null
    related_removed_items: []
  - id: RD-016
    source_ru: RU-0364
    source_item: DESIGN-22
    disposition: covered
    reason_code: covered_by_agreed_item
    reason: |-
      INDEX.md:221-223 の移行期の引用節を削除する（AG-004、ACT-DESIGN-031）。
    evidence:
      path: docs/designs/INDEX.md
      section: "authoring/（執筆規約）"
      checked_at_commit: null
    related_removed_items: []
  - id: RD-017
    source_ru: RU-0364
    source_item: DESIGN-23
    disposition: rejected
    reason_code: template_prescribed_form
    reason: |-
      workflow-orchestration.md:73 の「委譲先未整備の債務」は skills/_template.md:82 が指定する決定的処理委譲先の様式であり、RU の指摘の根拠（commands/_template.md:58）と別ファイルで緊張する。本 RU では変更しない（CR-006）。
    evidence:
      path: docs/designs/skills/_template.md
      section: "委譲先"
      checked_at_commit: null
    related_removed_items: []
  - id: RD-018
    source_ru: RU-0364
    source_item: DOC-01
    disposition: covered
    reason_code: covered_by_agreed_item
    reason: |-
      terminology-policy.md:115 の「（DEC-047 の限定例外）」を除去する（AG-008、ACT-DESIGN-081）。
    evidence:
      path: docs/designs/responsibilities/references/terminology-policy.md
      section: "語彙の所有境界"
      checked_at_commit: null
    related_removed_items: []
  - id: RD-019
    source_ru: RU-0364
    source_item: DOC-02
    disposition: covered
    reason_code: covered_by_agreed_item
    reason: |-
      DEC-066 の DEC-071 部分置換の記録を除去し決定2 を原文へ復元する（AG-009、ACT-DECISION-001〜004）。DEC-079 が DEC-071 を supersede し公開入口は 3 本であるため、部分置換の記録は現行と矛盾する無効条項である。同種の現行断言が DEC-022:53 に残るため AG-013 で 3本 へ合わせる（ACT-DECISION-005）。
    evidence:
      path: docs/decisions/DEC-079.md
      section: "relations"
      checked_at_commit: null
    related_removed_items: []
  - id: RD-020
    source_ru: RU-0364
    source_item: INT-08-01
    disposition: covered
    reason_code: covered_by_agreed_item
    reason: |-
      learning-promote.md:23・70 の処分区分の件数を「処分区分 7カテゴリ（+ duplicate）」へ現行化する（AG-007、ACT-DESIGN-078・079）。
    evidence:
      path: src/common/skills/agentdev-workflow-learning-promote/references/disposition-and-artifacts.md
      section: "処分区分"
      checked_at_commit: null
    related_removed_items: []
  - id: RD-021
    source_ru: RU-0364
    source_item: INT-08-02
    disposition: covered
    reason_code: covered_by_agreed_item
    reason: |-
      不在 ID REQ-036-012-151 を doc-diagnostics.md:77 は REQ-036-006 へ、draft-artifacts.md:61 は REQ-036-015 へ付け替える（AG-003、ACT-DESIGN-021・022）。
    evidence:
      path: docs/requirements/REQ-036.md
      section: "要件"
      checked_at_commit: null
    related_removed_items: []
  - id: RD-022
    source_ru: RU-0364
    source_item: INT-08-03
    disposition: partially_covered
    reason_code: partially_already_satisfied
    reason: |-
      フラグメント不一致リンク 6 件を references/result-summary-and-fallback.md へ付け替える（AG-006、ACT-DESIGN-069〜074）。7 件のうち traceability-usage.md:53 は現行 corpus に該当リンクがない（解消済み）。
    evidence:
      path: docs/designs/workflows/references/result-summary-and-fallback.md
      section: "親セッション向け委譲結果サマリ"
      checked_at_commit: null
    related_removed_items: []
  - id: RD-023
    source_ru: RU-0364
    source_item: INT-08-04
    disposition: covered
    reason_code: covered_by_agreed_item
    reason: |-
      req-draft-output.md:45・69 の陳腐な自己参照を「本ファイル「req_draft 出力構造」節」へ修正する（AG-003、ACT-DESIGN-023・024）。
    evidence:
      path: docs/designs/responsibilities/references/req-draft-output.md
      section: "req_draft 出力構造"
      checked_at_commit: null
    related_removed_items: []
  - id: RD-024
    source_ru: RU-0364
    source_item: INT-08-05
    disposition: covered
    reason_code: covered_by_agreed_item
    reason: |-
      observability-and-commit-scope.md:20 の家族外の stale 参照「（REQ-003-010）」を、L3（委譲先内部メトリクス＝ハーネス内部メトリクス）の対象外を定義する現行の行 REQ-003-029 へ付け替える（AG-003、ACT-DESIGN-025）。REQ-003-010 は実在する別内容の行（壁打ち差戻し）のため除去ではなく付け替えとする。
    evidence:
      path: docs/designs/commands/case-auto/references/observability-and-commit-scope.md
      section: "工程別タイムスタンプ計測と対象別・stage 別観測証跡（L1: case-auto）（REQ-003-028、REQ-034-045）"
      checked_at_commit: null
    related_removed_items: []
  - id: RD-025
    source_ru: RU-0364
    source_item: INT-08-06
    disposition: covered
    reason_code: covered_by_agreed_item
    reason: |-
      reference-resolution.md:4 の Decision を特定しない言及をマルチホスト原本モデル Design への名前参照へ付け替え、同ファイル :69 の参照節の同種の Decision 参照も Design 名参照へ付け替える（AG-012、RA-004）。帰属は RU-0364（Q4-1=A）。
    evidence:
      path: src/common/skills/agentdev-workflow-lifecycle/references/reference-resolution.md
      section: "参照先解決ポリシー（source / projection 目的判別）"
      checked_at_commit: null
    related_removed_items: []
  - id: RD-026
    source_ru: RU-0364
    source_item: INT-08-07
    disposition: covered
    reason_code: covered_by_agreed_item
    reason: |-
      agentdev-project-extensions/SKILL.md:146 の重複する Design pattern 参照を「前述の適用パターン」へ置き換える（AG-012、RA-004）。帰属は RU-0364（Q4-1=A）。
    evidence:
      path: src/common/skills/agentdev-project-extensions/SKILL.md
      section: "公開契約宣言と詳細契約の分離"
      checked_at_commit: null
    related_removed_items: []
  - id: RD-027
    source_ru: RU-0364
    source_item: INT-08-08
    disposition: not_applicable
    reason_code: already_satisfied
    reason: |-
      docs/requirements/INDEX.md:5 に ID パターンと例示の桁数不一致は現行にない（解消済み）。変更しない。
    evidence:
      path: docs/requirements/INDEX.md
      section: "索引"
      checked_at_commit: null
    related_removed_items: []
  - id: RD-028
    source_ru: RU-0364
    source_item: INT-08-09
    disposition: covered
    reason_code: covered_by_agreed_item
    reason: |-
      INDEX.md の横断 Design 一覧へ context-budget-execution.md 行を追加する（AG-004、ACT-DESIGN-030）。
    evidence:
      path: docs/designs/INDEX.md
      section: "横断 Design 一覧（`designs/workflows/`）"
      checked_at_commit: null
    related_removed_items: []
  - id: RD-029
    source_ru: RU-0364
    source_item: INT-08-10
    disposition: covered
    reason_code: covered_by_agreed_item
    reason: |-
      intake-pipeline.md:111 の廃止済み intake-from-github.md への案内を行削除する（AG-007、ACT-DESIGN-080）。
    evidence:
      path: docs/designs/commands/intake-promote/references/intake-pipeline.md
      section: "See Also"
      checked_at_commit: null
    related_removed_items: []
  - id: RD-030
    source_ru: RU-0364
    source_item: INT-08-11
    disposition: covered
    reason_code: covered_by_agreed_item
    reason: |-
      guides と .agentdev/README.md の「learning-capture（スキル）」旧表記を会話経由の learning capture へ置き換える（AG-007、RA-001）。連動して Design 3 ファイルの旧表記も置き換える（ACT-DESIGN-075〜077）。src/ の旧表記 3 件は RU-0365 へ申し送る（Q4-2=A）。
    evidence:
      path: ".agentdev/README.md"
      section: "状態表"
      checked_at_commit: null
    related_removed_items: []
  - id: RD-031
    source_ru: RU-0364
    source_item: INT-13-01
    disposition: not_applicable
    reason_code: out_of_scope
    reason: |-
      pr_desc.md:96 と case-run/SKILL.md:164 の見出し綴り不一致は RU-0365 が主たる処理先（RU の要件化の方向）。本 RU では扱わない。
    evidence:
      path: src/common/commands/agentdev/templates/case-run/pr_desc.md
      section: "Findings"
      checked_at_commit: null
    related_removed_items: []
  - id: RD-032
    source_ru: RU-0364
    source_item: INT-13-02
    disposition: covered
    reason_code: covered_by_agreed_item
    reason: |-
      distribution-exclusion-consistency.test.ts:34 の未使用定数 CANON_REL を行削除する（AG-011、RA-002）。
    evidence:
      path: scripts/self/release/distribution-exclusion-consistency.test.ts
      section: "定数"
      checked_at_commit: null
    related_removed_items: []
  - id: RD-033
    source_ru: RU-0364
    source_item: INT-13-03
    disposition: covered
    reason_code: covered_by_agreed_item
    reason: |-
      install.ps1:234 の陳腐化コメントを修正する（AG-011、RA-002）。
    evidence:
      path: scripts/install.ps1
      section: "配布除外"
      checked_at_commit: null
    related_removed_items: []
  - id: RD-034
    source_ru: RU-0364
    source_item: INT-13-04
    disposition: covered
    reason_code: covered_by_agreed_item
    reason: |-
      .gitignore:16 の廃止済み ignore 規則を行削除する（AG-011、RA-002）。ローカル残存ファイル .agentdev/config/github-route.json は削除承認済み（Q5=5a）のため RA-002 で削除する。host root の旧設定ファイルは実在しない。
    evidence:
      path: ".gitignore"
      section: "agentdev"
      checked_at_commit: null
    related_removed_items: []
  - id: RD-035
    source_ru: RU-0364
    source_item: INT-13-05
    disposition: partially_covered
    reason_code: partially_not_found
    reason: |-
      case-run/scripts/README.md の構成図へ実在する process-conformance.test.ts と split-routing-pins.test.ts を追加する（AG-011、RA-003）。RU の挙げる startup-cadence-pins.test.ts は不存在のため追加しない。
    evidence:
      path: src/common/skills/agentdev-workflow-case-run/scripts/README.md
      section: "構成"
      checked_at_commit: null
    related_removed_items: []

assembly_evidence:
  - action: "ACT-DESIGN-001"
    target_file: docs/designs/integrity/rule-ownership.md
    target_content_sha256: c86e05ea455ddec79c1f13784de8aaec316c14e46c36219237e537e29761e5ac
    check_scope:
      heading: "## req-impact-map.md との関係"
      start_line: 16
      end_line: 27
    execution_conditions:
      operation: replace
      old_text_sha256: 0debe3f1798fc4e5d4b98ce7574e1757a649896f416d3c41974a5cec9935989f
      new_text_sha256: 6d6c4e3517069c6438915543d97ae8f3f8494745ca8d01225ed00eb590bd6a16
      expected_old_count: 1
    checker:
      name: assemble-draft-section
      version: 0.3.0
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
    executed_at: "2026-12-29T16:31:59.183Z"
  - action: "ACT-DESIGN-002"
    target_file: docs/designs/integrity/rule-ownership.md
    target_content_sha256: c86e05ea455ddec79c1f13784de8aaec316c14e46c36219237e537e29761e5ac
    check_scope:
      heading: "## ルールドメイン一覧"
      start_line: 36
      end_line: 77
    execution_conditions:
      operation: replace
      old_text_sha256: 35fa95022d5005cae8a954dc4a666c1f0d5fa4ea21863cc22a5f11df233879e9
      new_text_sha256: 14d65876527add52261c45994755c695c278a74d1e361626f7acc5496789bda2
      expected_old_count: 1
    checker:
      name: assemble-draft-section
      version: 0.3.0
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
    executed_at: "2026-12-29T16:31:59.280Z"
  - action: "ACT-DESIGN-003"
    target_file: docs/designs/integrity/rule-ownership.md
    target_content_sha256: c86e05ea455ddec79c1f13784de8aaec316c14e46c36219237e537e29761e5ac
    check_scope:
      heading: "## ルールドメイン一覧"
      start_line: 36
      end_line: 77
    execution_conditions:
      operation: replace
      old_text_sha256: ac1131dce02b2bf846a657eb209d510dc94611d38cf1b4e52523ea0ff15b3479
      new_text_sha256: 8385fe4d6744346518594c17ed367d767fa092bb1faa7cd726d2ea4da94cf34c
      expected_old_count: 1
    checker:
      name: assemble-draft-section
      version: 0.3.0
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
    executed_at: "2026-12-29T16:31:59.367Z"
  - action: "ACT-DESIGN-004"
    target_file: docs/designs/integrity/rule-ownership.md
    target_content_sha256: c86e05ea455ddec79c1f13784de8aaec316c14e46c36219237e537e29761e5ac
    check_scope:
      heading: "## ルールドメイン一覧"
      start_line: 36
      end_line: 77
    execution_conditions:
      operation: replace
      old_text_sha256: 3bde3676d3cd219c0388c6a93940c14de55502dcc4fb8f148a76e26da7dd78ff
      new_text_sha256: 1e47b429697bc8909ea6c61c43411889caeb2d0cda8db6f35f004bafcb2bd6b4
      expected_old_count: 1
    checker:
      name: assemble-draft-section
      version: 0.3.0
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
    executed_at: "2026-12-29T16:31:59.456Z"
  - action: "ACT-DESIGN-005"
    target_file: docs/designs/integrity/rule-ownership.md
    target_content_sha256: c86e05ea455ddec79c1f13784de8aaec316c14e46c36219237e537e29761e5ac
    check_scope:
      heading: "## ルールドメイン一覧"
      start_line: 36
      end_line: 77
    execution_conditions:
      operation: replace
      old_text_sha256: 064b37d50fb78db997f37515c690cdfd6523afd050026a9275e8df8940f8661e
      new_text_sha256: fbaee3d69406758f494fb86f5e1383493dcb3ae64167e2bb6c5aa583895d2077
      expected_old_count: 1
    checker:
      name: assemble-draft-section
      version: 0.3.0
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
    executed_at: "2026-12-29T16:31:59.549Z"
  - action: "ACT-DESIGN-006"
    target_file: docs/designs/integrity/rule-ownership.md
    target_content_sha256: c86e05ea455ddec79c1f13784de8aaec316c14e46c36219237e537e29761e5ac
    check_scope:
      heading: "## ルールドメイン一覧"
      start_line: 36
      end_line: 77
    execution_conditions:
      operation: replace
      old_text_sha256: 570282f3fa6cf19cb4f89681e5d1c1ebf15794300213f6ee9af48adf86000b6e
      new_text_sha256: e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855
      expected_old_count: 1
    checker:
      name: assemble-draft-section
      version: 0.3.0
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
      added: 0
      removed: 1
    executed_at: "2026-12-29T16:31:59.645Z"
  - action: "ACT-DESIGN-007"
    target_file: docs/designs/integrity/rule-ownership.md
    target_content_sha256: c86e05ea455ddec79c1f13784de8aaec316c14e46c36219237e537e29761e5ac
    check_scope:
      heading: "## ルールドメイン一覧"
      start_line: 36
      end_line: 77
    execution_conditions:
      operation: replace
      old_text_sha256: 9f1d99b0b02658325cee8600ea905daf5dac495b71241eca2f611bc4503bec40
      new_text_sha256: 490dbd52e2d74c73cedd6e28afb1f7cfc75c824ead934eed36b3ae502c268703
      expected_old_count: 1
    checker:
      name: assemble-draft-section
      version: 0.3.0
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
    executed_at: "2026-12-29T16:31:59.749Z"
  - action: "ACT-DESIGN-008"
    target_file: docs/designs/integrity/rule-ownership.md
    target_content_sha256: c86e05ea455ddec79c1f13784de8aaec316c14e46c36219237e537e29761e5ac
    check_scope:
      heading: "## ルールドメイン一覧"
      start_line: 36
      end_line: 77
    execution_conditions:
      operation: replace
      old_text_sha256: d571d574fbb19ec273df6f6d930a9814f5648b6488149e3d016fbd51c72bd5ed
      new_text_sha256: 96c5bd509e74bac3940f6cb85aa6847d41fd21288ab0a4112046de2639667d15
      expected_old_count: 1
    checker:
      name: assemble-draft-section
      version: 0.3.0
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
    executed_at: "2026-12-29T16:31:59.840Z"
  - action: "ACT-DESIGN-009"
    target_file: docs/designs/integrity/rule-ownership.md
    target_content_sha256: c86e05ea455ddec79c1f13784de8aaec316c14e46c36219237e537e29761e5ac
    check_scope:
      heading: "## ルールドメイン一覧"
      start_line: 36
      end_line: 77
    execution_conditions:
      operation: replace
      old_text_sha256: e4e4522d57bcce8956ac815717919588300a7cc3ba4ae48113d90063356aeaeb
      new_text_sha256: 061ceb37311b61829ab378904a4f8c28ca0382edd47342f21ad58a4abbe49422
      expected_old_count: 1
    checker:
      name: assemble-draft-section
      version: 0.3.0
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
    executed_at: "2026-12-29T16:31:59.919Z"
  - action: "ACT-DESIGN-010"
    target_file: docs/designs/integrity/rule-ownership.md
    target_content_sha256: c86e05ea455ddec79c1f13784de8aaec316c14e46c36219237e537e29761e5ac
    check_scope:
      heading: "## ルールドメイン一覧"
      start_line: 36
      end_line: 77
    execution_conditions:
      operation: replace
      old_text_sha256: 3ea53ecf366723d6546b7c6e54071964ddee6982117eb5eb21231c9d1771b547
      new_text_sha256: fda1ab4b3a7817a5d96c5ce6edda79e3ce6d1232f0d1a59fa65c95500b913b32
      expected_old_count: 1
    checker:
      name: assemble-draft-section
      version: 0.3.0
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
    executed_at: "2026-12-29T16:32:00.017Z"
  - action: "ACT-DESIGN-011"
    target_file: docs/designs/integrity/rule-ownership.md
    target_content_sha256: c86e05ea455ddec79c1f13784de8aaec316c14e46c36219237e537e29761e5ac
    check_scope:
      heading: "## 重複ルールの解消状況"
      start_line: 142
      end_line: 153
    execution_conditions:
      operation: replace
      old_text_sha256: ac86a06fde4adb9d04229158ca4c97eed781061ed16c1010f3396efa85929635
      new_text_sha256: b87e68328179155787020af41c81db37e569007d286c2437c74a5afc05c698bd
      expected_old_count: 1
    checker:
      name: assemble-draft-section
      version: 0.3.0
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
    executed_at: "2026-12-29T16:32:00.103Z"
  - action: "ACT-DESIGN-012"
    target_file: docs/designs/integrity/rules/IR-067-referenced-req-row-existence.md
    target_content_sha256: 686a2e76df005803fa80b2405edcaa5d12c6a47dccf011953f8f448b8935d1e9
    check_scope:
      heading: "# IR-067: referenced-req-row-existence"
      start_line: 11
      end_line: 59
    execution_conditions:
      operation: replace
      old_text_sha256: 6d6c71716d7dc4e163fa3889990770d3edc41e879e1279e37e6bf37b66e902f7
      new_text_sha256: ea8cb5654624192f72eb5e6449001166a3d1552327f093ce9f05570fc213b912
      expected_old_count: 1
    checker:
      name: assemble-draft-section
      version: 0.3.0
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
    executed_at: "2026-12-29T16:32:00.189Z"
  - action: "ACT-DESIGN-013"
    target_file: docs/designs/integrity/rules/IR-067-referenced-req-row-existence.md
    target_content_sha256: 686a2e76df005803fa80b2405edcaa5d12c6a47dccf011953f8f448b8935d1e9
    check_scope:
      heading: "# IR-067: referenced-req-row-existence"
      start_line: 11
      end_line: 59
    execution_conditions:
      operation: replace
      old_text_sha256: 498ae8fa227ec8de8b975256feea812f518860884ad1499bc24908302dd1345f
      new_text_sha256: 9d9b785598e53308f4df00e8d7f0dce4d400c690a974692702ec3e224a6eafee
      expected_old_count: 1
    checker:
      name: assemble-draft-section
      version: 0.3.0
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
    executed_at: "2026-12-29T16:32:00.280Z"
  - action: "ACT-DESIGN-014"
    target_file: docs/designs/integrity/rules/IR-064-unresolved-placeholder.md
    target_content_sha256: 86846dce07810a6d2694a25a13fcc3c54c085e6eb6f67a35fb64627f33b52461
    check_scope:
      heading: "# IR-064: unresolved-placeholder"
      start_line: 11
      end_line: 56
    execution_conditions:
      operation: replace
      old_text_sha256: e5eabc39fce92dac1969f9e2df07bdf71ce73466bca57fb353e954ef5f3a07c9
      new_text_sha256: 457dec5e454ba962fb29613ff6315bf3714472bde6f403bf30d313bcbbed6794
      expected_old_count: 1
    checker:
      name: assemble-draft-section
      version: 0.3.0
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
    executed_at: "2026-12-29T16:32:00.378Z"
  - action: "ACT-DESIGN-015"
    target_file: docs/designs/integrity/rules/IR-064-unresolved-placeholder.md
    target_content_sha256: 86846dce07810a6d2694a25a13fcc3c54c085e6eb6f67a35fb64627f33b52461
    check_scope:
      heading: "# IR-064: unresolved-placeholder"
      start_line: 11
      end_line: 56
    execution_conditions:
      operation: replace
      old_text_sha256: 4ef03f5c6d496bd3d65f787a64290c58abfce6182d9335c1df010a8f3ad8c4c4
      new_text_sha256: 236766324a6f4edf94dfa8974a0ea5ef697386e63f94d699edefc7e93ea55f06
      expected_old_count: 1
    checker:
      name: assemble-draft-section
      version: 0.3.0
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
    executed_at: "2026-12-29T16:32:00.470Z"
  - action: "ACT-DESIGN-016"
    target_file: docs/designs/foundations/document-model.md
    target_content_sha256: fd765a7947b3259920cc9a0e9084f352a8fa7904b1435a97c06d42a2d3ca395b
    check_scope:
      heading: "## 作業領域と状態の境界"
      start_line: 93
      end_line: 103
    execution_conditions:
      operation: replace
      old_text_sha256: 074ff6b6254145d364ccb5ee9055e0372c009ae3079d7f5fd10951f09a8e2529
      new_text_sha256: e4027fc99fdaf23cd4e0f1bf81d4e80baeb4d73550aa43556b60d6c4384ae4c2
      expected_old_count: 1
    checker:
      name: assemble-draft-section
      version: 0.3.0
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
    executed_at: "2026-12-29T16:32:00.562Z"
  - action: "ACT-DESIGN-017"
    target_file: docs/designs/skills/agentdev-git-worktree-test-fallback.md
    target_content_sha256: 5695b815420812c8cb30f05c28337be8f1e8ca90c367f66adc4cb402d69579b7
    check_scope:
      heading: "## 帰属確認手順（worktree・実行形態環境差の検査失敗）"
      start_line: 22
      end_line: 37
    execution_conditions:
      operation: replace
      old_text_sha256: 5d2d3970fd0820e495b314e5697b5b59519f7821070e5844a6628dd7be0402c5
      new_text_sha256: 442489a684ebf2a02d69072186d2862ab8fb006fef651692c9bae17231ccfc42
      expected_old_count: 1
    checker:
      name: assemble-draft-section
      version: 0.3.0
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
    executed_at: "2026-12-29T16:32:00.730Z"
  - action: "ACT-DESIGN-018"
    target_file: docs/designs/commands/case-run.md
    target_content_sha256: 66991d50f2bb7dcde8d229e7865361b5cee5c1e036cbec5d61e1e6934df669c3
    check_scope:
      heading: "## verification-only PR（実装差分なし、検証のみ）"
      start_line: 136
      end_line: 146
    execution_conditions:
      operation: replace
      old_text_sha256: 53bcec5eccc4581f1b1c360224d268db8b8aa9c8a528f6f04dea00308617de7c
      new_text_sha256: 9c0eb01aec5f4485933a16170aa1c214e4fc43db127da2c4003be79806216947
      expected_old_count: 1
    checker:
      name: assemble-draft-section
      version: 0.3.0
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
    executed_at: "2026-12-29T16:32:00.821Z"
  - action: "ACT-DESIGN-019"
    target_file: docs/designs/commands/case-run.md
    target_content_sha256: 66991d50f2bb7dcde8d229e7865361b5cee5c1e036cbec5d61e1e6934df669c3
    check_scope:
      heading: "## verification-only PR（実装差分なし、検証のみ）"
      start_line: 136
      end_line: 146
    execution_conditions:
      operation: replace
      old_text_sha256: 3da0eef1cc051773d396b6cbe6201bd2596b5d4487a90f8d8c42844cecd80b90
      new_text_sha256: b5243857a37c9f167ccb3d7af5f1202976d7c47be8c15ad4ef5ddfa5b67a3b3a
      expected_old_count: 1
    checker:
      name: assemble-draft-section
      version: 0.3.0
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
    executed_at: "2026-12-29T16:32:00.917Z"
  - action: "ACT-DESIGN-020"
    target_file: docs/designs/skills/agentdev-workflow-templates.md
    target_content_sha256: dfcb426d78956deeb3be713e33f77d145a5f29edad1deae5ca52dbf0f59fb509
    check_scope:
      heading: "## 現在の動作"
      start_line: 45
      end_line: 57
    execution_conditions:
      operation: replace
      old_text_sha256: f75ae73b5faceefcc291474998ef1433aa33ca415290b98cc58dad9f40f34419
      new_text_sha256: b44768ab8417271620800310c15f2d5daac3a412d363d28e48d4a0e9e67f4825
      expected_old_count: 1
    checker:
      name: assemble-draft-section
      version: 0.3.0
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
    executed_at: "2026-12-29T16:32:01.016Z"
  - action: "ACT-DESIGN-021"
    target_file: docs/designs/commands/inspect-docs/references/doc-diagnostics.md
    target_content_sha256: 5a26b0b4f00db21cab5e84817d3fed55d0b6eff8fb1677f2af1f22e97ed3fbb9
    check_scope:
      heading: "## 現在の動作"
      start_line: 72
      end_line: 78
    execution_conditions:
      operation: replace
      old_text_sha256: 3aa8130e5d8dba93cfa38f39d11553d4c416df3f9eed7bc8aa4a0e7ca5ba94de
      new_text_sha256: 1f4fcd4225a89b0a3b42bf212c22a6fde65d673ac02a982b7bf369bfce8fbee9
      expected_old_count: 1
    checker:
      name: assemble-draft-section
      version: 0.3.0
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
    executed_at: "2026-12-29T16:32:01.110Z"
  - action: "ACT-DESIGN-022"
    target_file: docs/designs/responsibilities/references/draft-artifacts.md
    target_content_sha256: 4d13e7ee194a4df97f22d0a2d32748a5f8ca2d6018bd716c943ee8fa18fe7bd2
    check_scope:
      heading: "### inspect-skills 副作用境界"
      start_line: 58
      end_line: 64
    execution_conditions:
      operation: replace
      old_text_sha256: 68ef46f7030cd2d16e36c1b20d0ff7c493aac8e72d18c37a9a8256f41fbe71d2
      new_text_sha256: d602258570ff172470e8ac7b9088557bc107f77f965569a0cb478f6990798253
      expected_old_count: 1
    checker:
      name: assemble-draft-section
      version: 0.3.0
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
    executed_at: "2026-12-29T16:32:01.202Z"
  - action: "ACT-DESIGN-023"
    target_file: docs/designs/responsibilities/references/req-draft-output.md
    target_content_sha256: dfd6cf65539b2571ede87717c79b93b6722524528f50c7ff17fd93a95b5a8b61
    check_scope:
      heading: "### realization_actions 構造"
      start_line: 41
      end_line: 64
    execution_conditions:
      operation: replace
      old_text_sha256: 6c97732376782dd574583c94462d436752ef6a0dab44e34e67cc11cc34bf6951
      new_text_sha256: dc20bfdceabb89a634fa1504487cbb789e32b658ae378877ead00344fa519e54
      expected_old_count: 1
    checker:
      name: assemble-draft-section
      version: 0.3.0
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
    executed_at: "2026-12-29T16:32:01.295Z"
  - action: "ACT-DESIGN-024"
    target_file: docs/designs/responsibilities/references/req-draft-output.md
    target_content_sha256: dfd6cf65539b2571ede87717c79b93b6722524528f50c7ff17fd93a95b5a8b61
    check_scope:
      heading: "### review_dispositions 構造"
      start_line: 65
      end_line: 106
    execution_conditions:
      operation: replace
      old_text_sha256: c998030de743ee92762513f17707c1ce4234d16b014b94afc1fc58621445446c
      new_text_sha256: fc4dc122f35c86b6aa4ddd94f8f46dcb60124744d1831524b063d060efadfe90
      expected_old_count: 1
    checker:
      name: assemble-draft-section
      version: 0.3.0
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
    executed_at: "2026-12-29T16:32:01.386Z"
  - action: "ACT-DESIGN-025"
    target_file: docs/designs/commands/case-auto/references/observability-and-commit-scope.md
    target_content_sha256: cc5fc4bbd57943a8d747c08996c05f9c73c5172051f391ae836b5994c6e3a6ee
    check_scope:
      heading: "## 工程別タイムスタンプ計測と対象別・stage 別観測証跡（L1: case-auto）（REQ-003-028、REQ-034-045）"
      start_line: 12
      end_line: 21
    execution_conditions:
      operation: replace
      old_text_sha256: eb7a8cbc6d26627513e15d039f0b55eb907f448d28bff34a5f55c4faa1527616
      new_text_sha256: c5a8b0a2ad2fcd15c1b90e395fdfe99c5a06cfb05c77411aadb689366a93c34e
      expected_old_count: 1
    checker:
      name: assemble-draft-section
      version: 0.3.0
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
    executed_at: "2026-12-29T16:32:01.474Z"
  - action: "ACT-DESIGN-026"
    target_file: docs/designs/commands/case-run/references/workflow-orchestration.md
    target_content_sha256: b6c2dd7c1911bbe4ebab822fc5c789248224938128b9cdd1ac1b4e23143fa12d
    check_scope:
      heading: "## 対象外"
      start_line: 45
      end_line: 51
    execution_conditions:
      operation: replace
      old_text_sha256: 3d5b181bfa97caeccab5effda29ccd81d831ab36a12229da09ef29dc9f589472
      new_text_sha256: df00f59a225c2a565b8bb7646ffb9577bcba68c0aa91b44ba2355ea490ffeba0
      expected_old_count: 1
    checker:
      name: assemble-draft-section
      version: 0.3.0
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
    executed_at: "2026-12-29T16:32:00.648Z"
  - action: "ACT-DESIGN-027"
    target_file: docs/designs/INDEX.md
    target_content_sha256: 40263379850672b9b5243272e7a92d00ba7545e75e911335542266ee77ff5bf4
    check_scope:
      heading: "## Design status 追跡情報源"
      start_line: 13
      end_line: 63
    execution_conditions:
      operation: replace
      old_text_sha256: 74e663c7ecc71efabfb0839ea2e3b27ca9cc0765c908b53edb7541c8b34cfe04
      new_text_sha256: 9660086b7ddc1eaf0857ac1f9b23a969f18ed4e1a77325918450a932cc55f817
      expected_old_count: 1
    checker:
      name: assemble-draft-section
      version: 0.3.0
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
    executed_at: "2026-12-29T16:32:01.561Z"
  - action: "ACT-DESIGN-028"
    target_file: docs/designs/INDEX.md
    target_content_sha256: 40263379850672b9b5243272e7a92d00ba7545e75e911335542266ee77ff5bf4
    check_scope:
      heading: "#### foundations/（基盤モデル）"
      start_line: 149
      end_line: 171
    execution_conditions:
      operation: replace
      old_text_sha256: f1fabcdb2d353720d2e94e938456f4023db28c02cb2bba4b99d0779655ec5fed
      new_text_sha256: 1dbfd23879e8eaf484ff94dae2af6f54ca349d3775c54f9b3399fb24001dc46b
      expected_old_count: 1
    checker:
      name: assemble-draft-section
      version: 0.3.0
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
    executed_at: "2026-12-29T16:32:01.645Z"
  - action: "ACT-DESIGN-029"
    target_file: docs/designs/INDEX.md
    target_content_sha256: 40263379850672b9b5243272e7a92d00ba7545e75e911335542266ee77ff5bf4
    check_scope:
      heading: "#### foundations/（基盤モデル）"
      start_line: 149
      end_line: 171
    execution_conditions:
      operation: replace
      old_text_sha256: 5fb3782d952e8632567f3a6ab79ce2185e198df4a0eb68e916d6f3dd0d926d9f
      new_text_sha256: a29450780345ffb3bb59b13c2e2595ed2765587bd0155db4d19883ed44de053b
      expected_old_count: 1
    checker:
      name: assemble-draft-section
      version: 0.3.0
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
    executed_at: "2026-12-29T16:32:01.727Z"
  - action: "ACT-DESIGN-030"
    target_file: docs/designs/INDEX.md
    target_content_sha256: 40263379850672b9b5243272e7a92d00ba7545e75e911335542266ee77ff5bf4
    check_scope:
      heading: "### 横断 Design 一覧（`designs/workflows/`）"
      start_line: 127
      end_line: 142
    execution_conditions:
      operation: append
      old_text_sha256: null
      new_text_sha256: 707a2fb3f0216442fb8207cc9b15b94baed61111c9b7e6b0d3d0ac833bc7e169
      expected_old_count: null
    checker:
      name: assemble-draft-section
      version: 0.3.0
      settings:
        heading_match: exact-after-normalization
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
    executed_at: "2026-12-29T16:32:01.806Z"
  - action: "ACT-DESIGN-031"
    target_file: docs/designs/INDEX.md
    target_content_sha256: 40263379850672b9b5243272e7a92d00ba7545e75e911335542266ee77ff5bf4
    check_scope:
      heading: "#### authoring/（執筆規約）"
      start_line: 217
      end_line: 224
    execution_conditions:
      operation: replace
      old_text_sha256: e6d0b9583c281cebbcdc35ab877dd109587859fe954a9fb87be0ebbd5fdba0f2
      new_text_sha256: e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855
      expected_old_count: 1
    checker:
      name: assemble-draft-section
      version: 0.3.0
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
      changed_lines_count: 4
      added: 0
      removed: 4
    executed_at: "2026-12-29T16:32:01.888Z"
  - action: "ACT-DESIGN-032"
    target_file: docs/designs/INDEX.md
    target_content_sha256: 40263379850672b9b5243272e7a92d00ba7545e75e911335542266ee77ff5bf4
    check_scope:
      heading: "### Report の分離"
      start_line: 59
      end_line: 63
    execution_conditions:
      operation: replace
      old_text_sha256: a38606f7cafab64c70d7b79f7ecbeb873cb1643b671e2cc0434aced894828931
      new_text_sha256: eefe7c9aeb9bc3775e8c53fa5913514681229ba14734530c2c611c7a691ed569
      expected_old_count: 1
    checker:
      name: assemble-draft-section
      version: 0.3.0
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
    executed_at: "2026-12-29T16:32:01.968Z"
  - action: "ACT-DESIGN-034"
    target_file: docs/designs/commands/case-ready.md
    target_content_sha256: c53ff10cbb3e171170a5cccb5f243984fc255fb85d09394737f0d217a443a794
    check_scope:
      heading: "## 目的"
      start_line: 25
      end_line: 28
    execution_conditions:
      operation: replace
      old_text_sha256: 71cb1ac608a3d48c20a4b13d4c3682d7046746b8f55adaad3a5e679dadd048f4
      new_text_sha256: ec671ba093e83fd7e740d70359bd48ff6b58fefa526a8dc8bddbdbd2dda7f805
      expected_old_count: 1
    checker:
      name: assemble-draft-section
      version: 0.3.0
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
    executed_at: "2026-12-29T16:32:02.048Z"
  - action: "ACT-DESIGN-036"
    target_file: docs/designs/commands/case-revise.md
    target_content_sha256: 724b23b75d21d033fa3cde3edb8b3885a0818d6c3b86fe7628ec05eb7f30666a
    check_scope:
      heading: "## 目的"
      start_line: 15
      end_line: 18
    execution_conditions:
      operation: replace
      old_text_sha256: 26aeb4e0e6e16f8b67e5a49440d56f7cac2f7586553e603411ab408c2ffd13f2
      new_text_sha256: a562e64b3e58ebe2b9a9284ea3001e0a004485b26d6356bd0ee571780fd0c254
      expected_old_count: 1
    checker:
      name: assemble-draft-section
      version: 0.3.0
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
    executed_at: "2026-12-29T16:32:02.130Z"
  - action: "ACT-DESIGN-037"
    target_file: docs/designs/skills/agentdev-traceability.md
    target_content_sha256: e99bdc28a291352cc2b8c29e7f230a47517b5ad8845332155c5c3d03a5bb43e3
    check_scope:
      heading: "### impact 拡張（差分候補）"
      start_line: 56
      end_line: 75
    execution_conditions:
      operation: replace
      old_text_sha256: 746d8affb5aa5edf379c2be33bf0e10db9d94c5c858a1eeeab6ea1b8b743c3ad
      new_text_sha256: 97f0ec6bc94f962c6f1625120582479baf5ddce8c0f111f833e33c9680e62f1f
      expected_old_count: 1
    checker:
      name: assemble-draft-section
      version: 0.3.0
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
    executed_at: "2026-12-29T16:32:02.211Z"
  - action: "ACT-DESIGN-038"
    target_file: docs/designs/skills/agentdev-traceability.md
    target_content_sha256: e99bdc28a291352cc2b8c29e7f230a47517b5ad8845332155c5c3d03a5bb43e3
    check_scope:
      heading: "### impact 拡張（差分候補）"
      start_line: 56
      end_line: 75
    execution_conditions:
      operation: replace
      old_text_sha256: ad08f8452b5fac7409260f0abec0bd23fcbb75b972b3f99e907f49bbdfc835d4
      new_text_sha256: 9834b6e37ff78410f6f68b4b310c25394b6595e7eff1264f96a53aba754eb400
      expected_old_count: 1
    checker:
      name: assemble-draft-section
      version: 0.3.0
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
    executed_at: "2026-12-29T16:32:02.293Z"
  - action: "ACT-DESIGN-039"
    target_file: docs/designs/commands/case-run.md
    target_content_sha256: 66991d50f2bb7dcde8d229e7865361b5cee5c1e036cbec5d61e1e6934df669c3
    check_scope:
      heading: "## See Also"
      start_line: 244
      end_line: 259
    execution_conditions:
      operation: replace
      old_text_sha256: 27ebb0f8d45aadf6f902d4181f884346cab544a97b918e19f64613013b6a93bf
      new_text_sha256: 67e8690eabb24cfb3c2ea11711f8e894ef15c56f0ff7571009d35cf2c51929b2
      expected_old_count: 1
    checker:
      name: assemble-draft-section
      version: 0.3.0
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
    executed_at: "2026-12-29T16:32:02.363Z"
  - action: "ACT-DESIGN-040"
    target_file: docs/designs/commands/case-run.md
    target_content_sha256: 66991d50f2bb7dcde8d229e7865361b5cee5c1e036cbec5d61e1e6934df669c3
    check_scope:
      heading: "## See Also"
      start_line: 244
      end_line: 259
    execution_conditions:
      operation: replace
      old_text_sha256: 0f3ca4f6339e77d7f0bc4ff5b1a842b91f83e7b91c4a55ca6da8b0492591a799
      new_text_sha256: cc17c7192c96d62b31a75bf9a74b8ad4e1a044147ef84681cb3a70804d405821
      expected_old_count: 1
    checker:
      name: assemble-draft-section
      version: 0.3.0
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
    executed_at: "2026-12-29T16:32:02.455Z"
  - action: "ACT-DESIGN-041"
    target_file: docs/designs/commands/case-close.md
    target_content_sha256: f9460591570e027b9170a9793963be3e5b9cf8bc4a1ba1af644fcc93ab8ed8bb
    check_scope:
      heading: "## See Also"
      start_line: 237
      end_line: 255
    execution_conditions:
      operation: replace
      old_text_sha256: efafe96d2f7c7f7fd179958f323d343ff1a7af160b3c2046d396a1fdcc38ca9a
      new_text_sha256: fcbfa0bc2401a90848003d2a3da377039e1a52764da28044d1adda1062cee9b5
      expected_old_count: 1
    checker:
      name: assemble-draft-section
      version: 0.3.0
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
    executed_at: "2026-12-29T16:32:02.536Z"
  - action: "ACT-DESIGN-042"
    target_file: docs/designs/commands/case-open.md
    target_content_sha256: 92ca48c2ec8d86b64eea99e9c8cb58ed9d8ef7696b99a510749d2a6b06ed2087
    check_scope:
      heading: "## See Also"
      start_line: 176
      end_line: 190
    execution_conditions:
      operation: replace
      old_text_sha256: ba4371d3b1ed315e66ca316d1bfd992f1ac9efc9e4ca130bf726e030543b2f65
      new_text_sha256: e6d0c7cac3d75b8a3b0e92adc90f07d50aee936b97d3ef239b6b5ba0351501f1
      expected_old_count: 1
    checker:
      name: assemble-draft-section
      version: 0.3.0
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
    executed_at: "2026-12-29T16:32:02.629Z"
  - action: "ACT-DESIGN-043"
    target_file: docs/designs/commands/req-define.md
    target_content_sha256: 3dc6937e6dedec22aeeae6285d8228d11db4b8ca0a01a1839475c457cc86236d
    check_scope:
      heading: "## See Also"
      start_line: 258
      end_line: 272
    execution_conditions:
      operation: replace
      old_text_sha256: 48f9d263bf8c7f9766cae7059f225b9db4fc72c2b9122a2bd559a6838494de58
      new_text_sha256: ad4364c4514fb24988ae5e7fecea14eb5e652fb0d607abf2e219c55444b176fc
      expected_old_count: 1
    checker:
      name: assemble-draft-section
      version: 0.3.0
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
    executed_at: "2026-12-29T16:32:02.720Z"
  - action: "ACT-DESIGN-044"
    target_file: docs/designs/commands/req-define.md
    target_content_sha256: 3dc6937e6dedec22aeeae6285d8228d11db4b8ca0a01a1839475c457cc86236d
    check_scope:
      heading: "## See Also"
      start_line: 258
      end_line: 272
    execution_conditions:
      operation: replace
      old_text_sha256: f2d4d6f8031d8ee67a3f5ad855ce85167ea1986d2f29063d754e2f09df5bcb9e
      new_text_sha256: 2b38f0cedeb18f5bd07fbd41a1561d0b3aa6c7192fec20fa0d59302ebf452e9d
      expected_old_count: 1
    checker:
      name: assemble-draft-section
      version: 0.3.0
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
    executed_at: "2026-12-29T16:32:02.805Z"
  - action: "ACT-DESIGN-045"
    target_file: docs/designs/commands/req-define.md
    target_content_sha256: 3dc6937e6dedec22aeeae6285d8228d11db4b8ca0a01a1839475c457cc86236d
    check_scope:
      heading: "## See Also"
      start_line: 258
      end_line: 272
    execution_conditions:
      operation: replace
      old_text_sha256: 0db5f16c338b5b6ec621d032f687c2babab554f9bb91fb28d52af675c2a05745
      new_text_sha256: 3939dd9b9a8e4f9269677da510fb7fca5fe31ba917443e87bd6f30c9dc6c7d50
      expected_old_count: 1
    checker:
      name: assemble-draft-section
      version: 0.3.0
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
    executed_at: "2026-12-29T16:32:02.895Z"
  - action: "ACT-DESIGN-046"
    target_file: docs/designs/commands/case-close.md
    target_content_sha256: f9460591570e027b9170a9793963be3e5b9cf8bc4a1ba1af644fcc93ab8ed8bb
    check_scope:
      heading: "## git 操作と worktree クリーンアップ"
      start_line: 101
      end_line: 114
    execution_conditions:
      operation: replace
      old_text_sha256: f1edf4a822ffb57d0c486b7fec4d8624dc7de04f9bb2151f30853f75c1b9edeb
      new_text_sha256: 3dabe27ec6fc20b9914bfd1ae071265d6df4bf0b85998e15c4a730282a30aa08
      expected_old_count: 1
    checker:
      name: assemble-draft-section
      version: 0.3.0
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
    executed_at: "2026-12-29T16:32:02.992Z"
  - action: "ACT-DESIGN-047"
    target_file: docs/designs/commands/case-close.md
    target_content_sha256: f9460591570e027b9170a9793963be3e5b9cf8bc4a1ba1af644fcc93ab8ed8bb
    check_scope:
      heading: "## 対象外"
      start_line: 182
      end_line: 199
    execution_conditions:
      operation: replace
      old_text_sha256: 9db09a92fdf37bd4fe31077b20030329a112a4df47af88aa89581f8e782ada0a
      new_text_sha256: 351e694ea1ac222cd0fa52a76d672f40e5c5a96ff38d0e966596f35586315bd8
      expected_old_count: 1
    checker:
      name: assemble-draft-section
      version: 0.3.0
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
    executed_at: "2026-12-29T16:32:03.068Z"
  - action: "ACT-DESIGN-048"
    target_file: docs/designs/commands/case-close.md
    target_content_sha256: f9460591570e027b9170a9793963be3e5b9cf8bc4a1ba1af644fcc93ab8ed8bb
    check_scope:
      heading: "## 対象外"
      start_line: 182
      end_line: 199
    execution_conditions:
      operation: replace
      old_text_sha256: f81fc5722d64d75d31479aefdc6ff83faf4e3c0072639537f973146b36c7d0d6
      new_text_sha256: 040564fb7c06959377ba4fbc0f46458dff03e9f9c7fcf868c3e27700a96af3e3
      expected_old_count: 1
    checker:
      name: assemble-draft-section
      version: 0.3.0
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
    executed_at: "2026-12-29T16:32:03.149Z"
  - action: "ACT-DESIGN-049"
    target_file: docs/designs/commands/case-close.md
    target_content_sha256: f9460591570e027b9170a9793963be3e5b9cf8bc4a1ba1af644fcc93ab8ed8bb
    check_scope:
      heading: "## 対象外"
      start_line: 182
      end_line: 199
    execution_conditions:
      operation: replace
      old_text_sha256: 0a46bacbd487857eb21dceebef1208dd5f0ffca7a36d47e5d192e0906d54f996
      new_text_sha256: dd3717903e4ae2312e84d48cae99f6ee4ec516d6a632ab1a61c513d1ce6c3d72
      expected_old_count: 1
    checker:
      name: assemble-draft-section
      version: 0.3.0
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
    executed_at: "2026-12-29T16:32:03.226Z"
  - action: "ACT-DESIGN-050"
    target_file: docs/designs/commands/case-auto.md
    target_content_sha256: 51383df50e1f3f394f7d97663862d156f46d19edd0975479cc9325ad3de81edc
    check_scope:
      heading: "## 現在の動作"
      start_line: 61
      end_line: 112
    execution_conditions:
      operation: replace
      old_text_sha256: 50babcc437554e66bb54c9849b9df6c6023fa7786478ad7eedc85ac568090200
      new_text_sha256: a6885ff356f7cd682aa491672670f02208ccd48a1cb8dc30b6d68a8dfda5a75f
      expected_old_count: 1
    checker:
      name: assemble-draft-section
      version: 0.3.0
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
    executed_at: "2026-12-29T16:32:03.305Z"
  - action: "ACT-DESIGN-051"
    target_file: docs/designs/commands/case-auto.md
    target_content_sha256: 51383df50e1f3f394f7d97663862d156f46d19edd0975479cc9325ad3de81edc
    check_scope:
      heading: "## 対象外"
      start_line: 128
      end_line: 145
    execution_conditions:
      operation: replace
      old_text_sha256: 56104fd73c11359a6da1b1c553eeacf5a862e4aa90175096548172223884e446
      new_text_sha256: cefde3292434f31274c65fd42983fd4a9c883335782b9f60b6d0b5a75e1720d7
      expected_old_count: 1
    checker:
      name: assemble-draft-section
      version: 0.3.0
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
    executed_at: "2026-12-29T16:32:03.393Z"
  - action: "ACT-DESIGN-052"
    target_file: docs/designs/commands/inspect-docs.md
    target_content_sha256: cbd1a2e13e9c8f48ccb7640ec80026a0a2495abad3c633e91e88a03b87066e83
    check_scope:
      heading: "## 目的"
      start_line: 20
      end_line: 26
    execution_conditions:
      operation: replace
      old_text_sha256: f98f0aaeb5d6310058d030313288dc2f52619f62bd85979e0cb0872996bcf02b
      new_text_sha256: 4ddcee4325343bfc396e1064677561d54c49d4e0d9724d2e78a8157758e45353
      expected_old_count: 1
    checker:
      name: assemble-draft-section
      version: 0.3.0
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
    executed_at: "2026-12-29T16:32:03.465Z"
  - action: "ACT-DESIGN-053"
    target_file: docs/designs/commands/inspect-docs.md
    target_content_sha256: cbd1a2e13e9c8f48ccb7640ec80026a0a2495abad3c633e91e88a03b87066e83
    check_scope:
      heading: "## 入力"
      start_line: 31
      end_line: 34
    execution_conditions:
      operation: replace
      old_text_sha256: 3630516f798f30d3feb373bfc00538f465b52fd899b8f8d5905dedb840359a95
      new_text_sha256: fa87d91bd5ddadf1e84dab6b12bec6fc5c7c19e3e500ffeb721d8042224a0d0b
      expected_old_count: 1
    checker:
      name: assemble-draft-section
      version: 0.3.0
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
    executed_at: "2026-12-29T16:32:03.542Z"
  - action: "ACT-DESIGN-054"
    target_file: docs/designs/commands/backlog-auto.md
    target_content_sha256: f6c659b724648815d02ae4f76d1e52a1d41034b7f93ddd0f846a31a31db6380e
    check_scope:
      heading: "## 出力"
      start_line: 33
      end_line: 38
    execution_conditions:
      operation: replace
      old_text_sha256: efc4d21815f5935198f1b0162746c272c3127b93b0a1c86eb51cc004827c24d5
      new_text_sha256: 090a765901f0d25d7af92be4d4fceadbafe50b482105de560b5fa64a02f0fa49
      expected_old_count: 1
    checker:
      name: assemble-draft-section
      version: 0.3.0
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
    executed_at: "2026-12-29T16:32:03.617Z"
  - action: "ACT-DESIGN-055"
    target_file: docs/designs/commands/backlog-auto.md
    target_content_sha256: f6c659b724648815d02ae4f76d1e52a1d41034b7f93ddd0f846a31a31db6380e
    check_scope:
      heading: "## 副作用"
      start_line: 39
      end_line: 45
    execution_conditions:
      operation: replace
      old_text_sha256: badb7ce8374abfb0c298043a3f9c666ed45ff8c5d671b8191f5b369196cc3801
      new_text_sha256: 686d4fbd5973366dfa454edd5207750a316a46cb801eaba75ac307f726b9f2e0
      expected_old_count: 1
    checker:
      name: assemble-draft-section
      version: 0.3.0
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
    executed_at: "2026-12-29T16:32:03.691Z"
  - action: "ACT-DESIGN-056"
    target_file: docs/designs/commands/backlog-auto.md
    target_content_sha256: f6c659b724648815d02ae4f76d1e52a1d41034b7f93ddd0f846a31a31db6380e
    check_scope:
      heading: "## 一気通貫実行の拡張（REQ-114）"
      start_line: 78
      end_line: 90
    execution_conditions:
      operation: replace
      old_text_sha256: 2f63d68272d59f2bfcec75a3bc9befa9422bfc899dd5b4ccb105351fdecbc4b2
      new_text_sha256: 7511df0ea978d5cfb8793b3beee608b9958675adcf1a79044bdb73cd4bd5240c
      expected_old_count: 1
    checker:
      name: assemble-draft-section
      version: 0.3.0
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
    executed_at: "2026-12-29T16:32:03.765Z"
  - action: "ACT-DESIGN-057"
    target_file: docs/designs/commands/backlog-auto.md
    target_content_sha256: f6c659b724648815d02ae4f76d1e52a1d41034b7f93ddd0f846a31a31db6380e
    check_scope:
      heading: "## 一気通貫実行の拡張（REQ-114）"
      start_line: 78
      end_line: 90
    execution_conditions:
      operation: replace
      old_text_sha256: 5e8958e1775b0752c03f7a3dcb24e9b8401df4665c39428a16587c0407f4e95b
      new_text_sha256: 81c3a7038dc579fac064f6fad04199e9af738e52c9eaaa6456d3f1e7c33b8d05
      expected_old_count: 1
    checker:
      name: assemble-draft-section
      version: 0.3.0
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
    executed_at: "2026-12-29T16:32:03.842Z"
  - action: "ACT-DESIGN-058"
    target_file: docs/designs/commands/learning-promote.md
    target_content_sha256: 1a59b981cf3487e45d14691ce22d1a2b870060ec2e3a49fefd3630802a588c22
    check_scope:
      heading: "## 検証観点"
      start_line: 121
      end_line: 126
    execution_conditions:
      operation: replace
      old_text_sha256: d454240054ddd78a57006330fc52f8fdf254a7a420b57a7bab5897c284a643c5
      new_text_sha256: 50a278245facac5548095cddc70166f749de01ac2f4d82323ed5a6ed7668e1ab
      expected_old_count: 1
    checker:
      name: assemble-draft-section
      version: 0.3.0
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
    executed_at: "2026-12-29T16:32:03.925Z"
  - action: "ACT-DESIGN-059"
    target_file: docs/designs/commands/learning-promote.md
    target_content_sha256: 1a59b981cf3487e45d14691ce22d1a2b870060ec2e3a49fefd3630802a588c22
    check_scope:
      heading: "## See Also"
      start_line: 133
      end_line: 140
    execution_conditions:
      operation: replace
      old_text_sha256: e37e46a106b3058829606c3e02b54102eba60cf5c6ee614789fdd5f66ddeff5b
      new_text_sha256: 32991b2a178f2a55a2e4eb7c64b5b10f49a65ce04db0d6df57c3157e580b1721
      expected_old_count: 1
    checker:
      name: assemble-draft-section
      version: 0.3.0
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
    executed_at: "2026-12-29T16:32:04.001Z"
  - action: "ACT-DESIGN-060"
    target_file: docs/designs/commands/intake-promote.md
    target_content_sha256: 61651726dd6d941be0820f23b381988bf675f6530cf34aace8e84f2bb88800f0
    check_scope:
      heading: "## See Also"
      start_line: 132
      end_line: 139
    execution_conditions:
      operation: replace
      old_text_sha256: e37e46a106b3058829606c3e02b54102eba60cf5c6ee614789fdd5f66ddeff5b
      new_text_sha256: 32991b2a178f2a55a2e4eb7c64b5b10f49a65ce04db0d6df57c3157e580b1721
      expected_old_count: 1
    checker:
      name: assemble-draft-section
      version: 0.3.0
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
    executed_at: "2026-12-29T16:32:04.074Z"
  - action: "ACT-DESIGN-061"
    target_file: docs/designs/commands/backlog-auto/references/review-stage.md
    target_content_sha256: 365b959a0c4e46750e2be14e830c6319b42458f264398c6e8dfd7dc94b86cc5e
    check_scope:
      heading: "## See Also"
      start_line: 183
      end_line: 191
    execution_conditions:
      operation: replace
      old_text_sha256: efafe96d2f7c7f7fd179958f323d343ff1a7af160b3c2046d396a1fdcc38ca9a
      new_text_sha256: 68ea98d4cef05908b239c29853e31be302fa0e45af6ec9d403652eb925f4e7c6
      expected_old_count: 1
    checker:
      name: assemble-draft-section
      version: 0.3.0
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
    executed_at: "2026-12-29T16:32:04.154Z"
  - action: "ACT-DESIGN-062"
    target_file: docs/designs/commands/backlog-auto/references/review-stage.md
    target_content_sha256: 365b959a0c4e46750e2be14e830c6319b42458f264398c6e8dfd7dc94b86cc5e
    check_scope:
      heading: "## 現在の動作"
      start_line: 52
      end_line: 66
    execution_conditions:
      operation: replace
      old_text_sha256: 9d8713f34db7afe5d60cfd453a6e04ed2adeb6a8413c4759428ab29b5376ea3c
      new_text_sha256: 19190457b2622fb1c5e67ede405ad1e56ec47b8b831257042bbbb5987a0f9959
      expected_old_count: 1
    checker:
      name: assemble-draft-section
      version: 0.3.0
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
    executed_at: "2026-12-29T16:32:04.233Z"
  - action: "ACT-DESIGN-063"
    target_file: docs/designs/commands/inspect-docs/references/disposition-stage.md
    target_content_sha256: beda680d093d4872d8947d11e8678137297a87593d1cd4ff11dfb2712cf0f50d
    check_scope:
      heading: "## See Also"
      start_line: 125
      end_line: 132
    execution_conditions:
      operation: replace
      old_text_sha256: 26ac5364941a453a27b084b3f9c363ec6c2ba5185f8989942b8d89dc9dc6adf8
      new_text_sha256: db89e707a8d137a24f32ae51834381c5ca25140276c0e7178e0867b22336aef7
      expected_old_count: 1
    checker:
      name: assemble-draft-section
      version: 0.3.0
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
    executed_at: "2026-12-29T16:32:04.323Z"
  - action: "ACT-DESIGN-064"
    target_file: docs/designs/commands/inspect-docs/references/disposition-stage.md
    target_content_sha256: beda680d093d4872d8947d11e8678137297a87593d1cd4ff11dfb2712cf0f50d
    check_scope:
      heading: "## See Also"
      start_line: 125
      end_line: 132
    execution_conditions:
      operation: replace
      old_text_sha256: e37e46a106b3058829606c3e02b54102eba60cf5c6ee614789fdd5f66ddeff5b
      new_text_sha256: 32991b2a178f2a55a2e4eb7c64b5b10f49a65ce04db0d6df57c3157e580b1721
      expected_old_count: 1
    checker:
      name: assemble-draft-section
      version: 0.3.0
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
    executed_at: "2026-12-29T16:32:04.434Z"
  - action: "ACT-DESIGN-065"
    target_file: docs/designs/commands/inspect-docs/references/disposition-stage.md
    target_content_sha256: beda680d093d4872d8947d11e8678137297a87593d1cd4ff11dfb2712cf0f50d
    check_scope:
      heading: "### review 呼出 Step（REQ-015-001）"
      start_line: 181
      end_line: 192
    execution_conditions:
      operation: replace
      old_text_sha256: c138687710123970d636dd698aab53cfcfcdedf8977f3dd20e8d5a2dbcfaa065
      new_text_sha256: 470bd02722be874c60cc340eb09556ca372871dfc0160f73d29f2c44c4a9b786
      expected_old_count: 1
    checker:
      name: assemble-draft-section
      version: 0.3.0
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
    executed_at: "2026-12-29T16:32:04.524Z"
  - action: "ACT-DESIGN-066"
    target_file: docs/designs/commands/intake-promote/references/intake-pipeline.md
    target_content_sha256: 059a7fbe34acd70eec9585cda51aaa8342665326b5f8d054adb77780c2c21b25
    check_scope:
      heading: "## 現在の動作"
      start_line: 89
      end_line: 94
    execution_conditions:
      operation: replace
      old_text_sha256: 0bce4f9b6a02cb67654907b9db8a4365f6e11ebbb8dde02d0b2b9c80a972a4f2
      new_text_sha256: 7a1f82d1cc2276838ee303ff2d3cb5eac155cc70b297f67f2a236da5a3e48e68
      expected_old_count: 1
    checker:
      name: assemble-draft-section
      version: 0.3.0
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
    executed_at: "2026-12-29T16:32:04.598Z"
  - action: "ACT-DESIGN-067"
    target_file: docs/designs/skills/agentdev-workflow-backlog-auto.md
    target_content_sha256: 477e493b457f18ab63f4fdba518607c75442cab2dc673be923af5b516eb57f86
    check_scope:
      heading: "### fan-in 判定"
      start_line: 57
      end_line: 75
    execution_conditions:
      operation: replace
      old_text_sha256: 091894b25fb9ceedb4a9771e7173e3ddaad320c51c06f3e165c9200a1520a368
      new_text_sha256: bc529a2228e80ce70540f4a6e52243dfcefc331fee85623dbe58a293530a86dd
      expected_old_count: 1
    checker:
      name: assemble-draft-section
      version: 0.3.0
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
    executed_at: "2026-12-29T16:32:05.467Z"
  - action: "ACT-DESIGN-068"
    target_file: docs/designs/skills/agentdev-workflow-backlog-auto.md
    target_content_sha256: 477e493b457f18ab63f4fdba518607c75442cab2dc673be923af5b516eb57f86
    check_scope:
      heading: "### fan-in 判定"
      start_line: 57
      end_line: 75
    execution_conditions:
      operation: replace
      old_text_sha256: 76cdd7c197dfc4ad2ab7a51c049d80ab6ec3d63c6866fe36c9aaef2f488a1d8b
      new_text_sha256: 477ac7546353d01439b51dcf8bcde7498029dc7ac6aafe5ab612303a4951b15c
      expected_old_count: 1
    checker:
      name: assemble-draft-section
      version: 0.3.0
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
    executed_at: "2026-12-29T16:32:05.551Z"
  - action: "ACT-DESIGN-069"
    target_file: docs/designs/commands/req-define.md
    target_content_sha256: 3dc6937e6dedec22aeeae6285d8228d11db4b8ca0a01a1839475c457cc86236d
    check_scope:
      heading: "## 探索委譲と構造化サマリ受領"
      start_line: 130
      end_line: 145
    execution_conditions:
      operation: replace
      old_text_sha256: 179e64ee39eaef3b92f9f8f4230815cff6ddec5d816ab6f1a01c67bee5402471
      new_text_sha256: b103dc788811b160193ef6e7cc6d6c08e26b1fdb3a4195878874ba3b6e04afad
      expected_old_count: 1
    checker:
      name: assemble-draft-section
      version: 0.3.0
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
    executed_at: "2026-12-29T16:32:04.696Z"
  - action: "ACT-DESIGN-070"
    target_file: docs/designs/commands/backlog-auto.md
    target_content_sha256: f6c659b724648815d02ae4f76d1e52a1d41034b7f93ddd0f846a31a31db6380e
    check_scope:
      heading: "## 工程境界チェックポイント"
      start_line: 27
      end_line: 32
    execution_conditions:
      operation: replace
      old_text_sha256: 179e64ee39eaef3b92f9f8f4230815cff6ddec5d816ab6f1a01c67bee5402471
      new_text_sha256: b103dc788811b160193ef6e7cc6d6c08e26b1fdb3a4195878874ba3b6e04afad
      expected_old_count: 1
    checker:
      name: assemble-draft-section
      version: 0.3.0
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
    executed_at: "2026-12-29T16:32:04.775Z"
  - action: "ACT-DESIGN-071"
    target_file: docs/designs/commands/case-run.md
    target_content_sha256: 66991d50f2bb7dcde8d229e7865361b5cee5c1e036cbec5d61e1e6934df669c3
    check_scope:
      heading: "## 委譲結果サマリの受領"
      start_line: 57
      end_line: 60
    execution_conditions:
      operation: replace
      old_text_sha256: 179e64ee39eaef3b92f9f8f4230815cff6ddec5d816ab6f1a01c67bee5402471
      new_text_sha256: b103dc788811b160193ef6e7cc6d6c08e26b1fdb3a4195878874ba3b6e04afad
      expected_old_count: 1
    checker:
      name: assemble-draft-section
      version: 0.3.0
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
    executed_at: "2026-12-29T16:32:04.850Z"
  - action: "ACT-DESIGN-072"
    target_file: docs/designs/commands/case-close.md
    target_content_sha256: f9460591570e027b9170a9793963be3e5b9cf8bc4a1ba1af644fcc93ab8ed8bb
    check_scope:
      heading: "## 完了判定と委譲結果サマリ"
      start_line: 60
      end_line: 63
    execution_conditions:
      operation: replace
      old_text_sha256: 4d15e4ec5e056c00a233d02fb1882eb254e01dc43976ea69ff09c8e3ae48313f
      new_text_sha256: c0c91c00fcce29c5404d9bfb3f8941e8498c911528db83b303a2ed877635fba8
      expected_old_count: 1
    checker:
      name: assemble-draft-section
      version: 0.3.0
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
    executed_at: "2026-12-29T16:32:04.952Z"
  - action: "ACT-DESIGN-073"
    target_file: docs/designs/commands/case-close.md
    target_content_sha256: f9460591570e027b9170a9793963be3e5b9cf8bc4a1ba1af644fcc93ab8ed8bb
    check_scope:
      heading: "## 統合・クローズ工程の実作業委譲"
      start_line: 64
      end_line: 81
    execution_conditions:
      operation: replace
      old_text_sha256: acf3490811ad948145b0933c28081d1bd9aeea1a772f5aad84cd9517e15ed995
      new_text_sha256: 159d33da89fac14bae2d782caa2103e221965dc9b60ff8fba80cce12c33ee7a3
      expected_old_count: 1
    checker:
      name: assemble-draft-section
      version: 0.3.0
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
    executed_at: "2026-12-29T16:32:05.037Z"
  - action: "ACT-DESIGN-074"
    target_file: docs/designs/commands/case-auto.md
    target_content_sha256: 51383df50e1f3f394f7d97663862d156f46d19edd0975479cc9325ad3de81edc
    check_scope:
      heading: "## 工程・投入境界のハンドオフ"
      start_line: 190
      end_line: 195
    execution_conditions:
      operation: replace
      old_text_sha256: 179e64ee39eaef3b92f9f8f4230815cff6ddec5d816ab6f1a01c67bee5402471
      new_text_sha256: b103dc788811b160193ef6e7cc6d6c08e26b1fdb3a4195878874ba3b6e04afad
      expected_old_count: 1
    checker:
      name: assemble-draft-section
      version: 0.3.0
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
    executed_at: "2026-12-29T16:32:05.126Z"
  - action: "ACT-DESIGN-075"
    target_file: docs/designs/integrity/integrity-contracts.md
    target_content_sha256: e0c2f8e01bdf49bd564268f3cdefea18a7082382f596b0a41f03718d0f6c52a6
    check_scope:
      heading: "## 検出事項経路マップ（Finding Route Map）"
      start_line: 45
      end_line: 57
    execution_conditions:
      operation: replace
      old_text_sha256: 8a8b767b3e8d97db49a2555cb30554d16ed346137b49264adc708f98160ce6a2
      new_text_sha256: ac5ec75d4ba2d7e88ae6bfd9a2d33a14826271b668b67b9cac28067300b7a8d1
      expected_old_count: 1
    checker:
      name: assemble-draft-section
      version: 0.3.0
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
    executed_at: "2026-12-29T16:32:05.214Z"
  - action: "ACT-DESIGN-076"
    target_file: docs/designs/integrity/integrity-contracts.md
    target_content_sha256: e0c2f8e01bdf49bd564268f3cdefea18a7082382f596b0a41f03718d0f6c52a6
    check_scope:
      heading: "## 検出事項経路マップ（Finding Route Map）"
      start_line: 45
      end_line: 57
    execution_conditions:
      operation: replace
      old_text_sha256: 61e11ec58f8c846054e1df907282a03c91fcb4ff715a9191ebf79dd5b287a4f2
      new_text_sha256: 4e950c0bd1f941faa47dc81b9125d6bcb1c6e06ca6f734f5fa628e8ffa9708ed
      expected_old_count: 1
    checker:
      name: assemble-draft-section
      version: 0.3.0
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
    executed_at: "2026-12-29T16:32:05.289Z"
  - action: "ACT-DESIGN-077"
    target_file: docs/designs/skills/agentdev-workflow-backlog-auto.md
    target_content_sha256: 477e493b457f18ab63f4fdba518607c75442cab2dc673be923af5b516eb57f86
    check_scope:
      heading: "## 対象外"
      start_line: 140
      end_line: 145
    execution_conditions:
      operation: replace
      old_text_sha256: 3278f0eb60e071c865cd296c2823be823a791a87b71534f29ceaad0dd17fe975
      new_text_sha256: b1fc612319c673f7219903fe731f65fcf5b40f6c4da89961632cef49f0e131ea
      expected_old_count: 1
    checker:
      name: assemble-draft-section
      version: 0.3.0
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
    executed_at: "2026-12-29T16:32:05.377Z"
  - action: "ACT-DESIGN-078"
    target_file: docs/designs/commands/learning-promote.md
    target_content_sha256: 1a59b981cf3487e45d14691ce22d1a2b870060ec2e3a49fefd3630802a588c22
    check_scope:
      heading: "## 目的"
      start_line: 14
      end_line: 24
    execution_conditions:
      operation: replace
      old_text_sha256: 5d459c4659d5db07282f0f2b2f943c820eb9b5fb0c7eb7cd60218fe3963a2bc2
      new_text_sha256: 6da418f68f0b7e643a15fec88709a2dde8d7580de532cdab56a525c08132d265
      expected_old_count: 1
    checker:
      name: assemble-draft-section
      version: 0.3.0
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
    executed_at: "2026-12-29T16:32:05.669Z"
  - action: "ACT-DESIGN-079"
    target_file: docs/designs/commands/learning-promote.md
    target_content_sha256: 1a59b981cf3487e45d14691ce22d1a2b870060ec2e3a49fefd3630802a588c22
    check_scope:
      heading: "## 現在の動作"
      start_line: 59
      end_line: 81
    execution_conditions:
      operation: replace
      old_text_sha256: 0a40ffeec6444bbc414768ef87a07b844948d915675f9f5b16d9066b1fc3df98
      new_text_sha256: 170c613dc76a8a8f8366d68aa6b36198099d96ec96cf27c3eea70e9966825776
      expected_old_count: 1
    checker:
      name: assemble-draft-section
      version: 0.3.0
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
    executed_at: "2026-12-29T16:32:05.748Z"
  - action: "ACT-DESIGN-080"
    target_file: docs/designs/commands/intake-promote/references/intake-pipeline.md
    target_content_sha256: 059a7fbe34acd70eec9585cda51aaa8342665326b5f8d054adb77780c2c21b25
    check_scope:
      heading: "## See Also"
      start_line: 108
      end_line: 115
    execution_conditions:
      operation: replace
      old_text_sha256: 1fabda556ed1d09f96e035e0a46db29ceb0867d80794bc6919cd45f6fca82e5b
      new_text_sha256: e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855
      expected_old_count: 1
    checker:
      name: assemble-draft-section
      version: 0.3.0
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
      added: 0
      removed: 1
    executed_at: "2026-12-29T16:32:05.827Z"
  - action: "ACT-DESIGN-081"
    target_file: docs/designs/responsibilities/references/terminology-policy.md
    target_content_sha256: 5fd8a932b55cc8ba78ae2a87e7dbeef2080d913492ebcc0f0e3219ddd577c5de
    check_scope:
      heading: "### 語彙の所有境界"
      start_line: 111
      end_line: 118
    execution_conditions:
      operation: replace
      old_text_sha256: 1e918300d64e1e07828caec1a54213599dac19823b0ef35af4e18d8023050deb
      new_text_sha256: e1ddc0776d0dc86bccbe2774f383bd742923b962ec73e9b63c54a333885c4e76
      expected_old_count: 1
    checker:
      name: assemble-draft-section
      version: 0.3.0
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
    executed_at: "2026-12-29T16:32:05.918Z"
  - action: "ACT-DECISION-002"
    target_file: docs/decisions/DEC-066.md
    target_content_sha256: 5c841b61c26edf6a450ab3a70d1d518b6d8ecaa593e2c89b8c9236712c8afc09
    check_scope:
      heading: "# ローカル Git Hook による決定論的検証ゲート（CI 非依存）"
      start_line: 11
      end_line: 55
    execution_conditions:
      operation: replace
      old_text_sha256: 93588f2c3f8507f0237af265f8b217228641c71e9aea2e0a4127e4bd39bbbdcd
      new_text_sha256: e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855
      expected_old_count: 1
    checker:
      name: assemble-draft-section
      version: 0.3.0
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
      changed_lines_count: 2
      added: 0
      removed: 2
    executed_at: "2026-12-29T16:32:05.991Z"
  - action: "ACT-DECISION-003"
    target_file: docs/decisions/DEC-066.md
    target_content_sha256: 5c841b61c26edf6a450ab3a70d1d518b6d8ecaa593e2c89b8c9236712c8afc09
    check_scope:
      heading: "## 決定"
      start_line: 21
      end_line: 33
    execution_conditions:
      operation: replace
      old_text_sha256: 886139778e7fe67b89a019754ebca5061058dadc7821c04a6a47682e42694c91
      new_text_sha256: b3e21de5dd92a4a295e56ae36d571ab1a36711a761cbc4e1853dcb61bfcc5d91
      expected_old_count: 1
    checker:
      name: assemble-draft-section
      version: 0.3.0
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
      changed_lines_count: 3
      added: 2
      removed: 3
    executed_at: "2026-12-29T16:32:06.066Z"
  - action: "ACT-DECISION-004"
    target_file: docs/decisions/DEC-066.md
    target_content_sha256: 5c841b61c26edf6a450ab3a70d1d518b6d8ecaa593e2c89b8c9236712c8afc09
    check_scope:
      heading: "## 結果と影響"
      start_line: 38
      end_line: 44
    execution_conditions:
      operation: replace
      old_text_sha256: 58455630554829b36ea62698ad5bcdc2d492ca0ec8b74e6b4961486abb572363
      new_text_sha256: 25151eefa8ed77c1e17b7fe3e35627fd29c928930811579380a6f802598f4257
      expected_old_count: 1
    checker:
      name: assemble-draft-section
      version: 0.3.0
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
      changed_lines_count: 2
      added: 1
      removed: 2
    executed_at: "2026-12-29T16:32:06.143Z"
  - action: "ACT-DECISION-005"
    target_file: docs/decisions/DEC-022.md
    target_content_sha256: e7a3d05dd6706a4121dbf5727ee787c667b0c372fd7388b268f1352c8175377a
    check_scope:
      heading: "## 決定"
      start_line: 22
      end_line: 54
    execution_conditions:
      operation: replace
      old_text_sha256: ad3cbde0dd32489b72d9581deca85022c8a2ee6b6d681fb0683978d134dcaa0f
      new_text_sha256: 579ab69eb8fc9273f1fe4aed8640ac56bb65eece7acda3762671eaa3042e0a22
      expected_old_count: 1
    checker:
      name: assemble-draft-section
      version: 0.3.0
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
    executed_at: "2026-12-29T16:32:06.224Z"
  - action: "ACT-REQ-001"
    target_file: docs/requirements/REQ-009.md
    target_content_sha256: 70df1fd33baf26e62a6160723537d3d7b4ecde71ff6abad3cb576c62a48de3c4
    check_scope:
      heading: "## 要件"
      start_line: 18
      end_line: 75
    execution_conditions:
      operation: replace
      old_text_sha256: 08acdbc57d4b7a5792e7a1ec2325841944cdc845001c3f513b479a0ac44cbe9e
      new_text_sha256: 4e5a71718984f9d8de58c3277c0d19ee7ad3b06f348a89f48ad1e6bb6f25b4db
      expected_old_count: 1
    checker:
      name: assemble-draft-section
      version: 0.3.0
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
    executed_at: "2026-12-29T16:32:06.298Z"
  - action: "ACT-REQ-002"
    target_file: docs/requirements/REQ-099.md
    target_content_sha256: b6254de0177cce237caadc017e79ae122acb8512445af52e2016cdf738a84b61
    check_scope:
      heading: "## 要件"
      start_line: 14
      end_line: 57
    execution_conditions:
      operation: replace
      old_text_sha256: fb80074de6ff047fbdeb397dd3d97864ebded3fd2a32254c9ca7495248ee30ca
      new_text_sha256: 0937fc1889edef57ce418ac9e88225983196d0d92ad9f84555045255f70f1552
      expected_old_count: 1
    checker:
      name: assemble-draft-section
      version: 0.3.0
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
    executed_at: "2026-12-29T16:32:06.446Z"
  - action: "ACT-DESIGN-082"
    target_file: docs/designs/foundations/numbering-policy.md
    target_content_sha256: 3119c75574119174439343ee8004e8517649a9b1f020e259ef5c986b3574671f
    check_scope:
      heading: "### 要件行の欠番の記録"
      start_line: 61
      end_line: 79
    execution_conditions:
      operation: append
      old_text_sha256: null
      new_text_sha256: a8b921c47d8e6f128a9a0343b063fc62ae0918040e9d4db506aae6326ae94715
      expected_old_count: null
    checker:
      name: assemble-draft-section
      version: 0.3.0
      settings:
        heading_match: exact-after-normalization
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
      changed_lines_count: 19
      added: 19
      removed: 0
    executed_at: "2026-12-29T16:32:06.376Z"

case_open_hints:
  epic_needed: false
  decomposition:
    - |-
      ACT-DESIGN-001〜082 と ACT-DECISION-001〜005、ACT-REQ-001・ACT-REQ-002 は Definition 編集であり、case-open の設計 PR（DefinitionEdit）が適用する。編集は docs/designs 32 ファイル、docs/decisions 2 ファイル、docs/requirements 1 ファイルに跨るが、すべて文言是正で変更対象の重なりはなく、1 Issue に統合できる。行追加（ACT-DESIGN-030・ACT-DESIGN-082）は oldText を接頭辞として保持する追記型置換であり、適用契約の行構造事前検査（追記内容が新規行開始）を満たす。
    - |-
      RA-001〜RA-004（docs/guides、.agentdev/README.md、scripts/、src/ の実現面編集 13 件）は Definition PR の merge 後に実装 PR で適用する。src/ の変更は AG-012 の 3 件と case-run scripts/README.md の 1 件で、配布物の振る舞いは変わらない。
    - |-
      利用者判断 Q1〜Q6 の回答（Q1=1a、Q2=2a、Q3=3a、Q4-1=A、Q4-2=A、Q4-3=A、Q5=5a、Q6=6a）は agreed_items・artifact_actions・realization_actions・test_strategy・review_dispositions へ反映済み（決定内容は CR-009）。各節の件数は Design 83・Decision 5・REQ 2・実現面 13・実行単位 32。
    - |-
      停止理由なし（auto_ready: true）。case-auto に引き継げる。
  wave_hints:
    - |-
      Wave 1: OU-001〜OU-032（依存なし。Definition PR への一律な行編集の検証）。
    - |-
      Wave 2: RA-001〜RA-004（実現面編集。RU-0367 が scripts/install.ps1 を編集する場合は oldText の適用時照合で衝突を検出する）。
```

# summary

<!-- 【任意】 人間可読サマリー。
後続工程の原本としては扱われない。
 処理の原本は上記 # draft-data YAML ブロックである。
 検討経緯や採用しない方針は処理対象として残さない。 -->

RU-0364（docs・配布物・scripts の参照・文言・残渣一括是正）の要件定義ドラフト。検出事項のうち既存の契約と実在から一意に定まるものは Design 83 編集・Decision 5 編集・REQ 2 編集・実現面 13 編集として確定し、節内編集は assemble-draft-section の組立検査を通過している。REQ-23（REQ-099-010 と -036 の重複）は Q1=1a、DESIGN-19（quality-specs.md の空殻節と DEC-001 決定6-4）は Q2=2a として処理し、欠番表の範囲（Q3=3a）、src/ 変更の帰属（Q4-1=A、Q4-2=A、Q4-3=A）、ローカル残存ファイルの削除（Q5=5a）、同型残存の処理範囲（Q6=6a）は利用者の回答どおり確定した。RU は agentdev_handoff: true であり、配布物 src/ の文言是正を実現面編集として含む。
