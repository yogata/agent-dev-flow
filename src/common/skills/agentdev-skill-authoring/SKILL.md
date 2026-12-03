---
name: agentdev-skill-authoring
description: Provides quality criteria and best practices for authoring OpenCode SKILL.md files across five evaluation axes and four check protocols. USE FOR: creating or improving skills, reviewing skill quality, designing skill structure, writing trigger descriptions, planning progressive disclosure. DO NOT USE FOR: creating command definitions, general coding tasks, simple documentation fixes.
---

# スキル作成ベストプラクティス

OpenCode のSKILL.mdを書く際の実践ガイドである。
スキルの品質を設計原則、構造、品質評価、開発ワークフロー、配置判断の観点から担保する。

## 入力

- 編集対象の SKILL.md（既存改善）、または新規スキルの要件

## 出力

- 品質基準を満たす SKILL.md（+ 必要に応じた references/ テンプレート）

## 副作用

- `src/common/skills/{skill}/SKILL.md` と `references/` を更新する

## 常に守る不変条件

- description は **3人称** で記述する
- frontmatter の `name:` は **YAML スカラー値（バッククォートなし）** で記述する（PR #1334 事例）
- frontmatter フィールドは `name` と `description` のみ（拡張フィールドを追加しない）
- 参照深度は SKILL.md から **1階層** まで（深いネスト回避）
- 100行を超える参照ファイルには目次を付ける
- Windows 形式パス（`\`）を使わず、フォワードスラッシュ（`/`）を使う
- 配布物への実行手順・例示は fenced code block とプレースホルダ表記で書き、要件・決定・設計等の具象参照（concrete ID）を本文 inline に記載しない
- 規範参照は宣言フィールド名・概念名で行う（詳細は references/design-principles.md「参照記述ルール」）
- 対応宣言（ADF-COVERS implementation / verification）は docs 配下の正規成果物（skill Design・command Design）へ配置する。配布物本体には対応宣言を書かない

## 検証と文面固定の方針

配布物本文の文言・見出し・セクション構成をテストの期待値として固定する文面 pin は行わない。
配布物の品質は、構造不変条件（frontmatter の必須フィールド、参照深度、目次規約等）を検証する構造・CLI テストと、実モジュールを検証する機能テストで担保する。
本文を記述削減・抽象化する場合は、変更を単一の PR で完結させ、テストの実行と手順の記録で影響を確認する。

## 主要な判断順序

1. 複雑度分類（simple <200行 / moderate 200-400行 / detailed 400-500行）を決定。デフォルトは simple
2. 設計原則（簡潔さ、自由度、トークン予算、行数ガバナンス）を適用
3. 段階的開示（SKILL.md を目次化、詳細は references/ へ）を適用
4. 品質評価5軸（明確性、完全性、トリガー精度、スコープ範囲、アンチパターン検出）で評価
5. 配置判断フロー（実行時配布物か → Skill/Script/Template、authoring-only か → Design/Decision/Guide）で配置先を確定
6. レビュープロトコル（frontmatter、予算、構造、助言、サブエージェント編集安全性）で検証

## reference選択表

通常経路で全 reference を無条件読込しない。
必要な条件に応じて読む reference を選択する。

| 条件 | 読む reference |
|---|---|
| 設計原則の詳細（簡潔さ、自由度、トークン予算、行数ガバナンス、抽出ルール）、命名規則、参照記述ルール（command→skill、skill→command、See Also 記述規約）が必要な場合 | [references/design-principles.md](references/design-principles.md) |
| description 記述、トリガー設計、複雑度分類、段階的開示が必要な場合 | [references/triggers-and-disclosure.md](references/triggers-and-disclosure.md) |
| 配置判断フロー（Skill/ Script/ Template/ Design/ Decision/ Guide の選択）、スキル粒度と参照妥当性が必要な場合 | [references/placement-and-granularity.md](references/placement-and-granularity.md) |
| レビュープロトコル（frontmatter、予算、構造、助言のチェックリスト）、frontmatter `name:` バッククォート禁止規定、サブエージェント編集安全性（worktree 内制約、パスプレフィクス確認、ファイル存在確認）、品質評価5軸の詳細が必要な場合 | [references/review-protocol.md](references/review-protocol.md) |
| 開発ワークフロー（反復開発、フィードバックループ、評価先行構築、テンプレートパターン Strict/ Flexible、条件付きワークフロー）、アンチパターン一覧（8パターン）が必要な場合 | [references/development-workflow.md](references/development-workflow.md) |

## コマンドとスキルの境界

Skill の品質基準は本スキルの範囲とする。
Command に何を置き、何を置かないかの境界定義は `artifact-contracts.md`（artifact-contracts Design）を参照。
Skill 作成時に Command 側の詳細に踏み込みすぎないこと。

## 参考文献

SKILL.md 本文から遅延読み込みされる詳細資料である。
各ファイルの冒頭に本文への文脈宣言を備える。

| ファイル | 内容 |
|---|---|
| [references/design-principles.md](references/design-principles.md) | 設計原則、命名規則、参照記述ルール |
| [references/triggers-and-disclosure.md](references/triggers-and-disclosure.md) | description 記述、トリガー設計、複雑度分類、段階的開示 |
| [references/placement-and-granularity.md](references/placement-and-granularity.md) | 配置判断フロー、スキル粒度と参照妥当性 |
| [references/review-protocol.md](references/review-protocol.md) | レビュープロトコル（frontmatter、予算、構造、助言、サブエージェント編集安全性のチェックリスト）、品質評価5軸 |
| [references/development-workflow.md](references/development-workflow.md) | 開発ワークフロー（反復開発、フィードバックループ、評価先行構築、テンプレートパターン）、アンチパターン一覧 |
