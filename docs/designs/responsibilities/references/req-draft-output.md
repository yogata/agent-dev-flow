---
title: req_draft 出力構造と artifact_actions operation
status: accepted
created: "2026-12-03"
updated: "2026-12-03"
---

# req_draft 出力構造と artifact_actions operation

> 本ファイルは ../artifact-contracts.md（アーティファクト契約）から分離した req_draft 出力構造と artifact_actions operation の契約詳細である。契約の位置づけと適用範囲は親 Design を正とする。

## req_draft 出力構造

`req_draft`（`.agentdev/drafts/req-draft-{topic}.md`）は req-define が生成する一時的な構造化ハンドオフ成果物であり、case-open / case-ready / case-revise / case-auto / case-run / case-close が消費する。

- req_draft は API 契約ではなく、生成元（producer）側の標準（緩やかな契約: soft contract）である。LLM 推論経由で消費され、機械的パースを前提としない（DEC-003）
- スキーマバージョン、JSON Schema、バリデータは導入しない
- 後続工程の権威ある情報源は `draft-data` YAML block であり、人間可読 Markdown セクションではない
- 標準データモデル fields: `auto_gate`, `agreed_items`, `artifact_actions`, `realization_actions`, `conflict_resolutions`, `operation_units`, `review_dispositions`, `case_open_hints`
- `summary` 等の人間可読セクションは補助的であり、後続工程の権威ある情報源ではない

### artifact_actions 詳細構造

- 1 action = 1 artifact × 1 editing concern とする（REQ-ID 単位でも、箇条書き 1 行単位でもない）
- 同一関心の複数 agreed items は、単一 action に複数段落の `content` としてまとめる

各 action の field 構成:

| field | 説明 |
|---|---|
| `id` | `ACT-REQ-NNN` / `ACT-DEC-NNN` / `ACT-DESIGN-NNN` |
| `artifact` | `req` / `decision` / `design` |
| `operation` | REQ/Decision/Design とも `create` / `append` / `update` の3値を公式 enum とする（REQ-008-058）。旧別名（`spec-create`、`spec-update`、`spec-append`）および新別名（`design-create`、`design-update`、`design-append`）は出力も受理もしない。target_area 形式、placement、anchor、未検出時挙動等の操作契約は Design 保存ワークフローが定める |
| `target` | file path または `new:{slug}` |
| `target_area` | optional: section / area 指定 |
| `source_items` | 対応する agreed_item ID の list |
| `content` | 保存対象の full text |

`artifact_actions` は REQ / Decision / Design への保存操作のみを表現する。実現面（通常実装、script、checker、hook、Custom Tool、設定等）の変更方針は `realization_actions` が表現し、成果物種別の enum を `artifact_actions` に追加して責務を混在させない。

### realization_actions 構造

`realization_actions` は req-define が確定した実現面の変更方針（正規所有責務、変更すべき実現面、変更意図、検証との対応）を後続工程へ引き継ぐ構造化情報である。

- **所有先**: 本節（`artifact-contracts.md`「req_draft 出力構造」節）が `realization_actions` のスキーマを正規所有する
- **producer**: req-define
- **consumer**: case-open（execution contract への投影。REQ-017）
- **ドメイン中立性**: ADF 固有の成果物種別（skill / command / plugin 等）や適用プロジェクト固有の成果物種別（frontend / backend 等）を固定 enum として列挙しない。責務、正規所有先、変更意図、対象の手掛かり、検証との対応を自由形式で表現し、対象リポジトリの既存正規所有関係と実体から具体を判断する
- **optional soft-contract**: `review_dispositions` と同じく DEC-003 の soft contract であり、欠落時に後続工程は draft を拒否しない。ただし req-define は実現面の変更がある場合に本セクションを出力する

#### 各エントリの field 構成

| field | 型 | 内容 |
|---|---|---|
| `id` | string | `RA-NNN` 形式の識別子（NNN は連番） |
| `concern` | string | 実現面の関心の1行要約 |
| `responsibility` | string | 変更すべき正規所有責務の本文 |
| `ownership_hints` | list | 正規所有先・変更対象の手掛かり（パス、担当能力、正規所有 Design 等の自由形式項目。ドメイン中立） |
| `intent` | string | 変更意図の本文 |
| `verification_refs` | list | 対応する test_strategy 項目 ID（TS-*） |
| `source_items` | list | 対応する agreed_item ID（AG-*）の list |

