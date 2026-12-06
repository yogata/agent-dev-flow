---
title: 文書種別責務・配置基準
status: accepted
created: 2026-06-23
updated: "2026-11-21"
---
<!-- ADF-COVERS(implementation): REQ-001-001, REQ-001-002, REQ-001-003, REQ-001-004, REQ-001-005, REQ-001-006, REQ-056-003 -->
<!-- ADF-COVERS(implementation): REQ-094-003, REQ-094-005 -->
<!-- ADF-COVERS(implementation): REQ-001-017, REQ-001-018, REQ-001-019 -->
<!-- ADF-COVERS(implementation): REQ-001-066 -->
<!-- ADF-COVERS(implementation): REQ-001-041, REQ-001-052, REQ-001-067, REQ-001-068, REQ-004-032（REQ 分類レイヤー・廃止候補判定基準・Design 分離基準・安定契約の例外・REQ 粒度判定テストの実体。document-model.md からの移管〔REQ-123-003〕） -->
<!-- ADF-COVERS(design): REQ-001-067, REQ-001-068（REQ/Design 配分判断の正規所有移管。document-model.md から本 Design へ〔REQ-123-003〕） -->
<!-- ADF-COVERS(design): REQ-094-001, REQ-094-002, REQ-094-003, REQ-094-004, REQ-094-005, REQ-094-006, REQ-094-007, REQ-094-009, REQ-094-010, REQ-094-011 -->
<!-- ADF-COVERS(design): REQ-094-008, REQ-094-012（語彙管理の区別軸・訳語表4分類と用語選択原則の新規更新 Markdown への適用状態の設計対応） -->
<!-- ADF-COVERS(design): REQ-001-003, REQ-001-014, REQ-001-015, REQ-001-069 -->
<!-- ADF-COVERS(design): REQ-105-011, REQ-105-012, REQ-105-013（成果物の意味境界の運用面と工程別正式確定の運用面設計対応。「成果物の意味境界の運用面と工程別正式確定」節の増分対応） -->

<!-- ADF-COVERS(implementation): REQ-123-003（REQ-123-003 のスリム化編集の実装実体。ハブ化と重複排除・移管済み必須仕様の削除。REQ-123.md 冒頭 inline ADF-COVERS(design) 宣言と REQ-116 型 covers 宣言構成） -->
# 文書種別責務、配置基準

> **他 Design との役割分担**: 本 Design と `../foundations/document-model.md` は補完関係にある。
> 文書種別の基準境界（REQ/Decision/Design/guides の役割定義、ライフサイクル、優先順位、参照規則、投影方向、Design内部論理区分、文書7分類、局所物理分離、ドメイン別体系化規範）は `../foundations/document-model.md` の原本を参照する。
> 本 Design は文書種別配置の執筆時判定基準、実行主体分類、要件行書き方、SKILL構造、用語政策を扱う。
> 共通文書モデル規約（frontmatter、ID 体系、命名規則、URL 参照形式、共通フォーマット規約）は `../foundations/patterns.md` を参照する。
> 文書モデルは `document-model.md`、文書種別の責務と配置判断は本 Design を参照する。同じ規則は正規所有する文書にだけ記載し、単一トピック単位の詳細は references/ サブファイルへ分離する（REQ-125-011）。
> 両 Design の境界変更時は相互参照を更新し、同一関心の説明が重複・矛盾しない状態を維持する。

docs/ 配下の文書（REQ/Decision/Design/guides/README）および AGENTS.md の日本語執筆における文書種別責務、配置基準、用語政策を示す。
文書品質契約は REQ-053（用語選択基準は REQ-094 系）である。
配布 command/skill 本文のプロジェクト固有 Decision、REQ、Design 具体 ID、具体パス、固定 URL への非依存は REQ-029-003、REQ-029-004 が正規所有し、traceability 補完は extension 機構（`../foundations/project-extensions.md`）と協調する。
意味境界の検出契約は `../integrity/distribution-boundary.md` を参照する。

> **文章表層品質の正規参照点を持たない**: ADF は文章表層品質の共通自動検査機構を持たない。日本語文章リントが必要なリポジトリでは、標準の textlint CLI（.textlintrc）を都度利用する。
> 本 Design は文書種別の配置基準とリポジトリ固有の用語政策に特化し、文章表層規則を複製しない。
>
> **AI-slop 検出基準は含めない**: AI-slop 概念は完全廃止し、文章表層品質の判定は各リポジトリの textlint 運用に委譲する。
> 対応表は作成しない。

## 参照分離（references/）

単一トピック単位の詳細基準は次の references/ サブファイルへ分離した（REQ-125-011）。

- [文書種別の基準境界（参照）](references/classification-boundary.md)
- [REQ/Design 記述基準と要件行の書き方](references/req-writing-criteria.md)（実行主体分類の査読基準・要件性・粒度・移送判断・硬直的固定記述の回避を含む）
- [SKILL 構造と見出し言語方針](references/skill-structure.md)
- [用語政策](references/terminology-policy.md)

## 文書種別ごとの意味品質

文章表層品質は各リポジトリの textlint 運用（標準 textlint CLI・.textlintrc）に従う。
文書種別に固有の意味と構造は各責務の品質能力が確認する。

| 文書種別 | 意味と構造の確認対象 |
|---|---|
| REQ | 主語、対象、状態、検証可能性、要件と設計の境界 |
| Decision | 判断の成立、背景、根拠、代替案、結果の整合 |
| Design | 内部構成と現在の動作、所有責務、参照の整合 |
| Command | 入出力、責務と委譲、実行主体の整合 |
| Skill | 提供能力、粒度、段階的開示、参照と実行主体の整合 |
| guide と README | 案内先、説明対象と現行成果物の整合 |

REQ 作成時の分析は agentdev-workflow-req-define、事後構造診断は agentdev-workflow-inspect-docs が所有する。
docs 横断診断と専門能力への振分けは agentdev-workflow-inspect-docs が所有する。
Command と Skill は既存の作成支援と事後診断の責務を維持する。
case-open、case-ready、case-revise、case-run、case-close の Design は、case-auto が起動する内部工程の契約を所有する（DEC-055）。
Decision の要否は既存の判断能力が、文書保存は既存のファイル管理能力が担い、意味品質の観点をこれらの既存責務へ接続する。

## 規範情報と非規範情報の配置基準

恒久基準文書（Decision、REQ、Design）と非規範 Report（Release Report 等）の配置基準を明確化する（document-model「恒久基準と非規範情報の整理」準拠）。

### 規範情報（Decision、REQ、Design）

- 決定内容、適用範囲、必須条件、制約、正規所有者、採用方式、観測可能結果（意味変更相当）
- 安定的な仕様記述、契約、プロトコル
- 現行アーキテクチャの基準

### 非規範情報（Release Report 等）

- 移行結果、リリース証跡、実行結果
- 一時的な作業記録、履歴注記の一部
- 具体的な実行スナップショット

### 配置原則

- 現行 Decision、REQ、Design へ移行結果またはリリース証跡を規範内容として配置しない
- 非規範 Report へ規範要件または必達条件を移さない
- 配置判定は document-model の 6 処置モデル（KEEP、MERGE、REFERENCE、MOVE、RETIRE、INFERENCE）で行う
- DEC-001 の 10シナリオの実行結果は Release Report、定義は Design へ配置する
