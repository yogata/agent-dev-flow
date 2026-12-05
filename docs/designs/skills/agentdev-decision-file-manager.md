---
title: `agentdev-decision-file-manager` Design
status: accepted
created: 2026-06-21
updated: 2026-11-18
---
<!-- ADF-COVERS(implementation): REQ-001-023, REQ-001-024, REQ-001-056, REQ-001-057, REQ-001-058, REQ-001-059, REQ-001-060, REQ-004-044, REQ-004-045 -->
<!-- ADF-COVERS(implementation): REQ-059-001 -->

# `agentdev-decision-file-manager` Design

## 目的

Decision ファイルの作成、追記、更新を管理する知識ベースとして採番ルール、ファイル操作モード、判定基準、ステータス遷移、整合性チェックを提供する。

## 適用対象

- Definition 保存内部責務（Decision ファイル保存時、採番、CREATE 操作、`new:{topic-slug}` 形式から確定番号への置換）
- case-open（Issue 作成時の Decision 参照）
- case-run（実行時の Decision 参照）

## 提供する判断、操作

- Decision 番号採番（最大番号 +1、欠番再利用禁止）
- CREATE / APPEND / UPDATE 操作モード選択
- Decision を作成するか、REQ、Design、guide の更新として扱うかの判定基準（作成可否条件、Decision を作成できない 10 条件、False Negative 防止基準。本 Design「Decision の文書種別境界と作成可否条件」参照）
- accepted Decision の更新規則（非意味修正、無効条項の整理、後継 Decision を必要とする意味変更の区分。本 Design「accepted Decision の更新規則」参照）
- ステータス遷移ルール（proposed → accepted → deprecated / superseded）
- 整合性チェック（frontmatter、ID、日付フォーマット、ステータス遷移）
- 現行 Decision（`docs/decisions/DEC-{NNN}.md`）と廃止 Decision（物理削除、または各 retired/ ディレクトリへの移動）の区別

## 参照する references

- `templates/doc_decision.md`（Decision テンプレート）
- `references/creation-restrictions-and-false-negative.md`（Decision を作成できない 10 条件、False Negative 防止基準）
- `references/accepted-decision-update-rules.md`（accepted Decision の更新規則）

## 現在の動作

- DEC-{NNN} 形式で3桁ゼロ埋め採番
- 初期ステータスは `proposed`（Definition 保存内部責務で作成時）
- 単なる廃止、削除、移行は新規 Decision ではなく `retire` / `supersede` で処理
- accepted 後は非セマンティックな軽微修正と明示承認後の無効条項整理のみ許可
- 確定番号は Definition 保存内部責務が本スキルの採番ルールで確定し、draft 内の全 Decision 参照（`new:{topic-slug}` 形式）を置換

## 対象外

- 要件分析手法（`agentdev-workflow-req-define` 担当）

## 検証観点

- frontmatter 必須フィールドの充足
- ID とファイル名の一致
- 日付フォーマットの正当性
- ステータス遷移が許容遷移に従っているか
- Decision 本文が意思決定文書として成立しているか（決定内容の明示、文脈、根拠、代替案と却下理由、影響、判断主体の明確さ）。要件（満たすべき成果）と現在の実装構成の詳細は REQ/Design への移送候補として提示する（文書種別責務の原本は document-type-responsibilities Design）
- Decision 候補が作成可否条件（作成不可条件を含む）に該当しないか
- Decision 候補が作成できない 10 条件に該当しないか
- 既存 Decision との重複がないか
- false negative を防止できているか

## Decision の文書種別境界と作成可否条件

Decision を作成するか、REQ、Design、guide の更新として扱うかを判定する境界を本 Design が所有する（REQ-001-023、REQ-001-024）。Decision の作成要否を判定する工程（req-define の Decision 判断〔既存 Decision 重複確認、Decision 禁止ゲート、作業手段 Decision 拒否ゲート〕、learning pipeline の禁止条件フィルタリングゲート）は本節を適用する。適用順序は「作成可否条件」、「Decision を作成できない 10 条件」、「False Negative 防止基準」の順である。

### 作成可否条件（主題適格の最終境界）

