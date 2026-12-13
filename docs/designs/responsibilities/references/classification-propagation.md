---
title: 分類根拠伝播契約
status: accepted
created: "2026-12-03"
updated: "2026-12-03"
---

# 分類根拠伝播契約

> 本ファイルは ../artifact-contracts.md（アーティファクト契約）から分離した分類根拠伝播契約の詳細である。契約の位置づけと適用範囲は親 Design を正とする。


learning/intake → RU → req-define → case-ready / case-revise（Design 保存内部責務）の各工程間で引き継ぐ分類根拠フィールドを定義する（REQ-001-043）。
本節は工程間伝播フィールドのスキーマと req-define から Design 保存内部責務へのシリアライズ位置を正規所有する。
Design ファイルの基本frontmatterは `title`、`status`、`created`、`updated` の4キーであり、伝播フィールドを Design ファイルへ宣言として書き込まない。
req-define は Design action の `artifact_actions` と `operation_units` へ分類根拠を出力し、Design 保存内部責務（case-ready / case-revise）はこれを読み取って配置一貫性検証の入力とする。

### 伝播フィールド一覧

| フィールド | 型 | 内容 | soft-contract 扱い |
|---|---|---|---|
| change_nature | enum | 変更の性質: `new_user_requirement`、`external_contract_change`、`variation_addition`、`edge_case`、`parameter_adjustment`、`nonconformance_fix`、`internal_restructuring`、`document_correction` のいずれか | 欠落時は `unknown` で警告 |
| req_impact | enum | REQ影響の有無: `yes`、`no`、`unknown` | 欠落時は `unknown` で警告 |
| target_stakeholder | string | 変更が影響するステークホルダー（利用者、運用者、開発者、外部システム等） | 欠落時は `unknown` で警告 |
| user_visible_change | enum | 利用者から見える変更の有無: `yes`、`no`、`unknown` | 欠落時は `unknown` で警告 |
| canonical_owner | string | 正規所有対象（対象 command、skill、workflow、品質ルール、整合性ルール等の関心キー） | 欠落時は `unknown` で警告 |
| destination_selection_reason | string | 追記先を選択した理由 | 欠落時は `unknown` で警告 |
| observed_evidence | string | 根拠となる観測事実（CI 失敗、誤検出、エッジケース発見等） | 欠落時は `unknown` で警告 |

### soft-contract 運用（DEC-003 準拠）

- soft contract は、厳格な API schema や過剰な互換維持機構を要求しない契約特性として定義する（REQ-103-013）。soft contract を LLM 解釈必須の理由、機械的処理を避ける理由、schema validation の全面禁止の理由として扱わない
- 存在確認、型、列挙値、ID、参照関係、明示的フィールド等の決定的に扱える部分は機械的に処理してよい（本節の分類根拠フィールドの欠落検出と `unknown` 既定値適用、REQ 拡張可否判定ルールの列挙値照合はこの適用である）
- 分類根拠は soft-contract（DEC-003）として追加情報扱いとする
- 厳格なスキーマ検証、JSON Schema、バリデータを導入しない（欠落・形式不備で後続工程を拒否しない契約特性であり、決定的に扱える部分の機械処理を禁止しない）
- 欠落時は `unknown` 既定値で警告を出し、処理を継続する（後方互換）
- 既存の採用済み成果物、RU、req_draft を欠落により拒否しない
- 具体的なシリアライズ形式は各工程の成果物形式（RU frontmatter、draft-data YAML 等）に従う

### 各工程での扱い

| 工程 | 入力 | 出力 |
|---|---|---|
| learning-promote | 学びから change_nature、observed_evidence を推定 | 採用済み成果物（promoted artifact）に分類根拠を添付 |
| intake-promote | inbox item から change_nature、observed_evidence を推定 | 採用済み成果物に分類根拠を添付 |
| backlog-review | 採用済み成果物から読取、`tentative_classification` と併せて RU frontmatter へ記録 | RU frontmatter に `tentative_classification` と分類根拠を記録 |
| req-define | RU の分類根拠を暫定入力とし、最終分類を自身で確定。Design action（`artifact: design`）の各 entry へ `canonical_owner` を最終分類確定値として出力する | draft-data の `artifact_actions`（各 Design action）と `operation_units` へ最終分類根拠を反映 |
| Design 保存内部責務（case-ready / case-revise） | draft-data の `artifact_actions`（各 Design action）から分類根拠を読取、配置一貫性検証の入力とする。分類値が `unknown` または欠落の場合は警告して処理を継続する（soft-contract、欠落を理由に保存拒否しない、DEC-003）。伝播フィールドを Design ファイルへ書き込まない | 配置一貫性検証結果を commit message、完了報告に反映 |

### REQ 拡張可否判定ルール

learning/intake 成果物から後続工程（RU、req-define、case-ready / case-revise の保存内部責務）へ引き継ぐ変更種別を次の8種別で分類する（REQ-001-043）:

| 変更種別 | 内容 | REQ 拡張候補 |
|---|---|---|
| 新しい利用者要求 | 既存REQ が要求を保持していない新しいステークホルダー要求 | ○（REQ 作成または拡張） |
| 外部契約変更 | 利用者から見える外部契約の変更 | ○（REQ 作成または拡張） |
| バリエーション追加 | 既存要求を満たすバリエーション追加 | ×（Design 拡張） |
| エッジケース | エッジケース対応 | ×（Design 拡張） |
| パラメータ調整 | 再試行回数、タイムアウト、閾値、重み等の調整 | ×（パラメータDesign 拡張） |
| 不適合修正 | 既存REQ/Design への不適合修正 | ×（Design 修正） |
| 内部再構成 | 外部挙動を変えない内部再構成 | ×（Design 再構成） |
| 文書訂正 | 文書記述の訂正 | ×（文書修正） |

change_nature が `new_user_requirement` または `external_contract_change` の場合のみ、REQ の作成または拡張を候補とする（REQ-001-043）。
それ以外の change_nature は、既存 REQ が要求を既に保持している限り REQ を拡張せず、Design 等への配置を検討する。
