# inspect promoted findings 20261221T141138Z

## 昇格概要

- 出所: inspect-docs 診断（backlog-auto stage 1・2026-12-21）→ inspect-promote 処分（stage 2・通常実行 `--auto` 未指定）。51 件中 48 件を自律確定（HITL 対象 0 件）
- review: adversarial-review 実施済み（暫定分類後・確定前）。accepted 3 件を本ファイルへ転記反映（REQ-05 route 表記の是正〔A-1〕・route 表の DESIGN-04 二重掲載除去〔A-2〕・Design 層 severity 集計 14/4 訂正〔A-3〕）。unresolved 本質的争点なし（route ラベル統一方針は末尾注記で解決）
- 消費先: backlog-review workflow（backlog-auto stage 3）。RU 構成の入力として扱う
- 検出時点の機械検査: 検証エンジン 23 ルール OK 24・NG 0、lint_skills OK 383・NG 0、`bun test ./src/` 2,971 pass / 0 fail（本 finding 群はすべて機械検査通過済みの意味レベル指摘）
- source-of-truth priority: 現行 REQ > 承認済み Decision > Design > guides

## 検出事項（48 件）

### REQ 層（23 件）

**REQ-01 / MOVE（数値パラメータ残留・同一 REQ 内数値所有矛盾）** target: docs/requirements/REQ-034.md:66（REQ-034-050。対比 :43 REQ-034-027・:40 REQ-034-024・:74 対象外）
evidence: 「同時実行を5本以内、委譲起動間隔を10秒以上に制御し」が REQ 行に存在。同ファイルは「上限を固定値として…（数値の詳細は Design）」「同時起動数・再実行回数上限の数値（Design）」対象外宣言を持つ。Design 側（case-auto.md:84,166）が 5・10秒を単一所有する現行構成と REQ 行の数値が重複
severity: high / confidence: medium / source_of_truth: REQ-034-027・REQ-034 対象外（数値は Design 所有）
recommended_route: Design 修正経路（REQ-034-050 行の数値除去）
ng_classification: 今回修正対象（updated 2026-12-03）
notes: REQ-034-024「30〜50 ターン規模」も同類の実装パラメータ。

**REQ-02 / MOVE（session由来RU frontmatter field 級詳細の要件行占有）** target: docs/requirements/REQ-008.md:68-73（REQ-008-051/053/054/055/056、対比 :96 対象外）
evidence: 「generation_actor: req-define-parent または supervisor」「agreement_confirmed_at」等必須フィールド群＋「ISO 8601」「generated_at >= agreement_confirmed_at」「既存最大番号+1」「既存7値」が要件行に列挙。対象外は「frontmatter、フィールド名、値一覧の詳細スキーマ（Design）」と宣言
severity: high / confidence: high / source_of_truth: REQ-008 対象外宣言・REQ-001-067
recommended_route: 診断修正候補（Design への切り出し）
ng_classification: 今回修正対象（updated 2026-12-15）

**REQ-03 / MOVE（報告 JSON field・STEP 番号の要件行残留）** target: docs/requirements/REQ-061.md:69-71（REQ-061-051/052/053、関連 :73 REQ-061-055）
evidence: 「condition_a.warnings、detection_unavailable」「STEP-7」「removalPaths…skippedPaths 記録時」が要件行に存在
severity: high / confidence: high / source_of_truth: REQ-001-067（報告 JSON・cleanup script 様式は Design/Skill 所有）
recommended_route: 診断修正候補
ng_classification: 今回修正対象（updated 2026-12-15）

**REQ-04 / MOVE（非標準節・集計手順の設計詳細残留）** target: docs/requirements/REQ-048.md:59-83
evidence: 「## 実行観測手順（リポジトリ側）」節が scripts/self/observability/collect-opencode-metrics.ts の bash コマンド例と 6 指標定義表を保持
severity: high / confidence: high / source_of_truth: REQ-001-046（標準構成は目的・要件・適用範囲の三区分）
recommended_route: Design 修正経路（Design/知識文書への移設）
ng_classification: pre-existing