- 新規 Decision は、旧判断を置き換える新しい「あるべき状態」の意思決定が存在する場合のみ作成する
- Decision は将来の構造、責務境界、運用原則などの「あるべき状態」を意思決定として記述する
- 削除、廃止、移行、統合、再構築、完全削除そのものを主題にした Decision は作成しない
- 過去判断を現行基盤から外すだけの場合は、新規 Decision ではなく `retire` / `supersede` で処理する
- Decision 作成前に既存 accepted Decision との内容重複を確認し、重複時は新規 Decision 作成ではなく既存 Decision の UPDATE を優先する（REQ-001-051）

### Decision を作成できない 10 条件

次に該当する変更は、アーキテクチャ上の重要性などの評価基準に該当しそうであっても Decision として扱わず、REQ、Design、guide の更新として扱う。

1. 仕様変更のみ（技術的決定を含まない仕様の変更、追加、整理）
2. command 動作仕様（コマンドの入力、出力、振る舞いの定義）
3. workflow 定義（ワークフローの状態遷移、フェーズ定義、パイプライン定義）
4. 命名規約、ディレクトリ規約
5. artifact contract 変更（REQ、Decision、Design 等の文書形式、frontmatter 規約の変更）
6. 運用ルール（運用手順、レビュープロセスの変更）
7. template 変更（テンプレート形式、セクション構成の変更）
8. 入出力形式（コマンドの入出力形式の変更）
9. 非技術的合意（技術的決定を伴わない合意事項、方針の記録）
10. 既存文書種別への適合（内容が既存の REQ、Design、guide の適用範囲に収まる場合）

### False Negative 防止基準

Decision 要否判定で次の兆候が検出された場合は、10 条件に該当しそうであっても技術判断の有無を再度確認する。

| 兆候 | 確認内容 |
|---|---|
| 文書種別が境界上 | REQ、Design と Decision の境界付近にある場合、技術判断を含むか再確認する |
| 既存 Decision の内容が Design 相当 | 既存 Decision に振る舞い、schema 記述が含まれる場合、Design への移管を検討する |
| 新規 Decision の必要性が微妙 | 10 条件に該当するが、将来の設計、運用、文書システムを制約する決定を含む場合は例外として Decision を認める |

false negative（Decision が必要なのに見逃すこと）を防止する。false positive（不要な Decision の作成）は後で整理できるため、微妙な場合は Decision 側に寄せる。ただし作成可否条件の作成不可条件（作業手段を主題とするもの等）に該当する場合は寄せの対象外とし、`retire` / `supersede` または REQ、Design、guide で処理する。

## accepted Decision 直接編集チェックリスト

accepted Decision へ直接編集を実施する場合、次のチェックリストを全て満たすことを確認する（REQ-001、本 Design「accepted Decision の更新規則」準拠）。

### 事前確認

- [ ] 対象 Decision の status が `accepted` である
- [ ] 当該編集が非意味修正6件のいずれか、または上位の契約と矛盾した無効条項の整理に該当する
- [ ] 無効条項の整理を除き、当該編集が意味変更6件のいずれにも該当しない
- [ ] 無効条項の整理の場合、単一 Decision 内の整理であり、複数 Decision にまたがる部分置換の整理でない
- [ ] 明示承認記録が存在する

### 事後確認

- [ ] 決定内容、適用範囲、必須条件、制約、正規所有者、採用方式、観測可能結果が変更されていない（無効条項の整理の場合は、整理対象条項を除く残存決定について変更されていない）
- [ ] 意味変更を表記修正として扱っていない
- [ ] accepted Decision の過去版を無言で書き換えていない
- [ ] Report（Release Report 等）へ規範要件または必達条件を移していない

### 非意味修正6件の確認

編集内容が次のいずれかに該当することを確認する。

1. 誤字または文字化けの修正
2. 壊れたリンクまたは誤ったファイルパスの修正
3. タイトルと本文の不一致修正
4. 意味を変えない表記統一
5. 決定内容でも制約でもない移行時ラベルの除去
6. 履歴注記、関連リンク、日付などの補助情報修正

## accepted Decision の更新規則

