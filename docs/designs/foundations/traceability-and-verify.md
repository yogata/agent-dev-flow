---
title: トレーサビリティ・検証ゲート・次アクション・コンテキスト契約
status: accepted
created: 2027-01-02
updated: 2027-01-02
---

# トレーサビリティ・検証ゲート・次アクション・コンテキスト契約

本文書は、`packages/adf/src/trace/graph.ts`、`engine/verify.ts`、`engine/doc-verify.ts`、`engine/next.ts`、および `collab/context.ts` の契約を定義する。

## 1. グラフ型トレーサビリティ（`trace/graph.ts`）

### 許容関係マトリクス（`VALID_MATRIX`）

リンクは「下流成果物（`from`）→ 上流根拠（`to`）」の向きで張る。

| 関係（`relation`） | 送信元（`fromKind`） | 許可される宛先（`toKind`） |
|---|---|---|
| `resolves` | `issue` | `requirement` |
| `refines` | `decision` | `requirement`, `issue` |
| `refines` | `design-basic` | `requirement`, `issue`, `decision` |
| `refines` | `design-detail` | `design-basic`, `decision`, `requirement` |
| `implements` | `code` | `design-detail`, `design-basic`, `decision`, `requirement` |
| `verifies` | `test-unit` | `design-detail`, `code` |
| `verifies` | `test-integration` | `design-basic`, `decision` |
| `verifies` | `test-system` | `requirement` |

小規模な変更駆動案件では `code --implements--> requirement` のようなショートカットも許容し、過剰な中間文書を強制しない。

### 編集時の安全性

- `addTraceNode`: ID の空・重複を拒否し、ID 昇順で保存する。
- `addTraceLink`: 自己ループ、未登録ノード、マトリクス外の関係、重複リンク、および循環を導入するリンクをすべて拒否する。
- `removeTraceLink`: 指定した `(from, to, relation)` が存在しない場合は拒否する。
- `removeTraceNode`: 当該ノードを参照するリンクが 1 本でも残っている場合は削除を拒否する。

### `checkTraceGraph` の判定基準

| レベル | コード | 内容 |
|---|---|---|
| `error` | `dangling-link` | 送信元または宛先ノードが存在しないリンク |
| `error` | `invalid-relation` | `VALID_MATRIX` で許可されない関係 |
| `error` | `cycle-detected` | グラフ内に有向循環が存在する |
| `error` | `missing-path` | ノードの `path` が指すファイルが存在しない |
| `error` | `orphan-artifact` | `requirement` 以外のノードが上流根拠リンクを 1 本も持たない |
| `warning` | `uncovered-requirement` | `requirement` ノードに下流成果物が 1 件もない |
| `warning` | `missing-system-test` | `trace.stage === "v-model"` 時、`requirement` に `test-system` の `verifies` がない |
| `warning` | `missing-integration-test` | `trace.stage === "v-model"` 時、`design-basic` / `decision` に `test-integration` の `verifies` がない |
| `warning` | `missing-unit-test` | `trace.stage === "v-model"` 時、`design-detail` / `code` に `test-unit` の `verifies` がない |

`ok` は `errors.length === 0` のとき `true` となる（`warning` のみでは失敗しない）。

### カバレッジと影響分析

- `computeTraceCoverage`: 全 `requirement` ノードについて逆隣接グラフを BFS 探索し、下流到達ノード数と種別別一覧を返す。
- `computeTraceImpact`: 指定ノードから逆隣接グラフを BFS 探索し、下流の影響ノードを距離昇順・ID 昇順で返す。

## 2. 検証ゲート（`engine/verify.ts`・`engine/doc-verify.ts`）

### `runVerify` 実行順序

1. `config`: `.agentdev/adf.json` の読み込みとスキーマ検証。失敗時は以降のゲートを実行せず即座に `ok: false` を返す。
2. `trace`: `checkTraceGraph` を実行。
3. `docs`: `verifyTraceDocuments` を実行。
4. `cmd:<command>`: `--cmd` で指定された各コマンドを OS 標準シェル（Windows: `pwsh -NoProfile -Command`, その他: `sh -c`）で実行し、終了コード `0` を合格とする。

### `verifyTraceDocuments`（`docs` ゲート）の検証項目

トレースグラフ内で `path` が `.md` で終わる全ノードに対し、以下を fail-closed で検証する。

1. ファイルが存在すること
2. 先頭に UTF-8 BOM（`\uFEFF`）を含まないこと
3. 空白のみでなく空ファイルでないこと
4. YAML frontmatter（先頭 `---`）がある場合、閉じ `---` があり、非空の `title:` フィールドを持つこと
5. frontmatter 以外の本文にトップレベル見出し（`# ...`）が少なくとも 1 つあること

## 3. 次アクション判定（`engine/next.ts`）

`computeNextActions` は以下の優先順位で次アクション配列を返す。

1. `wait-lock`: `lock.json` が保持されている場合、これだけを返して即時リターンする。
2. `fix-trace`: `trace check` に error がある場合（推奨コマンド: `adf trace check`）。
3. `Case` 状態別アクション:
   - `blocked` → `unblock-case`（`adf case run --id <id>`）
   - `running` → `close-case`（`adf case close --id <id> --evidence <evidence>`）
   - `ready` または（`open` かつ `fast`）→ `run-case`（`adf case run --id <id>`）
   - `open` かつ `define` → `ready-case`（`adf case ready --id <id>`）
4. `continue-phase`: 未終端の `Initiative` ごとに `adf context --initiative <id>` を提示する。
5. `idle`: 上記が 1 件もない場合。

## 4. 根拠コンテキストバンドル（`collab/context.ts`）

`adf context` は `--initiative <id>` または `--case <id>` のいずれか一方を受け付け、JSON または Markdown 形式で出力する。

- **`PhaseContextBundle`（`--initiative`）**: `initiative` 情報（現在工程・終端フラグ・次工程候補）、直近遷移の `upstreamCarryOver`、現在工程の `themes`（`required` / `candidates` / `retiredCount`）、重複排除した `unresolvedItems`、現在工程の `decisionLogs`、および協業不変条件一覧を含む。
- **`CaseContextBundle`（`--case`）**: `caseState`、紐づく `initiative` の要約（ある場合）、`traceSummary`（`ok`, `stage`, `errorCount`, `warningCount`）、および案件協業不変条件一覧を含む。
