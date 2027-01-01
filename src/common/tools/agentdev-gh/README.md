# agentdev-gh（Custom Tool）

Git / GitHub 等への構造化された副作用操作を担う ADF 汎用 Custom Tool。

## 操作契約

各操作は次の外部契約のみを公開する（`custom-tool-contracts` Design）。

| 要素 | 内容 | 実装 |
|---|---|---|
| 入力 | 操作名、構造化引数（title、body、body_file、labels 等）。本文を扱う 7 操作のうち 4 create 操作（issue_create、pr_create、comment_create、release_create）の本文は文字列（`body`）または本文ファイルのパス（`body_file`）のいずれか一方のみで受け取り、両方の指定・両方の欠落は副作用の発生前に invalid-input で拒否される。文字列本文は Tool がメイン repo root 配下の `.agentdev/tmp/` へ一時ファイルとして書き込み、操作の終了時に削除する。comment_update の本文は `body_file`（必須）のみで受け取り、issue_update と pr_update の本文は `body_file`（任意・項目単位部分更新）のみで受け取る。更新系 3 操作（issue_update、pr_update、comment_update）の文字列の本文引数は公開入力契約に存在せず、これを含む要求は副作用の発生前に invalid-input で拒否される。本文ファイルは UTF-8（BOM なし）のテキストとして厳密に読み取れる場合にのみ受理し、パスは作業ツリーのルート配下またはメイン repo root 配下の `.agentdev/tmp/` に解決できる場合にのみ受理する。issue_read と pr_read は本文の出力先パス（`body_out_file`、任意）を受け取る。comment_list は本文の出力先ディレクトリ（`body_out_dir`、任意）を受け取る | `contracts.ts`（GhToolRequest）、`engine.ts`（本文の解決とパス境界） |
| 出力 | 構造化結果（issue 番号、URL 等）。本文を書き込んだ操作の成功結果には、照合に使用した正規化後の本文の sha256 を含める。読み取り操作の出力先指定時は成功結果に本文全文を含めず、出力した本文の sha256 を含める | `contracts.ts`（GhToolSuccess） |
| 保証 | 操作の結果を検証（読み戻し）してから成功を返す。本文を書き込む操作の成功確認は、送信本文と読み戻し本文を同一の改行正規化（CRLF を LF へ置換し、末尾の改行を除去する）で正規化した後の sha256 の一致で行う | `engine.ts`（VERIFY） |
| 失敗 | 保存または検証に失敗した場合に成功扱いとしない。エラー種別と再試行可否を返す | `contracts.ts`（GhToolFailure） |

入力の例（create 操作の本文は `body` または `body_file` のいずれか一方で渡す）:

```json
{
  "operation": "issue_create",
  "title": "タイトル",
  "body_file": ".agentdev/tmp/issue-body.md",
  "labels": ["bug"]
}
```

実装詳細（gh オプション、要求 JSON の `--input` ファイル渡し、UTF-8 BOM なし、chcp 初期化、REST API PATCH、一時ファイル運用、シェル呼出）は `runner.ts` の実行境界の内側に隠蔽する。本文ファイルの読み取りとパスの境界は engine が担い、runner は読み取り済みの本文を受け取る。

## 対象操作

22操作カタログ（Design `custom-tool-contracts.md`「対象操作の境界（初期セット）」）:
基本操作 `issue_create`、`issue_read`、`issue_update`、`issue_close`、`pr_create`、`pr_read`、`pr_merge`、`pr_changed_files`、`pr_mergeable`、`pr_update`、`pr_close`（Pull Request を統合せずに閉じる WRITE。閉じた後の読み戻しで state=closed を確認する）、`pr_list`（Pull Request 一覧の READ。issue_list と同じ完全一覧・安全上限・絞り込みの規律）、追跡Issue操作 `issue_list`、`issue_reopen`、Comment 操作 `comment_create`、`comment_list`、`comment_update`、`comment_delete`、Release 操作（GitHub 接続専用）`release_create`（草稿作成。公開モードは入力契約に存在しない。RC 版タグは `prerelease: true` で作成する）、`release_list`、`release_read`、`release_publish`（承認根拠必須の公開〔draft 解除のみ〕。タイトル・本文・prerelease は不変）。
Comment は Issue と Pull Request の会話コメントを同一の論理リソースとして扱い、commentId（公開型は文字列）で対象識別する。
コメントの追加と読取は Comment 操作（comment_create、comment_list）を利用する。