accepted Decision を意味的に不変とし、明示承認後の非意味修正と無効条項整理、後継 Decision を必要とする意味変更を分離する（REQ-001）。
Decision file manager、document-model の accepted Decision 更新規則を本契約へ統一する。

### 直接更新可能な非意味修正（6件）

明示承認後に直接更新できる非意味修正は次の6件とする。
各変更は非意味修正分類へ一意に割り当てる。

1. 誤字または文字化けの修正
2. 壊れたリンクまたは誤ったファイルパスの修正
3. タイトルと本文の不一致修正
4. 意味を変えない表記統一
5. 決定内容でも制約でもない移行時ラベルの除去
6. 履歴注記、関連リンク、日付などの補助情報修正

### 上位の契約と矛盾した無効条項の整理

上位の契約と矛盾して無効となった条項の整理は、明示承認後に単一 Decision 内の直接改訂として実施できる。
無効条項の除去または現行規範に一致させる書き換えに限定し、整理対象外の決定の意味は変更しない。
複数 Decision にまたがる部分置換の整理は直接改訂とせず、統合整理（後継 Decision による置換と旧 Decision の廃止）で処理する。

### 後継 Decision を必要とする意味変更（6件）

後継 Decision を作成せずに直接編集できない意味変更は次の6件とする。
各変更は意味変更分類へ一意に割り当てる。

1. 決定内容の追加または削除
2. 適用範囲の変更
3. 必須条件または制約の変更
4. 正規所有者の変更
5. 採用方式の変更
6. 外部から観測可能な結果の変更

### 直接更新の実行条件

- 直接更新前に明示承認記録が存在すること
- 非意味修正と無効条項整理は Decision file manager のチェックリスト（本 Design「accepted Decision 直接編集チェックリスト」）で確認する
- 意味変更を表記修正として扱わない
- Report へ規範要件または必達条件を移さない
- accepted Decision の過去版を無言で書き換えない

### DEC-001 の移行時識別子の扱い

- DEC-001 の WS-9 は非意味ラベルとして除去できる（決定内容を変更しない）
- 案B は決定内容を具体文で維持し、案番号だけを除去できる
- 10シナリオを抽象条件へ変更する場合は後継 Decision を作成する（直接編集しない）
- 10シナリオの定義は Design、実行結果は Release Report が所有する
- Release Report に規範表現が存在しない

## related_reqs フィールド管理

- CREATE 時: Definition 保存内部責務が要件doc（draft-data）の Decision 対象操作から関連 REQ の初期値を
  決定的に取得する規約に基づき保存する（取得元の draft-data 内構造は patterns.md
  （ACT-DESIGN-001）で確定する。draft-data スキーマの拡張要否は REQ-008・DEC-003 の管轄との
  整合で Design 保存内部責務の実行時に確定する）
- UPDATE 時: 関連 REQ の変更（要件再構成、Decision の置換・再確認）をフィールド更新として
  扱う。status 遷移とは独立に更新できる
- 検証: REQ 識別子形式（REQ-{NNNN}）、空宣言と未宣言の区別、実在 REQ の指先確認
- 承認記録: accepted 遷移時の「## 承認記録」セクション形式（日付・遷移・理由）の追記を
  UPDATE 操作の標準手順に含める（形式の正規所有は patterns.md Design）

## See Also

- [agentdev-req-file-manager.md](agentdev-req-file-manager.md)
- REQ-001（Decision ライフサイクル標準化）


## v4 責務分類

ADF v4 の責務分類（正典: DEC-048、foundations/responsibility-boundaries Design「v4 責務分類語彙の後継」節）における本 Design の 3 区分（意味判断担当〔閉じた意味評価・開いた推論を所有〕/ 決定的処理委譲先 / 知識提供）。語彙の原本は foundations/responsibility-boundaries Design「v4 責務分類語彙の後継」節であり、本節はその確定値を記録する。

- **意味判断担当**: Decision 要否判定（作成可否条件・作成できない 10 条件・False Negative 防止基準による境界判定）
- **決定的処理委譲先**: ID 採番 → scripts/src/alloc-decision-number.ts
- **知識提供**: CREATE/APPEND/UPDATE 判断手順、accepted Decision の更新規則
