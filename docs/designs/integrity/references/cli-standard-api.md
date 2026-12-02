---
title: 再帰ファイル探索と CLI 引数解析の標準API移行
status: accepted
created: "2026-12-03"
updated: "2026-12-03"
---

# 再帰ファイル探索と CLI 引数解析の標準API移行

> 本ファイルは ../checker-execution-contracts.md（checker 実行契約と検出基盤規則）から分離した単一トピックの詳細である。契約の位置づけと適用範囲は親 Design を正とする。

## 再帰ファイル探索と CLI 引数解析の標準API移行

checker 群の再帰ファイル探索と CLI 引数解析の標準 API への移行契約を次のとおり定める。

- 再帰的にディレクトリを列挙する独自実装（listFilesRecursive、listMarkdownRecursive、walkMarkdown 等の再帰関数）は `node:fs` の `glob` / `globSync` へ移行する。移行対象の抽出は影響範囲走査（`src/common/skills/agentdev-*/scripts/**`、`.opencode/skills/repo-agentdev-integrity/scripts/**` の再帰列挙実装）で確定する
- 単一ディレクトリ直下だけを列挙する単純な `readdirSync`、`Dirent` / `stat` による属性判定は移行対象外とする。標準化だけを理由に glob へ変更しない
- `.agentdev`、`.opencode` 等の隠しディレクトリを明示的な探索対象から除外しない。既存のパス正規化、列挙結果の決定性、存在しないディレクトリの扱い、symlink/junction の探索範囲を維持する
- 列挙順は glob の暗黙順序に依存せず、決定性が必要な処理では正規化後のパスを sort して後段へ渡す
- CLI 引数構文解析（オプション値、真偽値オプション、短縮オプション、位置引数、サブコマンド、未知オプション）は `node:util.parseArgs` を使用する。`cli_utils.ts`（整合性検査共通 CLI 契約）を初期移行対象とする
- オプション間依存（例: `--profile release` 時の検査対象指定必須）、許容値、必須性等の ADF 固有意味検証は ADF 側の明示的な検証として後段に残す
- 引数エラー時の終了コード、stdout、stderr は既存契約から変更しない。共通 CLI 契約（`--help`、`--json`、`--dry-run`、exit code 0/1/2、stdout 機械可読出力）は維持する
- 移行前に各処理の現在の受理・拒否挙動（正常入力、空入力、値欠落、未知オプション、短縮オプション、位置引数、サブコマンド、重複オプション、`--`、`--option=value`、再帰列挙の対象ファイル集合・リンク追跡・隠しディレクトリ・欠落ディレクトリ挙動）をテストデータとして固定する
- 標準 API が受理できる形式を、その事実だけで新規の公開 CLI 仕様として追加しない。既存仕様で保証していない形式の公開仕様化を行わない
- 対応する ADF 実行環境で `node:fs` glob または `node:util.parseArgs` が利用不能な場合は代替 API へ無断変更せず blocked として再判断する

checker 実行契約の補完（RU-0003 + RU-0009 data yaml 追随を同一ファイルへ集約）:

- CLI 引数解析は bun parseargs 標準APIへの移行を約束し、独自解析の二重経路を残さない（REQ-044-001 準拠）
- 再帰ファイル探索は node:fs glob（新規 glob 共通ヘルパー限定）へ移行し、エラー伝播方針を明記する
- 列挙件数突合規約と checker 起動 cwd 前提を契約化する（走査信頼性）
- data yaml 宣言的データ運用: data yaml 新設時は消費者実装を同時確定する

