# agent-dev-flow

AgentDevFlow は、ウォーターフォール開発とアジャイル開発の両方に対応するドキュメント駆動ワークフローエンジンである。
ホスト非依存の統一 CLI（`packages/adf/`）が状態遷移・文書根拠リンク・外部境界・機械ゲートを決定論的に担い、LLM が分析・起案・実装・壁打ち・意味的レビューを担う。

## プロダクトビジョンと設計原則

- **対象開発スタイル**: ウォーターフォール開発（要件定義 → 課題管理 → 方式検討 → 設計書作成 → 実装）とアジャイル開発（大小の機能追加）の両方に対応する。
- **人間×AI 協業の基本姿勢**: ドキュメントを根拠として明確にしながら段階的に詳細化・具体化し、人間が意思決定し AI が分析・起案・実装を担う協業スタイルを中核とする。
- **CLI（決定論）と LLM（推論）の棲み分け**: 状態遷移・文書構造と根拠リンクの管理・外部 I/O・機械ゲート・コンテキスト供給は `packages/adf/` の CLI が担い、意味創出・壁打ち・意味的レビューを LLM が担う。
- **Local-first と V字トレーサビリティ**: リポジトリ内の `.agentdev/adf.json` と `.agentdev/engine/` を標準の正とし（GitHub 参照のみ環境でも動作）、構築・製造フェーズから単体・結合・システムテストを含む V字モデルへ至るドキュメント間トレーサビリティを担保する。

## 前提環境

- **Bun**: `packages/adf/` のテスト・ビルド・ソース実行に使用する。
- **Git**: `adf worktree` を利用する場合に使用する。
- **GitHub CLI（`gh`）**: `github.mode` を `read-only` または `sync` に設定して `adf gh` を利用する場合に使用する。

## 導入手順

### 1. ビルドまたは直接実行

単一バイナリをビルドする場合（`packages/adf/dist/adf` が生成される）:

```bash
cd packages/adf
bun test
bun run build
```

ビルドせずソースから直接実行する場合:

```bash
bun run packages/adf/src/cli/main.ts --help
```

以下のコマンド例では `adf` と表記する。直接実行する場合は `bun run packages/adf/src/cli/main.ts` に、ビルド済みバイナリを使う場合は `./packages/adf/dist/adf` に読み替える。

### 2. 対象リポジトリの初期化

対象リポジトリに `.agentdev/adf.json` と `.agentdev/engine/` を作成する。

```bash
adf init --root /path/to/repo --github-mode read-only --trace-stage manufacturing
```

任意オプション:

- `--phases <a,b,c>`: 採用する工程列をカンマ区切りで指定する（既定: `requirements,issues,architecture,design,implementation`）
- `--repo <owner/name>`: GitHub 連携対象リポジトリを指定する
- `--trace-stage <manufacturing|v-model>`: トレース検証段階を指定する
- `--force`: 既存設定を上書きして初期化する

### 3. 状態確認

```bash
adf status --root /path/to/repo
adf verify --root /path/to/repo
```

### 4. LLM ホストへの協業ガイド設定

[packages/adf/PROMPT.md](packages/adf/PROMPT.md) の内容を、利用する LLM ホストのシステムプロンプトまたはプロジェクト指示ファイルへ読み込ませる。ホスト固有のプラグインや投影スクリプトは不要である。

## 基本的な使い方（人間×AI 協業の 4 ステップ）

1. **根拠取得（CLI）**: `adf next --json` で次アクションを確認し、工程作業では `adf context --initiative <id>`、案件作業では `adf context --case <id>` で根拠バンドルを取得する。
2. **対話・起案・実装・意味レビュー（LLM×人間）**: 取得した根拠と未決事項を前提に壁打ち・案の比較・文書起案・実装・意味的矛盾レビューを行う。
3. **明示承認（人間）**: 採用方針・工程遷移・トレードオフ判断を人間が明示的に承認する。
4. **検証・永続化（CLI）**: `adf phase apply` / `adf phase transition` / `adf case close` / `adf trace` / `adf verify` で検証し永続化する。

