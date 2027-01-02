---
title: ドメインモデル・状態機械・永続スキーマ詳細
status: accepted
created: 2027-01-02
updated: 2027-01-02
---

# ドメインモデル・状態機械・永続スキーマ詳細

本文書は、`packages/adf/src/core/` および `packages/adf/src/engine/`（`phase.ts` / `case.ts` / `learning.ts`）が実装するデータ構造・状態遷移・バリデーション契約を定義する。

## 1. 設定スキーマ（`.agentdev/adf.json`）

| フィールド | 型 | 制約 |
|---|---|---|
| `schemaVersion` | `1` | リテラル `1` 固定 |
| `phases` | `string[]` | 非空配列・各要素非空・重複禁止。既定: `["requirements", "issues", "architecture", "design", "implementation"]` |
| `github.mode` | `"none" \| "read-only" \| "sync"` | 未知の値は fail-closed |
| `github.repo` | `string`（任意） | 指定時は非空文字列。全 `gh` 呼び出しに `--repo` として付与 |
| `trace.stage` | `"manufacturing" \| "v-model"` | 未知の値は fail-closed |

ID 文字列（`initiative`, `theme`, `decision`, `case`, `learning`）はすべて `/^[A-Za-z0-9._-]+$/` を満たす必要がある。

## 2. 永続ディレクトリとファイル配置

```text
.agentdev/
  adf.json
  engine/
    initiatives/<id>.json
    cases/<id>.json
    themes/<id>.json
    decisions/<id>.json
    trace/graph.json
    learnings/<id>.json
    lock.json
```

## 3. 工程駆動モデル（`engine/phase.ts`）

### `InitiativeState` と遷移契約

- フィールド: `id`, `title`, `targetVersion`, `currentPhase`, `terminated`, `transitions[]`, `updatedAt`
- `startInitiative`: 既存 ID 重複を拒否し、`initialPhase` 未指定時は `config.phases[0]` を採用する。`config.phases` に含まれない工程名は拒否する。
- `transitionPhase`:
  - `approvedBy`（CLI: `--approved-by`）が空の場合は拒否する。
  - 遷移先 `toPhase` 未指定時は現在工程の次工程、最終工程なら `null`（終端）とする。
  - `toPhase` 指定時は現在工程より後であることを検証する（同一工程への既存遷移記録がある場合は冪等復元を返す）。
  - 遷移の冪等キーは `${initiativeId}:${targetVersion}:${fromPhase}->${toPhase ?? "END"}` とする。同一キー・同一意味の記録が既に存在する場合は `duplicate: true` で復元し、内容矛盾時は拒否する。
  - `terminated === true` の取組への新規遷移は拒否する。
  - `carryOver` は `adopted`, `upstreamConstraints`, `unresolved`, `candidates` の 4 区分で保持する。
  - `adopted` に現在工程の参考候補テーマ（`isCandidate === true`）の ID が含まれる場合は拒否する。
  - 現在工程の `active` テーマが持つ `unresolved` は遷移時の `carryOver.unresolved` へ自動マージする。

### `ThemeRecord`

- フィールド: `id`, `initiativeId`, `phase`, `title`, `isCandidate`, `status`（`"active" | "merged" | "deprecated"`）, `unresolved[]`, `successorIds?`, `reason?`, `updatedAt`
- `addTheme`: 対象 `Initiative` が存在し未終端であること、ID 重複がないことを要求する。
- `retireTheme`:
  - `reason` 必須、`status === "active"` のテーマのみ退役できる。
  - `action === "merged"` の場合、1 件以上の `successorIds` を必須とする。
  - 自己指定・存在しない後継・`active` でない後継は拒否する。
  - 退役テーマに `unresolved` があり後継が指定されている場合、各後継テーマの `unresolved` へ重複排除して自動引き継ぎする。

### `DecisionLogRecord`

- フィールド: `id`, `initiativeId`, `phase`, `source`（`"direct-user" | "external-return"`）, `approvedBy`, `summary`, `affectedArtifacts[]`, `bodyDigest`, `recordedAt`
- `bodyDigest`: `{ initiativeId, phase, source, approvedBy, summary, affectedArtifacts（ソート済み） }` の JSON 文字列に対する SHA-256 ダイジェスト。
- 同一 ID が存在する場合、`bodyDigest` 一致なら `duplicate: true` で冪等復元し、不一致なら上書きせず拒否する。

## 4. 変更駆動モデル（`engine/case.ts`）

### `CaseState`

- フィールド: `id`, `title`, `mode`（`"fast" | "define"`）, `status`（`"open" | "ready" | "running" | "blocked" | "closed"`）, `initiativeId?`, `acceptanceCriteria[]`, `evidence[]`, `updatedAt`
- `openCase`: 1 件以上の受入条件が必須。`initiativeId` 指定時は既存 `Initiative` の存在を検証する。初期状態は `"open"`。
- `transitionCaseStatus`:
  - `closed` 済みの案件は変更できない。
  - `mode === "define"` かつ `status === "open"` から `"running"` への直接遷移は禁止する（先に `"ready"` へ遷移する）。
  - `"blocked"` への遷移は `reason` 必須とし、`evidence` に `blocked: <reason>` を追記する。
- `closeCase`:
  - `status === "running"` であること。
  - 1 件以上の証跡（`evidence`）が渡されること。
  - `checkTraceGraph(store).ok === true` であること。違反時はエラーとしてクローズを拒否する。

## 5. 自己学習モデル（`engine/learning.ts`）

- フィールド: `id`, `category`, `title`, `insight`, `sourceRef?`, `recordedAt`
- 許可カテゴリ: `"domain" | "architecture" | "design" | "collaboration"` の 4 種のみ。
- 既存 ID の重複、空文字列の必須項目、許可外カテゴリはすべて拒否する。

## 6. 排他ロック（`core/store.ts`）

- 構造: `{ owner: string, reason: string, acquiredAt: string }`（`.agentdev/engine/lock.json`）。
- 書き込み系 CLI コマンド（`phase`, `case`, `trace`, `learning`）は `store.withLock("cli:<cmd>:<pid>", "<action>", ...)` で自動取得・解放する。
- 別オーナーによるロック保持中は取得を拒否し、`adf init --force` もロック保持中は実行を拒否する。
- `releaseLock` は保持者と異なる `owner` からの解放要求を拒否する。
