# Supervisor 環境向け opencode credential 供給ブリッジ導入ガイド

Supervisor（Hermes 等、spawn する子プロセスから provider（提供元）資格情報を削除する実行環境）から起動（dispatch）された opencode 実行でも、実行側が自身の起動コンテキストで Windows User スコープ環境変数（CLOUDFLARE_ACCOUNT_ID、CLOUDFLARE_API_TOKEN 等）を取得できるようにするブリッジ道具の導入手順である（REQ-091）。

道具の原本は agent-dev-flow リポジトリの `scripts/self/supervisor-bridge/` 配下（`ocenv` と `opencode` bridge shim）であり、機構の詳細は [知識文書](../knowledge/supervisor-bridge-credential-supply.md) を参照する。

## 前提

- Windows 環境（win32）で bash が実行できること（Git Bash / MSYS2 環境を想定する）。
- opencode 本体が導入済みであること（bun グローバル導入の標準配置は `$HOME/.bun/bin/opencode`。別の配置に導入した場合は「opencode 本体パスの調整」の手順に従う）。
- Windows User スコープ環境変数（HKCU\Environment）に供給対象の変数（CLOUDFLARE_ACCOUNT_ID、CLOUDFLARE_API_TOKEN 等）が設定済みであること。設定方法は `setx` コマンドまたは Windows の「環境変数」設定 UI を使う。credential の値は本ガイドには記述しない（REQ-091-005）。

## インストール

原本配置物（`scripts/self/supervisor-bridge/` 配下の `ocenv` と `opencode`）を、PATH 上の優先ディレクトリへ配置する。両ファイルは同じディレクトリへ置く（shim は自身と同じディレクトリの `ocenv` を起動する）。

実証済みの構成は `~/bin` を PATH の先頭に置く構成である。Supervisor の spawn コンテキストでも解決される優先配置になる。

```bash
mkdir -p ~/bin
cp scripts/self/supervisor-bridge/ocenv scripts/self/supervisor-bridge/opencode ~/bin/
chmod +x ~/bin/ocenv ~/bin/opencode
```

`~/bin` を PATH の先頭へ追加する（`~/.bashrc` など）:

```bash
export PATH="$HOME/bin:$PATH"
```

リポジトリの `scripts/` 直下には配置しない（REQ-050 の公開入口境界。内部道具は `scripts/self/` 配下のみで原本管理する）。

## opencode 本体パスの調整

shim は起動する opencode 本体のパスを調整点（ADJUSTMENT POINT）として明示する。既定値は bun グローバル導入の標準配置 `$HOME/.bun/bin/opencode` である。

調整方法は次のいずれかである。

- 環境変数で上書きする（shim ファイルの変更は不要）:

  ```bash
  export OPENCODE_BODY="$HOME/.bun/bin/opencode"
  ```

- shim ファイル（配置先の `opencode`）の `OPENCODE_BODY=` の行を直接編集する。

本体の実在は次のコマンドで確認できる（値の例は配置例であり、環境ごとに読み替える）:

```bash
test -x "$OPENCODE_BODY" && echo exists
```

## 検証手順

検証は Supervisor の spawn コンテキストで行うことを明示する。Supervisor（Hermes 等）が opencode を spawn するのと同一の環境（PATH、シェル、環境変数の継承）で検証する。手動で開いたデスクトップのシェルは PATH が異なる場合があり、検証の代わりにならない。

1. opencode コマンドの解決先確認（spawn コンテキストのシェル内で実行する）:

   ```bash
   command -v opencode
   ```

   結果が配置した shim のパス（`~/bin/opencode` 等）であることを確認する。本体のパスが返った場合は「shim のサイレント bypass」の失敗署名を確認する。

2. scrub 模擬環境での変数 SET 実測。`env -u CLOUDFLARE_ACCOUNT_ID -u CLOUDFLARE_API_TOKEN` で scrub を模擬し、shim 経由で起動した子プロセス内で両変数が SET になることを実測する:

   ```bash
   env -u CLOUDFLARE_ACCOUNT_ID -u CLOUDFLARE_API_TOKEN ocenv bash -c 'if [ -n "${CLOUDFLARE_ACCOUNT_ID+set}" ] && [ -n "${CLOUDFLARE_API_TOKEN+set}" ]; then echo SET; else echo UNSET; fi'
   ```

   `SET` が出力されれば供給が成立している。対照として、`ocenv` を経由しない場合（`env -u CLOUDFLARE_ACCOUNT_ID -u CLOUDFLARE_API_TOKEN bash -c '...'`）は `UNSET` になることも確認する。

   shim 経由の等価性確認（shim が opencode 本体を ocenv 経由で起動できること）:

   ```bash
   env -u CLOUDFLARE_ACCOUNT_ID -u CLOUDFLARE_API_TOKEN opencode --version
   ```