**REQ-05 / DRIFT（索引導線: 配布 skill 契約と現行 INDEX.md 実体の不整合）** target: docs/requirements/INDEX.md:3-13 対 src/common/skills/agentdev-req-file-manager/references/save-procedure.md:72,92-93・matching-and-merge.md:110-112・numbering-and-validation.md:76・create-append-update-flow.md:16
evidence: 現行 INDEX.md は REQ 行一覧を持たない方針のみの索引（REQ-129-002 で確定）。「CREATE 時は docs/requirements/INDEX.md に新規行を追加」「INDEX.md のインデックスに全REQが記載されているか確認」が配布 skill 側に残留。numbering-and-validation.md:76 は `README.md # REQインデックス` 旧ツールを保持し create-append-update-flow.md:16（INDEX.md 指向）と配布物内で矛盾
severity: high / confidence: high / source_of_truth: REQ-129-002（現行 REQ。索引は「基準構造と過去版との関係の記述のみ」）
recommended_route: 診断修正候補（配布 references 修正・req-file-manager 側 references の索引契約節の現行化）
ng_classification: 今回修正対象（REQ-129 の Definition 変更で索引形状が確定したが配布物側契約が追随していない）

**REQ-06 / DUPLICATE＋RETIRE 候補（同一必達要件の二重所有）** target: docs/requirements/REQ-051.md:25（REQ-051-005）⇔ docs/requirements/REQ-010.md:35（REQ-010-064）
evidence: 「共通ポリシー識別子について…廃止済み Gxx 表記の残存在を検出すること」が REQ-010-064 にほぼ逐語で存在。REQ-051 全体は移行作業手段が主題（:21-27 廃止・移管・移行完了後残存なし）で REQ-001-052 の廃止類型に該当、継続契約は REQ-010 側へ吸収済み
severity: medium / confidence: high / source_of_truth: REQ-010（docs-check 検査責務の正規所有）
recommended_route: /agentdev/req-define（REQ-051 の RETIRE 判定・REQ-010 側への統合）
ng_classification: pre-existing

**REQ-07 / RETIRE（完了済み「N 作業単位」一括是正 REQ 群の RETIRE 実行提案・前回 defer の進展）** target: docs/requirements/REQ-117.md・REQ-113.md・REQ-123.md（REQ-119/120/122 は #4197 で廃止済み）
evidence: REQ-119/120/122 は解消（`ad39482d0 docs(requirements): REQ-119/120/122 を RETIRE 判定し参照一括解消を完遂`）。REQ-117: 行 14 行（-011 取消し済み・欠番表記録済み）、個別 fix コミット #3877〜#3886 確認、恒久条項懸念だった -011 は取消し済み・-012 の絶対パス標準は checker-execution-contracts Design への行先明記あり。REQ-113: AC-001 を現状態で直接確認（agentdev-gh/local/tsconfig.json の extends 差分は include のみ）、AC-002 は #3879 マージ済み。REQ-123: 撤去 3 モジュール・4 試験ファイル main tree 存在 0 件、traceability 試験 3 ファイル構成＋tim_declarations_contract.test.ts 4,443B≤8,192B、設計書 3 件 15〜20KB 目標内、実装 PR #4173 マージ済み
severity: medium / confidence: high / source_of_truth: REQ-103-020（Clean Deletion）・REQ-001-052（廃止候補類型「作業手段が主題」）
recommended_route: backlog-review 経由の RETIRE 一括提案（欠番記録＋参照解消＋REQ-129-002 の索引方針に従う処理）
ng_classification: pre-existing / notes: 2026-11-21 の前提条件「REQ-122/123 完了判定確定後」は観測面上で成立。RETIRE 実行前の完了判定工程で REQ-117 の -001/-003/-009/-014/-015 の個別完了証跡を確定させること

**REQ-08 / MOVE（bun 実装・運用詳細の REQ 行残留）** target: docs/requirements/REQ-032.md:57-58（REQ-032-040/041）
evidence: 「bun test の既知の終了コード race」「file-level split 構成（…2段構成）」「3 cwd 分割実行の正規形」「bun のバージョン更新時には…再検証し」
severity: medium / confidence: medium / source_of_truth: REQ-032 対象外（mergeable 待機の詳細パラメータ等は Design）
recommended_route: Design 修正経路
ng_classification: pre-existing / notes: bun バージョン更新時再検証は運用手順。安定契約例外候補（QG-4 安全境界）の含み

