---
title: アーティファクト契約
status: accepted
created: 2026-08-20
updated: "2026-11-18"
---
<!-- ADF-COVERS(implementation): REQ-002-005, REQ-002-006, REQ-002-016, REQ-002-034 -->
<!-- ADF-COVERS(design): REQ-103-013, REQ-103-024, REQ-103-025（REQ-103 の soft contract 再定義・実現物整合・入力忠実性の設計対応面） -->
<!-- ADF-COVERS(design): REQ-008-051 -->
<!-- ADF-COVERS(implementation): REQ-103-013（REQ-103 の soft contract 再定義面。soft contract の定義（LLM 解釈必須・機械的処理回避・schema 全面禁止の理由として扱わない）を本 Design の契約節が構成実体として所有する。決定的処理可能部分の機械処理は各 Tool・checker・sidecar schema が分担） -->
<!-- ADF-COVERS(design): REQ-125-001, REQ-125-006, REQ-125-007 -->

# アーティファクト契約

本 Design は agent-dev-flow リポジトリのみに適用される。

## 目的

Command / Skill / Template / Script の入出力契約と依存方向を定義し、アーティファクト間の責務境界を明確にする（REQ-002）。本 Design の各契約節は、実現物が確定した正規モデルと矛盾する責務・判断経路を実装していないことの設計対応（REQ-103-024）である。req_draft 出力構造と realization_actions 構造の契約節は、合意内容が正規契約、実行入力、検証義務へ意味を保って投影されていることの設計対応（REQ-103-025）である。

## アーティファクト種別

| 種別 | 配置先 | 責務 | 入力 | 出力 |
|---|---|---|---|---|
| Command | src/common/commands/agentdev/（実行時: .opencode/commands/agentdev/） | 利用者向け入口、入力契約、最終出力、利用者から見える重大な副作用・確認境界、Workflow Skill への委譲 | ユーザー起動、GitHub Issue | PR、Issue 更新、完了報告 |
| Skill | src/common/skills/（実行時: .opencode/skills/） | 再利用可能な判断基準、ドメイン知識 | Command からの参照 | 判断結果の参照提供 |
| Template | src/common/skills/*/templates/ または src/common/commands/agentdev/templates/（実行時: .opencode/ 経由） | 出力構造とプレースホルダー | 変数バインド | Issue/PR 本文、コメント |
| Script | src/common/skills/*/scripts/（実行時: .opencode/ 経由） | 決定的でテスト可能な解析・変換・検証・生成ロジック | コマンドライン引数 | 標準出力（JSON/Markdown） |
| Custom Tool | src/common/tools/（実行時: .opencode/tools/ 経由〔ホスト接続領域は原本を投影する〕。詳細構造は Design が所有） | Git / GitHub 等への構造化された副作用操作。操作契約（入力、出力、保証、失敗時）を公開し、文字コード・シェル・一時ファイル等の実装詳細を隠蔽 | 構造化引数 | 構造化結果（検証成功のみ成功） |
| Plugin / Hook | src/opencode/plugins/（実行時: .opencode/ 経由。詳細構造は Design が所有） | モデル遵守判断に委ねない実行前の拒否・強制、正規経路の迂回防止 | ツール実行イベント | 許可・拒否判定 |
| リポジトリローカル Command | .opencode/commands/repo/（原本なし） | 本体リポジトリ専用入口（REQ-001） | ユーザー起動 | レポート、成果物 |
| リポジトリローカル Skill | `src/common/skills/repo-agentdev-integrity/`（実行時: `.opencode/skills/repo-agentdev-integrity/` へのコピー投影） | 本体リポジトリ専用判断基準（REQ-001、DEC-065） | Command からの参照 | 判断結果の参照提供 |

種別ごとの正規所有内容と所有しない内容の一意判別、標準継承と差分記述原則、決定的処理の配置基準の詳細は
REQ-002-037〜040 が要求水準を所有し、本 Design が配置・構造の詳細を所有する。
依存方向は Command → Skill → Reference / Script に加え、Command / Skill → Custom Tool（操作契約経由）、
Plugin / Hook → ツール実行（迂回防止）を含む。REQ / Design は規範・設計契約の正規文書層であり、
配布種別とは別軸である（REQ-002）。

## 依存方向

依存方向は Command → Skill の一方向とする。
Skill は Command を参照しない。

```
Command ──→ Skill ──→ Reference (references/)
   │             │
   │             └──→ Script (scripts/)
   │                    └──→ Template (templates/)
   │
   ├──→ Command-local Template (templates/{command}/)
   │
   └──→ Template（直接参照の場合あり）
```

