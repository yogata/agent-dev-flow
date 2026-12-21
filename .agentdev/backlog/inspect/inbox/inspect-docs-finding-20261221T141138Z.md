# inspect-docs finding 20261221T141138Z

## 処分記録（inspect-promote 2026-12-21・backlog-auto stage 2・inspect 系統）

- 処分実行: inspect-promote workflow（`--auto` 未指定・通常実行）。51 件中 48 件を自律確定（HITL 対象 0 件。正規契約からの導出〔evidence に基づく不整合確定〕および委譲された裁量〔処分区分判定基準の適用〕の範囲で確定。破壊的処置〔reject 即時削除〕0 件のため安全境界の引き上げ対象なし）
- promote 48 件: `.agentdev/backlog/inspect/promoted/inspect-promoted-20261221T141138Z.md` へ保存済み（本ファイルからは除去）
- defer 3 件（本ファイルに残置）: REQ-14（完了判定証跡の未収集による保留。REQ-124/128/129 の RETIRE 候補群）, REQ-17（v4 世代指示語。REQ-103-026/027 が v4 を現行モデル名として使用しており機械的言い換えは危険）, REQ-26（REQ-126-007/008 の再編受入行。進行中再編の完了確定待ち）
- reject 0 件（誤検知・対応不要の確定なし）
- review: adversarial-review 実施済み（暫定分類後・確定前。high 11 件全件の evidence 実読検証で反証なし。accepted 3 件〔REQ-05 route 表記・DESIGN-04 route 表二重掲載・severity 集計表〕は promoted 側転記時に反映、defer 3 件への昇格挑戦 3 件は反証により棄却、unresolved 本質的争点なし）
- 再開時: 本ファイル残置分は処理実行済み報告付き defer として扱う（resume protocol）


## サマリ

- スキャン対象: docs 全体（REQ 84件 / Decision 55件 / Design 170件 / guides 14件 / 索引 README群 / 配布物 src/common 273 Markdown）+ `.agentdev/` 状態領域
- 実行形態: STEP-2 意味診断を 6 診断担当（REQ-early 46件 / REQ-late 38件 / Design-commands 50件 / Design-skills-workflows 39件 / Design-foundations-integrity 81件 / Decision-guides-README 73件）へ並列委譲し親が fan-in（重複排除 1件: REQ-E05≡F-01 を統合）。STEP-3 配布物整合性検査は親が逐次実行（command README 9コマンド突合・投影整合・SKILL 10本 DRIFT スポットチェックは担当経由で実施）
- 機械検査: 検証エンジン全量（23 ルール実行 / OK 24・NG 0・Warning 0・Error 0）・lint_skills（OK 383・NG 0・Warning 0）・`bun test ./src/`（2,971 pass / 0 fail / 130 files。リリース時実績 4,250/188 からの件数減少は #4383/#4399/#4461/#4463/#4486 等のテスト除去・統合コミットで説明済み）でクリーン。本 finding 群はすべて機械検査を通過している意味レベルの指摘
- 検出事項: **51件**（REQ 層 26 / Design 層 23 / Decision-guides-README 層 2。severity 内訳: high 11 / medium 25 / low 15）
- 前回診断（2026-11-21）defer 12件の現状態: DESIGN-23（runtime 制御契約所有）と DESIGN-37（lifecycle-state-machine 移行期言語）は**解消**。REQ-07（RETIRE バッチ）は要件充足の実証により**実行可能状態へ進展**（本 finding REQ-07 として再報告）。REQ-16/18/22/23・DESIGN-11(→DESIGN-19)・DESIGN-17(→DESIGN-11 に発展)・DESIGN-36(→DESIGN-20)・DOC-04 は継続
- 観点網羅: SPLIT / MERGE / MOVE / DUPLICATE / RETIRE / DRIFT の6観点すべてで検出あり
- req-define入力案: なし（本診断は要件変更判断を保留し、finding として記録のみ。draft 生成は行わない）
- 待ち行列滞留: 30日（inbox 最古エントリ `inspect-docs-finding-20261121T083802Z.md` の timestamp 2026-11-21T08:38:02Z 起算。当該ファイルは 2026-11-21 処分の defer 残置分であり今回の診断対象とは別管理）

---

## 検出事項リスト（defer 残置分）

各検出事項は finding schema（id / category / target / evidence / severity / confidence / source_of_truth / recommended_route / ng_classification / notes）に従う。
source-of-truth priority: 現行 REQ > 承認済み Decision > Design > guides。

### REQ 層

**REQ-14 / RETIRE（完了済み一回限り作業単位 REQ クラスの拡大）** target: docs/requirements/REQ-124.md:3 / REQ-128.md:3 / REQ-129.md:3
evidence: REQ-124「backlog 一式 20261121 の corpus 現行化…（10 作業単位）」／REQ-128「本文のスリム化と重複の単一化」（一回限り前提）／REQ-129「索引類自動生成機構とその生成物の完全除去」（除去対象識別子の scripts/ 全文検索 0 件確認済み）
severity: medium / confidence: medium / source_of_truth: REQ-103-020・REQ-001-052
recommended_route: 保留（各 Case の完了判定確定後、REQ-07 と同一の RETIRE 一括経路）
ng_classification: pre-existing / notes: REQ-128-001 等の恒常的禁止規定は廃止時に保持先の再配置判断が必要。REQ-127/133 は恒常的到達状態を含むため除外

