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
<!-- ADF-COVERS(implementation): REQ-127-001 -->
<!-- ADF-COVERS(implementation): REQ-128-001, REQ-128-002, REQ-128-003, REQ-128-004, REQ-128-005（references 配下 3 文書の統合先・REQ-127-001 宣言の引取先・重複の正規所有先としての実装対応） -->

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

## Script 所有権と委譲契約

リポジトリの `scripts/` 直下の公開入口は、利用先向けの `install.ps1`、本体の自己同期用の `self-sync.ps1`、開発環境セットアップ用の `setup-hooks.ts` に限る（REQ-050-001）。

各 script の正規所有者を文書種別ごとに定義する（REQ-002-040、REQ-002-035）。
同一 script または共有 lib を複数 skill へ複製せず、正規所有者を一つに定める。

| script 種別 | 正規所有者 skill | 対象 |
|---|---|---|
| REQ 番号採番、要件行 ID 採番、REQ 固有検証 | `agentdev-req-file-manager` | REQ 操作に固有の決定的処理 |
| Decision 番号採番、Decision 固有検証 | `agentdev-decision-file-manager` | Decision 操作に固有の決定的処理 |
| Design 固有処理（target_area 見出し検索、Design 固有整合性確認） | `agentdev-design-file-manager` | Design 操作に固有の決定的処理 |
| 文書種別横断の共通検証（frontmatter 整合性、エントリ存在確認、変更範囲検証）と共有 lib | `agentdev-artifact-validation` | 複数文書種別で共有する決定的検証と共有ライブラリ、対応 test |

**委譲規則**:

- 兄弟 skill と command は所有者 skill の内部 script パスを直接 import またはパス参照しない
- 利用側は所有者 skill の公開操作契約（操作名、入力、JSON 結果契約、エラー契約）へ委譲する
- 所有者 skill の Design または reference のみが内部 script の物理パスと I/O 詳細を保持する
- 同一 script または共有 lib を複製しない（REQ-002-006「Script は決定的: テスト可能、再現可能」の延長）
- 新規 script 追加時は所有者候補を文書種別で判定し、既存所有者との重複を確認する

委譲時最小契約、委譲種別、委譲制約、退避と返却の規律（長大な調査メモ・生ログは退避し返却サマリはパスのみ、親は子セッションの生ログを再読込しない、退避先は許可された範囲の一時領域または追跡 Issue コメント）の原本は [workflows/delegation-contracts.md](../../workflows/delegation-contracts.md)（[references/minimal-delegation-contract.md](../../workflows/references/minimal-delegation-contract.md)、[references/delegation-types-and-constraints.md](../../workflows/references/delegation-types-and-constraints.md)、[references/result-summary-and-fallback.md](../../workflows/references/result-summary-and-fallback.md)）が所有する。本 Design は配布成果物種別の入出力・依存方向に係る Script 所有の契約のみを所有し、委譲契約の詳細を再掲しない。

## コマンドフロントマター契約

Command の frontmatter は `description` のみとする。
配布物自己完結と内部ID/内部パス排除の境界宣言を REQ-001-031/032 と整合させ、配布物の producer 内部依存・harness 固有詳細非依存は REQ-029-003..007 へ参照を分ける。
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

## テンプレート配置契約

Template の配置先は以下の 2 種類を定義する（REQ-002-040）。

### Skill-local templates

- **配置先**: `.opencode/skills/{skill-name}/templates/`
- **用途**: Skill 内部で利用するテンプレート（Git worktree 操作、整合性検査等）
- **参照元**: 当該 Skill または Command から Skill 経由で利用

### Command-local templates

- **配置先**: `.opencode/commands/agentdev/templates/{command}/{variant}.md`
- **用途**: コマンド完了報告テンプレート等、コマンドに固有の出力構造
- **参照元**: 当該 Command が直接参照
- **命名規則**: `{command}` はコマンド名（`case-close`, `case-run` 等）、`{variant}` は種別名（`standard`, `epic` 等）

### テンプレート種別別参照先

| テンプレート種別 | 参照先（実行時パス） | 参照元 |
|---|---|---|
| Issue 説明文 | `.opencode/skills/agentdev-workflow-templates/templates/issue_desc_*.md` | case-open |
| Issue コメント | `.opencode/skills/agentdev-workflow-templates/templates/issue_comment_*.md` | case-close, case-run, case-ready, case-revise |
| PR 説明文 | `.opencode/skills/agentdev-workflow-templates/templates/pr_desc.md` | case-run |
| 完了報告 | `.opencode/commands/agentdev/templates/{command}/{variant}.md` | 各コマンド |