**REQ-09 / MOVE（検出ロジック詳細の REQ 行残留）** target: docs/requirements/REQ-010.md:50,53（REQ-010-087/090、対比 :69-70 対象外）
evidence: 「ある規則の glob の照合に他の規則の glob の変換結果を使い回さないこと」／「節は見出し（分類用のラベルと末尾の括弧書きを除いた節名、または見出し全体）と「第N節」の表現に限定し」
severity: medium / confidence: medium / source_of_truth: REQ-010 対象外「checker 個別ルール、検出シグナル定義…検出ロジック（Design）」
recommended_route: Design 修正経路
ng_classification: 今回修正対象（updated 2026-12-20）

**REQ-10 / MOVE（script 実装互換性・CLI フラグ詳細の REQ 行残留）** target: docs/requirements/REQ-009.md:65（REQ-009-044）、:73-74（REQ-009-053/054）
evidence: 「#Requires ディレクティブと comment-based help 解析を両立すること」「検証対象 script の入力検証経路（--validate-input）が必須とする…」
severity: medium / confidence: medium / source_of_truth: 安定契約例外候補（公開入口の品質要件の可能性）
recommended_route: 診断修正候補
ng_classification: 今回修正対象（updated 2026-12-06）

**REQ-11 / MOVE（作業履歴・経緯記述の残存）** target: docs/requirements/REQ-004.md:69（REQ-004-053）
evidence: 「（case-open 実行契約 REQ の該当行は過去の要件分割で本 REQ 系から移管された行に由来する）」
severity: medium / confidence: high / source_of_truth: REQ-001-014（現行本文は移行経緯を含まない）
recommended_route: 診断修正候補
ng_classification: pre-existing / notes: 既知 defer REQ-23（REQ-048:18-20）と同類の新規発生

**REQ-12 / MOVE（IR 番号への層跨ぎ権威引用）** target: docs/requirements/REQ-004.md:89（REQ-004-076）
evidence: 「IR-044 ルール定義が定めるシグナル語パターンによる事前走査を実施し…」
severity: medium / confidence: medium / source_of_truth: REQ-002 対象外「個別 IR 番号、正規表現」
recommended_route: 診断修正候補
ng_classification: pre-existing / notes: 列挙の複製は回避済みで確信度中

**REQ-13 / DRIFT（欠番表の現状態不一致）** target: docs/designs/foundations/numbering-policy.md:63-72 対 REQ-103:19-38 / REQ-099:41-55 / REQ-111:34-48
evidence: 欠番表は 101-005, 010-011, 010-059, 059-002/003, 061-037, 117-011, 123-004 のみ。REQ-103 は行 002〜012 不在、REQ-099 は 025・032・033・041、REQ-111 は 027・028 不在（git log -S で当該行 ID の実在を確認）
severity: medium / confidence: high / source_of_truth: numbering-policy.md「要件行の欠番の記録」（現状態の記録と自己規定）
recommended_route: 診断修正候補（欠番表への追記）
ng_classification: pre-existing / notes: REQ-099-033 のみ個別 git 存在確認未実施

**REQ-15 / MOVE（適用範囲の追記履歴堆積）** target: docs/requirements/REQ-110.md:83-87
evidence: 「- 対象へ追記: …」「- 対象外へ追記: …」が 3組×2系統で差分形式のまま堆積
severity: medium / confidence: high / source_of_truth: AGENTS.md 最上位制約 9・REQ-001
recommended_route: 診断修正候補（対象/対象外本節への統合消込み）
ng_classification: pre-existing

**REQ-16 / MOVE（反映作業そのものの行＋経緯区分）** target: docs/requirements/REQ-021.md:40（REQ-021-031）
evidence: 「コーパス全体の棚卸しを実施し…旧要件行は policy optional 側へ区分明示し」
severity: low / confidence: medium / source_of_truth: REQ-004-008/009
recommended_route: 診断修正候補
ng_classification: pre-existing

**REQ-18 / SPLIT候補（REQ-034 の関心混在）** target: docs/requirements/REQ-034.md（52 行: orchestration stage 契約 + 中断回復 + 計測 + クリーンアップゲート）
evidence: 目的節が 9 関心を列挙し、回復系・計測系が独立したサブ契約として成長
severity: low / confidence: medium / source_of_truth: REQ-001-044（機械的行数だけで判定しない）
recommended_route: /agentdev/req-define（回復契約群の独立 REQ 化を壁打ち候補として提案）
ng_classification: pre-existing / notes: 単一 command の契約である点は SPLIT に対する反証

