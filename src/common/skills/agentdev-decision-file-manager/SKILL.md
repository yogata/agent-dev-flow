---
name: agentdev-decision-file-manager
description: Manages Decision numbering and decision record file operations (CREATE/APPEND/UPDATE). USE FOR: creating Decision files, appending sections, updating existing Decisions. DO NOT USE FOR: evaluating whether a Decision is needed, analyzing requirement quality, general document management.
---

# Decisionファイル管理

**意思決定記録（Decision）** ファイルの管理に関する**知識ベース**である。

- **このスキル（知識）**: Decision番号採番ルール、ファイル操作モード、判定基準、ステータス遷移、整合性チェック
- **適用先**: Definition 保存内部責務（Decisionファイル保存時）、`case-open`（Issue作成時のDecision参照）、`case-run`（実行時のDecision参照）

**注意**: このスキルはDecisionの**管理、運用**（採番、ステータス遷移、整合性チェック）と、Decision の文書種別境界判定基準（作成可否条件、作成できない 10 条件、False Negative 防止基準）を担当する。

---

## Decision要否判定の責務境界

本スキルはDecisionファイルの操作（作成、追記、更新）に加え、Decisionを作成するか、REQ、Design、guide の更新として扱うかを判定する境界判定基準を所有する。
Decision要否を判定する工程（req-define の Decision判断〔既存Decision重複確認、Decision禁止ゲート、作業手段Decision拒否ゲート〕、learning pipeline の禁止条件フィルタリングゲート等）は本節の作成可否条件を起点に判定基準を適用する。

### 作成可否条件（主題適格の最終境界）

本条件は「作成できない 10 条件」「False Negative 防止基準」（[references/creation-restrictions-and-false-negative.md](references/creation-restrictions-and-false-negative.md)）より優先して適用される主題妥当性の最終境界である。適用順序は「作成可否条件」→「作成できない 10 条件」→「False Negative 防止基準」の順である。

**作成可条件**:

- 新規Decisionは、旧判断を置き換える新しい「あるべき状態」の意思決定が存在する場合のみ作成する
- Decisionは将来の構造、責務境界、運用原則などの「あるべき状態」を意思決定として記述する

**作成不可条件**:

- 削除、廃止、移行、統合、再構築、完全削除そのものを主題にしたDecisionは作成しない
- 過去判断を現行基盤から外すだけの場合は、新規Decisionではなくretire/supersedeで処理する

**既存Decision重複確認**:

- Decision作成前に既存accepted Decisionとの内容重複を確認し、重複時は新規Decision作成ではなく既存DecisionのUPDATEを優先する

## 入力

- 操作対象 Decision の有無、操作種別（CREATE/APPEND/UPDATE）、Decision本文、README.md

## 出力

- 作成/更新された `docs/decisions/<DEC-NNN>.md`、更新された `docs/decisions/INDEX.md`

## 副作用

- `docs/decisions/` 配下の Decision ファイルと README.md を更新する
- REQ ファイル、Design ファイルは更新しない（各 file-manager の責務）

## 常に守る不変条件（採番と配置）

| 項目 | 規約 |
|---|---|
| フォーマット | `DEC-NNN`（3桁ゼロ埋め。表示は最小幅であり桁数上限の受理検査ではない） |
| 採番方法 | `docs/decisions/` 配下の現行ファイル群と Git 履歴（削除・改名済みを含む）から既発行番号を確認し、最大番号+1。Git 履歴が不足する場合（shallow clone 等）は採番せず停止する |
| 空き番号 | 再利用禁止（欠番があっても欠番を埋めない。削除・改名済み番号は履歴で確認し再発行しない） |

- **欠番が存在しても、新規Decisionで欠番を埋めない。常に採番対象集合（現行実定義と Git 履歴の和集合）の最大番号+1で採番する**
- Definition 保存内部責務が Decision ファイルを保存する際、本採番ルールに従うことを必須とする。req-define 側で番号推測を行わず、Definition 保存内部責務と本スキルの連携で確定する
- 新規作成時の初期ステータスは `proposed`（`未指定 → accepted` は禁止）

### 基準番号帯例外

Decision体系の全面改定時は、`DEC-NNN` 以降の番号帯を基準番号帯として一括採番できる（最大番号+1の通常採番を上書きし、基準番号帯の最小番号から連番）。
詳細は [numbering-basis-band-exception.md](references/numbering-basis-band-exception.md) を参照。

## ファイル操作モード

| モード | 条件 | 操作 | frontmatter |
|---|---|---|---|
| CREATE | 該当するDecisionファイルが存在しない | テンプレート適用で新規作成、`docs/decisions/INDEX.md` インデックスへ追加 | 初期 `proposed`、採番は最大番号+1 |
| APPEND | 既存Decisionに新規セクションを追加（補足説明、参照、学び） | 既存Decisionへセクション追記 | `updated` を現在日時に更新 |
| UPDATE | 既存Decisionの特定セクションを修正（ステータス変更、内容修正） | 該当セクション更新 | `updated` を現在日時に更新 |

- accepted後のUPDATEは非セマンティックな軽微な誤字修正のみ。意味的変更は新規Decision作成による置き換えが必須
- accepted 遷移時は「## 承認記録」セクションを本文末尾へ追記する。形式（日付・遷移・承認根拠）の
  正規所有は patterns.md Design「承認記録セクション形式」。本追記は UPDATE 操作の標準手順に含める