- 実行時コマンドは上記実行時パス（`.opencode/...`）からテンプレートを参照すること
- `src/opencode/...` はホスト接続領域の投影配置、self-sync.ps1 入力、執筆コンテキストに限定し、実行時の参照先として使用しない（共通原本の正は src/common/ 原本〔DEC-049〕）

## RU アーティファクト契約（session由来RU）

session由来RU（`source_type: chat`、`generated_by: session`）の生成、承認、保存、永続化の追跡可能な二段階手続きを定義する。
既存の `source_type: chat` と7値の `tentative_classification` を維持する。

### 生成主体と生成時点

- 生成主体: `req-define` 親エージェント（`generation_actor: req-define-parent` または supervisor）
- 生成時点: チャット内合意成立後、req-define 開始前（`generation_stage: pre-req-define`）
- `agreement_confirmed_at` と `generated_at` は ISO 8601 形式とし、`generated_at >= agreement_confirmed_at` を満たすこと
- 保存完了前に req-define を開始しないこと

### 二段階承認

- 第1承認: 論理キー（`logical_key`）で特定したRU案の内容のみを対象とする。採番、保存、commit、push を行わない
- 第2承認: 採番、保存、commit、push を許可する。第1承認のみではファイル作成、commit、push を行わない
- 第1承認記録は対象RUの `logical_key` を列挙する

### 保存先と永続ID

- 保存先: `.agentdev/backlog/req-units/`
- 永続ID: 保存時に既存最大番号+1で割り当て（RU-NNNN 形式）
- 保存後の `depends_on` は RU-ID で記録する

### session 論理URI

- `sources[].type: chat` の場合だけ、`sources[].path` へ `session:...` を解決しない論理URIとして許可する
- `type: chat` 以外の source で `session:...` を使用しない
- `session:...` をファイル取得、URL取得、外部セッション取得の解決処理へ渡さない

### frontmatter 必須フィールド

session由来RU の frontmatter は次を必須とする。

| field | 値 |
|---|---|
| `source_type` | `chat` |
| `generated_by` | `session` |
| `generation_actor` | `req-define-parent` / `supervisor` |
| `agreement_confirmed_at` | ISO 8601 形式の合意成立時刻 |
| `generation_stage` | `pre-req-define` |
| `generated_at` | ISO 8601 形式の生成時刻（`>= agreement_confirmed_at`） |
| `logical_key` | RU を一意に特定する論理キー |
| `tentative_classification` | 既存7値のいずれか（欠落時は生成停止） |
| `agentdev_handoff` | 配布物改善の場合 `true` |
| `depends_on` | 依存先 RU-ID のリスト（保存後） |
| `sources` | `type: chat`、`path: session:...` 形式 |
| `status` | `draft` |

### RU 本文必須8セクション

各RU本文は次の8セクションを必須とする。
session 論理URI の解決なしに後工程が RU 内容を判断できる自足性を保つこと。

1. 目的
2. 対象
3. 対象外
4. 正規所有者とアンカー
5. 依存関係
6. 要件化の方向
7. 決定的受け入れ条件
8. Source Summary

### req-define による最終分類の扱い

`tentative_classification` は暫定値であり、req-define による最終分類を先取りしない。
req-define は `tentative_classification` を入力とし、document-model Design の文書7分類モデルへ照らして最終分類を確定する。

## 参照分離（references/）

単一トピック単位の詳細契約は次の references/ サブファイルへ分離した（REQ-125-011）。

- [完了報告契約](references/completion-report.md)（定型状態確認と実行効果の観測を含む）
- [分類根拠伝播契約](references/classification-propagation.md)
- [ドラフトアーティファクト契約](references/draft-artifacts.md)
- [req_draft 出力構造と artifact_actions operation](references/req-draft-output.md)

## 適用範囲宣言

`docs/designs/` は agent-dev-flow リポジトリ専用のリポジトリ内部設計文書である（REQ-001）。
他プロジェクトへの適用を意図しない。
実行時コマンドは Design ファイルに依存しない（REQ-001）。

## リポジトリローカルアーティファクト（REQ-001）

配布対象外コマンド/スキルは AgentDevFlow の配布対象外である:
- `.opencode/commands/repo/`（AgentDevFlow 本体リポジトリ専用コマンド）。`src/opencode/` に原本を持たず、self-sync.ps1 のジャンクション管理対象外
- `.opencode/skills/repo-*/`（AgentDevFlow 本体リポジトリ専用スキル）。同上
- `repo-*` プレフィックスは AgentDevFlow 配布コマンド体系（`agentdev-*`）とは独立に管理される