**REQ-17 / DRIFT（世代指示語 v4 の現行本文への散在）** target: docs/requirements/REQ-009.md:16,25・REQ-011.md:20・REQ-012.md:18・REQ-021.md:14・REQ-051.md:15・REQ-052.md:15
evidence: 「v4 では、トレーサビリティの主目的を…」「Tool / Plugin 種別の harness 接続は v4 において…」（現行時制の契約文に v4 世代の指示語。v5 系 REQ が現行）
severity: low / confidence: medium / source_of_truth: INDEX.md（版は v2:REQ 表記で区別）・REQ-001-014
recommended_route: 保留（v4 が現行モデルの設計名である可能性があり機械的な言い換えを避ける）
ng_classification: pre-existing / notes: Design 名「ADF v4 実装責務境界 Design」は成果物名なので対象外

**REQ-26 / SPLIT（行レベル・lifecycle 混在）** target: docs/requirements/REQ-126.md:24-25（REQ-126-007/008）
evidence: 恒常移行基盤契約（-001〜-006）に一回限り再編の受け入れ行が混在
severity: low / confidence: medium / source_of_truth: REQ-126 目的（「今回の再編の受け入れ義務を所有する」と自己宣言）
recommended_route: 保留（再編完了確定後の行取消し判断）
ng_classification: pre-existing

### 配布物整合性・未処理 artifact（STEP-3・親実行分）

- 配布物整合性: command README（src/common/commands/agentdev/README.md）の公開 9 コマンド一覧は実体（backlog-auto/case-auto/migrate/phase-5種/req-define）と整合。`.opencode/commands/agentdev/`（10ファイル）は src/common 側と一致。配布 SKILL の構文健全性は機械検査（IR-007/008/059/062/063/068/077/078）で担保済み。意味レベルの DRIFT は DESIGN-05・DESIGN-08（いずれも配布 SKILL 側の指摘）として検出
- 未処理 artifact 確認: intake inbox 56件（利用者明示の意図的保留。本診断の対象外）、learning inbox 0件、req-units 0件、drafts 0件。いずれも本診断の処理対象なし

### STEP-3-2: docs-check route 判定

意味的疑いのうち機械的検査に落とせる候補の提示（いずれも独立 route とせず要件化方向への併記を推奨）:
- 欠番表（numbering-policy.md）と REQ 実行の突合（REQ-13）: 技術的には可能。ただし新規統制は DEC-065・DEC-001 決定4（新規統制既定不追加）と緊張するため、採用する場合は RU の受け入れ条件に含める形のみ
- Design 側 Canonical REQ 列の現行 REQ 行存在拡張（DESIGN-03/14 の再発防止）: IR-067 の対象拡張は技術可能だが同様に新規統制追加に抵触。REQ 行編集時の注意として RU 側に含める
- 節名参照の実在性（前回と同一結論）: 機械検査は技術可能だが推奨しない（IR 減量方針 REQ-122-001・DEC-065、DEC-001 決定4）

---

## 推奨アクション（route サマリ・defer 残置分）

| route | 対象 finding |
|---|---|
| 保留（完了判定・方針確定待ち） | REQ-14, REQ-17, REQ-26 |

promote 済み 48 件の route 内訳・優先系統は `.agentdev/backlog/inspect/promoted/inspect-promoted-20261221T141138Z.md` を参照。

## 対象外（Out of Scope）

本スキャンで明示的に対象外（false positive 判定または正当クラス）とした事項:

- **機械検査クリーン**: 検証エンジン全量・lint_skills・bun test ./src/ すべて合格のため、参照実在・path 存在・frontmatter 必須キー・配布境界等の機械的検査対象は本 finding 群に含まれない
- **6診断担当の不報告判断**（各担当の Uncertainties より）: REQ-050 の公開入口スクリプト名（安定契約）、REQ-001/059 の廃止用語（規範用語・廃止明示付き）、REQ-008/061 の draft 用語（req_draft/draft-data/GitHub Draft PR の正規用語）、Form Zero git 行（並走 Case 安全境界）、REQ-031 の checker カテゴリ名（委譲規律の抽象参照）、finite-execution.md・case-run.md 等の移行期言語（REQ-108-012 移行期権威行・REQ-104 transition-default の明示的併存宣言）、workflow-skill-model.md の 36KB 規模（DEC-076/081・REQ-027 が同 Design に分類表等の所有を明示）、phase-transition-and-coexistence-model.md の移行表現（REQ-111-013・REQ-108-012 の権威継続明記）、v2:REQ/v2:ADR 表記（AG-010 が維持義務）、intake inbox 56件（利用者明示の意図的保留）
- **前回解消確認済み**: DESIGN-23（runtime 制御契約: case-auto.md:84,166・runtime-execution-model.md:66・parallel-orchestration.md:60,68 の宣言・所有・値が一致）、DESIGN-37（lifecycle-state-machine.md の v3 result 置換・後続 Sequence・Root Case #3022 記述は消失）、adopted-conventions.md の status: draft（accepted へ解消。ただし委譲先残置は DESIGN-11 として継続）
- **docs/knowledge 領域（39ファイル）**: 命名（kebab-case slug）違反 0 件・必須5項目（知識内容・適用条件・適用対象・根拠・関連知識）欠落 0 件（契約根拠 REQ-056.md:20,27）。本診断の処理対象なし

---

## 検出事項の内訳（機械集計）

| 層 | 件数 | high | medium | low |
|---|---|---|---|---|
| REQ 層 | 26 | 5 | 10 | 11 |
| Design 層 | 23 | 5 | 14 | 4 |
| Decision/guides/README 層 | 2 | 1 | 1 | 0 |
| 計 | 51 | 11 | 25 | 15 |

※ 保留 route 3件（REQ-14, 17, 26）を除く 48件が昇格候補。処分（promote/defer/reject）は inspect-promote（backlog-auto stage 2）の責務。

---

* 診断実行: inspect-docs workflow（backlog-auto stage 1）。診断専用実行のため本 finding ファイル生成以外の副作用なし。検出事項の分類・処分（promote/defer/reject）は inspect-promote（stage 2）の責務。*
