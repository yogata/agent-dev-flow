---
name: agentdev-design-file-manager
description: Manages Design file operations (CREATE/APPEND/UPDATE), placement resolution, target_area section replacement, Design-specific integrity, and Design-specific script invocation contract. USE FOR: creating Design files, appending sections, updating Designs via target_area, Design lifecycle (draft/accepted) application. DO NOT USE FOR: REQ/Decision operations, Design content inference, accepted promotion, user approval, commit, push.
---


# Designファイル管理

このスキルは Design ファイル（`* Design`）の管理に関する**知識ベース**として機能する。

- **このスキル（知識）**: Design ファイル操作モード、配置先解決、`target_area` マッチング規則、Design ライフサイクル適用、Design 固有整合性確認、Design 固有 script 呼出契約
- **適用先**: Design 保存内部責務（Design 保存時）

---

## 責務境界

本スキルは Design 操作（作成、更新、配置判断、target_area 処理、Design 固有整合性確認、Design 固有 script 呼出契約）のみを担う。
REQ 操作、Decision 操作、Design 内容推論、accepted 昇格判断、ユーザー承認、commit、push は対象外。

| 操作 | 本スキル | 他スキル |
|------|----------|----------|
| Design 作成、追記、target_area 置換 | ✓ | |
| Design 配置先解決（既存 vs 新規） | ✓ | |
| Design ライフサイクル適用（draft 付与、status 維持） | ✓ | |
| `search-target-area.ts` 呼出契約 | ✓ | |
| REQ 番号採番、REQ ファイル操作 | | `agentdev-req-file-manager` |
| Decision 番号採番、Decision ファイル操作 | | `agentdev-decision-file-manager` |
| Design 内容の新規推論 | | `agentdev-req-analysis`（req-define 経由） |
| accepted 昇格判断 | | `case-close` |
| 共通検証（frontmatter 整合性、エントリ存在、変更範囲） | | `agentdev-artifact-validation` の公開検証契約へ委譲 |
| docs 横断診断 | | `agentdev-doc-diagnostics` |

---

## ファイル操作モード

Design ファイルは CREATE（新規）、APPEND（既存追記）、UPDATE（target_area 置換）の3モードで操作する。

| 状況 | モード | target_area | status 扱い |
|------|--------|-------------|-------------|
| 新規 Design（`target_design.operation: create`） | CREATE | 使用しない | `draft` を付与 |
| 既存 Design へ新規セクション追加（`operation: append`） | APPEND | anchor として使用する | 変更しない |
| 既存 Design セクション置換（`operation: update`、target_area 指定） | UPDATE | 使用する | 変更しない |

`target_area` マッチング規則、複数マッチ時の挙動、未検出時の挙動の詳細は [references/target-area-matching.md](references/target-area-matching.md) 参照。

---

## 構造再編（分割・統合・項目移動）

利用者が対象と実施を明示した範囲で、既存 Design の分割・統合・セクション移動による構造再編を CREATE/APPEND/UPDATE と同じ成果物管理経路で実行する。
専用の再編モードは設けず、配置先解決・`target_area` 更新・Design 一覧表管理の既存規則を適用し、不足する操作のみを追加する。
再編を要求しない CREATE/APPEND/UPDATE の利用経路は変更しない。