3. 値保全の境界条件確認（ocenv の試験と同じ確認内容を手作業で再現する）。合成値を使い、credential 本体は設定しない:

   ```bash
   # (1) 等号を含む値が完全に引き渡されること
   setx OCB_TEST_VALUE "a=b=c"
   env -u OCB_TEST_VALUE ocenv bash -c 'echo "[$OCB_TEST_VALUE]"'
   # 期待: [a=b=c]

   # (2) 既に設定済みの変数（空文字列を含む）は上書きされないこと
   OCB_TEST_VALUE=parent-value ocenv bash -c 'echo "[$OCB_TEST_VALUE]"'
   # 期待: [parent-value]

   # (3) 列挙の失敗では実行先を起動せず終了コード 1 で停止すること（fail-closed）
   PATH=/usr/bin ~/bin/ocenv bash -c 'echo should-not-run'; echo "exit=$?"
   # 期待: exit=1 と fail-closed のメッセージ出力（should-not-run は出ない）
   ```

   値の末尾改行の保持、ocenv 内部変数名との衝突名の供給、不正な変数名・不正な列挙エントリの除外は、リポジトリの `scripts/self/supervisor-bridge/` 配下の試験（ocenv.test.ts）が機械的に確認する。手動確認の代わりに同試験の実行でもよい。



## 失敗署名と対処

| 失敗署名 | 読み分け | 対処 |
|---|---|---|
| `command -v opencode` が shim 以外（本体直、Windows 側 `opencode.exe` 等）を返す | shim のサイレント bypass。PATH の優先順位で shim より先に本体が解決されている | PATH で shim 配置ディレクトリ（`~/bin` 等）が本体より先に来ているか確認する。Supervisor の spawn コンテキストの PATH も同様に確認する |
| shim 実行で本体が起動せず失敗する | opencode 本体パス不一致。`OPENCODE_BODY` が実在しないパスを指している | `test -x "$OPENCODE_BODY"` で本体の実在を確認し、実体のパスに調整する（bun のグローバル導入先は `bun pm bin -g` で確認できる） |
| `ocenv: failed to enumerate HKCU\Environment` が出力され終了コード 1 | HKCU\Environment の列挙失敗（fail-closed 動作。対象コマンドは実行されていない）。powershell.exe が見つからない場合・キーが開けない場合・powershell.exe が異常終了した場合を含む | powershell.exe が実行可能か（PATH に含まれるか）、レジストリ読取権限があるかを確認する |
| `ocenv: skipping entry with invalid variable name` / `ocenv: skipping malformed enumeration entry` が出力される | レジストリ側の一部エントリが不正（変数名として無効、列挙データの符号化不整合）。当該エントリは供給されず、正常なエントリの供給と実行先の起動は継続する | 対象の変数名が英数字と `_` で始まり英数字と `_` のみで構成されているか、レジストリの値を確認する |
| ocenv や bridge shim の起動が bash 由来のエラーで失敗する（`bun test ./scripts/self/supervisor-bridge/ocenv.test.ts` では複数の試験が一斉に失敗する。前提条件を判定する試験では、解決した bash と正規整備手段を示す正式な skip として表示される） | PATH 上の bash の解決先が MSYS 互換でない bash.exe（`C:\Windows\System32` 配下の WSL 起動用のもの）になっている。WSL 起動用の bash.exe は Git Bash / MSYS2 向けのスクリプトを実行できない | `where.exe bash` で解決先を確認し、Git Bash / MSYS2 の bash.exe が最初に解決されるよう PATH を調整する（Git Bash では `Git\usr\bin` を指す）。調整は利用者側の PATH 設定で行い、本ブリッジの道具側の変更は不要 |

### 再確認トリガ

次の事象が発生した場合は「検証手順」を再実行する。

- opencode 本体の更新（グローバル導入先のパスや実体が変わることがある）
- PATH の変更（`~/bin` の優先が崩れ、shim が解決されなくなることがある）
- シェル設定（`~/.bashrc` 等）や Supervisor 側 spawn 設定の変更
