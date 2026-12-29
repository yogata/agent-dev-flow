---
title: "対話ウィザードと3モードの挙動"
status: accepted
created: "2026-12-29"
updated: "2026-12-29"
---

<!-- 親: docs/designs/local/install-script-usability.md から参照される詳細仕様（遅延読み込み）。 -->

<!-- ADF-COVERS(design): REQ-050-002, REQ-050-003, REQ-050-005, REQ-050-015, REQ-058-001, REQ-058-004, REQ-058-005, REQ-058-006, REQ-058-008, REQ-058-012（ジャンクション状態の判定と自己修復節が原本一致検査の design 実体。runtime-package-boundary.md から移管） -->

# 対話ウィザードと3モードの挙動

## 対話ウィザード

install.ps1 は引数なし起動時、対話ウィザードにより実行モード（check/dry-run/apply）と環境（通常版/ローカル版）に加え、配置対象エージェント（OpenCode、Senpi、Codex、Antigravity）を問う。4エージェントは個別に選び、全てを外した空の選択は受け付けない。配置対象エージェントの選択はマルチホスト原本モデル Design（foundations/multi-host-canonical-model.md）の投影モデルに従い、新規導入では選択を省略せずに求め、非対話で起動して選択が省略された場合は指定方法を案内し、既存導入の更新では記録された選択を維持して明示指定により変更する。ヘルプには dry-run/check/apply の3モードの違い、-LocalMode の判断基準に加え、配置対象エージェント選択の判断基準を明示する（REQ-009-040/042、REQ-099-010）。CLI 未導入でも配置は可能とし、配置検査と実行環境の診断を区別する（REQ-099-011）。

### scripts/install.ps1

引数なし起動時（-Mode 未指定）に以下のウィザードを起動する。Q1 目的は dry-run/check/apply
の違いを併記する。ウィザード文言はチェックアウト済み前提の案内とし、「clone して実行」系の
表現を使用しない。

- Q1 目的:
  - 1) 新規インストール → apply
  - 2) 更新・再同期 → apply
  - 3) 状態確認（検証のみ）→ check
  - 4) 変更予測（変更しない）→ dry-run
- Q2 環境:
  - 1) GitHub 版（通常）→ $LocalMode = $false
  - 2) ローカル版（GitHub Issue/PR を使わずローカルファイルで運用）→ $LocalMode = $true

状態確認（Q1 の 3）は旧状態確認専用スクリプト（check-consumer-opencode.ps1）から
`-Mode check` へ統合された導線である（REQ-009-040、REQ-050-004）。統合後も検査能力の
欠落はない（「install.ps1 -Mode check の検査カタログ」参照）。

### チェックアウト未検出時のエラーメッセージ

チェックアウト検証は usable checkout 判定で行う（REQ-009-047、REQ-009-048。runtime-package-boundary.md から移管）。install スクリプト（-Mode apply / check / dry-run）は、チェックアウト配置先（既定 `.agentdev-plugin/`）配下に共通原本 `src/common/` が存在することで検証し、`.git` の存在を必須としない。版（commit/branch）報告は `.git` が存在する場合のみ行い、ZIP 展開チェックアウトの版は unknown。version manifest は導入せず、ZIP 展開環境はサポート対象外とする。provisioning を代行実行しない。

チェックアウト配置先に src/opencode/ が存在しない場合、install スクリプトはエラー停止し、
clone コマンド例とソース ZIP 取得手順を案内表示する（REQ-009-047）。
案内には次を含める。

- clone コマンド例（git clone によるチェックアウト配置）
- ソース ZIP の取得手順（GitHub ソースアーカイブの取得と展開）
- ZIP 展開時のディレクトリ配置に関する注意: 展開で生じる agent-dev-flow-<ref>/ の一段ネストを
  避け、.agentdev-plugin/src/opencode/ となる配置を指示する
- scripts/ は .agentdev-plugin/ と同一チェックアウトからコピーする案内（スクリプトと
  チェックアウトの版不一致の防止）

### scripts/self-sync.ps1

引数なし起動時に以下のウィザードを起動する。

- Q1 目的:
  - 1) 同期実行 → apply
  - 2) 乖離確認 → check
  - 3) 変更予測 → dry-run

### Codex・Antigravity の選択

OpenCode のみ、Senpi のみ、両方の選択と明示指定は既存ホスト用に維持する。対話選択（`install.ps1`）と明示指定（`install.ps1` / `self-sync.ps1` の `-AgentHosts`）では Codex・Antigravity も選択対象とし、Codex と Antigravity は個別に選べる。選択したリポジトリ内だけに投影し、ホーム全域は導入先にしない。配置検査と各ホストの動作確認は区別する。

## dry-run/check/apply の技術的差