**REQ-19 / MERGE候補（bun 実行契約の分散）** target: docs/requirements/REQ-060.md 全体 ⇔ docs/requirements/REQ-032.md:57-58
evidence: REQ-060 は bun test 実行形態の統一契約、REQ-032-040/041 は bun 終了コード race 契約。同一対象・隣接目的で 2 REQ に分散
severity: low / confidence: low / source_of_truth: REQ-007-006/015 が一般形を所有
recommended_route: /agentdev/req-define
ng_classification: pre-existing

**REQ-20 / MOVE（検査 field 名の残留）** target: docs/requirements/REQ-004.md:81（REQ-004-065）
evidence: 「組立検査（expected_old_count 照合）」
severity: low / confidence: medium / source_of_truth: 安定契約例外候補
recommended_route: 診断修正候補
ng_classification: 今回修正対象（updated 2026-11-21）

**REQ-21 / MOVE（要件行内バッチラベル残置）** target: docs/requirements/REQ-118.md:17-25
evidence: 「…共通して適用すること（AG-001）」「…分類しないこと（AG-009）」等、作成バッチ（REQ-117 一式）の作業単位ラベルが恒常契約の要件行に残置
severity: low / confidence: high / source_of_truth: AGENTS.md 最上位制約 9
recommended_route: 診断修正候補（ラベル除去）
ng_classification: pre-existing / notes: REQ-118 は恒常契約で RETIRE 対象外

**REQ-22 / DRIFT（作業単位数表記と実行の不一致）** target: docs/requirements/REQ-117.md:3,12 / REQ-123.md:3
evidence: REQ-117 タイトル「15 作業単位」に対し行は 14 行、REQ-123 タイトル「6 作業単位」に対し行は 5 行（取消し済み行の反映なし）
severity: low / confidence: high / source_of_truth: 各 REQ 本文テーブル（現行実体）
recommended_route: 診断修正候補
ng_classification: pre-existing / notes: 両 REQ とも RETIRE 候補のため REQ-07 の一括解消に含めるのが効率的

**REQ-23 / DUPLICATE（REQ 内重複）** target: docs/requirements/REQ-099.md:27 対 :50
evidence: REQ-099-010 と REQ-099-036 が「OpenCode、Senpi、Codex、Antigravity の各単独と空でない全組み合わせを選択できること」で実質重複（-020 も第三重奏）
severity: low / confidence: medium / source_of_truth: REQ-099-010（一次）
recommended_route: 診断修正候補（-036 の要約化または -010 への統合）
ng_classification: pre-existing

**REQ-24 / DRIFT（未解決内部識別子）** target: docs/requirements/REQ-111.md:53
evidence: 「B15／TS-012 の GitHub・Local 両版実経路検証…は維持する」— B15 は現行文書群に定義所在なし、TS-012 は REQ-111 内に対応表なし
severity: low / confidence: medium / source_of_truth: REQ-111 本文
recommended_route: 診断修正候補（主題記述への言い換えまたは識別子除去）
ng_classification: pre-existing / notes: 消費済み Definition の作業単位ラベル残置

**REQ-25 / MOVE（テストファイル名・sidecar パスの実装列挙）** target: docs/requirements/REQ-110.md:64-77
evidence: 「恒常検証手段: repo-agentdev-integrity の phase_domain_state.test.ts」「traceability/agentdev-phase-domain-state.yaml の verification 宣言が所有する」。REQ-103:44-62 形式（所在ポインタのみ）と不統一
severity: low / confidence: medium / source_of_truth: traceability sidecar（対応関係の正規所有）
recommended_route: 診断修正候補（REQ-103 形式への整形）
ng_classification: pre-existing / notes: 安定契約例外候補（検証所在の明示自体は意図的設計）

### Design 層（23 件）

**DESIGN-01 / 単一書き手違反の残留動作（横断契約矛盾）** target: docs/designs/commands/case-run.md:94
evidence: 「親Epicステータス更新（`agentdev-epic-tracker`）」が準備フェーズ手順に残留。case-auto.md:126「case-auto は読み取るのみ（POL-epic-tracking-single-writer）」・case-close.md:197「Epic Issue 本文の子状態更新は case-close 単一書き手」。配布 SKILL に当該 STEP は存在しない
severity: high / confidence: high / source_of_truth: REQ-031-015・DEC-075 + POL-epic-tracking-single-writer
recommended_route: Design 修正経路
ng_classification: pre-existing（旧 case-run モデル期の残置）

