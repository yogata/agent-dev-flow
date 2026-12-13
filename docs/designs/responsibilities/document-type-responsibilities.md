---
title: 文書種別責務・配置基準
status: accepted
created: 2026-06-23
updated: "2026-12-06"
---
<!-- ADF-COVERS(implementation): REQ-001-001, REQ-001-002, REQ-001-003, REQ-001-004, REQ-001-005, REQ-001-006, REQ-056-003 -->
<!-- ADF-COVERS(implementation): REQ-094-003, REQ-094-005 -->
<!-- ADF-COVERS(implementation): REQ-001-017, REQ-001-018, REQ-001-019 -->
<!-- ADF-COVERS(implementation): REQ-001-066 -->
<!-- ADF-COVERS(implementation): REQ-001-041, REQ-001-052, REQ-001-067, REQ-001-068, REQ-004-032 -->
<!-- ADF-COVERS(design): REQ-001-067, REQ-001-068 -->
<!-- ADF-COVERS(design): REQ-094-001, REQ-094-002, REQ-094-003, REQ-094-004, REQ-094-005, REQ-094-006, REQ-094-007, REQ-094-009, REQ-094-010, REQ-094-011 -->
<!-- ADF-COVERS(design): REQ-094-008, REQ-094-012（語彙管理の区別軸・訳語表4分類と用語選択原則の新規更新 Markdown への適用状態の設計対応） -->
<!-- ADF-COVERS(design): REQ-001-003, REQ-001-014, REQ-001-015, REQ-001-069 -->
<!-- ADF-COVERS(design): REQ-105-011, REQ-105-012, REQ-105-013（成果物の意味境界の運用面と工程別正式確定の運用面設計対応。「成果物の意味境界の運用面と工程別正式確定」節の増分対応） -->

<!-- ADF-COVERS(implementation): REQ-123-003 -->
<!-- ADF-COVERS(implementation): REQ-128-001, REQ-128-002, REQ-128-003（references 配下 1 文書の統合先・文書種別の関心分担の参照への縮約・宣言行整理の実装対応） -->
# 文書種別責務、配置基準

> **他 Design との役割分担**: 本 Design と `../foundations/document-model.md` は補完関係にあり、文書種別の基準境界は `../foundations/document-model.md`「他 Design との役割分担」節の分担表と「責務マトリックス」を原本とする。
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
> **AI-slop 検出基準は含めない**: 本 Design は AI-slop 検出基準を含めず、文章表層品質の判定は各リポジトリの textlint 運用に委譲する。
> 対応表は作成しない。

## 参照分離（references/）

単一トピック単位の詳細基準は次の references/ サブファイルへ分離した（REQ-125-011）。

- [文書種別の基準境界（参照）](references/classification-boundary.md)
- [REQ/Design 記述基準と要件行の書き方](references/req-writing-criteria.md)（実行主体分類の査読基準・要件性・粒度・移送判断・硬直的固定記述の回避を含む）
- [用語政策](references/terminology-policy.md)

## SKILL 構造と見出し言語方針

SKILL.md の節構成は以下の役割分担に従う。

| 節 | 役割 | 内容 |
|---|---|---|
| 概要節（`# {スキル名}` 直下、`## 目的` 等） | 入口 | スキルの役割、位置づけを簡潔に導入。機能説明の詳細は含まない |
| 機能節（`## 責務`, `## USE FOR`, `## 担当` 等） | 新情報追加 | 概要節で触れない具体的な対象、対象外、査読観点、判定基準を詳細に記述 |

SKILL.mdの概要節は入口として役割と利用条件を簡潔に示し、機能節は具体的な対象、対象外、判断基準、参照先を追加する。
概要節に機能節と同じ内容の詳細説明を含め、機能節で再説明する重複構造は禁止パターンであり、概要節と機能節の重複は`agentdev-workflow-inspect-docs`の恒常的な診断対象とする。

**適用対象**: `src/common/skills/agentdev-*/SKILL.md`（配布 agentdev-* skill 全件）。
対象は実ディレクトリ構成から特定し、件数を固定値として埋め込まない。
査読対象の分類は重複度合いと文書影響度に基づく。
固定件数、実施順序、段階的スケジュール、個別ファイル一覧は本Designに保持しない（固定件数埋め込みを全件禁止）。

### SKILL.md 原本節フォーマット（REFERENCE関係）

SKILL.mdは対応するDesignへの参照、SKILL.md自身の実行入口としての責務、extensionとの補完関係を示す。

1. 対応するDesignへの参照リンクを持つ。
2. Designを正規原本、SKILL.mdを実行入口と補完情報保持文書とするREFERENCE関係を宣言する。
3. extensionは標準SKILL.mdを上書きせず、プロジェクト固有情報だけを追加することを宣言する。

正規原本は対応するDesign、実行入口は標準SKILL.md、プロジェクト固有補完はextensionであり、同じ内容をDesign、SKILL.md、extensionへ重複記載しない。
SKILL.mdはDesign内容を再記述せず、実行時に必要な入口、トリガー、参照資料、補完情報だけを保持する。
SKILL.mdはDesignを参照し、extensionは標準SKILL.mdの固定知識外にあるプロジェクト固有情報だけを提供する。
この参照関係は、配布Skillの利用先に本体リポジトリのdocs/を実行時に読む義務を課さない。
実行時の判断は配布物の自己完結範囲で完結し、本体docsは執筆時・整備時の原本として参照される。

### SKILL.md 見出し言語方針

`SKILL.md` の見出しは日本語に統一する（ユーザー判断確定）。`references/` 配下の資料を案内する見出しには `## 参考文献` を用いる。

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