3モードの違いは「検証のみ（check）/ 変更予測（dry-run）/ 実行（apply）」として定義する。
`scripts/install.ps1` と `scripts/self-sync.ps1` の両公開入口が同一のモード構成を提供する（REQ-050-002、REQ-050-003）。
いずれのモードも provisioning（clone、fetch、reset）と network access を行わず、
チェックアウト済みの .agentdev-plugin/ を前提に動作する（REQ-009-046、REQ-050-013）。

| モード | ファイル変更 |
|---|---|
| check | しない（検証のみ） |
| dry-run | しない（変更予測のみ） |
| apply | する（実行） |

- scripts/install.ps1: check と dry-run は consumer の管理対象ファイルを変更しない。apply は冪等な導入・再同期を行う（REQ-050-005）
- scripts/self-sync.ps1: check と dry-run は同期対象を変更しない。apply は本体原本と `.opencode/` 配置先の同期を行う（REQ-050-005）

### stale 管理投影物の廃止時クリーンアップと同期完了条件

両公開入口の同期は、原本と配置先の ADF 管理対象投影物の対応を次の状態へ分類する（REQ-058）。

1. 原本に存在し配置先に存在しないものは追加対象とする
2. 原本と配置先の対応が不正なものは修復対象とする
3. 配置先に存在するが原本の管理対象から外れたものは削除対象とする。これには、原本から削除された管理対象 junction、配布・投影対象から明示的に除外されたことにより管理対象から外れた管理対象物、原本側の対象消滅により不要となる Plugin loader shim 等の ADF 生成物を含む
4. ADF 管理対象外の成果物は削除対象にしない。ADF 管理物であることを確定できない成果物は自動削除せず、非破壊的に扱う

各モードはこの分類に対して次の役割だけを担う。

- `check` は上記の乖離を検出・報告するだけで変更しない
- `dry-run` は `apply` が実施する追加・修復・削除を予測表示するだけで変更しない
- `apply` のみが実際の追加・修復・削除を実行する（REQ-050-015）

dry-run の WOULD REMOVE 予測対象は stale junction と stale shim の両方とし、表示形式は種別（junction / shim）・パス・判定根拠の 3 要素を 1 行で示す。

`apply` は削除対象をすべて処理し、一部だけを残した状態で正常終了しない。削除処理に失敗した場合は成功したものとして扱わず、処理失敗が利用者に判別できる終了結果とする。stale 管理物が存在しない状態での `apply` 再実行は不要な変更を発生させない。

`apply` 完了後、同一条件で `check` を再実行した際に処理対象となった乖離が残存しないことを同期完了条件とする。最終 `check` が正常状態へ収束しない場合は再同期完了とは判定しない。

### ジャンクション状態の判定と自己修復（runtime-package-boundary.md から移管）

両公開入口は、各ジャンクション対象の有無と解決先の一致を同じ原本解決条件で確認する（REQ-050-002/003、REQ-058-012）。判定と挙動は両公開入口・両ホスト・全モードに適用する。

| 状態 | 判定基準 | 挙動 |
|------|----------|------|
| 正常（correct target） | ジャンクションが存在し解決先が現行原本解決（LocalMode 含む）と一致 | apply 維持 / check OK 報告 / dry-run 変更なし報告 |
| wrong target（管理物） | 解決先が現行原本と不一致（旧原本含む）。Test-ManagedProjectionJunction / Test-ManagedSenpiJunction が管理対象投影物と判定 | apply 削除して現行原本へ再作成（自己修復）/ check NG 報告 / dry-run 予測表示（REQ-058-004） |
| wrong target（管理物と確認できない） | 解決先が原本候補外など管理対象と判定できない | apply 自動置換せず保持し衝突を報告して非正常終了 / check NG 報告 / dry-run 保持を報告 |
| ジャンクション以外のパス | パスが存在するがジャンクションでない | 全モードでエラー停止・報告 |

- 原本解決は `Get-TargetSourcePath`（install・self-sync それぞれの実装）を使い src 配下は LocalMode の有無で切り替わる。修復可否判定は `Test-ManagedProjectionJunction`・`Test-ManagedSenpiJunction` を再用する。旧原本を向くリンクも管理対象投影物として修復可能に含め（REQ-099-012）原本候補外は自動置換しない。修復はジャンクションの削除・再作成に限定し旧原本側の実体を移動・削除せず依存生成・通信を行わない。dry-run は予測表示のみで check・dry-run はリンク先を変更しない（REQ-050-005）。修復予定ありの dry-run 終了コードは 0、check の乖離は 1。apply は検出乖離を解消し同一条件の check 再実行で残存しないことを収束とする（REQ-050-015、REQ-058-006）。衝突・修復失敗の apply を正常終了にしない。自己修復は LocalMode・通常版の両方に適用され種別切り替え後の旧接続先残存は apply 再実行で復元される。管理対象外リンク・実ディレクトリ・repo-local 資産の保護は本 Design「stale 管理投影物の廃止時クリーンアップと同期完了条件」を参照（REQ-058）

REQ-009-042 が要求するヘルプの3モード説明もこの定義に従い、clone 軸の説明を含まない。
