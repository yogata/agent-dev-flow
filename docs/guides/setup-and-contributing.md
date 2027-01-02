---
title: 導入・開発運用ガイド
status: accepted
created: 2027-01-02
updated: 2027-01-02
---

# 導入・開発運用ガイド

本文書は、利用側リポジトリへの `adf` 導入手順と、本リポジトリ自体の開発セットアップ手順をまとめる。

## 1. 利用側リポジトリへの導入

### 単一バイナリのビルド

```bash
cd packages/adf
bun test
bun run build
```

`bun run build` は `packages/adf/dist/adf` を生成する。

### 対象リポジトリの初期化

```bash
# 例: GitHub 参照のみ環境で初期化する
./dist/adf init --root /path/to/repo --github-mode read-only --trace-stage manufacturing

# 状態確認と初期検証
./dist/adf status --root /path/to/repo
./dist/adf verify --root /path/to/repo
```

任意オプションとして `--phases <a,b,c>`、`--repo <owner/name>`、`--trace-stage <manufacturing|v-model>`、`--force` を指定できる。

### LLM ホストへの協業ガイド配置

[PROMPT.md](../../packages/adf/PROMPT.md) の内容を、利用する LLM ホストのシステムプロンプトまたはプロジェクト指示ファイルへ読み込ませる。ホスト固有のプラグインや投影スクリプトは不要である。

## 2. 本リポジトリの開発セットアップ

### Git フック（`pre-push`）の設定

リポジトリルートで以下を実行する（冪等、worktree 対応）。

```bash
bun run scripts/setup-hooks.ts
```

このスクリプトは次の 3 点を行う。

1. `git config core.hooksPath scripts/git-hooks` の設定
2. `scripts/git-hooks/pre-push` への実行権限付与（`0o755` および `git update-index --chmod=+x`）
3. `.gitattributes` への `scripts/git-hooks/* text eol=lf` 記載確認（CRLF 混入防止）

以後の `git push` では `scripts/git-hooks/pre-push` が `packages/adf/` の `bun test` を自動実行する。

### 編集・検証の基本規約

- すべてのテキストファイルは UTF-8（BOM なし）・LF で保存する。
- `packages/adf/` へ外部依存・リポジトリ内部管理識別子・`docs/` 参照を混入させない。
- 変更後は以下を実行して整合性を確認する。

```bash
cd packages/adf && bun test
cd ../.. && bun run packages/adf/src/cli/main.ts verify --root .
```
