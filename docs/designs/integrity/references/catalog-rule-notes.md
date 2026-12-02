---
title: ルールインデックス個別注記
status: accepted
created: "2026-12-03"
updated: "2026-12-03"
---

# ルールインデックス個別注記

> 本ファイルは ../integrity-rule-catalog.md（整合性ルールカタログ）から分離した単一トピックの詳細である。カタログ本体（スキーマ・AUTOGEN ルールインデックス・メタ整合性）は親 Design を正とする。


### 意味診断の担当

文意品質は inspect-docs、文章表層品質は textlint が扱う（DEC-006）。
> 意味判断・文脈判断を必要とする検査は機械検出層が保持せず、意味的診断層が担う（3層検出構造、`integrity-contracts.md`「3層検出構造の責務分担」）。
> catalog↔実装双方向同期運用手順（REQ-010-003）に従い、当該 IR エントリを物理削除した。

| IR | 旧タイトル | 移管先 | 根拠 |
|---|---|---|---|

> 識別子の再利用禁止は `foundations/numbering-policy.md` が保持し、履歴性は Git で担保する（DEC-013 AG-008）。

### IR-045: （削除）docs 日本語表現、文意整合検査

> **削除済み（REQ-010-003、REQ-036-023）**: IR-045 の検査は docs-check の機械検出対象から除外し、文意品質の意味診断は docs 横断診断・inspect 系診断（`agentdev-doc-diagnostics`、`agentdev-inspect-skills`）、文章表層品質は textlint 共通基盤（`agentdev-textlint-guard`）へ移管した。
> docs-check は意味判断を要する文意整合検査を保持しない（機械化原則 REQ-010-003、REQ-036-008）。
> catalog↔実装双方向同期運用手順（REQ-010-003）に従い baseline_status: resolved の上で本エントリを削除した。
> IR-045 識別子は語彙対照表運用の廃止（DEC-065・後継レジストリなし）後は欠番参照であり、現行の語彙基準の正は品質仕様（quality-specs.md）が所有する。
> 新規検出時の復活運用（REQ-010-003）に従い、必要に応じて docs-check 検出対象への復活を検討する。

### IR-009/014/021/046/054/057/065/066: 削除（OU-004、Epic #4126 Phase 4）

> **削除済み（REQ-010-003、REQ-010-074/079）**: 8ルールの検査は機械検出層から削除し、ルールファイル（rules/IR-{009,014,021,046,054,057,065,066}-*.md）と checker 実装・テストアサーションを物理削除した。
> 削除根拠: 旧 namespace・旧パス・廃止語彙の残存検出は移行期の暫定統制であり、レガシー移行資産の完全削除（Epic #4126）完了後は恒久維持義務を負わない。IR-054（draft Design 放置検出）は Design status 追跡（docs/designs/INDEX.md status 列）と case-close の Design 確定工程で代替する。
> IR-055・IR-059 は baseline 運用のみ撤廃して検出器として存続する（検出違反は直接修正で解消。IR-073 と同一の扱い）。
> catalog↔実装双方向同期運用手順（REQ-010-003）に従い、当該 IR エントリをカタログ一覧から除去した。

| IR | 旧タイトル | 処置 | 根拠 |
|---|---|---|---|
| IR-009 | 旧 namespace 残存 | 削除（欠番） | Epic #4126 Phase 4（レガシー移行資産の完全削除） |
| IR-014 | reference/ 残存検出 | 削除（欠番） | 同上（Skill frontmatter 検査の obsolete reference/ 判定も同時に削除） |
| IR-021 | 廃止済み skill 参照検出 | 削除（欠番） | 同上 |
| IR-046 | consumer-generated リポジトリ種別誤検知防止 | 削除（欠番） | 同上（IR-047/048 は本節の記録時点で存続。REQ-122 Wave-1 の IR 減量〔DEC-065・56→24〕で両ルールは削除済み・現行レジストリ非登録） |
| IR-054 | draft Design 放置検出 | 削除（欠番） | 同上（Design status 追跡と case-close Design 確定で代替） |
| IR-057 | obsolete-spec-path-after-domain-split | 削除（欠番） | 同上（targeted docs guard の IR-057 validator も同時に削除） |
| IR-065 | obsolete-vocabulary-current-use | 削除（欠番） | 同上 |
| IR-066 | legacy-path-removed-name | 削除（欠番） | 同上 |