case-open は `realization_actions` を Issue / Epic の execution contract へ投影する。case-open 成功後は case-run が Issue 本文だけで変更責務・変更意図・検証方針を取得でき、再推論しない。case-run は `realization_actions` に記録済みの実現面の変更方針を再決定せず、その範囲内の内部実装方針（関数配置、命名、データ構造、実装順序、具体的 diff）だけを決定する。

### review_dispositions 構造

`review_dispositions` は req-define が壁打ち過程で記録した採否判断（covered、rejected 等）を後続工程へ引き継ぐ optional な soft-contract である（DEC-003）。

- **所有先**: 本節（`artifact-contracts.md`「req_draft 出力構造」節）が `review_dispositions` のスキーマを正規所有する
- **producer**: req-define（`docs/designs/commands/req-define.md`、`src/common/commands/agentdev/req-define.md`、`src/common/commands/agentdev/templates/req-define/req-draft.md`）
- **consumer**: case-open workflow（`src/common/skills/agentdev-workflow-case-open/SKILL.md`）
- **Issue 本文永続化先**: workflow-templates（`docs/designs/skills/agentdev-workflow-templates.md`、`src/common/skills/agentdev-workflow-templates/SKILL.md`、Issue 本文テンプレート群）が Issue 本文の「レビュー判断」セクション構造を正規所有する

#### 各エントリの field 構成

| field | 型 | 内容 |
|---|---|---|
| `id` | string | `RD-NNN` 形式の識別子（NNN は連番） |
| `source_ru` | string | 単一の元 RU-ID（RU 入力でない場合は省略可） |
| `source_item` | string | 単一の元項目識別子（RU 内の要件行 ID 等。複数指定不可） |
| `disposition` | enum | `covered` / `partially_covered` / `rejected` / `not_applicable`。必要に応じて `superseded` / `stale_target` を追加 |
| `reason_code` | string | 判断理由のコード（例: `already_satisfied`、`out_of_scope`、`superseded_by`） |
| `reason` | string | 人間可読の判断理由本文 |
| `evidence` | object | 根拠。`path`（ファイルパス）、`section`（セクション見出し等）、`checked_at_commit`（確認 commit SHA）を持つ。`checked_at_commit` は req-define 生成時 `null`（req-define は git 操作を実行しない）。case-open が default branch 最新化後に再確認し、確認 commit SHA を記録する |
| `related_removed_items` | list | 本判断により除外された関連項目の識別子リスト（該当なし時は空リスト） |

1 disposition エントリ = 単一 `source_ru` + 単一 `source_item` の組み合わせとする（重複禁止）。

#### disposition 値の定義

| disposition | 意味 |
|---|---|
| `covered` | 入力項目は既存要件、既存 Design、または同意済み artifact_actions で既に充足されている |
| `partially_covered` | 入力項目の一部のみ採用し、残部は採用しない |
| `rejected` | 入力項目を採用しない（スコープ外、重複、方針不一致等） |
| `not_applicable` | 入力項目が本 draft の対象外である |
| `superseded` | 入力項目がより新しい判断へ置き換えられた（必要に応じて追加） |
| `stale_target` | 根拠の参照先が失効し、covered のまま起票できない（必要に応じて追加） |

#### optional soft-contract 運用（DEC-003 準拠）

- `review_dispositions` は optional な soft-contract であり、欠落時に既存 req_draft、RU、promoted artifact を拒否しない（後方互換）
- 厳格なスキーマ検証、JSON Schema、バリデータを導入しない
- covered 項目だけで構成される Issue や PR を作成しない方針を維持する。実行対象（`artifact_actions`、`operation_units`）を持たない disposition のみの draft から空 Issue を作成しない
- 記録済みの判断を consumer がユーザーへ再確認しない

### frontmatter 構造

req_draft の frontmatter は最小限のメタデータのみとする。
後続工程の主入力は `# draft-data` fenced YAML block である。

- 最小 frontmatter fields: `draft_type`, `topic_slug`, `status`, `created_at`、optional で `source_rus`
- frontmatter は lightweight metadata のみ。後続工程の主入力は `# draft-data` fenced YAML であり、frontmatter ではない
## artifact_actions operation

`artifact_actions` の `operation` フィールドは REQ/Decision/Design とも共通の公式 enum を持つ。
本節は Design 操作の公式 enum と `append` operation の契約を正規所有する。
各 action の field 構成は「req_draft 出力構造」節の「artifact_actions 詳細構造」を参照。

### Design operation enum

