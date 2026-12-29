---
title: 導入スクリプトの使いやすさ詳細
status: accepted
created: 2026-08-02
updated: "2026-12-28"
---
<!-- ADF-COVERS(implementation): REQ-009-001, REQ-009-003, REQ-009-004, REQ-009-005, REQ-009-040, REQ-009-041, REQ-009-042, REQ-009-043, REQ-009-044, REQ-009-046, REQ-009-047, REQ-009-048, REQ-009-049 -->
<!-- ADF-COVERS(implementation): REQ-009-040, REQ-009-041, REQ-009-042, REQ-009-043, REQ-009-044 -->
<!-- ADF-COVERS(design): REQ-009-053, REQ-009-054 -->

# 導入スクリプトの使いやすさ詳細

本 Design は REQ-009（配布基盤と導入モデル）の要件行 REQ-009-040〜043 を具体化する、
導入系公開入口（scripts/install.ps1、scripts/self-sync.ps1）の使いやすさ詳細を定義する。
install.ps1 -Mode check は旧状態確認専用スクリプト（check-consumer-opencode.ps1）の検査能力を包含する（REQ-050-004）。

## 詳細仕様（references/）

- [対話ウィザード](references/wizard-and-mode-behavior.md#対話ウィザード)
- [dry-run/check/apply の技術的差](references/wizard-and-mode-behavior.md#dry-runcheckapply-の技術的差)
- [cwd 安全化](references/cwd-safety.md#cwd-安全化)
- [-LocalMode の判断基準](references/advanced-options-and-comment-help.md#-localmode-の判断基準)
- [上級者向けオプション](references/advanced-options-and-comment-help.md#上級者向けオプション)
- [#Requires と comment-based help の両立](references/advanced-options-and-comment-help.md#requires-と-comment-based-help-の両立)

## install.ps1 -Mode check の検査カタログ

`scripts/install.ps1 -Mode check` は、旧状態確認専用スクリプト（scripts/check-consumer-opencode.ps1）が提供していた検査能力を包含する（REQ-050-004）。
能力の欠落がないことを確認可能な形式の継承一覧を次に示す。

| 検査能力 | 旧 check-consumer-opencode.ps1 | 旧 install.ps1 -Mode check | 統合後 install.ps1 -Mode check |
|---|---|---|---|
| 失効シンボリックリンク・リンク切れ検出（REQ-009-005） | 提供していた | 提供していた | 継承する |
| 配置先リンク先不整合検出（REQ-009-005） | 提供していた | 提供していた | 継承する |
| junction 解決先一致（wrong target）検出 | 提供していた | 提供していた | 継承する |
| リポジトリ種別判定と報告（runtime-package-boundary のリポジトリ種別判定基準） | 提供していた | 提供していた | 継承する |
| チェックアウト検証（usable checkout 判定、REQ-009-047/048） | 提供していた | 提供していた | 継承する |
| local mode リンク状態検出（consumer-generated 判定） | 提供していた | 提供していた | 継承する |
| 版（commit/branch）報告（.git 存在時のみ、不在時 unknown。REQ-009-048） | 提供していた | 提供していなかった | 継承する |
| orphan 検出（管理対象から外れた agentdev 配置物の検出） | 提供していた | 提供していなかった | 統合により新たに含める |

install.ps1 -Mode check は旧来の install における check が含めなかった orphan 検出を、統合により新たに含める。
check は管理対象ファイルを変更しない（REQ-050-005）。

管理物判定不能物（reparse data 不参照・ターゲット解決不能の junction 等）は [INFO] で報告し、乖離（DRIFT / UNMANAGED）には数えない。check の終了コードには反映しない（非破壊報告）。

### 機械工程 script の実行時前提の導入時検証（REQ-009-053、REQ-009-054）

check モードは静的構成検査に加えて、配布物の主要な機械工程 script（定義PR準備、定義PR受入検査、クローズ機械工程、横断依存検査）の実行時前提の不一致を導入時に検出する。検証は各 script の副作用のない入力検証 dry-run 入口（入力 JSON の検証のみを行い、worktree 作成・ファイル変更・ゲート実行を行わない入口）または同等の手段によって行い、check モードの非破壊契約（REQ-050-005）を維持する。

- 検証対象 script の範囲と各 script の dry-run 入口の仕様は配布 skill の script 契約（scripts/README.md 等）が所有し、本節は検出契機と報告形式を定める
- 検出した前提の不一致（必須ゲートの不在、入力書式の不整合、解決不能なパス形式等）は既存の divergence 報告形式で報告し、check の終了コードに反映する。検証自体の実行失敗（script の不在、入口契約の不整合）は検証不能として報告し、成功扱いとしない
- dry-run 入口を持たない機械工程 script に対しては、入力検証相当の検証方法（入力 JSON の契約検証、依存ツールの存在確認）を script 契約に定めてから check の検証対象へ組み込む

- 検査入力は、配布先の実際の consumer 条件のうち書式・存在・パス条件の水準を表現する fixture で構成する: 有効な書式の REQ 行 ID のサンプル（Case 非依存の値）、consumer 配置に実在するゲート実行体の参照、解決可能なパス。Case 固有のフィールド（PR 番号、ブランチ、definitionEdits、unclosed_cases 等）を導入時に要求せず、検査自体をエージェントの事前準備に依存させない（機械的な probe として自己完結する）。空 JSON の受理拒否、bun の起動、script ファイルの存在、対象集合が空の入力の受理を、実行時前提の検証成立の証拠としない。入力書式の契約は script 契約の既定に従い、検査入力は、検証対象 script の入力検証経路（--validate-input）が必須とする品質ゲート等の必須入力を過不足なく含み、検証対象 script 側の必須入力の追加・変更に追随する。検査入力の陳腐化に起因する誤 divergence を導入時整合検査の報告に含めない
- 検証は前提が揃う正例と前提を欠く負例の対照で成立を確認する。不足条件は隔離複写または fixture で構成し、producer 原本を移動・削除せず、管理対象ファイルを変更しない（REQ-050-005）
- 機械工程検査節の検出結果は節見出しと検証対象ごとの結果行で判読可能に報告する。終了コードへの反映と divergence の統一集約（本節の既存規定）を維持しつつ、機械工程検査節は installer 全体の他の divergence の有無に依存せず節単独で検出結果を判読できる
- 検査入力 JSON の一時配置は対象 script 契約の置き場所指針に従う。横断依存検査の検査入力は workspace 外一時領域へ置かず、project root 内の契約に従う位置へ置く

## 適用範囲

- 対象: scripts/install.ps1、scripts/self-sync.ps1 の
  使いやすさ詳細（ウィザード、cwd 検査、ヘルプ、上級者向けオプション、検査カタログ、誤実行防止案内）
- 対象外: junction 作成、clone、orphan 検出、VERIFY 等の核心ロジック
  （runtime-package-boundary.md 参照）

## v4 adapter 境界への接続

導入スクリプト（install/self-sync）が扱う配備形態（junction・copy・投影構造）は v4 の Harness/Backend adapter 境界（ADF v4 実装責務境界 Design・DEC-073）の配備層に属する。スクリプトの使いやすさ契約（本 Design 既有）は不変である。

定義の所有は responsibility-boundaries へ参照する。既存節は不変とする。
