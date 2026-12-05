# worktree 内検査・判定の環境（ヘルパー・制約）

> **文脈**: 本ファイルは `agentdev-git-worktree` の worktree 内判定ヘルパー、gitignore 対象ファイルの受け渡し制約、junction 依存 checker の skip 挙動を定義する。
> 分岐の入口は [worktree-operations.md](worktree-operations.md) の分岐表である。

## worktree 内判定ヘルパー

現在 worktree 内にいるか（メインリポジトリで作業していないか）を判定する検証ヘルパー手順。
case-run の precondition gate（STEP-S3 前置 gate 群）および実行担当サブエージェントの自己検証から参照される。
2つの検証を組合せて判定する。

### 1. 検証コマンド

**検証A**: `git worktree list` で当該 worktree が登録されていることの確認

```bash
git worktree list
```

出力に当該 Issue の worktree（`.worktrees/{N}-{type}`）が含まれることを確認する。

**検証B**: `git rev-parse --show-toplevel` で現在の作業ディレクトリのルートがメインリポジトリルートと**一致しない**ことの確認

```bash
# worktree 内で実行
git rev-parse --show-toplevel
```

この結果がメインリポジトリルート（`.worktrees/` を含まないパス）と**一致しない**ことを確認する。
一致する場合はメインリポジトリにいる（worktree 内ではない）。

### 2. 判定基準

| 検証A（worktree list 登録） | 検証B（toplevel ≠ メインルート） | 判定 |
|---|---|---|
| 当該 worktree あり | 一致しない（worktree 内） | ✅ worktree 内にいる（隔離されている） |
| 当該 worktree あり | 一致する（メインルート） | ❌ メインリポジトリにいる（隔離されていない） |
| 当該 worktree なし | - | ❌ worktree 未作成 |

### 3. 適用箇所

- **case-run STEP-S3（precondition gate）**: 実行担当サブエージェント起動前に本ヘルパーで検証し、worktree 内にいない場合は起動を停止して当該 STEP へ戻る
- **実行担当サブエージェントの自己検証**: 実装作業開始前に本ヘルパーで worktree 内にいることを自己検証する（詳細は `agentdev-workflow-case-run` の公開知識節「実行担当委譲契約（外部実行アダプター）」参照）

## gitignore 対象ファイル受け渡し不可

worktree は独立した working tree であるため、メインリポジトリで `.gitignore` 対象となっているファイル（`.agents/skills/agentdev-*/` ジャンクション配下、`.agentdev-plugin/` 等）は worktree 側へ受け渡しできない。
worktree 内で当該ファイルを参照する検査は失敗する。

worktree 内で gitignore 対象ファイルを参照・編集する必要がある場合は、`git add -f` で強制追加して worktree の working tree に存在させるか、source 側ツリー（SoT パス）へ fallback して参照する。

## junction 依存 checker の skip 挙動

`.agents/skills/agentdev-*` ジャンクションは worktree へ伝播しない。
このため junction の存在を前提とする checker（`checkSourceProjectionConsistency` 等）は worktree 内で偽陽性を発生させる。

junction 依存 checker は worktree 実行時（`isInsideWorktree` 判定で worktree 内と判定された場合）に skip する。
skip せずに検査が必要な場合は構造系テスト fallback（commands_e2e / skills_structure / templates_structure の source パス切替）を適用する。