- **許可条件**: 再編対象（どの Design、どのセクション）と実施（分割・統合・移動の別）が特定できない場合は対象部分の変更を保留し、再編候補と不足している判断材料を報告する。構造変更と実質的な内容変更を区別する
- **分割**: 1 Design ファイルのセクション集合を複数 Design ファイルへ分離する。後継 Design の配置は配置先解決（`docs/designs/{domain}/{slug}.md`）と衝突チェック前置（番号空間・slug 空間の専有時）の既存規則に従う。分離された内容の `status` は元 Design の値を引き継ぎ、CREATE 既定の `draft` 付与に代えて状態保全を優先する
- **統合**: 複数 Design を 1 Design へ統合する。統合先は既存 Design への target_area 追記または新規作成（`status` は統合元の値を引き継ぐ）。統合で内容が後継へ移った旧 Design は置換時と同一の規則で現行ツリーから除外し、履歴は Git、Issue、Decision 等の既存履歴手段から確認する
- **項目移動**: セクションを別 Design へ移動する。移動先は `target_area` 指定で特定し、移動元からは該当セクションを削除する。`target_area` 未検出時は既存の挙動（スキップ + follow-up）に従う
- **status と一覧表**: 再編は Design の `status`（`draft` / `accepted`）を変更しない。Design 管理インデックス（Design README 一覧表の status 列）の行追加・行削除・status 列を再編と同一変更で更新する
- **適用前検証**: 識別子衝突（slug 空間の衝突。新規作成を伴う分割・統合で前置衝突チェック）、移動先不明（対象 Design・セクションの不在）、項目重複（同一変更の重複適用）を検出し、検出時は対象部分の適用を保留して報告する
- **適用後検証**: 再編前後の識別子・件数・セクション内容の機械的突合に加え、内容上の同等性（当該 Design が規定する構造・規則・データ構造の内容）を確認する。項目数の一致だけを根拠に再編全体を完了としない。Design への現在有効な参照を docs 全体から特定し、配置変更による参照切替が必要な参照を同一変更で更新する。当該 Design ヘッダの ADF-COVERS 宣言ブロックの追随要否を確認対象に含める
- **再開**: 部分失敗や検証途中の中断後は、実際に成立した変更を実ファイルから確認し、成立済み部分を重複適用せず未成立部分だけを継続する

---

## Design ライフサイクル適用

Design frontmatter の `status`（`draft` / `accepted` の2値）を本スキルの操作で次のように適用する。

- **CREATE**: frontmatter に `title`、`status: draft`、`created`、`updated` を必ず付与する（保存内部責務の不変条件）
- **APPEND / UPDATE**: 既存 Design の `status` を変更しない。`accepted` 昇格は case-close の責務
- 置換済み Design は現行 Design ツリーへ保持しない。置換時は旧 Design を現行ツリーから除外し、履歴は Git、Issue、Decision 等の既存履歴手段から確認する

Design status を draft から accepted へ昇格する場合、昇格は Design status frontmatter と Design 管理インデックス（Design README 一覧の status 列）の状態更新のみを行い、Design 本文へ作業履歴・評価記録を追記しない。昇格評価の証跡（評価契機、評価根拠、対象 Case/PR、REQ との整合確認結果）は当該 Case の Issue への対応記録コメントに保存する。
昇格根拠の記録と見送り記録は同一対象で排他に管理する（同一対象に両方を記録しない）。draft から accepted への状態遷移と Design 管理インデックスの status 列との整合維持要求は維持する。

昇格判断と判定結果の区別: 判定器（agentdev-artifact-semantics finalize）は、対応宣言・検証資料の実在と対応の成立という構造的成立とその証拠一覧の提供だけを行い、確定を表す判定値を返さない。判定器の出力は昇格操作の完了を表さない。本スキル（Design 保存内部責務）は APPEND / UPDATE で status を変更せず、判定結果だけを根拠に accepted を付与しない。確定状態の反映は各成果物種別の既存状態規則が定める正規の確定経路でのみ実行する: 変更駆動では case-close の Design 確定フロー、工程駆動では利用者の確定指示に基づく工程駆動モデルが定める確定権限と経路。確定可否の判断では、構造的成立と、上流との内容整合および必要な検証が実際に成立していること（検証実態）を区別して評価し、構造的成立または資料の存在だけを根拠に昇格可能と判断しない。

確定記録と版の再構成: 昇格評価の証跡は対応記録コメントに保存する既存規律を維持する。確定時の内容は、確定時点の main 上のコミット（squash merge の場合は squash merge コミット）から Git 履歴で特定できる。別セッションからの再構成では、対象取組、工程、確定対象、対象範囲、確定根拠、確定時のGitコミットとその時点の内容を既存の正規情報（対応記録コメント、PR 本文、正規成果物、Git 履歴）から復元し、改訂後の現在の内容を過去に確定した内容として扱わない。再構成が不能な場合（確定根拠の不足、対象版不明、必要な情報の取得失敗）は、不足と確認範囲を区別して報告し、根拠なく確定状態・対象版を推測せず、確定時点を特定できないまま最新コミットを確定版とみなさない。版台帳・確定履歴データベースは一律に新設しない。

