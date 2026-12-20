# Scripts（決定的処理）

## Scripts（決定的処理）


`scripts/` 配下の決定的スクリプトが、本スキルが規定する Design 固有処理を機械的に実行する（決定的処理の Script 委譲原則: design-principles Design 第5節、artifact-contracts Design「Script 所有権と委譲契約」）。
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

### 実行方法と保存責務からの呼び出し

実行コマンド（bun 直接実行・stdin JSON 入力・テスト実行）、Design 保存内部責務からの呼び出し契約、書込み時引用識別子実在検証（`check-req-row-existence`）の適用規律は [design-script-contract.md](design-script-contract.md) 参照。

---
