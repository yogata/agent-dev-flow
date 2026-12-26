# trusted-distribution-gate

配布依存境界の検査入口と Stage A trust-root gate の配置・起動・失敗時の扱いを、既存文書からの抽出で集約する。本 README は既存の規約の参照点であり、新たな規約を創出しない。構成要件の所有は既存の要件・Design 文書の記述どおりである。

## 配置

| 対象 | 配置場所 |
|---|---|
| Stage A trust-root gate 本体（canonical detector・launcher・検査群） | 本ディレクトリ（`trusted-distribution-gate/`） |
| trust-root gate の PowerShell ランチャー | [trusted-distribution-gate.ps1](../../../../../scripts/self/release/trusted-distribution-gate.ps1) |
| 配布依存境界 checker（最終 gate の実行 CLI） | `check_distribution_boundary.ts`（同一 scripts ディレクトリ） |
| 配布依存境界の契約（意味境界・検出パイプライン・projection・gate 契約・安定実装契約） | 配布依存境界 Design（[distribution-boundary.md](../../../../../docs/designs/integrity/distribution-boundary.md)） |

## 起動

Windows では PowerShell 7（pwsh）が必要である。検査は候補 Git OID から `git cat-file` で blob を直接読み、候補 tree のスクリプトを実行せずに検証する。

### 配布依存境界 checker

```
bun run check_distribution_boundary.ts --root <path> [--profile P] [--json]
```

- `--root` は検査対象 root の必須指定である。指定がない場合、値が空文字列の場合、定義していないフラグ（`--help` を含む）を含む場合、位置引数を含む場合は、検査を実行せず終了コード 2 で停止する。標準 API が受理する `--root=<path>` 等の形式は公開仕様として保証しない
- `--root` の指定と走査で得た実パスは同じ規則で正規化して比較する（出典: 配布依存境界 Design「最終 gate の契約」節）。両辺を実絶対パスへ解決し（junction を解決する）、区切りを統一し、Windows では全ての成分の大文字小文字を区別せず比較し、POSIX では区別する。root の表記（絶対パス、任意の成分の大文字小文字の違い、末尾の区切り、相対パス、区切り文字）によって検査対象と結果が変わらない
- `--profile` の値域は `source` | `link`（配布集合の収集ラベルへの写像は checker CLI 冒頭の契約コメントと配布依存境界 Design「projection の分離」節を出典とする）。release projection は本 gate が候補 Git OID から直接検査し、producer は配布アーカイブを生成・管理しないため archive 系 profile は存在しない
- 最終 gate の実行は `check_distribution_boundary --root <worktree root> --profile source 等` の形で行う（出典: 配布依存境界 Design「最終 gate の契約」節）

### Stage A trust-root gate

[trusted-distribution-gate.ps1](../../../../../scripts/self/release/trusted-distribution-gate.ps1) から起動する。PowerShell ランチャーが配列形式の引数で TypeScript CLI（`cli.ts`）を呼び出し、shell 展開なし・一時スクリプトファイルなしで検査を実行する。パラメータの意味（`-BaseOid`、`-CandidateOid`、`-RepoRoot`、`-RepositoryIdentity`、`-DefaultBranch`、`-BootstrapMode`/`-SeedMode`、`-BootstrapReport`）は当該スクリプト冒頭のパラメータ文書を出典とする。検査対象は不変な candidate Git OID であり、candidate コードを実行しない（出典: [trusted-distribution-gate.ps1](../../../../../scripts/self/release/trusted-distribution-gate.ps1) 冒頭文書）。