> 識別子の再利用禁止は `foundations/numbering-policy.md` が保持し、履歴性は Git で担保する（DEC-013 AG-008）。
> 上記 8 IR は欠番として維持し、再登録は新規統制追加原則（DEC-001 決定4）の立証を要する。

IR エントリ一覧は rules/index.ts のレジストリから `generate_indexes.ts` が自動生成する（SC-002 Phase C、IR-061、DEC-065 決定3）。
直接編集は行わない。

### 新規 IR 候補（candidate state、新規 IR 登録 gate 前）

以下は検出ルールの設計とカタログ候補エントリ整備のみを行い、実装（検証エンジン cli.ts 等の検出ロジック）は対象外とする。
新規 IR 登録 gate（(a) 存在資格 gate、(b) hard governance 追加 gate）に従い確定する。
candidate 状態の IR は catalog への本エントリ追加を含まず、別途 Design または作業記録で管理する。

| Field | 値 |
|-------|------|
| rule_id | （確定前: retired-reference-residual） |
| description | 廃止 REQ/Design 由来の SKILL/command/guide/docs 本文記述残置検出 |
| severity | heuristic |
| category | document-drift |
| detection_method | retired REQ/Design ID リストをソースとした本文横断検索。活性 REQ/Design への言及は対象外。supersede 元への言及は文脈判定で finding 扱い |
| affected_artifacts | `src/common/commands/**`, `src/common/skills/**`, `docs/guides/**` |
| related_req | REQ-010, REQ-010 |
| related_design | `docs/designs/foundations/document-model.md`（Design ライフサイクル superseded） |
| gate_level | full-audit |
| false_positive_risk | supersede 元への妥当な文脈参照。finding 扱いで人間確認を挟む |
| regression_test | （未実装） |
| finding_route | intake / req-define |
| triage_action | finding を inspect-promote で分類し、廃止 ID の参照先を現行後継文書へ更新する |
| last_verified | （未検証） |

| Level | Description | Trigger |
|-------|-------------|---------|
| full-audit | 全ルールを実行 | 定期実行、重大変更後 |
| delta-guard | 変更関連ルールのみ実行 | PR 作成時、通常開発時 |
| impact-guard | 影響範囲ルールのみ実行 | 特定アーティファクト変更時 |

### targeted docs guard 関連ルールの整理（旧 check_changed_docs.ts、targeted-docs-guard-implementation.md Phase 1）

targeted docs guard（検証エンジン cli.ts --workflow モード）は現行ルールのうち各 workflow profile（case-ready / case-revise（Definition 保存）/ case-run / case-close）に必要なルールサブセットを適用する（旧 check_changed_docs.ts からの移行済み）。
catalog は IR ルールの正典であり、targeted docs guard の workflow profile が返す rules は catalog IR のサブセット参照である。
検証エンジン cli.ts（全量実行）が全 IR ルール（full-audit 相当）を実装する。
targeted docs guard と検証エンジン cli.ts の二系統で IR ルールを共有し、検出ロジックを重複実装しない。

詳細な IR-*.md の追加・更新内容は後続の Definition 保存 / case-run 工程で確定する。
targeted docs guard の workflow profile rules と Design 記載項目の対応関係は REQ-010-009（1:1 対応不要、包括カバー許容）に従う。

### AG-005 規則群（lint_skills.ts、層1〜2記述基準機械検査）

AG-005 規則群（`lint_skills.ts`、RU-0018 / Issue #2179、PR #2184 で main 入り）を本カタログへ登録する。規則群は IR 番号を付与せず checker カテゴリ `AG-005` として管理する。