- Command は Skill を参照して判断基準を得る。
- Skill は Reference（`references/`）に詳細を分離する。
- Script は Skill 配下に配置し、Command から間接的に利用される。
- Template は Skill 配下に配置し、Command または Skill から利用される。
- Command は独自の完了報告テンプレートを command-local templates に配置できる。

## コマンドフロントマター契約

Command の frontmatter は `description` のみとする。
配布物自己完結と内部ID/内部パス排除の境界宣言を REQ-001-031/032 と整合させ、配布物の producer 内部依存・harness 固有詳細非依存は REQ-029-003..007 へ参照を分ける（旧配布物品質契約行群 `REQ-002-021..029` 相当は RETIRE/MOVE 済み。現行は `REQ-029-001..008`）。
Design と配布物の適合は開発時の checker が検証する。実行時の Command は本体 Design を参照せずに動作する。
詳細 normative は本 Design の各節と責任表（artifact-responsibilities.md）が所有する。

## スキル構造契約

```
<skill-name>/
  SKILL.md              # 入口カード（目的・使用条件・禁止条件・参照先）
  references/           # 詳細参照ファイル（実行時配布物のみ）
  scripts/              # 決定的処理スクリプト
  templates/            # 出力構造テンプレート
```

- `SKILL.md` は段階的開示（progressive disclosure）の入口。200 行超で分割を検討。
- `references/`（複数形）を正規ディレクトリ名として使用する。
- `references/` は実行時配布物のみを含める。執筆専用資料は含めない（REQ-002-045）。

## スキル粒度契約

Command・skill の粒度基本契約は本Design が正規所有者とする。
Workflow Skill・Capability Skill 固有の責務・配置・1:N分割基準・依存方向は
workflow-skill-model.md が正規所有者。本節は workflow-skill-model.md へ委譲済みの
Workflow Skill 固有契約を重複所有しない。

skill の段階的開示、reference 分離原則、USE FOR / DO NOT USE FOR の整合性は
REQ-002-015・017・018 に従い本Design が維持する。

## スキル参照妥当性契約

`references/*` は同一 Skill 内の段階的開示であり、小さい Skill ではない（REQ-002-015）。

- `references/*` は SKILL.md の入口カードから必要に応じて読み込まれる詳細参照ファイル。
- `references/*` ごとに独自の `USE FOR` / `DO NOT USE FOR` が必要になる場合は Skill 分割候補とする（REQ-002-018）。
- `references/*` に抽出するのは実行時配布物のみ（REQ-002-045）。

Command 固有の実行順序、Issue 作成、保存、更新、削除、完了報告は Skill 化せず、以下に配置する（REQ-002-002）。

| 配置先 | 対象 |
|--------|------|
| Command | 実行順序、高レベル Steps、ガードレール |
| Template | 出力本文構造（Issue/PR description、コメント） |
| Script | 決定的でテスト可能な検査、処理 |
| 操作用 Skill | GitHub 操作等の横断的操作の安全手順 |

## サイズ制約

| 種別 | 推奨上限 | 実運用上限 | 例外状態 |
|---|---|---|---|
| Command | 100 行 | 150 行 | 200 行超 |
| SKILL.md | 200 行 | - | docs-check で報告 |
| Steps 数 | 5〜12 個 | - ||

## 参照分離（references/）

単一トピック単位の詳細契約は次の references/ サブファイルへ分離した（REQ-125-011）。

- [完了報告契約](references/completion-report.md)（定型状態確認と実行効果の観測を含む）
- [Script 所有権と委譲契約](references/script-ownership-and-delegation.md)（委譲の詳細と原文の参照・サブエージェント委譲契約を含む）
- [分類根拠伝播契約](references/classification-propagation.md)
- [テンプレート配置契約](references/template-placement.md)
- [ドラフトアーティファクト契約](references/draft-artifacts.md)
- [req_draft 出力構造と artifact_actions operation](references/req-draft-output.md)
- [RU アーティファクト契約](references/ru-artifact.md)

## 適用範囲宣言

`docs/designs/` は agent-dev-flow リポジトリ専用のリポジトリ内部設計文書である（REQ-001）。
他プロジェクトへの適用を意図しない。
実行時コマンドは Design ファイルに依存しない（REQ-001）。

## リポジトリローカルアーティファクト（REQ-001）

配布対象外コマンド/スキルは AgentDevFlow の配布対象外である:
- `.opencode/commands/repo/`（AgentDevFlow 本体リポジトリ専用コマンド）。`src/opencode/` に原本を持たず、self-sync.ps1 のジャンクション管理対象外
- `.opencode/skills/repo-*/`（AgentDevFlow 本体リポジトリ専用スキル）。同上
- `repo-*` プレフィックスは AgentDevFlow 配布コマンド体系（`agentdev-*`）とは独立に管理される

