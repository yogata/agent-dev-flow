---
title: agentdev-artifact-validation Design
status: accepted
created: 2026-07-22
updated: "2026-11-18"
---
<!-- ADF-COVERS(implementation): REQ-001-042 -->
<!-- ADF-COVERS(design): REQ-107-009 -->

# agentdev-artifact-validation Design

複数文書種別で共有する決定的検証 script、共有ライブラリ、公開検証契約、JSON 結果契約を担う検証 skill の仕様を定める。

> **リポジトリ内部設計文書**: 本 Design は agent-dev-flow リポジトリのリポジトリ内部設計文書である。
> 実行時配布対象ではなく、実行時コマンドは本ファイルに依存しない（REQ-001）。

## 目的

REQ/Decision/Design 操作で共有される決定的検証 script（frontmatter 整合性、エントリ存在確認、変更範囲検証）と共有ライブラリの正規所有者を一つに定め、兄弟 skill、command からの内部 script 直接参照を禁止し、公開検証契約への委譲を促す。
REQ、Decision、Design 固有の内容判断を行わず、決定的検証のみを所有する検証 skill の責務、対象外、境界を定義する。

## 適用対象

**USE FOR**:

- 文書種別横断の決定的検証 script の所有と運用
- 公開検証契約の提供（操作名、入力、JSON 結果契約、エラー契約）
- 共有 lib と対応 test の所有
- 利用側 skill、command への公開検証契約経由の委譲

**DO NOT USE FOR**:

- REQ、Decision、Design 固有の内容判断（各操作 skill の責務）
- 文書の作成、更新、削除（各操作 skill の責務）
- ユーザー承認、commit、push（上流工程の責務）
- REQ 番号、Decision 番号、要件行 ID の採番（`agentdev-req-file-manager`、`agentdev-decision-file-manager` の責務）
- target_area の検索（`agentdev-design-file-manager` の責務）

## 提供する判断、操作

- `check-frontmatter-consistency.ts`（frontmatter id ↔ ファイル名整合性確認、REQ/Decision 横断）の所有
- `check-entry-existence.ts`（README エントリ存在確認）の所有
- `check-change-impact.ts`（変更範囲検証、許可パスリストとの照合）の所有
- 上記 script が利用する共有 lib の所有
- 対応 test（`tests/*.test.ts`）の所有
- 利用側 skill、command へ内部パスを公開しない検証操作契約
- 入力、JSON 結果、エラー、副作用なしの共通契約
- 第4共通検証（書込み時引用識別子実在検証）の所有: 正規成果物（REQ、Design、Decision）の初回作成・増分更新の書込み時に、文書本文・表中に引用する要件行ID（桁数を固定しない許容書式。traceability checker 契約と同じ形式）が docs/requirements の要件行テーブルに実在することを検査する。検査は IR-067 の突合規則を書込み時に適用した版とし、検出対象の形式幅は script 契約がプロジェクトの採番に従って解決する（IR-067 の旧4桁帯除外は producer コーパス固有の免除であり、書込み時版の既定としない）。免除規則（code span、テンプレート、AUTOGEN、プレースホルダー形式等）の書込み時版を併せて定義する
- 書込み時検証は同じ変更で作成される参照先を含む適用後状態で評価し、参照先の保存順序だけを理由に不合格としない
- 書込み時検証の呼出しは保存経路（agentdev-req-file-manager、agentdev-design-file-manager、agentdev-workflow-phase-artifacts-update 経由の保存）側の保存手順に組み込まれ、検証の実行結果は保存操作の報告に含まれる

## 参照する references

- artifact-contracts.md references/script-ownership-and-delegation.md「Script 所有権と委譲契約」
- artifact-responsibilities.md「操作 skill 正規所有者台帳」
- lifecycle-state-machine.md（保存内部責務からの共通検証 script 呼出契約）

## 現在の動作