## ワークフロー別の使用例

### 工程駆動（ウォーターフォール / 段階的設計）

デフォルト工程列は `requirements` → `issues` → `architecture` → `design` → `implementation` である。

```bash
# 取組（Initiative）を開始する
adf phase start --id init-001 --title "認証基盤刷新" --version 1.0.0

# 検討テーマを追加する（参考候補には --candidate を付ける）
adf phase tasks add --initiative init-001 --id thm-001 --title "セッション方式比較" --unresolved "TTL,保存先"
adf phase tasks add --initiative init-001 --id thm-002 --title "OAuth 拡張検討" --candidate

# 不要・統合済みのテーマを退役させる
adf phase tasks retire --id thm-002 --action deprecated --reason "初回スコープ外"

# 採否結果・外部戻りを明示承認つきで記録する
adf phase apply --initiative init-001 --id dec-001 --approved-by owner --summary "Cookie 方式を採用" --artifacts docs/decisions/DEC-001.md

# 工程を遷移する（--approved-by 必須）
adf phase transition --initiative init-001 --approved-by owner --to issues --adopted dec-001
```

`adf phase tasks retire` の `--action` には `merged` または `deprecated` を指定でき、統合先がある場合は `--successors <id1,id2>` を指定する。
`adf phase apply` の `--source` には `direct-user` または `external-return` を指定できる。
`adf phase transition` では `--adopted`、`--constraints`、`--unresolved`、`--candidates` をカンマ区切りで引き継げる。

### 変更駆動（アジャイル / 機能追加・修正）

仕様整理を伴う中規模変更には `define` モード、明確な小規模修正には `fast` モードを使う。

**`define` モード**

```bash
adf case open --id case-001 --title "CSV エクスポート追加" --mode define --criteria "UTF-8出力,テスト通過" --initiative init-001
adf case ready --id case-001
adf case run --id case-001
# 実装・トレース更新後、証跡を付けて完了する
adf case close --id case-001 --evidence "bun test passed"
```

**`fast` モード**

```bash
adf case open --id case-002 --title "タイポ修正" --mode fast --criteria "対象文言修正,verify通過"
adf case run --id case-002
adf case close --id case-002 --evidence "adf verify passed"
```

作業を中断して要因を記録する場合は `block` を使う。

```bash
adf case block --id case-001 --reason "外部仕様の回答待ち"
```

### トレーサビリティ管理と一括検証

成果物ノードと根拠リンクを登録し、整合性・カバレッジ・影響範囲を検査する。

- 有効な `--kind`: `requirement`, `issue`, `decision`, `design-basic`, `design-detail`, `code`, `test-unit`, `test-integration`, `test-system`
- 有効な `--relation`: `resolves`, `refines`, `implements`, `verifies`

```bash
# ノード登録
adf trace node add --id REQ-001 --kind requirement --path docs/requirements/REQ-001.md --title "要件"
adf trace node add --id DES-001 --kind design-basic --path docs/designs/DES-001.md --title "基本設計"

# 根拠リンク追加
adf trace link add --from DES-001 --to REQ-001 --relation implements

# 整合性・カバレッジ・影響範囲の確認
adf trace check
adf trace coverage
adf trace impact --id REQ-001

# 設定・トレース・関連 Markdown 文書構造と任意コマンドの一括検証
adf verify --cmd "bun test"
```

ノードやリンクを削除する場合は `adf trace node remove --id <id>` および `adf trace link remove --from <id> --to <id> --relation <relation>` を使う。

### 補助機能

#### GitHub 連携（`adf gh`）

`.agentdev/adf.json` の `github.mode` に応じて動作が変わる。

| モード | 動作 |
|---|---|
| `none` | GitHub へ接続せず、ローカル `.agentdev/` のみで完結する |
| `read-only` | `issue view` / `pr view` の参照のみ許可し、書き込み操作は拒否する |
| `sync` | 参照に加えて `issue create` / `issue comment` を利用する |

