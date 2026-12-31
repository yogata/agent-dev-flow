---
title: 整合性ルールカタログ
status: accepted
created: 2026-08-20
updated: "2026-12-28"
---
<!-- ADF-COVERS(implementation): REQ-010-009, REQ-129-002 -->
<!-- ADF-COVERS(design): REQ-010-069 -->
<!-- ADF-COVERS(design): REQ-047-012 -->

# 整合性ルールカタログ

整合性検査の全ルールのスキーマ定義とルールインデックスを維持するカタログ（REQ-001-008）。
各ルールの15フィールド詳細は [rules/](rules/) サブディレクトリの個別ファイル `IR-NNN-{slug}.md` に配置する（v2:REQ-0155-007 局所物理分離）。

> **リポジトリローカル文脈**: 整合性検査は `/repo/docs-check` コマンドと `repo-agentdev-integrity` skill により実行されるリポジトリローカル自己監査である（REQ-001）。
> AgentDevFlow の consumer 配布対象外。

## スキーマ

| Field | 型 | 説明 |
|-------|------|------|
| rule_id | string | 一意識別子 (例: IR-001) |
| description | string | ルールの説明 |
| severity | enum | strict / heuristic / observation |
| category | enum | document-drift / broken-reference / obsolete-structure / canonical-conflict / workflow-gap / integrity-rule-gap |
| detection_method | string | 検出方法（正規表現、構造解析、存在確認等） |
| affected_artifacts | list[str] | 対象アーティファクト種別 |
| related_req | list[str] | 関連 REQ ID |
| related_design | list[str] | 関連 Design ファイル |
| gate_level | enum | full-audit / delta-guard / impact-guard |
| false_positive_risk | string | 誤検知リスクと対策 |
| regression_test | string | 回帰テストの有無、ID |
| finding_route | enum | intake / intake+learning / req-define / learning / none |
| triage_action | string | 新規検出時の対応アクション |
| last_verified | date | 最終検証日 |

### IR 属性モデル（DEC-013）

DEC-013 AG-009 により、`lifecycle_state`、`enforcement_mode`、`baseline_status` は現行 IR 属性から削除した。
「現存 IR = 現行 = executable detector」を成立させ、`active+none` の恒久状態を禁止する。
廃止済み IR の file-backed tombstone（IR-011 型）は AG-008 により物理削除し、`lifecycle_state: superseded` 等の表現を使わない。
識別子の再利用禁止は `foundations/numbering-policy.md` が保持し、履歴性は Git で担保する。

baseline による既知/新規分類（finding-baseline 分類）と恒久免除レジストリは撤廃済みである（REQ-010-074/079、Epic #4126 Phase 4）。
検出違反は免除せず全件を新規扱いで報告し、対象ファイル側の直接修正で即時解消する。
本カタログは baseline 分類を再定義しない。

`severity` と `gate_level` は独立した属性とする（REQ-036-022）。
IR lifecycle の代替とせず、実行可能 detector を持つ現行 IR の実行特性を表す。

> **フィールド数**: 15 field から 12 field へ縮約した（`lifecycle_state`、`enforcement_mode`、`baseline_status` を削除）。
> 本カタログ「メタ整合性」の `フィールド数 ≥ 15` は DEC-013 適用後の実態へ更新する。

#### 機械検査／文章のみ分類と実装・試験パスの記載形式（B3-1）

- IR 規則文書（rules/IR-NNN-*.md）は detection_method として機械検査／文章のみの分類を保持する。分類は全規則について先に確定し、未確定0件を記録した上で本契約を適用する
- 機械検査に分類された規則の文書には、実装（checker）と試験（test）の正確なパスを機械検査可能な形式で記載する。パスの実在と、checker 出力に含まれる規則識別子（REQ-047-011）との一致を機械検査で確認できる
- 文章のみに分類された規則には「文章のみ」分類を明記し、一律のパス記載を要求しない
- 機械可読な定義として記述したものは、実行時の強制箇所が当該定義を消費する（検出用ビューとして独立所有を同期条件で明示したものはこの限りでない。agentdev-gh ローカル版 rules yaml と実行器の関係を含む。G-007 解消）

## regression_test フィールド運用方針

IR-NNN（個別 integrity rule）の `regression_test` フィールドは以下の運用方針に従う。

| 表記 | 使用場面 | 備考 |
|---|---|---|
| `(未実装)` | 回帰テストが未実装の場合 | 現状記載として優先。Design 原則（現在どう動作しているか）に整合 |
| 空欄 | 回帰テストが適用外、または判定不能の場合 | 「(追加予定)」は使用しない |
| （fixture や検証手続きの実体記述） | 回帰テストが実装済みの場合 | 実在するテストデータ、検証手続きを記述 |