| 規則 | severity | 検出内容 |
|---|---|---|
| description length 1024 | hard | description が OpenCode 仕様上限 1024 文字を超過 |
| description length 600 | hard | 単体 description が 600 文字を超過 |
| description marker word / internal ID | hard | description への soft guard 等マーカー語または REQ-/DEC-/IR- 等内部 ID の混入 |
| USE FOR 重複保持 | hard | description と本文（USE FOR 節）の重複保持 |
| 後続トリガー語（AG-004） | hard | 単独起動防止の soft guard を維持する Workflow Skill（内部 lifecycle 段階、backlog 駆動）の description における「単独起動」等後続トリガー語の欠落・不適合（guard 維持対象のみ厳密検査） |
| references 目次欠落 | hard | 300 行超の references ファイルにおける目次（TOC）欠落 |
| 集約予算 350 | warn | description 平均 350 文字予算超過（N = `src/common/skills` 配下 SKILL.md ファイル数） |

正規所有者（Design が正、linter は検出ビュー）: `agentdev-skill-authoring` Design「skill 記述基準（層1〜3）」、`agentdev-command-authoring` Design「機械検査対象」。

登録判断: 新規カテゴリ追加判定フローに従い、(1) 検出が機械的パターンマッチで完結する、(2) 判定基準の正典が既存 Design（skill authoring 層1〜2）に存在し checker は検出ビューに留まる、(3) 既存 IR カテゴリと検出対象が重複しない、の各条件を満たすため checker カテゴリとして登録し IR 番号付与は行わないものと判定した。検出された違反は baseline による免除管理を行わず（REQ-010-082）、対象側の直接修正で 0 件化する運用とする。

### IR-055 heuristic 行内複数パターン集計仕様（REQ-029-002〜081）

IR-055（runtime-unresolved-reference）の heuristic 検出は、行内に複数のパターンマッチ（`docs/designs/`、`docs/guides/`、`docs/decisions/` 等）が存在する場合の集計規則を以下のとおり定める。
本節は検証エンジン実装が従うべき契約であり、実装詳細は対象外とする。

**集計単位**: 行内に複数パターンがマッチした場合、パターン種別ごとに1件を検出件数へ計上する。
同一パターンの複数回マッチは1件に集約し、異なるパターン種別のマッチは別件として計上する。

**ファイルパス・行番号表現**: 検出結果レコードは `ファイルパス:行番号:違反内容:検出ルール` 形式とし、同一行に複数パターン種別が存在する場合はパターン種別ごとに別レコードとして列挙する。
同一行の複数パターンを単一レコードへ圧縮しない。

**適用対象**: heuristic level（WARNING）の検出に適用する。
strict level（NG）の検出は行単位1件の従来仕様を維持し、本節の対象外とする。

実装側（検証エンジン）の集計ロジックは本仕様に従うことが期待される。
仕様と実装の不整合が観察された場合は intake / inspect 経由で本 Design の更新または実装の修正を提案する。

### IR-055 template placeholder exemption（トークン近傍狭域化）

IR-055 の template placeholder exemption は、従来の行単位免除（`{...}` 形式のプレースホルダを含む行全体を実在確認対象外とする運用）から、プレースホルダと同一トークン近傍への狭域化へ変更する。

- 免除範囲はプレースホルダ表記と同一の識別子トークン（例: `REQ-{NNNN}` に対する `REQ-` 直後の `{NNNN}` 部分）およびその近傍に限る
- プレースホルダを含む行の他の具体参照（プレースホルダを含まないパス・ID）は実在確認対象を維持する
- プレースホルダ除去に伴う新規 delta の顕在化挙動を注記する: 従来行単位免除により隠蔽されていた参照が検出対象へ現れる場合がある（PR #2185/#2187 で実際に発生）。狭域化により顕在化は減少するが、発生した delta は実在確認または実装修復で解消する

本狭域化は配布依存境界（REQ-029、DEC-014）と整合する表記運用（AG-015/AG-016）と協調する。

### IR-055 プレースホルダ表記の確定

プレースホルダセルに em-dash（`—`）を使用しない置換表記を正規のものとして確定する（判別基準は PR 2271 で確定済み。規則確定と是正の分離により、是正実行は AG-004 コーパス機械是正が担う）。

