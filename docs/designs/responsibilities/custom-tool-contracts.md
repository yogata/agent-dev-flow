---
title: Custom Tool 操作契約
status: accepted
created: 2026-08-24
updated: "2027-01-01"
---
<!-- ADF-COVERS(design): REQ-009-051, REQ-052-012, REQ-052-013, REQ-052-014, REQ-052-015 -->
<!-- ADF-COVERS(design): REQ-052-016, REQ-052-017（障害局面の書込み経路限定と診断手順分類の操作契約設計） -->
<!-- ADF-COVERS(design): REQ-052-018（issue_close の終了前提の Tool 実行境界設計） -->
<!-- ADF-COVERS(design): REQ-052-019（プロセス内同期起動の非表示指定と respawn contingency の関係整理） -->
<!-- ADF-COVERS(design): REQ-011-030, REQ-011-036, REQ-011-037, REQ-011-038, REQ-011-039, REQ-011-040, REQ-134-001, REQ-134-002, REQ-134-003, REQ-134-004, REQ-134-005, REQ-134-006, REQ-134-008, REQ-134-009 -->
<!-- ADF-COVERS(implementation): REQ-011-001, REQ-011-002, REQ-011-003, REQ-011-005, REQ-011-008, REQ-011-009, REQ-011-013, REQ-011-014, REQ-011-015, REQ-011-020, REQ-011-021, REQ-011-022, REQ-011-023, REQ-011-024, REQ-011-025, REQ-011-026, REQ-011-031, REQ-011-032, REQ-052-001, REQ-052-002, REQ-052-003, REQ-052-004, REQ-052-005, REQ-052-008, REQ-052-009, REQ-052-010, REQ-052-011 -->
<!-- ADF-COVERS(implementation): REQ-127-005 -->
<!-- ADF-COVERS(implementation): REQ-128-001（移管記録の現行化・移行期記述と draft 固有識別子の除去の実装対応） -->

# Custom Tool 操作契約

Git、GitHub、外部ソース（URL、Git リポジトリ等）からの取得等の構造化された副作用操作を担う Custom Tool の操作契約と失敗時動作を所有する
（REQ-052）。

本 Design は REQ 要件行を逐語複製しない。REQ 行は ID で参照し、Tool 操作契約の視点で再構成して記載する。

## 対象操作の境界（初期セット）


操作カタログ（22 操作）、VERIFY 適用、一覧完全性、失敗分類の判定規則、GitHub版 / Local版等価性、操作カタログの完全列挙は [操作カタログ（対象操作の境界（初期セット））](references/operation-catalog.md) に記載する。

### issue_close の終了前提（Case Issue）

issue_close は、対象が Case Issue（case role の Issue）である場合、終了操作の前提として機械受理の判定記録を検証する。判定記録は case-close 機械工程が生成し、決定的な保存場所（メイン repo root の `.agentdev/close-acceptance/issue-{NNNN}.json`）に置かれる。Tool は呼出元の申告を受け取らず、自ら記録を読み取り、対象 Issue 番号と判定対象版（close 時点の対象を識別する版情報。様式はライフサイクル Design が所有）への束縛と判定内容（変更後の正規完了判定に基づく機械受理の成立）を検証してから副作用を実行する。記録が存在しない、読み取れない、対象 Issue または対象版と一致しない（過去の合格結果の再利用を含む）、判定が不成立のいずれかの場合は副作用を実行せず構造化失敗を返す（fail-closed、REQ-052-004 と同型）。追跡Issue（tracking role）の終了には本前提を適用しない。記録の保存場所はメイン repo root に固定し、Tool は worktree コンテキストから呼び出された場合も main repo root 側の保存場所へ解決する（呼出側の cwd に依存しない単一の決定的解決規則）。判定記録の様式・保存場所・回収は検証に伴う一時資材の取扱いと後片付け責任 Design が所有する。同一マシン上の呼出元による判定記録の偽造防止は本契約の対象外（事故的迂回と規律欠落の抑止を対象とする）とし、生 gh WRITE の迂回検出は REQ-052-002 の既存 Plugin/Hook guard が担う。

## 迂回防止

Plugin / Hook（tool.execute.before 等）により、生 gh WRITE 等の正規経路迂回を検出・拒否できる。
禁止範囲（読み取り系の許容等を含む）は本 Design が所有する。

読み取り系の許容: agentdev_gh の読み取り操作が operation-failed（安全ページ上限到達等）で継続不能になった場合の contingency として、読み取り専用 gh CLI の手動実行（gh issue list --search 等、読取形式に限定）を許容する。書込み系（作成・更新・クローズ・merge・comment）の直接実行は許容しない（gh api の読取り・書込みの区分は後述の「gh api の副作用分類境界」に従う）。この許容に基づき、配布 reference（agentdev-issue-management/references/issue-operation-safety.md、agentdev-workflow-case-open/references/definition-pr-and-idempotency.md）における読取系 gh 直記述は IR-053 の例外パス（IR053_EXEMPT_PATHS）として登録する（REQ-095-003 の contingency 原則に基づく）。