記録項目の詳細と見送り記録の保存チャネルは [references/design-lifecycle-application.md](references/design-lifecycle-application.md) 参照。

---

## ADF-COVERS 宣言ブロックの更新確認（Design 保存時）

Design 保存（Design 本体へ要件を反映する case-ready / case-revise 内部責務の保存工程。v4 標準ライフサイクルの語彙）は、当該 Design ヘッダの既存 ADF-COVERS 宣言ブロックの更新要否（実装対応・検証対応の過不足）を確認対象に含める。
確認結果に基づく宣言ブロックの更新を要する場合、保存工程の一部として反映する。

確認の詳細（確認対象の限定、更新要否の判定観点、反映タイミング）は [references/design-lifecycle-application.md](references/design-lifecycle-application.md) 参照。

---

## 配置先解決

各 Design action の `target`（または `target_design: {operation, domain, slug}` 構造化）から配置先 Design を解決する:

- 既存 Design パス（例: `docs/designs/{domain}/<existing-design>.md`）→ 当該 Design へ追記（`update` 操作）
- `target_design: {operation: create, domain, slug}` → 新規 Design 作成。ファイル名は `docs/designs/{domain}/{slug}.md`
- 重複候補の統合: 同一 `target` の action は1つの Design へ集約する

新規 Design 作成時の frontmatter は `title`, `status: draft`, `created`, `updated` の4フィールドを付与する。

移行・統合で Design の配置先体系（番号空間、slug 空間）を専有する場合、対応表確定の前置として衝突チェックを機械的に実行する。
移行先の実ファイル一覧（inventory）を `Get-ChildItem` 等のディレクトリ走査で取得し、採番ロジックの内部状態のみに依存しない。
衝突を検出した場合は対応表を確定せず、衝突一覧を報告する。

---

## Scripts（決定的処理）

`scripts/` 配下の決定的スクリプトが、本スキルが規定する Design 固有処理を機械的に実行する（design-principles.md 第5節、「Script 所有権と委譲契約」）。
LLM 推論で実行していた決定的処理をスクリプトへ委譲することで、target_area マッチングのばらつきを確実に防止する。

配置先: 本スキル配下の `scripts/`（Design 固有）。
実装は TypeScript、決定的（純粋関数）、テスト付き（`tests/*.test.ts`）である。

共通検証 script（`check-frontmatter-consistency.ts`、`check-entry-existence.ts`、`check-change-impact.ts`）と書込み時引用識別子実在検証（`check-req-row-existence.ts`）は `agentdev-artifact-validation` が所有し、本スキルは公開検証契約経由で委譲する。
本スキル配下には Design 固有 script のみを配置する。

### I/O 契約（REQ）

| 項目 | 規約 |
|------|------|
| 入力 | argv（ファイルパス）または stdin（JSON） |
| 出力 | stdout に JSON |
| エラー | 非ゼロ終了コード + stderr にエラーメッセージ |
| 副作用 | なし（純粋関数、ファイル I/O は入力読み込みのみ） |

### スクリプト一覧

| スクリプト | 役割 | 入力 | 出力 JSON |
|-----------|------|------|-----------|
| `search-target-area.ts` | Design ファイル内 target_area 見出し検索 | argv[2]=target_area, argv[3..]=design files、または stdin JSON | `{ ok, matches: [{file, line, text}] }` |

### 実行方法

```bash
# bun 経由で直接実行（REQ: LLM は bash 経由で呼び出し）
bun src/common/skills/agentdev-design-file-manager/scripts/src/search-target-area.ts "target_area文字列" `docs/designs/`{domain}/<existing-design>.md

# stdin JSON 入力
echo '{"target_area":"パターン","files":["`docs/designs/`{domain}/<existing-design>.md"]}' | bun src/common/skills/agentdev-design-file-manager/scripts/src/search-target-area.ts

# テスト実行
cd src/common/skills/agentdev-design-file-manager/scripts && bun test
```

### Design 保存内部責務からの呼び出し