`pr_update` は title と body の項目単位の部分更新である。本文のみを更新する場合は title を入力欄に与えない（title を与えると既存の title が上書きされる）。title を省略した部分更新では title は変更されず、読み戻し検証も title を照合しない。title と body_file の両方が未指定の場合は `empty-update` で拒否される。

`pr_create` の `number`（対象 Case/Issue 番号）と `pr_merge` の `commitHash` は、Local 実装では必須として検証し（欠落時は副作用の発生前に invalid-input で拒否）、GitHub 実装は受理するが使用しない（対象は head branch で特定する）。

comment_list は本文の出力先ディレクトリ（`body_out_dir`、任意）を受け取る。指定時はコメント 1 件を 1 ファイル（`{commentId}.md`）へ、改行を LF に正規化して UTF-8（BOM なし）で保存し、成功結果の各要素に commentId、createdAt、updatedAt、url、本文ファイルの絶対パス、出力した本文の sha256 を含め、本文全文を含めない。出力先ディレクトリは既に存在する場合にのみ受理し（作成しない）、パスの境界は body_file と同一である。出力先を指定しない場合は本文を成功結果に含める。

入力の例（comment_list の本文ファイル出力。コメント本文のファイル編集に使う）:

```json
{
  "operation": "comment_list",
  "number": 7,
  "body_out_dir": ".agentdev/tmp/issue-comments"
}
```

追跡Issue操作（`issue_list`、`issue_reopen`、`issue_read` のメタデータ拡張、`issue_update` の labels/kind/trackingState）は論理値（role、kind、追跡Issue状態）を上位契約へ公開し、物理ラベルへの写像は Tool 内の `tracking-schema.ts` が機械適用する。写像表の意味論の正は issue-tracking Design が所有する。kind と追跡Issue状態は要求の欄として受理せず、Issue 本文の標準構造で保持する。

## fail-closed

設定を解釈できない（`config-uninterpretable`）、対象パス等を安全に解決できない（`path-unresolvable`）、強制処理自体が異常終了した（`enforcement-crashed`）、必須検証が完了できない（`verification-incomplete`）のいずれかの場合、対象副作用を実行せず成功扱いとしない。

副作用操作（side-effect）は読み戻し照合（VERIFY）を通過した場合のみ成功を返す。読み取り操作（read-only）は応答の自己整合を確認する。

`pr_merge` は merge 要求が成功した場合でも、検証記録（merge 済みの読み戻し）が未充足なら `verification-incomplete` を返し成功扱いとしない。一時的失敗（HTTP 5xx、要求送信前の接続失敗、レート制限）は副作用未発生が確定できる失敗に限って再試行し、再試行の前に PR の状態を読み、既に merged ならマージ要求を再送せず VERIFY へ進む。応答 timeout は副作用の有無が確定しないため再送せず、PR の状態読取で判定する。再試行上限超過・状態読取失敗時は `verification-incomplete` を応答する。

## 補助能力の継続契約

読み取り操作は代替手段（gh CLI 手動実行、GitHub Web UI）と継続可否（`canContinue: true`）を契約として公開する（`AGENTDEV_GH_PUBLIC_CONTRACTS`）。副作用操作は代替なし・継続不可（fail-closed）。

## 実行権限の所有者

本 Tool は実行機構であり、副作用の実行権限の所有者を変更しない。判断・承認は Workflow / 利用者側に残る。

## 登録構造と実装

- `index.ts` が Tool 名・公開契約・操作スペックを単一の登録単位へ接続する
- `runner-cli.ts` が gh CLI への具体的な写像（GitHub 実装 `GhRunner`）を実装する。`--input` による UTF-8 JSON ファイル渡し、シェル不使用の引数配列呼び出し、一時ファイルの作成と削除等の実装詳細はこの境界の内側に隠蔽される
- 登録 Plugin（`src/opencode/plugins/agentdev-gh-tool/`）が custom tool `agentdev_gh` を OpenCode の実行時へ登録する
- ローカル版（consumer-generated）は同一操作契約でローカルIssue（`.agentdev/issues/`、role 条件付きスキーマ）の読み書きへ読み替えた `GhRunner` 実装（`src/common/tools/agentdev-gh/local/runner-local.ts`）を差し替える

ツール名、ファイル構成、公開単位の詳細は Design `custom-tool-contracts.md` が所有する。

## テスト実行

```bash
bun test        # cwd: src/common/tools/agentdev-gh
```
