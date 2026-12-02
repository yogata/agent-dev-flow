# Windows 環境の git 出力・操作フォールバック

> **文脈**: 本ファイルは `agentdev-git-worktree` の Windows 環境系共通プロシージャ（手順8 Windows + worktree 環境の git 操作フォールバック、手順10 Windows git 出力のエンコーディング処理）を定義する。
> プロシージャ一覧と分岐の入口は [git-common-procedures.md](git-common-procedures.md) である。

## 8. Windows + worktree 環境の git 操作フォールバック

Windows + worktree 環境で発生する git 操作の実行形式差異に対するフォールバック手順（L-003, L-008, L-009, L-013、PR #1036/#1099/#1128 由来）。

### git mv workdir フォールバック

Windows + worktree 環境で `git -C <worktree> mv` が `fatal: renaming ... failed` で失敗する場合、workdir 指定 + 平置き `git mv` にフォールバックすること。

- **失敗パターン**: `git -C ".worktrees/{N}-{type}" mv old/path new/path` → `fatal: renaming ... failed`
- **フォールバック**: workdir パラメータに worktree パスを指定し、平置き `git mv old/path new/path` を実行する
- **理由**: Windows + worktree で `git -C <worktree> mv` の実行形式差異によりリネームが失敗する挙動差に対処する

### pull --ff-only 失敗時フォールバック（並列セッション安全化）

並列セッション運用で共有 main worktree の `git pull --ff-only` が拒否される場合のフォールバック手順。
未コミット変更を保持、停止し、並列セッション安全性を確保すること。

- **拒否パターン**: 共有 main worktree で他セッションが加えた未コミット変更により `git pull --ff-only` が拒否される
- **フォールバック**: 未コミット変更を保持したまま停止し、ユーザーによる対応（stash/commit/checkout）を待つ。スイープ操作（`git checkout .` 等）は並列実行安全ステージングプロシージャ（[git-commit-staging-procedures.md](git-commit-staging-procedures.md) 手順 3）で禁止されているため実行しない
- **整合性**: 追記内容は既存の並列実行安全ステージングプロシージャ（手順 3）と整合させること

## 10. Windows git 出力のエンコーディング処理

Windows PowerShell 環境で git の外部コマンド出力を処理する場合の注意事項。
PowerShell はネイティブコマンド（git、gh）の UTF-8 出力をコンソールコードページ（cp932）でデコードするため、パイプ・変数キャプチャ・リダイレクト経由の文字列処理で mojibake と静かな情報欠落が発生する（Issue #2634 の4障害事例由来）。

### 手順

1. **OutputEncoding の UTF-8 設定**: git 出力を PowerShell で文字列処理する前に、`[Console]::OutputEncoding` を UTF-8 に設定する
2. **件数クロスチェック（必須）**: 出力の文字列解析（grep、行数カウント、文字列突合等）の結果に対し、生バイト系コマンドによる件数クロスチェックを実行する。例: 文字列解析で N 件を検出した場合、`git grep -c` 等の件数カウントと突合する
3. **欠落時の取扱い**: 件数が一致しない場合、文字列解析の結果を検証結果として採用せず、出力の受け取り方法を変更する（UTF-8 明示のファイル退避、Read ツール参照等）

### 静かな欠落を疑う運用指針

エンコーディング破損と情報欠落は例外を投げず、部分的な成功として通過する。
検証・比較系タスクでは、取得文字数と件数の突合を検証手順に含める。
期待値との突合ができない出力は、単体で検証結果の根拠としない。

### gh 出力の取り扱い（重複回避）

gh 出力のエンコーディング防御手順（`gh api --input` 経路、`--json` 全体取得 + `ConvertFrom-Json` パース、UTF-8 明示ファイル退避・書き戻し）は `agentdev-workflow-case-run` の「Windows PowerShell 外部 CLI 出力のエンコーディング防御」（`references/single.md` の関連ガイドライン）を参照し、本プロシージャでは繰り返さない。
Issue/PR 操作は Custom Tool `agentdev_gh` を標準とし、`gh` CLI を直接実行する場合に限り上記防御手順を適用する。
