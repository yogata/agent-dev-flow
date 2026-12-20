# agentdev-gh-tool（Plugin / Custom Tool 登録）

Custom Tool `agentdev_gh` を OpenCode の実行時へ登録する ADF 汎用 Plugin。

Plugin は登録の配線のみを担う。操作契約（入力、出力、保証、失敗時の意味）、fail-closed 実行ゲート、VERIFY（読み戻し照合）は Tool 本体（`src/common/tools/agentdev-gh/`）が所有する。

## 仕組み

OpenCode は `.opencode/plugins/` 直下のファイル（depth-1）のみを自動読み込みする。本パッケージはディレクトリ型のため、インストーラ（[install.ps1](../../../../scripts/install.ps1) / [self-sync.ps1](../../../../scripts/self-sync.ps1) / archive installer）が junction 作成に加えて、同ディレクトリ直下へローダーシム `<パッケージ名>.ts`（`plugin.ts` の default を再エクスポートする1行）を生成する。シム経由で本 Plugin が読み込まれ、custom tool `agentdev_gh` が登録される。

## 実行の差し替え（ローカル版）

既定は GitHub 実装（Tool の `runner-cli.ts` が gh CLI を実行）。Local 実装は `src/common/tools/agentdev-gh/local/runner-local.ts` に存在し、`install.ps1 -LocalMode` により junction 先が `src/common/tools/agentdev-gh/local/` に差し替わっている場合は、投影パス経由でそれを動的に読み込んで差し替える。Workflow は差を認識しない（REQ-{NNNN}-{NNN}、DEC-{NNN}）。

## 設定

環境変数 `AGENTDEV_GH_REPO`（`owner/name` 形式）で対象リポジトリを指定できる。未指定の場合は `gh repo view` で解決する。解決不能な場合、全操作は `config-uninterpretable` として失敗する（fail-closed）。

gh CLI の認証状態は `gh auth status` で確認できる。未認証やリモート不在のチェックアウトでは `gh repo view` による解決に失敗するため、`AGENTDEV_GH_REPO` を起動環境（launcher / .env 相当）へ設定する。設定手順は導入ガイド「Consumer Project 導入」（agent-dev-flow 本体リポジトリのガイド文書）の「AGENTDEV_GH_REPO の起動環境設定」節を参照する。

リポジトリ解決に失敗した場合の failure detail には、試行した解決手段、`gh repo view` の終了コードと stderr の要因が診断情報として含まれる。診断情報と併せて、`AGENTDEV_GH_REPO` 設定による解決手続きの導線が維持される。

起動環境障害（`AGENTDEV_GH_REPO` 未設定、harness 内 spawnSync 失敗による起動不能）は全操作に及ぶ。障害発生後の診断・回復（harness 再起動）・blocked 時の resume 手順は、agentdev-issue-management skill の参照文書「Issue 操作の起動環境障害」の「起動環境障害（全操作対象）」節を参照する。

## 実行権限の所有者

本 Plugin は登録機構であり、副作用の実行権限の所有者を変更しない。判断・承認は Workflow / 利用者側に残る。

## テスト実行

```bash
bun test        # cwd: src/opencode/plugins/agentdev-gh-tool
```