**DESIGN-02 / 単一原本の二重宣言（横断契約矛盾）** target: docs/designs/commands/case-auto.md:103 ↔ docs/designs/commands/case-auto/references/parallel-orchestration.md:135
evidence: case-auto.md:103「停止理由分類の値域・定義・対応…は本 Design『停止理由分類』節が単一原本として所有する」／parallel-orchestration.md:135「本節が停止理由分類（10分類）…の単一原本であり」。実表は parallel-orchestration.md:139-151 のみで case-auto.md 側節（:245-251）に分類表なし
severity: high / confidence: high / source_of_truth: Design（実表を保持する parallel-orchestration.md が事実上の原本）
recommended_route: Design 修正経路
ng_classification: 今回修正対象（2026-11-29 改変）

**DESIGN-03 / 横断契約矛盾（行数上限の廃止済みドメイン行）** target: docs/designs/integrity/rule-ownership.md:42-43
evidence: 「Command 行数上限 | REQ-002 (022-024) | quality-specs.md | 100 行目標、150 行上限…」「Skill 行数上限 | REQ-002 (037)…」←→ quality-specs.md:27「行数・UTF-8 バイト数の上限は設けない（REQ-125-015）」。引用 REQ 行 REQ-002-022/023/024 は現行 REQ-002 に存在せず
severity: high / confidence: high / source_of_truth: 現行 REQ-125-015 + 正規所有者 quality-specs.md
recommended_route: Design 修正経路
ng_classification: pre-existing

**DESIGN-04 / 永続文書への一時識別子混入（計画残骸）** target: docs/designs/integrity/rule-ownership.md:71-76
evidence: 「確定廃止（PR#1195…）」「（Issue #1406 移行完了時）」「（hard 6規則 + warn 1規則、RU-0018 / PR #2184）」「（Issue #2429…）」等の Issue/PR/RU 識別子と廃止経緯が根拠参照として残留
severity: high / confidence: high / source_of_truth: REQ-001-030 + AGENTS.md 最上位制約 9
recommended_route: 診断修正候補
ng_classification: pre-existing

**DESIGN-05 / 配布 SKILL の責務記述乖離（DRIFT）** target: src/common/skills/agentdev-workflow-lifecycle/SKILL.md:40-41
evidence: 「全 work_type が GitHub Issue と PR を経由する標準経路をとる。」「Issue/PR をスキップする直接完了経路は存在しない。」←→ REQ-108-003（小規模案件で常に Epic や Issue を必須としない）・REQ-108-025/027
severity: high / confidence: high / source_of_truth: 現行 REQ-108-003
recommended_route: 診断修正候補（修正先は配布 SKILL 本文）
ng_classification: pre-existing

**DESIGN-06 / 旧概念残存（実行主体分類の自己矛盾）** target: docs/designs/commands/case-ready.md:21,26,28 / docs/designs/commands/case-revise.md:12,17,19
evidence: 「# case-ready Command Design」「主フローコマンドである」が同一文書内の「公開 command ではなく内部 lifecycle 段階である」（:23/:14）と直接矛盾
severity: medium / confidence: high / source_of_truth: REQ-017:16 + 配布 command README
recommended_route: Design 修正経路
ng_classification: pre-existing（2026-09-14 導入）

**DESIGN-07 / 旧概念残存（内部 lifecycle 段階の「コマンド」呼称）** target: docs/designs/commands/{case-run.md:247-248, case-close.md:238, case-open.md:178-179, req-define.md:260-262, inspect-docs.md:23,33, backlog-auto.md:35,41,82, learning-promote.md:135, intake-promote.md:135, case-run/references/workflow-orchestration.md:47, case-run/references/case-run-execution-adapter.md:157, backlog-auto/references/review-stage.md:185-186, inspect-docs/references/disposition-stage.md:127-128}
evidence: 「（前段コマンド（Issue 作成））」「診断専用コマンド」「case-run コマンド定義参照」等。配布 command README は「case-open〜case-revise…公開コマンドではなく内部 lifecycle 段階」「inspect 系…内部 workflow」と明示。intake-promote.md:134 自身が「前段コマンドの Design は現行構造では存在せず」と認めた直後に:135 で「後続コマンド」を使用
severity: medium / confidence: high / source_of_truth: 配布 command README（公開 9 コマンドのみ）+ REQ-017:16
recommended_route: Design 修正経路
ng_classification: pre-existing

