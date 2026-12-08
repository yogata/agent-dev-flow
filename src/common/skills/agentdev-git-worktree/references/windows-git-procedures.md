# Windows 環境の git 出力・操作フォールバック

## 8. Windows + worktree の git 操作フォールバック

- **git mv workdir フォールバック**: `git -C ".worktrees/{N}-{type}" mv` が `fatal: renaming ... failed` で失敗する場合、workdir パラメータに worktree パスを指定し平置き `git mv` にフォールバックする
- **pull --ff-only 失敗時フォールバック（並列セッション安全化）**: 共有 main worktree の `git pull --ff-only` が他セッションの未コミット変更により拒否される場合、未コミット変更を保持したまま停止しユーザー対応を待つ。スイープ操作は並列実行安全ステージングプロシージャ（[git-common-procedures.md](git-common-procedures.md)「3. 並列実行安全ステージング」）で禁止されているため実行しない

## 10. Windows git 出力のエンコーディング処理

PowerShell はネイティブコマンド（git、gh）の UTF-8 出力をコンソールコードページ（cp932）でデコードするため、パイプ・変数キャプチャ・リダイレクト経由の文字列処理で mojibake と静かな情報欠落が発生する。

### 手順

1. **OutputEncoding の UTF-8 設定**: git 出力を PowerShell で文字列処理する前に `[Console]::OutputEncoding` を UTF-8 に設定
2. **件数クロスチェック（必須）**: 出力の文字列解析（grep、行数カウント、文字列突合等）の結果に対し生バイト系コマンドによる件数クロスチェックを実行する。例: 文字列解析で N 件検出時、`git grep -c` 等の件数カウントと突合する
3. **欠落時の取扱い**: 件数不一致時は文字列解析の結果を検証結果として採用せず、出力の受け取り方法を変更する（UTF-8 明示のファイル退避、Read ツール参照等）

### 静かな欠落を疑う運用指針

エンコーディング破損と情報欠落は例外を投げず部分的な成功として通過する。検証・比較系タスクでは取得文字数と件数の突合を検証手順に含め、期待値との突合ができない出力は単体で検証結果の根拠としない。

### gh 出力の取り扱い

Issue/PR 操作は Custom Tool `agentdev_gh` を標準とし、`gh` CLI を直接実行する場合に限り本節の手順を適用する。