- 所有 script（`check-frontmatter-consistency.ts`、`check-entry-existence.ts`、`check-change-impact.ts`、`check-req-row-existence.ts`）は `src/common/skills/agentdev-artifact-validation/scripts/` 配下に配置する
- script は決定的（純粋関数）、テスト可能（`tests/*.test.ts`）とする
- I/O は argv/stdin で入力を受け取り、stdout で JSON 結果を返す
- 利用側の保存内部責務および skill（`agentdev-req-file-manager`、`agentdev-decision-file-manager`、`agentdev-design-file-manager` 等）は内部 script パスを直接参照せず、本 skill の公開検証契約へ委譲する
- 同一 script または共有 lib を複数 skill へ複製しない
- 共有 lib（fs-helpers、result、および case 系 workflow script が共有するゲート機械処理 lib）の正規所有を本 skill が担う。兄弟 skill の scripts は、本 skill が公開する supported lib interface（本 skill が定義する参照経路）経由で共有 lib を利用する
- 共有 lib の受理集合（ファイル名形式・番号桁などの解析対象範囲）を変更する場合は、影響する全利用側の変更前後比較と、受理集合が変化する利用側が存在する場合の利用者再合意を前提とする。共有 lib に明示的な書込みなど検証操作の副作用を含めない

## 境界

REQ 固有 script は `agentdev-req-file-manager`、Decision 固有 script は `agentdev-decision-file-manager`、Design 固有 script は `agentdev-design-file-manager` が所有する。
利用側は本 skill の内部 script を直接参照せず、公開検証契約への委譲を基本とし、共有 lib に限り本 skill が公開する supported lib interface（本 skill が定義する参照経路）経由の利用を認める。supported lib interface は公開検証契約（操作名、入力、JSON 結果、エラー契約）とは別の内部共用契約であり、検証操作の境界と副作用なしの共通契約を緩めない。
共有 lib が受理する解析対象の範囲（ファイル名形式、番号桁等の受理集合）の変更は、影響する全利用側の変更前後比較と、受理集合が変化する利用側が存在する場合の利用者再合意を前提とする。
同一 script または共有 lib を複製しない。

## 対象外

- REQ、Decision、Design 固有の内容判断（各操作 skill の責務）
- 文書の作成、更新、削除（各操作 skill の責務）
- 保存、ユーザー承認、commit、push（command の責務）
- REQ 番号、Decision 番号、要件行 ID の採番（REQ/Decision 操作 skill の責務）
- target_area の検索（Design 操作 skill の責務）

## 検証観点

- 公開検証契約の安定性（操作名、入力、JSON 結果契約、エラー契約が変更されないこと）
- script の決定性（同じ入力に対して同じ結果を返すこと）
- 共有 lib のテスト可能性（`tests/*.test.ts` が通過すること）
- 利用側 command、skill に内部 script パス参照がないこと
- 同一 script の複製がないこと

## See Also

- [agentdev-req-file-manager.md](agentdev-req-file-manager.md)（REQ 操作 skill、REQ 固有 script 所有）
- [agentdev-decision-file-manager.md](agentdev-decision-file-manager.md)（Decision 操作 skill、Decision 固有 script 所有）
- [agentdev-design-file-manager.md](agentdev-design-file-manager.md)（Design 操作 skill、Design 固有 script 所有）
- REQ-002-040（決定的処理の正規配置基準）、REQ-002-016（script は該当 skill の scripts/ 配下へ配置し所有 skill の公開操作契約経由で呼び出す）
- REQ-002-035（決定的処理の script 委譲）


## v4 責務分類

ADF v4 の責務分類（正典: DEC-048、foundations/responsibility-boundaries Design「v4 責務分類語彙の後継」節）における本 Design の 3 区分（意味判断担当〔閉じた意味評価・開いた推論を所有〕/ 決定的処理委譲先 / 知識提供）。語彙の原本は foundations/responsibility-boundaries Design「v4 責務分類語彙の後継」節であり、本節はその確定値を記録する。

- **意味判断担当**: 0 件
- **決定的処理委譲先**: validation → scripts/src/check-change-impact.ts・check-entry-existence.ts・check-frontmatter-consistency.ts・check-req-row-existence.ts（第4共通検証: 書込み時引用識別子実在検証）
- **知識提供**: 公開検証契約（I/O・JSON 結果）