gh api の副作用分類境界: 検出器（gh-write guard）の gh api に対する禁止範囲は次の分類に従う。(1) 明示的な書込みメソッド指定（--method / -X の POST・PATCH・PUT・DELETE）を含む gh api は書込みとして拒否する。(2) フィールド系・入力系オプション（-f/--raw-field、-F/--field、--input 等）を含み、かつ明示的な GET 指定を含まない gh api は暗黙 POST として書込みとして拒否する（gh CLI の既定動作: パラメータ追加時の既定メソッドは POST に切替わる）。(3) 明示的な GET 指定と併用するフィールド系オプションは読み取りとして許容する（gh CLI は --method GET 指定時パラメータをクエリ文字列として送る）。(4) 判定要素の解析が不能または曖昧な組合せは書込み側に分類して拒否する（検出器の over-block 許容・under-block 不許容の方針）。境界の変更による見逃しの増加を許容せず、変更前に拒否した書込みの各ケースが変更後も拒否されること（ケース単位の対応づけ。件数の比較では代替しない）と、許可対象の読取りが通過することの両方を検出器試験で証明する。検出器は本境界に従って実装し、検出器実装が境界を先行して決定しない。

respawn 検討（起動環境障害の contingency）: 起動環境障害（harness 内 spawnSync 失敗等）の劣化サイクル再発により、障害の持続で時間窓が枯渇する場合、読み取り系 gh CLI の手動実行に加えて、harness 再起動（respawn）による起動環境の再読込を contingency として検討対象とする。respawn の実行契機は劣化サイクルの定量観測（再発までの呼出数・再発局面）が根拠となり、respawn 後は軽量な読み取り操作での疎通確認を前置する。実行契機の判定基準と疎通確認の手順、および respawn で解消しない場合の縮退運用パターン（委譲前疎通確認・最小副作用単位分割と durable state 先行・write-proxy payload の標準配置・gh exit 66 恒常失敗時の bash gh 例外手順と証跡様式）は、配布 reference（agentdev-issue-management/references/issue-operation-safety.md）の「劣化サイクルの定量観測と縮退運用パターン」節が所有する。本 Design は contingency としての位置づけ（respawn は正規経路 `agentdev_gh` への復帰を前提とした検討対象であり、正規経路の代替としないこと）を記録する（REQ-052-015）。

コンソールを持たない実行環境で発生する同期起動失敗は、`agentdev_gh` 内の全 `spawnSync` 呼び出しへの `windowsHide: true` 指定によって解消する。上記の respawn 検討は、それ以外の原因による起動環境障害への contingency として維持する（REQ-052-019）。

Plugin / Hook の設定契約:

- 強制境界 Plugin の設定は環境変数経由で行う。gh-write-guard Plugin は `AGENTDEV_GH_WRITE_GUARD_CONFIG`（JSON、`enforcedTools` 一覧）を受け付け、未設定時は既定の強制対象で動作し、設定を解釈できない場合は対象副作用を実行せず fail-closed で拒否する（REQ-052-004）。gh-tool Plugin は `AGENTDEV_GH_REPO` で対象リポジトリを指定できる。リポジトリ解決に失敗した場合、failure detail には試行した解決手段（環境変数、gh repo view）、外部コマンドの終了コードと stderr の要因を診断情報として含め、環境変数設定による解決手続きへの導線を維持する（REQ-052-013）
- 正規経路の Custom Tool 名は `agentdev_gh`（GitHub Issue / PR 操作）である。配布物の実行手順はこれらのツール名を経由し、生 gh WRITE の直接実行を正規経路としない（REQ-011-021、REQ-052-010）

## 詳細仕様の所在（references/）

上記以外の操作契約の詳細仕様は references/ 配下の個別文書へ分離されている（遅延読み込み）。

- [操作カタログ（対象操作の境界（初期セット））](references/operation-catalog.md) — 22 操作のカタログ、VERIFY 適用、一覧完全性、失敗分類の判定規則、GitHub版 / Local版等価性、操作カタログの完全列挙。
- [操作契約の構成要素](references/operation-contract-elements.md) — 入力契約、失敗分類、runner 応答 before 契約の契約要素。
- [pr_merge の一時的失敗の扱い](references/pr-merge-retry.md) — 再試行条件、待ち時間、回数の契約。
- [本文のファイル入出力と sha256 照合](references/body-file-io-and-sha256.md) — body_file の入力契約とパスの境界、sha256 照合、Comment 操作の本文ファイル入出力を含む。
- [ローカル版実装差し替え](references/local-implementation-swap.md) — Local 実装の正規原本と正規所有の位置づけ。
- [v4 adapter 経由の harness 接続](references/v4-adapter-harness-connection.md) — Harness/Backend adapter 境界経由の接続、Codex・Antigravity の GitHub 接続を含む。
