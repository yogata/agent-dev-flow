# `agentdev-req-file-manager` scripts

REQ 固有の採番・検索処理のみを扱う決定的処理スクリプト群（REQ/160、「Script 所有権と委譲契約」、design-principles.md 第5節）。
`search-target-area.ts` は `agentdev-design-file-manager` へ移管済み。
`alloc-decision-number.ts`（旧 `alloc-adr-number.ts`）は `agentdev-decision-file-manager` へ移管済み（Script 所有権と委譲契約に基づく移管）。
文書種別横断の検証 script（`check-frontmatter-consistency`、`check-entry-existence`、`check-change-impact`）と共有 lib は `agentdev-artifact-validation` へ移管済み（「Script 所有権と委譲契約」による共通検証の所有集約）。

## 構成

```
scripts/
├── package.json
├── tsconfig.json
├── lib/
│   ├── result.ts                    # 結果型と stdout/stderr ヘルパー
│   ├── frontmatter.ts               # frontmatter parse、ID 形式抽出（純粋関数）
│   ├── fs-helpers.ts                # ファイル名/番号/ゼロ埋めヘルパー
│   └── issued-ids.ts                # 既発行番号収集（現行+Git履歴）と採番停止判定
├── src/
│   ├── alloc-req-number.ts          # REQ番号採番（現行+Git履歴の最大+1、欠番埋め禁止、履歴不足で停止）
│   └── alloc-composite-id.ts        # 要件行ID採番（親の現行表記を前置、行は現行+Git履歴の最大+1）
└── tests/
    └── *.test.ts                    # 各スクリプトの core 純粋関数テスト
```

## I/O 契約（REQ）

- 入力: argv（ファイル/ディレクトリパス）または stdin（JSON）
- 出力: stdout に JSON
- エラー: 非ゼロ終了コード + stderr にエラーメッセージ
- 副作用: なし（純粋関数、ファイル I/O は入力読み込みのみ）

## 実行方法

```bash
# 依存関係インストール（初回のみ）
bun install

# テスト実行
bun test         # または npm test

# 型チェック
bun run tsc --noEmit   # または npm run typecheck

# 個別スクリプト実行
bun src/alloc-req-number.ts ../../../docs/requirements
```

各スクリプトの詳細な I/O は親 SKILL.md の「Scripts（決定的処理）」セクション参照。
