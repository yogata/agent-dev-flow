# Worktree 作成、削除、ブランチ操作の詳細手順

## 分岐表（詳細の参照先）

| 目的 | 参照先 |
|---|---|
| worktree の作成（作成元、作成コマンド、衝突時対応） | 本ファイル「作成手順」 |
| worktree 内判定ヘルパー・gitignore 対象ファイル受け渡し不可・junction 依存 checker の skip 挙動 | [worktree-verification-environment.md](worktree-verification-environment.md) |
| worktree 標準運用ガイド・ツール実行規約・git 操作の前置確認 | [worktree-standard-operations.md](worktree-standard-operations.md) |
| bun test 実行の環境前提（依存整備手順・junction 作成・処理系差） | [worktree-bun-test-environment.md](worktree-bun-test-environment.md) |
| bun test 実行の依存整備・検証運用規則（--frozen-lockfile・手段選択基準・追随差） | [worktree-bun-test-dependency-rules.md](worktree-bun-test-dependency-rules.md) |
| main root 実体 + `--root` 指定による読取系 checker 実行手順 | [worktree-checker-execution.md](worktree-checker-execution.md) |
| 書込み guard 運用指針（guard 対象操作・標準手段・fail-closed 維持・複数 edit の規律） | [worktree-write-guard.md](worktree-write-guard.md) |
| 書込み guard のブロック事例・退避ファイルの統一配置 | [worktree-write-guard-cases.md](worktree-write-guard-cases.md) |
| git stash 運用手順（一時退避） | [worktree-stash-procedures.md](worktree-stash-procedures.md) |
| 削除手順（クリーンアップ・ブランチ削除） | [worktree-cleanup-procedures.md](worktree-cleanup-procedures.md) |
| 削除失敗時のフォールバック | [worktree-remove-fallbacks.md](worktree-remove-fallbacks.md) |
| Merge Conflict 対応パターン（worktree 内） | [worktree-conflict-procedures.md](worktree-conflict-procedures.md) |

## 作成手順

### 1. worktree 作成元

worktree の作成元は main（以下 `origin/main`）である。
worktree の作成元、PR の base、rebase・同期基準、鮮度確認、squash merge 先、Epic 後続 Wave の作業起点は main を参照する。

作成元の検出（従来どおり）:

```bash
git remote show origin | grep 'HEAD branch' | sed 's/.*: //'
```

検出結果を `origin/main` として使用。
デフォルトは `main`。
ローカルのベースブランチは古くなっている可能性があるため、常にリモートの最新状態を起点とする。

### 2. worktree作成コマンド

```bash
git worktree add ".worktrees/{N}-{type}" -b "{type}/issue-{N}" origin/main
```

`{type}` の定義域は SKILL.md「`{type}` の定義」テーブルを正とする。設計側 worktree・ブランチ（type=`definition`、type=`definition-amend`）も同一の命名規則・作成元（origin/main）で作成する。

### 3. 重要事項

- **worktreeプレフィクス必須**: ファイルパスには `.worktrees/{N}-{type}/` を含めること
 - 正: `<repo-root>/.worktrees/516-fix/src/components/App.tsx`
 - 正: `.worktrees/516-fix/src/components/App.tsx`
 - 誤: `src/components/App.tsx`（メインリポジトリのファイルを誤編集リスク）
- Windows環境: パスにスペースが含まれる可能性があるためダブルクォート必須
- 作成後: `git worktree list` で正しく追加されたことを検証

### 4. 既存worktree衝突時の対応

| 状況 | 対応 |
|------|------|
| 同名worktree既存 | 既存worktreeを再利用（作成コマンド実行しない） |
| ブランチのみ既存 | `git worktree add ".worktrees/{N}-{type}" "{type}/issue-{N}"` |
| ダーティなworktree | 削除禁止。未コミット変更時はエラー停止 |