**DESIGN-08 / 配布 SKILL との責務記述乖離（DRIFT）** target: src/common/skills/agentdev-workflow-case-run/SKILL.md:160
evidence: 「workflow state 管理は case-run、Epic orchestration は case-auto/ case-run、チェックボックスの評価・更新と最終完了判定は case-close」←→ case-run.md:31/77「Epic や Wave を処理対象とする実行契約は case-auto の orchestration が単一所有する（REQ-031-006、REQ-031-015、DEC-075）」・:85「case-run に独立実行枠は存在しない」
severity: medium / confidence: high / source_of_truth: 現行 REQ-031-015・DEC-075
recommended_route: 診断修正候補（修正先は配布 SKILL 本文）
ng_classification: 今回修正対象（2026-12-05）

**DESIGN-09 / SSoT 引用の所有者不整合＋用語衝突** target: docs/designs/commands/case-run.md:139,143-147
evidence: 「verification-only PR…を作成する場合がある。要件の SSoT は REQ-010-012 である」— REQ-010-012 は PR 生成契約を所有しない。:110「verify-only closure（PR を作成せず…）」と:139「verification-only PR（作成し、squash merge）」が同一 Design 内で PR 存在意味が正反対の用語対
severity: medium / confidence: medium / source_of_truth: 現行 REQ-031-028/REQ-032-027・REQ-010-012
recommended_route: Design 修正経路
ng_classification: 今回修正対象（2026-12-14）

**DESIGN-10 / 旧フェーズ名・旧ポインタ残存** target: docs/designs/commands/case-run/references/workflow-orchestration.md:26,47
evidence: 「状態機械（準備フェーズ、実装フェーズ、提出フェーズ）」「単一 Issue の基本的な Step 実行手順（case-run コマンド定義参照）」。現行 case-run 3 フェーズは 準備／実行担当サブエージェント委譲／クリーンアップ。case-run のコマンド定義ファイルは存在しない
severity: medium / confidence: high / source_of_truth: Design（case-run.md の現行フェーズ構成・委譲モデル）
recommended_route: Design 修正経路
ng_classification: 今回修正対象（2026-12-13 改名移動）

**DESIGN-11 / 所有欠落・死んだ委譲先（前回 DESIGN-17 の発展）** target: docs/designs/foundations/adopted-conventions.md:11,106 ＋ docs/designs/foundations/traceability-model.md:60 ＋ docs/designs/skills/agentdev-traceability.md:28,139
evidence: 「機械的解決器の実装面は…後続の実装 Design へ委譲する」等が 3 Design に跨る。実装（agentdev-adopted-conventions/scripts/src/resolve.ts・evaluate.ts）は稼働中で req-define/case-run/case-auto 各 Design が同 CLI を公開契約として参照済み。後継実装 Design は designs 配下に不在
severity: medium / confidence: high / source_of_truth: 実装現実 + INDEX.md skill 一覧
recommended_route: Design 修正経路
ng_classification: pre-existing / notes: 前回指摘の status: draft は accepted へ解消済み。残る委譲先未成立を拡大報告

**DESIGN-12 / stale SSoT ポインタ** target: docs/designs/foundations/document-model.md:102
evidence: 「正規定義は docs/designs/responsibilities/artifact-contracts.md『req_draft consumer 4 集合』節を SSoT とする」← 当該節の実在は references/draft-artifacts.md:65 のみ
severity: medium / confidence: high / source_of_truth: 現行 Design（references/draft-artifacts.md。2026-12-03 分離）
recommended_route: 診断修正候補
ng_classification: pre-existing

**DESIGN-13 / 死んだ所有者参照** target: docs/designs/integrity/integrity-contracts.md:189,192
evidence: 「査読時観点 | doc-writing skill（v2:REQ-0140）」— `agentdev-doc-writing` skill は実体なし、v2:REQ-0140 は旧世代
severity: medium / confidence: high / source_of_truth: 配布物実在性
recommended_route: Design 修正経路
ng_classification: pre-existing / notes: 第3層（査読時観点）の担当不在。後継担体の所在は未特定