```bash
adf gh issue view --number 123
adf gh pr view --number 45
adf gh issue create --title "タイトル" --body "本文" --labels "enhancement"
adf gh issue comment --number 123 --body-file comment.md
```

`issue create` および `issue comment` では `--body <text>` または `--body-file <path>` のいずれかを指定する。

#### 自己学習知見（`adf learning`）

再利用可能な知見を 4 カテゴリ（`domain` / `architecture` / `design` / `collaboration`）で記録・参照する。

```bash
adf learning add --id lrn-001 --category design --title "境界設計の原則" --insight "外部 I/O はアダプタ層へ閉じ込める" --source-ref docs/decisions/DEC-001.md
adf learning list --category design
```

#### Git worktree 管理（`adf worktree`）

```bash
adf worktree list
adf worktree create --path ../agent-dev-flow-feat --branch feat/example --base main
adf worktree remove --path ../agent-dev-flow-feat
```

強制削除が必要な場合は `--force` を付ける。

## コマンド一覧

すべてのサブコマンドは共通オプションとして `--root <dir>`（対象リポジトリのルート指定）と `--json`（JSON 形式出力）を受け付ける。

| コマンド | サブコマンド / 主な用途 |
|---|---|
| `adf init` | リポジトリへ `.agentdev/` を初期化する（`--github-mode`, `--phases`, `--repo`, `--trace-stage`, `--force`） |
| `adf status` | 現在の設定・取組・案件・トレース状態の概要を表示する |
| `adf next` | 現在の状態に基づく次のアクション候補を返す |
| `adf context` | 取組または案件の根拠バンドルを出力する（`--initiative <id>` または `--case <id>`） |
| `adf phase` | 工程駆動の管理（`start`, `tasks add`, `tasks retire`, `apply`, `transition`） |
| `adf case` | 変更駆動の案件管理（`open`, `ready`, `run`, `block`, `close`） |
| `adf trace` | トレースグラフ操作と検査（`node add`, `node remove`, `link add`, `link remove`, `check`, `coverage`, `impact`） |
| `adf gh` | GitHub Issue / PR 連携（`issue view`, `issue create`, `issue comment`, `pr view`） |
| `adf learning` | 知見の記録・一覧取得（`add`, `list`） |
| `adf worktree` | Git worktree 管理（`list`, `create`, `remove`） |
| `adf verify` | 設定・トレース・関連 Markdown 文書構造と任意コマンド（`--cmd <command>`）を一括検証する |

## 永続状態ディレクトリ（`.agentdev/`）

リポジトリ内の `.agentdev/` がワークフロー状態の単一情報源（SSoT）である。直接編集せず `adf` CLI 経由で操作する。

```text
.agentdev/
  adf.json                  # 採用工程列・github.mode・trace.stage 設定（schemaVersion: 1）
  engine/
    initiatives/            # 取組・対象版・現在工程・遷移履歴（JSON）
    cases/                  # 変更駆動 Case の状態・受入条件・検証証跡（JSON）
    themes/                 # 工程ごとの検討テーマ原本（JSON）
    decisions/              # 採否記録・外部戻り受領の証跡ログ（JSON）
    trace/
      graph.json            # 根拠リンク宣言（ノード・エッジ）
    learnings/              # 自己学習知見（domain / architecture / design / collaboration）
    lock.json               # 局所排他ロック（実行中のみ存在）
```

## 関連ドキュメント

- [packages/adf/PROMPT.md](packages/adf/PROMPT.md): LLM 向けの最小協業ガイド
- [docs/INDEX.md](docs/INDEX.md): ドキュメント全体の目次
- [docs/charter.md](docs/charter.md): 設計思想・憲章
- [docs/designs/foundations/unified-cli-architecture.md](docs/designs/foundations/unified-cli-architecture.md): 統一 CLI アーキテクチャ設計
- [docs/guides/workflow-guide.md](docs/guides/workflow-guide.md): 人間×AI 協業ワークフロー運用ガイド
- [docs/guides/setup-and-contributing.md](docs/guides/setup-and-contributing.md): 導入・開発運用ガイド