Design operation の公式 enum は `create` / `append` / `update` の3値とする（REQ-008-058）。
旧別名（`spec-create` / `spec-update` / `spec-append`）と新別名（`design-create` / `design-update` / `design-append`）は導入しない。

| operation | 意図 | target_area 扱い |
|---|---|---|
| `create` | 新規 Design ファイルを作成する | 任意（省略時は Design 保存内部責務が既存セクション構造から追加位置を判断） |
| `append` | 既存 Design ファイルへ新規セクションを追加する | 必須（anchor 見出し、Markdown 見出し行形式）。anchor 末尾への追加を示す `placement: tail`（既定）、anchor 直後を示す `placement: after_anchor`、anchor 直前を示す `placement: before_anchor` を action へ併せて出力できる（省略時は `tail`） |
| `update` | 既存 Design ファイルの既存セクションを置換する | 必須（対象セクション見出し、Markdown 見出し行形式。例: `### IR-044`）。`target_area` に一致する見出しが存在しない場合、Design 保存内部責務は未検出として follow-up 報告を行う |

`append` と `update` の使い分けにより、意図的な新規セクション追加と `target_area` の誤字・古い見出し名・参照先間違いを機械的に区別できる。

### append operation（Design）

`append` は既存 Design ファイルへ新規セクションを追加する操作である。

#### 意味

既存 Design ファイルへ `target_area` と `placement` で指示した位置へ新規セクションを追加する。

#### 入力フィールド

| field | 必須性 | 形式 |
|---|---|---|
| `target` | 必須 | 既存 Design ファイルパス |
| `target_area` | 必須 | 追加対象の見出し行全体（Markdown 見出し行形式。例: `### IR-044`）。見出しプレフィックス（`##`、`###` 等）の有無は正規化により吸収する |
| `content` | 必須 | 追加する新規セクション本文（見出し行から始まる） |
| `placement` | 任意（省略時 `tail`） | `tail` / `after_anchor` / `before_anchor` のいずれか |
| `anchor` | `placement` が `tail` 以外は必須 | 挿入位置の基準となる見出し行（`target_area` と同一形式） |

`placement` 別の追加位置は次の通り。

| placement | 追加位置 |
|---|---|
| `tail`（既定） | `target_area` セクションの末尾（次の同レベルまたは上位レベル見出し行の直前） |
| `after_anchor` | `anchor` 見出し行の直後 |
| `before_anchor` | `anchor` 見出し行の直前 |

#### 挙動

- **同名見出し時**: `target_area` と完全一致する見出しが既存 Design ファイルに存在する場合、追加をスキップし follow-up 報告を行う（重複追加防止、全体中止しない）
- **anchor 未検出時**: `placement` が `tail` 以外で `anchor` 見出し行が存在しない場合、当該 action をスキップし follow-up 報告を行う（全体中止しない）
- follow-up 報告は「operation を `create` へ切り替えを推奨」を含む

#### 合格基準

- 追加後の Design ファイルに `target_area` と完全一致する見出しが1つだけ存在すること
- frontmatter `updated` を更新していること
- `status` は変更しないこと

配置契約の実行詳細（`placement` 別挿入位置の算出、anchor マッチング規則）は本ファイル「append operation（Design）」節と [agentdev-design-file-manager.md](../../skills/agentdev-design-file-manager.md)「APPEND 操作」節が正規所有する。

### 適用前検証（content 完全性と宣言集合一致）

artifact_actions の適用（case-ready / case-revise の Definition 保存）に先立ち、次の 2 点を検証する（REQ-030-024）。

1. content 完全性: update 系 operation の content は対象セクション・対象行の全文を含むこと。部分差分（差分片のみ）を content とした適用により、対象セクション内の既存記述が黙示的に削除されないことを確認する。
2. 宣言集合一致: inline ADF-COVERS 宣言（配布物冒頭コメント）と traceability sidecar のロール付き関係宣言の集合が両方向で一致すること。inline のみに存在する宣言・sidecar のみに存在する宣言を差分として検出した場合、適用を中断して差分を報告する。

この検証は case-open の Definition Package 生成時（適用直前照合）と case-ready の Definition 適用時に実行する。

### update operation の置換範囲と重複見出し検査

update 操作の置換範囲は target_area の見出し行を含む。見出し行自体を置換対象とする場合、旧見出し行を old 文として指定し、新見出し行を含む置換結果を適用する。

適用後、対象文書内に同名見出しの重複が発生していないことを検査する。重複が検出された場合は適用を差し止め、判断を要する差分として扱う。