**DESIGN-14 / 旧世代引用が現行根拠** target: docs/designs/integrity/rule-ownership.md:49,68
evidence: 「REQ-002 (046), v2:REQ-0107 (013, 022)」「v2:REQ-0140, REQ-010 (003), REQ-036 (023)」が Canonical REQ 列（現行根拠）に混入
severity: medium / confidence: medium / source_of_truth: document-model.md:172「旧世代は履歴参照専用」・REQ-001-013
recommended_route: 診断修正候補
ng_classification: pre-existing

**DESIGN-15 / 廃止済み機構への stale 指示** target: docs/designs/integrity/rules/IR-067-referenced-req-row-existence.md:24
evidence: 「導入時点の既知違反…は NG baseline で管理する」←→ ir-governance.md:49「NG baseline・IR-055 baseline による免除管理・delta 運用は撤廃済み（REQ-010-074/079）」
severity: medium / confidence: high / source_of_truth: 現行 Design（ir-governance.md）
recommended_route: 診断修正候補
ng_classification: pre-existing

**DESIGN-16 / INDEX 責務要約の陳腐列挙** target: docs/designs/INDEX.md:164
evidence: 「ホスト別接続領域（src/opencode/、src/senpi/）の配置契約…」← Design 本体は 4 領域（multi-host-canonical-model.md:16,28）。src/ 実在も 4 領域＋opencode-local
severity: medium / confidence: high / source_of_truth: 現行 Design
recommended_route: 診断修正候補
ng_classification: pre-existing

**DESIGN-17 / 履歴叙述・一時識別子の INDEX 残置** target: docs/designs/INDEX.md:24,170
evidence: 「旧 draft 放置検出ルールは Epic #4126 Phase 4 で削除済み」「移行期棚卸し構造（旧 crosswalk）は 2026-11-18 に削除処分済み（記録は Git 履歴で担保）。2026-11-15 に joint triage (b) として…」
severity: medium / confidence: high / source_of_truth: REQ-001-030 + AGENTS.md 最上位制約 9
recommended_route: 診断修正候補
ng_classification: pre-existing

**DESIGN-18 / 大型設計文書の分割基準未達** target: docs/designs/responsibilities/custom-tool-contracts.md（29KB）, integrity/distribution-boundary.md（25KB）, local/install-script-usability.md（25KB）, foundations/multi-host-canonical-model.md（22KB）, INDEX.md（30KB）
evidence: document-model.md:246「20 KB を超える大型設計文書は単一トピック単位の references/ サブファイル等へ分割し…索引は軽量な INDEX.md へ統一する」
severity: medium / confidence: medium / source_of_truth: 現行 Design（document-model.md）
recommended_route: Design 修正経路
ng_classification: pre-existing / notes: 「等」の解釈余地（references 分離済みでも本体超過する場合の適用）を confidence medium に反映

**DESIGN-19 / 計画残骸・内容欠落の節（前回 DESIGN-11 継続）** target: docs/designs/quality/quality-specs.md:35-39
evidence: 「## 必須シナリオ（10シナリオ）」節が内容を持たず「必須シナリオ（S-001..S-010）説明中の RU-xxxx 設計根拠参照を除去し…」の計画文が残留。S-001..S-010 の定義は docs 全域に存在なし
severity: medium / confidence: high / source_of_truth: 現行 Design（本文現実）
recommended_route: Design 修正経路
ng_classification: pre-existing / notes: document-type-responsibilities.md 側の :580 言及は消失済みで片側化

**DESIGN-20 / 廃止 IR 言及（前回 DESIGN-36 継続）** target: docs/designs/skills/agentdev-git-worktree-test-fallback.md:35
evidence: 「ir035 worktree 誤検出」— IR-035 は現行ルール一覧に不存在。IR-068 は worktree junction 不在時の projection 比較 skip 等を扱うが当該記述の直接同定根拠にならない
severity: low / confidence: medium / source_of_truth: rules/ 現行一覧
recommended_route: Design 修正経路（正しい現行 IR への置換先要確認）
ng_classification: pre-existing

**DESIGN-21 / 対応表2面の IR 削除手順記述差** target: docs/designs/integrity/rule-ownership.md:21 ↔ docs/designs/responsibilities/req-impact-map.md:19
evidence: 「現行文書の参照も削除する」↔「交叉参照の履歴は本ファイルの『## Retired cross-references』節へ再配置する」
severity: low / confidence: medium / source_of_truth: REQ-001-013（履歴節への再配置を許容する側が req-impact-map.md）
recommended_route: 診断修正候補
ng_classification: pre-existing

