# REQ ファイル管理 scripts（決定的処理）

REQファイル管理の決定的処理 scripts の I/O 契約、スクリプト一覧、実行方法、保存内部責務からの呼び出しである。親文書は SKILL.md である。

## Scripts（決定的処理）

`scripts/` 配下の決定的スクリプトが、本スキルが規定する REQ/Decision 採番、要件行 ID 採番を機械的に実行する（決定的処理の Script 委譲原則: design-principles Design 第5節、artifact-contracts Design「Script 所有権と委譲契約」）。
LLM 推論で実行していた決定的処理をスクリプトへ委譲することで、番号の重複、欠番埋めを確実に防止する。

配置先: `.agents/skills/agentdev-req-file-manager/scripts/`（REQ/Decision 固有採番）。
実装は TypeScript、決定的（純粋関数）、テスト付き（`tests/*.test.ts`）である。

> **他 skill が所有する script**:
> - `search-target-area.ts`（Design ファイル内 target_area 見出し検索）は `agentdev-design-file-manager` が所有する。
> Design 固有処理は同 skill の公開操作契約経由で呼び出す。
> - 文書種別横断の検証 script（`check-frontmatter-consistency`、`check-entry-existence`、`check-change-impact`）と共有 lib は `agentdev-artifact-validation` が所有する（artifact-contracts Design「Script 所有権と委譲契約」による共通検証の所有集約）。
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
> `search-target-area.ts`（Design 固有）は `agentdev-design-file-manager` が所有する。
> target_area 見出し検索は同 skill の公開操作契約経由で呼び出す。
> `alloc-decision-number.ts`（Decision 固有）は `agentdev-decision-file-manager` が所有する。
> Decision 番号採番は同 skill の公開操作契約経由で呼び出す。

> frontmatter id↔ファイル名整合性（`check-frontmatter-consistency`）、エントリ存在確認（`check-entry-existence`）、変更範囲検証（`check-change-impact`）は `agentdev-artifact-validation` の所有であり、同 skill の公開検証契約へ委譲する（artifact-contracts Design「Script 所有権と委譲契約」の委譲規則）。
> 詳細は同 SKILL.md 参照。

### 実行方法

```bash
# bun 経由で直接実行（REQ: LLM は bash 経由で呼び出し）
bun .agents/skills/agentdev-req-file-manager/scripts/src/alloc-req-number.ts docs/requirements

# テスト実行（npm test または bun test）
cd .agents/skills/agentdev-req-file-manager/scripts && npm test
```

### 保存内部責務からの呼び出し

Definition 保存内部責務と Design 保存内部責務は、REQ番号、Decision番号、要件行IDの採番を `agentdev-req-file-manager` の決定的スクリプトとして bash 経由で呼び出し、JSON 結果を parse して意味判断（NG 時の対応等）を行う（REQ）。
target_area 見出し検索は、Design 固有処理として `agentdev-design-file-manager` 配下のスクリプトで実行する。
frontmatter 整合性確認、エントリ存在確認、変更範囲検証は、`agentdev-artifact-validation` の公開検証契約経由で呼び出す（artifact-contracts Design「Script 所有権と委譲契約」の委譲規則）。
詳細は保存内部責務の実行手順を参照。

---