## 構造再編（分割・統合・項目移動）

利用者が対象と実施を明示した範囲で、Decision の分割・統合・項目移動（セクション再配置、`related_reqs` の再整理）を CREATE/APPEND/UPDATE と同じ成果物管理経路で実行する（専用の再編モードは設けない。既存の採番・ステータス遷移・README 更新の規則を適用し、不足する操作のみを追加する）。許可条件、分割・統合（新規 Decision 作成と旧 Decision の `accepted → superseded` 遷移）、項目移動、適用前検証（識別子衝突・移動先不明・項目重複）、適用後検証（機械的突合と内容上の同等性）、再開の詳細は [references/structure-rework.md](references/structure-rework.md) を参照する。

## related_reqs フィールド管理

詳細は [related-reqs-management.md](references/related-reqs-management.md) を参照。

## ファイル配置規約

**README.md は分類ビューであり、Decision本文の唯一の情報源（SSoT）ではない**。
詳細は [file-layout-and-frontmatter.md](references/file-layout-and-frontmatter.md) を参照。

## ステータス遷移（許容/禁止）

許容: `proposed → accepted`、`accepted → deprecated`、`accepted → superseded`（`superseded_by` 追加）、`proposed → deprecated`

禁止: `accepted → proposed`、`deprecated → *`、`superseded → *`、`未指定 → accepted`

`accepted` status の Decision のみ現行根拠として使用する。
`proposed`/`deprecated`/`superseded` を現行要件判断の根拠として引用しない。

過去の判断を現行基盤から外すだけの場合（削除、廃止、移行、統合、再構築、完全削除）は、新規Decisionを作成せず対象Decisionのstatus遷移（retire/supersede）で処理する。
新規Decisionは「あるべき状態」の意思決定が存在する場合のみ作成する。

## 主要な判断順序

1. Decision作成可否の判定（作成可否条件、作成できない 10 条件、False Negative 防止基準の適用。詳細は「Decision要否判定の責務境界」と reference選択表）を先行させる
2. 操作対象 Decision ファイルの有無で CREATE / 既存操作を判定
3. 既存操作は「セクション追加（APPEND）」か「内容修正・ステータス変更（UPDATE）」かを判定
4. 採番（CREATE のみ、最大番号+1、欠番埋め禁止）
5. frontmatter バリデーション、status 遷移妥当性、`superseded_by` 存在確認
6. README.md の分類ビューを Decision 変更と同一変更で更新、整合性検証

## reference選択表

通常経路で全 reference を無条件読込しない。
必要な条件に応じて読む reference を選択する。

| 条件 | 読む reference |
|---|---|
| frontmatter 必須フィールド検証、ID/ファイル名一致確認、日付フォーマット検証、ステータス値バリデーション、ステータス遷移ルール詳細、ステータス遷移の意図、retire/supersede 基準が必要な場合 | [references/validation-and-consistency.md](references/validation-and-consistency.md) |
| 整合性チェック（README ↔ Decision、Decision ↔ Decision、REQ ↔ Decision、Issue ↔ Decision）が必要な場合 | [references/validation-and-consistency.md](references/validation-and-consistency.md) |
| README 分類ビューの運用、ステータス変更時の README 整合性検証（検証対象ビュー、検証手順、共起必須項目）が必要な場合 | [references/readme-views-and-checklist.md](references/readme-views-and-checklist.md) |
| APPEND/UPDATE 判定フロー、APPEND条件、UPDATE条件、accepted Decision 直接編集チェックリスト（事前/事後確認、非意味修正6件、上位の契約と矛盾した無効条項の整理、直接編集と操作の判定）が必要な場合 | [references/validation-and-consistency.md](references/validation-and-consistency.md) |
| 作成できない 10 条件と False Negative 防止基準の適用が必要な場合 | [references/creation-restrictions-and-false-negative.md](references/creation-restrictions-and-false-negative.md) |
| accepted Decision の更新規則（非意味修正6件、上位の契約と矛盾した無効条項の整理、意味変更6件、直接更新の実行条件、憲章 Decision の移行時識別子の扱い）が必要な場合 | [references/accepted-decision-update-rules.md](references/accepted-decision-update-rules.md) |

## 所有 template の入口

Decisionテンプレート: @.opencode/skills/`agentdev-decision-file-manager`/templates/doc_decision.md

**テンプレートの構成**:
- Context（背景、文脈）
- Decision（決定内容）
- Consequences（影響、結果）
- Status（ステータス）
- Related Decisions（関連Decision）

## Scripts（決定的処理）

詳細は [scripts-alloc-decision-number.md](references/scripts-alloc-decision-number.md) を参照。

## 局所読取と checkpoint 引き継ぎ

大型の設計・決定文書と一時証跡は見出し・行番号で検索し、範囲指定で必要な箇所だけを参照する。長大な工程の境界では `.agentdev/tmp/<case>/checkpoint.md` に引き継ぎ情報を 2〜3 KB 以内で保存する。正規状態を権威とし、checkpoint を第二の原本にしない。完了済み作業を重複させず未完了部分から再開する。

## See Also

- **agentdev-req-analysis**: 要件分析におけるDecision閾値判定ブリッジ
- **agentdev-req-file-manager**: REQファイル管理（Decision ↔ REQ整合性チェック）