**DESIGN-22 / 移行期叙述の陳腐化** target: docs/designs/INDEX.md:221-223
evidence: 「移送完了まで旧パスと新パスが混在する期間がある」— docs/designs/ 直下は INDEX.md のみで混在期は終了済み
severity: low / confidence: medium / source_of_truth: 実在現実
recommended_route: 診断修正候補（文書種別責務側の「段階移送方針」への集約）
ng_classification: pre-existing

**DESIGN-23 / 将来計画・債務の記述** target: docs/designs/commands/case-run/references/workflow-orchestration.md:73
evidence: 「決定的処理委譲先: …は委譲先未整備の債務（現行は workflow 実装内）」← _template.md:58「将来仕様、計画は書かない」
severity: low / confidence: medium / source_of_truth: Design（_template.md の Design 記述基準）
recommended_route: 診断修正候補
ng_classification: 今回修正対象（2026-12-13 改名移動）

### Decision / guides / README 層（2 件）

**DOC-01 / superseded Decision の現行権威引用** target: docs/designs/responsibilities/references/terminology-policy.md:115
evidence: 「DEC-047 の限定例外」— DEC-047 は status: superseded（superseded_by: DEC-082）。DEC-082 は同例外の解消と憲章原則への復帰を明記（DEC-082.md:13-14, 21-23）
severity: medium / confidence: high / source_of_truth: docs/decisions/DEC-082.md
recommended_route: 診断修正候補
ng_classification: pre-existing

**DOC-02 / 横断契約矛盾（現行公開入口集合の旧記載）** target: docs/decisions/DEC-066.md:13
evidence: 「現行の公開入口集合の正は REQ-050-001（install.ps1・self-sync.ps1・setup-hooks.ts・switch-github-route.ps1 の4本）」←→ DEC-079 は切替入口を廃止し公開入口を 3 本とする（DEC-079:17, 34, 42）
severity: high / confidence: high / source_of_truth: docs/decisions/DEC-079.md
recommended_route: 診断修正候補
ng_classification: pre-existing / notes: 旧決定本文の現行断言。DEC-066 側の当該文言の修正または supersede 整理

## route サマリ（48 件）

| route | 対象 finding |
|---|---|
| /agentdev/req-define（REQ 現行化・構造判断） | REQ-06, REQ-07（RETIRE 一括提案）, REQ-18, REQ-19 |
| Design 修正経路（参照付け替え・現行化・断片削除・切り出し） | REQ-01, REQ-04, REQ-08, REQ-09, DESIGN-01〜03, 06, 07, 09〜11, 13, 18, 19, 20 |
| 診断修正候補（表記・行編集・欠番表追記・配布 SKILL/references 本文修正等の軽微修正） | REQ-02, 03, 05, 10〜13, 15, 16, 20〜25, DESIGN-04, 05, 08, 12, 14〜17, 21〜23, DOC-01, DOC-02 |

優先度の高い系統:
1. **DESIGN-01〜04・DOC-02（所有・単一原本・単一書き手系の破損）**: 受理済み Design/Decision 間の所有宣言・書き手契約の破損が high 4件＋1件
2. **REQ-01〜05（REQ 行の設計詳細残留・索引導線）**: REQ の HOW 残留系と REQ-129-002 確定後の配布物側追随漏れ
3. **REQ-07（RETIRE 一括実行）**: REQ-117/113/123 の実行可能状態（完了判定工程で -001/-003/-009/-014/-015 の個別証跡確定を前置）
4. **DESIGN-05/08（配布 SKILL の現行責務記述乖離）**: 実行時の誤解リスクが直接配布物に及ぶ

## 注記（U-1: route ラベルの助言性）

MOVE 系（設計詳細の REQ 行残留等）の route ラベルは「Design 修正経路」と「診断修正候補」に分かれるが、いずれも system-change material であり、実装経路（REQ 行編集・Design 側への切り出し・両者の組合せ）は req-define が変更影響分析で確定する。本表の route ラベルは finding schema の助言欄として扱う。

---

* 処分実行: inspect-promote workflow（backlog-auto stage 2・inspect 系統）。defer 3 件（REQ-14, REQ-17, REQ-26）は inbox 側ファイルに残置。*
