---
name: agentdev-req-file-manager
description: Manages REQ numbering and requirement file operations (CREATE/APPEND/UPDATE). USE FOR: creating requirement files, appending sections, updating existing requirements, matching existing REQs for CREATE/APPEND/UPDATE judgment, deleting requirement unit files. DO NOT USE FOR: analyzing requirement quality, creating Decision files, requirement gathering.
---

# REQファイル管理

このスキルは要件ファイル（REQ）の管理に関する**知識ベース**として機能する。

- **このスキル（知識）**: REQ番号採番ルール、ファイル操作モード、判定基準
- **適用先**: `req-define`（要件定義時）、Definition 保存内部責務（REQ保存時、`case-ready` / `case-revise` から Capability Skill 委譲）、`case-open`（Issue作成時のREQ参照）、`case-run`（実行時のREQ参照）、`case-close`（完了時のREQ参照）

---

## REQ番号採番と要件行記述

REQ番号は `REQ-{NNN}` 形式で採番する。ゼロ埋めは最小幅の表示規則であり、増桁しても切り詰めない。欠番は埋めず、採番対象集合（現行実定義の番号と、到達可能な Git 履歴で使用されたことのある番号の和集合）の最大番号に1を加える。履歴が不足する環境（shallow clone 等）は採番せず停止する。
REQ番号と要件行IDの受理検査は、接頭辞、ハイフン区切り、数値セグメントを検査する。各セグメントは最小1桁とし、桁数上限を設けない。既存IDと参照は改番・正規化しない。
要件行は `REQ-{NNNN}-{MMM}` 形式で、要件の振る舞い・制約・状態のみを記述し、実装指示（ファイル編集、コード断片、ステップ手順）は含めない。
REQ-ID 安定ID 規約、要件行ID定義、REQ本文内メタデータ規約、移行・統合時の番号空間衝突チェック（前置）の詳細は [references/numbering-and-validation.md](references/numbering-and-validation.md) 参照。

---

## ファイル操作モード

REQファイルは CREATE（新規）、APPEND（要件行追加）、UPDATE（既存セクション修正）の3モードで操作する。
廃止宣言 APPEND の precedent 利用、APPEND/UPDATE判定フロー、状況判定基準の詳細は [references/create-append-update-flow.md](references/create-append-update-flow.md) 参照。

| 状況 | モード |
|------|--------|
| 全く新しい要件（対応REQなし） | CREATE |
| 既存Issueに追加要件（REQファイルあり、要件行追加） | APPEND |
| 既存Issueの要件修正（REQファイルあり、内容変更） | UPDATE |

---

## 既存REQ照合と整合性

req-define では壁打ち意向把握後に既存REQとの照合を行い、CREATE/APPEND/UPDATE を分類する。
照合の判定要素（タイトル、目的、要件内容）、操作分類の5軸評価、REQファイルの照合用情報記述規則は [references/matching-and-merge.md](references/matching-and-merge.md) 参照。
Issue/Decision/README との整合性チェック、マージ競合対応パターンも同ファイル参照。

---

## ファイル配置規約とバリデーション

`docs/requirements/REQ-{NNNN}.md` を永続基準ファイルとし、frontmatter は `id`/`title`/`created`/`updated` の4フィールド。
ファイル名と id の一致、`YYYY-MM-DD` 日付フォーマット、`updated ≥ created` を検証する。
分類ゲート（反映作業のみの要件行除外）と HOW 除去後の acceptance criteria 順位検証の詳細ルールは [references/numbering-and-validation.md](references/numbering-and-validation.md) 参照。

bugfix ではREQファイルを作成せず Issue 本文のみで要件管理する。
REQファイル修正が必要なバグ修正は feature に昇格する（work_type 分岐は `agentdev-workflow-lifecycle` 参照）。

---

## Scripts（決定的処理）

`scripts/` 配下の決定的スクリプトが、本スキルが規定する REQ/Decision 採番、要件行 ID 採番を機械的に実行する（design-principles.md 第5節「Script は決定的でテスト可能な処理を担う」、REQ、「Script 所有権と委譲契約」）。
LLM 推論で実行していた決定的処理をスクリプトへ委譲することで、番号の重複、欠番埋めを確実に防止する。

配置先: `.opencode/skills/agentdev-req-file-manager/scripts/`（REQ/Decision 固有採番）。
実装は TypeScript、決定的（純粋関数）、テスト付き（`tests/*.test.ts`、REQ）である。

> **移管済み script**:
> - `search-target-area.ts`（Design ファイル内 target_area 見出し検索）は `agentdev-design-file-manager` へ移管済み。
> Design 固有処理は同 skill の公開操作契約経由で呼び出す。
> - 文書種別横断の検証 script（`check-frontmatter-consistency`、`check-entry-existence`、`check-change-impact`）と共有 lib は `agentdev-artifact-validation` へ移管済み（「Script 所有権と委譲契約」による共通検証の所有集約）。
> 本スキルは公開検証契約へ委譲し、内部 script パスを直接参照しない。