pipeline 実行の前提（main root・Windows）: 検証は本体リポジトリの main root から行う。`-BaseOid`・`-CandidateOid` には検証対象の commit OID を指定し、`-RepoRoot` には main root の絶対パスを指定する。trust-root 保護パスの列挙は起動した cli.ts の物理位置から決まり（出典: [protected-paths.ts](protected-paths.ts) の trust-root ディレクトリ走査契約）、PowerShell ランチャーはランチャー自身の配置位置から cli.ts を解決する（出典: trusted-distribution-gate.ps1 の cli.ts 解決）。このため trusted-distribution-gate 配下に変更を含む commit の検証は、その変更を含む checkout（merge 後の main root、または当該 commit を checkout して dirty がない検証用作業ツリー）から起動する。作業中 worktree から起動した場合、未 commit の trust-root ファイルが保護期待値に混入して exit 1 で停止する。

## 失敗時の扱い

### 配布依存境界 checker の終了コード

配布依存境界 Design「最終 gate の契約」節を出典とする。

| 終了コード | 意味 |
|---|---|
| 0 | 合格 |
| 1 | 違反検出、または無効実行（adapter-failure: `out-of-area-junction:` / `broken-junction:` / `unreadable-directory:` / `missing-original-area:` / `zero-targets:`。検査を正当に実行できていない無効実行であり、違反と区別して報告される。呼出し側は matched の接頭辞で無効実行を判別し、root と配置を確認して再実行する） |
| 2 | 引数の契約違反と rules の起動失敗に限る |

検査エラーを合格として扱わない。`zero-targets:` は検査対象が 0 件に解決された場合の無効実行であり、合格とも違反検出とも扱わない。除外規則で全件が除かれた場合は unclassified の検出（category は `unclassified-entry`、matched は `[zero-targets:<projection>`）として報告される。呼出し側は matched の `zero-targets:` の部分一致で両形式を無効実行として判別する。

### Stage A trust-root gate の終了コード

終了コードは [trusted-distribution-gate.ps1](../../../../../scripts/self/release/trusted-distribution-gate.ps1) 冒頭の終了コード文書を出典とする:

| 終了コード | 意味 |
|---|---|
| 0 | 合格（release projection 検査合格） |
| 1 | trust-root 保護パス違反（final モードで追加を含む。seed/bootstrap モードでは改変・削除のみ） |
| 2 | 配布集合照合の欠落・余分な配置（manifest 必須エントリ欠落を含む） |
| 3 | 配布集合照合の内容不一致（同一パスの digest 差） |
| 4 | producer 内部参照検出（final モードのみ致命的） |
| 5 | path 安全性違反（symlink・gitlink・不明 mode・traversal） |
| 6 | text artifact の UTF-8 不正・NUL バイト |
| 7 | 未分類エントリ・長行・adapter 失敗（final モードのみ致命的） |
| 8 | 入力契約違反（不正 OID・repository identity 欠落） |
| 9 | 未分類例外（fail-closed） |

### 検査不能時の fail-closed 扱い

- Stage A trust-root gate は異常を検出した場合、非ゼロ終了コードで停止する。配布アーカイブを生成しない（producer は配布アーカイブを生成・管理しない。配布依存境界 Design「projection の分離」節）
- PowerShell ランチャーは `$ErrorActionPreference='Stop'` 下でも文書化された終了コードを保持するため、guard 節は `Write-Error` でなく標準エラー出力 + `exit <code>` を用いる（出典: [trusted-distribution-gate.ps1](../../../../../scripts/self/release/trusted-distribution-gate.ps1) 冒頭文書）
- 配布依存境界 checker は検査不能（検査エラー）を `exit 2` で区別し、合格として扱わない。公開前検査は Release 草稿作成後、公開前に release projection に対して実行し、違反が残存する場合は公開に進まない（出典: 配布依存境界 Design「公開前検査」節）

## See Also

- 配布依存境界 Design（[distribution-boundary.md](../../../../../docs/designs/integrity/distribution-boundary.md)）: 意味境界・検出パイプライン・最終 gate 契約・安定実装契約の正
- [check_distribution_boundary_cli.ts](check_distribution_boundary_cli.ts): checker CLI 契約（引数・終了コード）の出典
- [trusted-distribution-gate.ps1](../../../../../scripts/self/release/trusted-distribution-gate.ps1): ランチャーのパラメータ・終了コード文書の出典