Design 保存内部責務は本スクリプト群を bash 経由で呼び出し、JSON 結果を parse して意味判断（複数マッチ時の warning、未検出時のスキップ判定等）を行う。
これにより target_area 見出し検索を LLM 推論ではなく機械的に実行する（design-principles.md 第5節「決定的処理の Script 委譲原則」）。

Design の初回作成・増分更新の保存では、書込み直前の適用後本文に対して、`agentdev-artifact-validation` の公開検証契約（書込み時引用識別子実在検証、`check-req-row-existence`）を実行する。

- 検証対象は書込み本文（適用後の Design 本文）である。本文・表中に引用する要件行 ID（桁数を固定しない許容書式）が docs/requirements の要件行テーブルに実在することを検査する
- 同じ変更で REQ の要件行テーブルを作成・更新する場合は、その REQ ファイルの適用後本文を `files` に併せて渡す。検査は同じ変更で作成される参照先を含む適用後状態で評価され、参照先の保存順序だけを理由に不合格にならない
- `ok: false` の場合は保存を完了扱いにしない。`missing` の内容（実在しない要件行 ID と箇所）を修正対象として報告し、修正後に再検証する
- 検証の実行結果は保存操作の報告に含める

---

## 主要な不変条件

- 新規 Design 作成時の frontmatter 完全性（`title`, `status: draft`, `created`, `updated`）
- 既存 Design 追記時の `status` 変更がないこと
- Design 保存（Design 本体へ要件を反映する case-ready / case-revise 内部責務の保存工程）での、当該 Design ヘッダの既存 ADF-COVERS 宣言ブロックの更新要否（実装対応・検証対応の過不足）確認の包含と、更新を要する場合の保存工程内反映
- target_area マッチング規則の適用結果（単一マッチ採用、複数マッチ時の warn、未検出時のスキップ + follow-up）
- Design 固有 script が単一の正規所有者（本スキル）に集約されていること
- 共通検証を重複実装せず `agentdev-artifact-validation` の公開検証契約へ委譲すること

---

## STEP model 連携（workflow STEP 契約・STEP resume point と会話記憶非依存）

本スキルは Capability Skill として、case-ready Workflow Skill が所有する STEP の Design 保存内部責務から呼び出される（`<workflows/workflow-skill-model>` Design）。
本スキル自身は STEP を所有しない。

### 永続成果物と Input Resolution

本スキルが操作する Design ファイル群は永続状態の最上位（SSoT 再構成）に位置する。
Design `status`（`draft` / `accepted`）は最小 scalar 相当の状態値として扱う。
優先順位の詳細は `<foundations/durable-state-and-recovery>` Design 参照。

呼出元 STEP（Design 保存内部責務）は本スキルの操作結果（Design ファイル作成、target_area 置換結果）を STEP の result evidence として扱い、次 STEP の Input Resolution で SSoT 再構成から再取得できる。
STEP reference 8 要素は `<foundations/durable-state-and-recovery>` Design 参照。

## See Also

- **agentdev-req-file-manager**: REQ ファイル管理（REQ ↔ Design 整合性の境界）
- **agentdev-decision-file-manager**: Decision ファイル管理
- **agentdev-artifact-validation**: 共通検証 script の公開検証契約（委譲先）
- **agentdev-doc-diagnostics**: docs 横断診断
- Design ライフサイクルと保存内部責務の導入（本体 Decision 参照）
- REQ/Design 責務分離、script 所有権（本体 REQ 参照）

## 参考文献

SKILL.md 本文から遅延読み込みされる詳細資料である。
各ファイルの冒頭に本文への文脈宣言を備える。

| ファイル | 内容 |
|----------|------|
| [references/target-area-matching.md](references/target-area-matching.md) | target_area マッチング規則、見出し階層解釈、複数マッチ時の挙動、未検出時の挙動、機械置換手順の3段階適用と参照検査観点（参照実在確認、変動値分離）、後方互換（target_area 未指定） |
| [references/design-lifecycle-application.md](references/design-lifecycle-application.md) | Design lifecycle（draft/accepted）適用、CREATE/APPEND/UPDATE ごとの status 扱い、Design 一覧表（docs 配下の Design README 相当）登録 |