### I/O 契約（REQ）

| 項目 | 規約 |
|------|------|
| 入力 | argv（ファイル/ディレクトリパス）または stdin（JSON） |
| 出力 | stdout に JSON |
| エラー | 非ゼロ終了コード + stderr にエラーメッセージ |
| 副作用 | なし（純粋関数、ファイル I/O は入力読み込みのみ） |

### スクリプト一覧

| スクリプト | 役割 | 入力 | 出力 JSON |
|-----------|------|------|-----------|
| `alloc-req-number.ts` | REQ番号採番（現行ファイル群＋Git履歴の既発行最大+1、欠番埋め禁止。履歴不足時は停止） | argv[2]=REQ dir | `{ ok, allocated: "REQ-NNN", max: "<10進文字列>" }` |
| `alloc-composite-id.ts` | 要件行ID採番（親の現行表記を前置、行は現行本文＋Git履歴の最大+1。履歴不足・不正親指定時は停止） | argv[2]=REQ file, argv[3]=req番号（省略可） | `{ ok, allocated: "REQ-<親表記>-MMM", req: "<親表記>", max: "<10進文字列>" }` |
> `search-target-area.ts`（Design 固有）は `agentdev-design-file-manager` へ移管済み。
> target_area 見出し検索は同 skill の公開操作契約経由で呼び出す。
> `alloc-decision-number.ts`（Decision 固有）は `agentdev-decision-file-manager` へ移管済み（OU-{NNN}）。
> Decision 番号採番は同 skill の公開操作契約経由で呼び出す。

> frontmatter id↔ファイル名整合性（`check-frontmatter-consistency`）、エントリ存在確認（`check-entry-existence`）、変更範囲検証（`check-change-impact`）は `agentdev-artifact-validation` へ移管済みであり、同 skill の公開検証契約へ委譲する（「Script 所有権と委譲契約」の委譲規則）。
> 詳細は同 SKILL.md 参照。

### 実行方法

```bash
# bun 経由で直接実行（REQ: LLM は bash 経由で呼び出し）
bun src/common/skills/agentdev-req-file-manager/scripts/src/alloc-req-number.ts docs/requirements

# テスト実行（npm test または bun test）
cd src/common/skills/agentdev-req-file-manager/scripts && npm test
```

### 保存内部責務からの呼び出し

Definition 保存内部責務と Design 保存内部責務は、REQ番号、Decision番号、要件行IDの採番を `agentdev-req-file-manager` の決定的スクリプトとして bash 経由で呼び出し、JSON 結果を parse して意味判断（NG 時の対応等）を行う（REQ）。
target_area 見出し検索は、Design 固有処理として `agentdev-design-file-manager` 配下のスクリプトで実行する。
frontmatter 整合性確認、エントリ存在確認、変更範囲検証は、`agentdev-artifact-validation` の公開検証契約経由で呼び出す（「Script 所有権と委譲契約」の委譲規則）。
詳細は保存内部責務の実行手順を参照。

---

## REQ-ID 安定ID とメタデータ

REQ-ID（`REQ-{NNNN}`）は安定IDであり、ファイル配置や要件の分割・統合に依存せず不変（area 情報は含めない）。
REQ単位の関連情報（Status、Related artifacts、Related ADRs、Supersedes、Superseded by）は frontmatter ではなくREQ本文内に記述する（REQ標準構成 `## 目的`/`## 要件`/`## 適用範囲` 以外に専用セクションは仮定しない）。
詳細は [references/numbering-and-validation.md](references/numbering-and-validation.md) 参照。

REQ間の関連（置き換え、関連、分割元/分割先）もREQ本文内に記載する（専用セクションは仮定しない、記述規約は numbering-and-validation.md「REQ本文内メタデータ規約」参照）。
詳細は [references/matching-and-merge.md](references/matching-and-merge.md) 参照。

---

## APPEND/UPDATE判定基準

```
操作対象は既存REQファイルか？
  ├── NO → CREATE
  └── YES → 既存セクションの「内容」を変更するか？
             ├── NO（新規要件行・セクション追加） → APPEND
             └── YES（テキスト置換・フィールド更新） → UPDATE
```

要件行ID `REQ-{NNNN}-{MMM}` の採番、APPEND条件、UPDATE条件、廃止宣言 APPEND の precedent 利用の詳細は [references/create-append-update-flow.md](references/create-append-update-flow.md) 参照。

---

## 構造再編（分割・統合・項目移動）

利用者が対象と実施を明示した範囲で、既存 REQ の分割・統合・要件行移動による構造再編を CREATE/APPEND/UPDATE と同じ成果物管理経路で実行する。
専用の再編モードは設けず、既存の採番・配置・照合の規則を適用し、不足する操作のみを追加する。
再編を要求しない初回作成・増分更新の利用経路は変更しない。