**禁止表記**: `(追加予定)`。
将来実装計画を含み、Design 原則（現在設計、契約記述に限定）に対し境界ケース。
既存 IR-025〜IR-051 で `(追加予定)` を使用している場合は `(未実装)` へ統一する。

**新規 IR 作成時**: `regression_test` フィールドは原則 `(未実装)` で開始し、回帰テスト実装後に実体記述へ更新する。

## ルールインデックス

各ルールの15フィールド詳細は [rules/](rules/) サブディレクトリの個別ファイル `IR-NNN-{slug}.md` を参照（v2:REQ-0155-007 局所物理分離、REQ-001-008）。
catalog はスキーマ定義とインデックスを維持する。

IR-059（distribution-reference-boundary）の canonical 参照は REQ-029 と `integrity/distribution-boundary.md` である。配布物参照境界の検出脈絡は REQ-029-001..008 と `integrity/distribution-boundary.md` が所有する。

ルールインデックスは手動管理であり、rules/index.ts のレジストリ登録（現行25件）と一致させる。ルールの追加・削除時は本一覧と rules/index.ts を同一 PR で更新する（DEC-065 決定3）。

- [IR-001: 現行 REQ frontmatter id ↔ ファイル名](rules/IR-001-req-frontmatter-id-filename.md)
- [IR-002: 現行 REQ 必須 frontmatter fields](rules/IR-002-req-required-frontmatter.md)
- [IR-007: Skill frontmatter name ↔ dir](rules/IR-007-skill-name-dir-match.md)
- [IR-008: Skill references/ 存在](rules/IR-008-skill-references-existence.md)
- [IR-013: 完了報告種別実在](rules/IR-013-variant-path-existence.md)
- [IR-016: Source/projection 整合性](rules/IR-016-source-projection-integrity.md)
- [IR-024: Command README ↔ 実体](rules/IR-024-command-readme-actual.md)
- [IR-044: REQ/Design 境界違反検出](rules/IR-044-req-spec-boundary-violation-detection.md)
- [IR-053: gh 直接記述検出](rules/IR-053-gh-direct-invocation-detection.md)
- [IR-055: runtime-unresolved-reference（配布物内の導入先未解決参照検出）](rules/IR-055-runtime-unresolved-reference.md)
- [IR-056: project-extensions-integrity](rules/IR-056-project-extensions-integrity.md)
- [IR-058: distribution-untracked-skill-reference](rules/IR-058-distribution-untracked-skill-reference.md)
- [IR-059: distribution-reference-boundary](rules/IR-059-distribution-reference-boundary.md)
- [IR-062: skill/command パス参照実在](rules/IR-062-reference-path-existence.md)
- [IR-063: common-policy-identifier-invariant](rules/IR-063-common-policy-identifier-invariant.md)
- [IR-064: unresolved-placeholder](rules/IR-064-unresolved-placeholder.md)
- [IR-067: referenced-req-row-existence](rules/IR-067-referenced-req-row-existence.md)
- [IR-068: skill-projection-manifest](rules/IR-068-skill-projection-manifest.md)
- [IR-070: design-frontmatter-required-keys](rules/IR-070-design-frontmatter-required-keys.md)
- [IR-071: integrity-rule-related-req-existence](rules/IR-071-integrity-rule-related-req-existence.md)
- [IR-076: markdown-bracket-quote-pairing](rules/IR-076-markdown-bracket-quote-pairing.md)
- [IR-077: distributed-markdown-path-reference](rules/IR-077-distributed-markdown-path-reference.md)（投影対応写像に self-host copy 投影 `.opencode/skills/repo-*` → `src/common/skills/repo-*` を含む。旧配置 `.opencode/skills/agentdev-*`・`.senpi/skills/agentdev-*` は写像対象外）
- [IR-078: named-reference-resolution](rules/IR-078-named-reference-resolution.md)
- [IR-079: docs-designs-markdown-link-resolution](rules/IR-079-docs-designs-markdown-link-resolution.md)
- [IR-080: design-frontmatter-id-path-match](rules/IR-080-design-frontmatter-id-path-match.md)
## メタ整合性

本カタログ自体の整合性を以下で担保する:
- 各ルールのフィールド数 ≥ 12（DEC-013 適用: `lifecycle_state`、`enforcement_mode`、`baseline_status` 削除）
- 全ルールに related_req を持つ
- gate_level が 3 層のいずれか
- severity が strict/heuristic/observation のいずれか