| 状況 | 再編操作 |
|------|----------|
| 1 REQ ファイルの要件行集合を複数 REQ ファイルへ分離 | 分割 |
| 複数 REQ ファイルを 1 REQ ファイルへ統合 | 統合 |
| 要件行を別 REQ ファイルへ移動 | 項目移動 |

許可条件、適用前検証（識別子衝突・移動先不明・項目重複）、適用後検証（内容保全・参照整合）、部分失敗からの再開の操作手順は [references/restructure-operations.md](references/restructure-operations.md) 参照。

---

## テンプレート参照

要件定義テンプレートは以下のパスで参照可能:

@.opencode/skills/`agentdev-req-file-manager`/templates/doc_requirement.md

テンプレート構成:
- **frontmatter**: `id`, `title`, `created`, `updated`
- **必須セクション**: `目的`, `要件`（テーブル形式）, `適用範囲`（対象/対象外）
- **補助セクション（任意）**: `Design候補`（req-define が REQ 要件行候補から分離した Design 相当行と想定配置先 Design を記載。Definition 保存内部責務が REQ ファイル保存時に本セクションを除去し、内容は `draft-meta.spec-candidates` 経由で Design 保存内部責務が消費する。最終 REQ ファイルに本セクションは残さない）

---

## 検出事項と REQ の関係

要件レビューの検出事項は REQ ファイルへの保存操作ではなく、要件体系の再構成候補を一時的に保持する中間アーティファクトである。

- **保存先**: `.agentdev/drafts/requirements-review-finding-{topic-slug}.md`（REQファイルと同じ `docs/requirements/` には保存しない）
- **次工程**: 検出事項は req-define の明示入力ファイルとして渡され、正式な要件変更（CREATE/APPEND/UPDATE）に変換される
- **SPLIT 検出時**: Definition 保存内部責務が SPLIT を検出した場合、保存可能範囲を実行した後に検出事項を作成する

---

## STEP model 連携（workflow STEP 契約・STEP resume point と会話記憶非依存）

本スキルは Capability Skill として、case-open / case-close / case-ready / case-revise 等の Workflow Skill が所有する STEP から呼び出される（`<workflows/workflow-skill-model>` Design）。
本スキル自身は STEP を所有しない。

### 永続成果物と Input Resolution

本スキルが操作する REQ ファイル（`docs/requirements/REQ-{NNNN}.md`）は永続状態の最上位（SSoT 再構成）に位置する。
REQ-ID（`REQ-{NNNN}`）は identifier 保持として安定 ID として扱う。
優先順位の詳細は `<foundations/durable-state-and-recovery>` Design 参照。

呼出元 STEP は本スキルの操作結果（REQ ファイル更新、要件行 ID 採番結果）を STEP の result evidence として扱い、次 STEP の Input Resolution で SSoT 再構成または identifier 保持から再取得できる。
STEP reference 8 要素は `<foundations/durable-state-and-recovery>` Design 参照。

## See Also

- **agentdev-req-analysis**: 要件分析手法（要件の展開観点、必達要件記述ガイダンス、要件行の品質観点、壁打ちメソドロジー）
- **agentdev-decision-file-manager**: Decisionファイル管理（REQ ↔ Decision整合性チェック）
- **agentdev-decision-guidelines**: Decision作成の必要性判定基準

## 参考文献

SKILL.md 本文から遅延読み込みされる詳細資料である。
各ファイルの冒頭に本文への文脈宣言を備える。

| ファイル | 内容 |
|----------|------|
| [references/numbering-and-validation.md](references/numbering-and-validation.md) | REQ番号採番、要件行ID、REQ-ID 安定ID、ファイル配置、frontmatterバリデーション、分類ゲート、HOW 除去後の acceptance criteria 順位検証、移行・統合時の番号空間衝突チェック（前置） |
| [references/create-append-update-flow.md](references/create-append-update-flow.md) | CREATE/APPEND/UPDATE 操作モード、状況判定、APPEND/UPDATE判定フロー、廃止宣言 APPEND の precedent 利用、機械置換手順の3段階適用と参照検査観点（参照実在確認、変動値分離） |
| [references/matching-and-merge.md](references/matching-and-merge.md) | 既存REQ照合方法論、整合性チェック、関連情報管理、マージ競合対応パターン |
| [references/restructure-operations.md](references/restructure-operations.md) | 構造再編（分割・統合・項目移動）の許可条件、再編操作の種類と既存モード構成、要件行移動の識別子規則、適用前検証（識別子衝突・移動先不明・項目重複）、適用後検証（内容保全・参照整合・インデックス整合）、部分失敗からの再開 |
| [references/save-procedure.md](references/save-procedure.md) | 保存内部責務の詳細手順（分類ゲート検査、文書分類適合確認、REQファイル操作、Decision ファイル操作と related_reqs 初期保存、インデックス/ハブ更新、リモート同期と hash 検証、RU パス保存禁止） |
