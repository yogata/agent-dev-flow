---
name: agentdev-workflow-inspect-docs
description: "inspect-docs workflow 本体。docs と配布物の意味整合性診断と検出事項の処分を制御する。USE FOR: docs 横断診断と REQ 構造診断の公開知識節の参照、skill 構造診断（診断単位）の会話経由での利用。DO NOT USE FOR: 診断工程・処分工程の単独起動（対応する /agentdev/* コマンド経由で利用すること）。"
---

# inspect-docs workflow スキル

inspect-docs workflow の実装本体である（backlog-auto stage 1 が Workflow Skill 連携で駆動する内部 workflow）。
docs 全体（REQ/Decision/Design/guides/README）と配布物の意味整合性診断から、検出事項の `.agentdev/backlog/inspect/inbox/` 出力、`.agentdev/backlog/inspect/` 配下の git 永続化、完了報告までを診断工程として所有し、検出事項の分類と処分（inspect-promote。backlog-auto stage 2 inspect 系統の再開委譲先）を処分工程として所有する。

inspect-docs の呼出元は backlog-auto workflow（stage 1。診断工程。stage 2 は処分工程を再開委譲）であり、入出力契約・ガードレールは本スキルと inspect-docs Design が所有する（責務3層分化と1:N分割原則、検出と診断の要件〔命名統一・diagnostics 命名限定・inbox 出力と reject 即時削除〕）。処分工程の契約の正規情報源は内部 workflow の Design である inspect-promote Design である。

## Workflow Skill の型と節の区分（担当 workflow 名: inspect-docs）

本スキルは標準型の Workflow Skill であり、診断工程と処分工程（inspect-promote）を内部工程として併せ持ち、docs 横断診断と REQ 構造診断を公開知識節として併せ持つ（workflow-skill-model Design「Workflow Skill の公開知識節」節の例外）。

- **公開知識節（workflow STEP を持たない）**: 「docs 横断診断の判断基準」「REQ 構造診断の判断基準」。他の Workflow Skill と Capability Skill から名レベルで参照される宣言的定義と判断基準のみを持ち、制御構造（STEP 順序、分岐、停止条件）を持たない
- **内部工程（STEP を持つ）**: 診断工程と処分工程。開始条件、入出力、停止条件を工程単位で宣言する。診断工程は read-only-diagnostic 型と同じ節構成を持ち、STEP model の対象外である。処分工程は STEP model の resume point を持つ
- **診断単位（独立の工程としない）**: skill 構造診断。診断工程の内側に置く読み取りと診断結果の出力に限定する診断単位であり、会話経由と docs-check からの route の入口を持つ

参照元の Workflow Skill と Capability Skill は、本スキルの名前と用途だけを知り、節の内部構造（references/ 配下のファイル、見出し、Step 名）へ依存しない。

## 診断工程（内部工程。STEP model 対象外）

診断工程は検査対象を直接修正しない読み取りと診断結果の出力に限定する工程であり、read-only-diagnostic 型と同じ節構成を持つ。STEP model の対象外である。
**開始条件**: 診断工程の実行開始（backlog-auto stage 1 からの駆動、または inspect-docs command の実行開始）。
**停止条件**: 「診断工程の終了条件」節のとおり。

- STEP ラベルは順序ラベルであり、resume point ではない。**STEP resume point / export / import を持たない**。
- 工程は先頭から通しで実行する。中断が発生した場合は診断工程を最初から再実行する（診断は対象の読み取りと検出事項ファイルの生成のみの冪等な処理であり、再実行で同等の結果を得る）
- 会話コンテキストを権威情報源とする再開点の再構成、状態の export / import を診断工程は定義しない

### 入力

- なし（実行時に全対象成果物を自動スキャン）

### 出力

- 診断結果（セッション内テキスト出力 + `.agentdev/backlog/inspect/inbox/inspect-docs-finding-{timestamp}.md`）
- 検出事項リスト（観点、対象、根拠、source-of-truth 判定、推奨経路）

### 副作用

- `.agentdev/backlog/inspect/inbox/inspect-docs-finding-*.md` の生成
- `.agentdev/backlog/inspect/` 配下の変更に限る git commit/push（commit message: `chore(agentdev): capture inspect-docs finding`）
- 検査対象（docs/、`.opencode/`）のファイル変更は行わない

## 3層責務（deterministic check / semantic diagnosis / finding disposition）

| 層 | 担当 | 本スキルの位置づけ |
|---|---|---|
| deterministic check（機械的検査） | docs-check 等の機械検査レイヤ、決定的検証スクリプト | 対象外。機械的パターンマッチングで判定可能な検査を重複して保持しない |
| semantic diagnosis（意味診断） | inspect-docs workflow（本スキルの診断工程）、skill 構造診断（本スキルの診断単位） | **本スキルの担当**。docs 体系の意味整合性を診断し検出事項として出力する |
| finding disposition（検出事項の分類・採用） | inspect-promote workflow（本スキルの処分工程） | **本スキルの担当**。検出事項の分類・採用・保留・却下とユーザー承認を処分工程として処理する |

## 診断工程の制御平面（工程一覧）

診断工程の工程一覧を次に示す。
STEP ラベルは工程順序の整理ラベルであり、**resume point ではない**（診断工程の STEP model 対象外条項）。

| STEP | 名称 | 開始条件 | 結果 | 詳細 reference |
|---|---|---|---|---|
| STEP-1 | スキャン対象の収集 | command 実行開始 | 収集済み対象一覧 | [references/scan-and-doc-diagnostics.md](references/scan-and-doc-diagnostics.md) |
| STEP-2 | REQ 体系・文書種別別意味診断 | 対象一覧確定 | REQ/Decision/Design/guides/README の診断結果（診断担当への並列委譲と fan-in 統合後） | [references/scan-and-doc-diagnostics.md](references/scan-and-doc-diagnostics.md) |
| STEP-3 | 配布物整合性検査・route 判定 | STEP-2 完了 | 配布物診断結果、docs-check route 候補、未処理 artifact 確認結果 | [references/distribution-check-and-output.md](references/distribution-check-and-output.md) |
| STEP-4 | 検出事項出力・永続化・完了報告 | STEP-1〜3 の診断結果確定 | 検出事項ファイル、`.agentdev/backlog/inspect/` commit/push、完了報告 | [references/distribution-check-and-output.md](references/distribution-check-and-output.md) |

### 工程間の依存と分岐

- STEP-1 → STEP-2 → STEP-3 → STEP-4（分岐なし、常に同一順序で実行）
- スキャン対象ディレクトリが存在しない場合は該当カテゴリを空として扱い警告を出力する（エラー処理は各工程 reference 参照）

## 診断工程 STEP-2 意味診断の並列委譲構造

診断工程 STEP-2 の意味診断（REQ 体系/6観点、Design、Decision/guides/README）は、範囲が重複しない診断担当への並列委譲で実行する（inspect-docs の意味診断並列化要件）。

- **診断担当分割**: 対象の文書種別で範囲が重複しない診断担当（REQ 体系/6観点担当、Design 担当、Decision/guides/README 担当）へ分割する。大きすぎる範囲は完了できる単位へ切り分ける。6観点の網羅確認は fan-in 後に親が行うため、担当の切り分けは網羅性を損なわない
- **候補整理の前置**: 委譲に先立ち、docs-check（利用可能な環境での実行結果の取り込み）、README 索引、`rg`、正規成果物の直接読取の既存手段で候補を収集し、診断担当ごとの対象範囲と根拠箇所（file:line 形式）へ整理して委譲時に明示する
- **委譲方式の選択**: 同期委譲で完了できる単位では同期方式を利用する。完了できない単位では非同期委譲を用い、子の完了まで親の実行コンテキストを維持する（親は子の完了待ちを明示し、背景子の中断を検出した場合は当該担当のみを再委譲する）
- **読取専用と親の単一 writer**: 診断担当は読取専用であり、検査対象ファイルを変更しない。横断矛盾判定、候補の重複排除、既知 defer/false positive 照合、6観点の網羅確認、finding の生成、git 永続化は親が単一 writer として実施する
- **失敗担当の識別と再実行**: 委譲ごとに担当識別子で結果を回収し、失敗した診断担当だけを同一対象範囲・同一根拠一覧で再委譲する。親による全系統の全面再診断は行わず、失敗回避のための全体逐次化も行わない
- **配布物診断は対象外**: 配布物整合性検査（STEP-3）は並列化の対象外であり、STEP-2 の fan-in 完了後に従来どおり実行する
- **現行工程順序の維持**: 並列化は STEP-2 内の意味診断に限定する。STEP-1 → STEP-2 → STEP-3 → STEP-4 の工程順序と診断工程の節構成・冪等性は変更しない
- **起動手段**: 診断担当の起動手段、待機、並列実行制御の具体は harness 責務であり、AGENTS.md（ハーネス選定）に従う

担当分割表、委譲 prompt 要素、fan-in 手順、失敗再実行手順の詳細は [references/scan-and-doc-diagnostics.md](references/scan-and-doc-diagnostics.md) を参照する。

## 処分工程（inspect-promote）

処分工程（inspect-promote）は `.agentdev/backlog/inspect/inbox/` の検出事項を分類（promote/defer/reject）し、採用した検出事項を `.agentdev/backlog/inspect/promoted/` へ保存、却下した検出事項を即時削除、見送りを inbox に残置する内部工程である。`--auto` 明示 opt-in 時は自動 promote 対象カテゴリに合致する検出事項を `.agentdev/backlog/intake/promoted/` へ自動投入する。呼出元は backlog-auto workflow（stage 2 inspect 系統）であり、stage 2 は本工程を再開委譲する。処分工程の契約の正規情報源は内部 workflow の Design である inspect-promote Design である。
**開始条件**: 処分工程の実行開始（inbox に未分類の検出事項が存在する。backlog-auto stage 2 からの再開委譲を含む）。
**停止条件**: 「処分工程の終了条件」節のとおり。
**STEP model resume point を持つ**: STEP-1〜STEP-8 の制御平面（STEP 一覧）と STEP 間の依存・分岐は [references/step-control-plane.md](references/step-control-plane.md)、各 STEP の詳細手順は [references/inbox-scan-and-classification.md](references/inbox-scan-and-classification.md)、[references/auto-promote-and-review.md](references/auto-promote-and-review.md)、[references/hitl-and-disposition.md](references/hitl-and-disposition.md) を参照する。

### 入力

- `.agentdev/backlog/inspect/inbox/*.md`（検出事項ファイル群）
- `--auto`（省略可能）: 自動 promote 対象カテゴリに合致する検出事項の自動 promote を有効化する明示 opt-in。省略時は従来の手動分類フローのみ

### 出力

- `.agentdev/backlog/inspect/promoted/*.md`（手動 promote 採用済み、RU 化対象）
- reject 検出事項は即時削除（reject 時の commit message に却下理由を含める、監査証跡の補強）
- `.agentdev/backlog/intake/promoted/inspect-auto-*.md`（`--auto` 時の自動 promote 成果物。backlog-review へ流入）
- `.agentdev/backlog/inspect/promoted/auto-promote-log.md`（`--auto` 実行ログ。append-only）
- セッション内完了報告

### 副作用

- `.agentdev/backlog/inspect/`（inbox 削除・残置、promoted/ 保存、auto-promote-log 更新）と `.agentdev/backlog/intake/`（promoted/ 投入）配下のファイル作成・削除
- 上記配下に限る git commit/push（commit message: `chore(agentdev): promote inspect findings`）
- 検出事項の分類確定状態とユーザー承認状態は永続状態（ファイル配置）として保持する

### resume protocol（STEP resume point と会話記憶非依存）

- 各 STEP の再開点は永続状態から再構成する（`<foundations/durable-state-and-recovery>` Design の優先順位に従う）
- **検出事項ごとの分類確定状態の再構成**: inbox に残存する検出事項は未確定（STEP-3 分類から再開）、`.agentdev/backlog/inspect/promoted/` に保存済みの検出事項は promote 確定（再保存しない）、auto-promote-log 記載済みかつ `.agentdev/backlog/intake/promoted/inspect-auto-*.md` 投入済みは自動 promote 確定（再投入しない）、inbox から削除済みは reject 確定（復元しない）、inbox 残置かつ処理実行済み報告があるものは defer 確定
- **HITL 承認状態**: 承認は処理実行（STEP-7）の完了状態から逆算して再構成する。処理実行が済んでいない検出事項は未確定と扱い、確定（STEP-6 の自律確定判定と HITL 確定）から再開する。自律確定項目にユーザー承認は存在しないため、再開時は判定基準に従い再判定する
- 自然言語の前 STEP result のみに依存した再開を行わない

### 共通制約（処分工程の必須ゲート）

- **HITL 承認必須**: 自動 promote 対象（`--auto`）と自律確定対象（次節の判定基準に従う）を除き、ユーザーの明示的な承認なしに採用済み成果物を生成しない（`POL-promoted-artifact-requires-approval`）
- **reject は即時削除**: `archive/rejected/` への移動は廃止。即時削除以外の取扱を禁止し、reject 時の commit message に却下理由を含める（command 不変条件）
- **defer は inbox 残置**: defer となった検出事項を `.agentdev/backlog/inspect/inbox/` から移動しない（command 不変条件）
- **`--auto` は明示 opt-in の場合のみ有効**: 省略時は自動 promote を一切行わない。自動 promote 対象は responsibility-boundaries Design（extension 経由）が定義する自動 promote 対象カテゴリに合致する検出事項のみとし、意味判断、曖昧な分類、Decision 要否判断を含む検出事項は手動分類へ回す（command 不変条件）。通常の backlog-auto 実行によって `--auto` を暗黙的に有効化しない
- **実行ログ**: `--auto` 実行の都度、投入対象、根拠を `.agentdev/backlog/inspect/promoted/auto-promote-log.md` に記録する（command 不変条件）
- **adversarial-review は任意助言手段**: 必須工程、QG、承認ゲート、統制ゲートとして導入しない。呼出失敗時は silent skip を禁止し、従来フロー（HITL 確定）を維持する

### 自律確定の判定位置とHITLフォールバック

判断確定の境界は共通原則（ADF判断アーキテクチャの確定権限3分類）に従う。自律確定可否の判定基準（人間判断への引き上げ条件の完全な一覧と promote 系への適用）は横断契約Design（responsibility-boundaries Design「HITL 判断確定原則」節、extension 経由で解決）が集約所有し、本スキルは判定表を重複保持しない。

- **判定位置**: 分類・検証（STEP-3）と必要な adversarial-review（STEP-5）を経た後、取得可能な根拠から promote / defer / reject を正規契約からの導出または委譲された裁量の範囲で確定できる検出事項は、ユーザー承認なしで確定する（inspect-promote の自律確定と HITL 限定条項）
- **部分自律確定**: 同一実行内に自律確定可能項目とユーザー判断必要項目が混在する場合、未決項目に依存しない項目を先行確定し、ユーザー判断必要項目のみ HITL 対象とする（inspect-promote の自律確定と HITL 限定条項）
- **`--auto` fast path との区別**: `--auto` fast path（自動 promote 対象カテゴリの事前定義による早期処理、明示 opt-in）と通常経路の自律確定（レビュー・検証を経た最終確認省略）は別概念とする。通常の実行によって `--auto` を暗黙的に有効化しない（自動昇格の明示オプトイン要件）
- **報告形式**: 判定結果、主要根拠、HITL不要と判断した理由は既存の分類結果と実行報告（STEP-8 完了報告）を優先利用して報告し、新規永続成果物を必須としない

### 処分工程の終了条件

- 全検出事項が promote（promoted/ 保存 + inbox 削除）/ reject（即時削除）/ defer（inbox 残置）/ 自動 promote（`.agentdev/backlog/intake/promoted/` 投入 + ログ記録）のいずれかに確定している
- `.agentdev/backlog/inspect/` と `.agentdev/backlog/intake/` 配下の変更が commit/push 済みである（変更なし時は「変更なし」報告済み）
- 完了報告 template（`.opencode/commands/agentdev/templates/inspect-promote/standard.md`）に従い、promote/defer/reject/auto-promote の判定結果と後続 route（`--auto` 実行時は投入件数、投入先一覧、ログパスを含む）を報告した
- 自律確定した検出事項の判定結果、主要根拠、HITL不要と判断した理由を完了報告に含めている（新規永続成果物を必須としない）

## 公開知識節（docs 横断診断と REQ 構造診断）

本節は公開知識節である（workflow STEP を持たず、制御構造〔STEP 順序、分岐、停止条件〕を持たず、宣言的定義と判断基準のみを持つ。担当 workflow 名: inspect-docs）。診断工程の実行が本節の判定基準を参照し、本節自体は制御しない。他の Workflow Skill と Capability Skill は本節を名レベルで参照できる（参照元は節の内部構造〔references/ 配下のファイル、見出し、Step 名〕へ依存しない）。

### docs 横断診断の判断基準

docs 全体（REQ/Decision/Design/guides/README）と配布物の意味整合性を横断的にスキャンして診断対象を特定し、専門診断単位へルーティングする判断基盤である。横断診断カテゴリ、共通証拠構造、共通 finding 出力契約、文書種別別診断へのルーティングを一次所有する。
REQ 固有の SPLIT/MERGE/MOVE/DUPLICATE/RETIRE/DRIFT 診断は再定義せず REQ 構造診断（下記）へルーティングする。文章表層検査は各リポジトリの textlint 運用が担い、本節はこれを保持しない。診断は docs 横断の意味診断に限定し、検査対象を直接修正しない。修正案は route として提示し、実装、保存、自動整形は行わない。

- **横断診断カテゴリとルーティング**: カテゴリ一覧、横断スキャン観点、ルーティング先、安定契約例外候補の抽出方針は [references/diagnostic-categories.md](references/diagnostic-categories.md)、ルーティング表と委譲規則は [references/diagnostic-routing.md](references/diagnostic-routing.md)、REQ 関連カテゴリの横断スキャン詳細は [references/req-related-categories.md](references/req-related-categories.md)、状態乖離 DRIFT の判定基準は [references/drift-categories.md](references/drift-categories.md)、配布物統合性の検査パターンとルーティング詳細は [references/distribution-integrity-category.md](references/distribution-integrity-category.md)
- **共通証拠構造と finding 出力契約**: finding schema フィールド、severity 分類、信頼度、出力ファイル契約（`.agentdev/backlog/inspect/inbox/`）、NG 分類、source-of-truth priority、許可される副作用は [references/finding-output-contract.md](references/finding-output-contract.md)
- **cleanup モデルへの適用経路**: document-model Design（extension 経由）「恒久基準と非規範情報の整理」の cleanup モデル（6処置: KEEP、MERGE、REFERENCE、MOVE、RETIRE、INFERENCE）に対し、横断診断で cleanup 対象カテゴリに該当する記述を検出した場合は 6処置の候補を検出事項の推奨経路に併記して提示する。処置に伴う文書変更は行わない（診断専用）。cleanup モデルと処置契約の SSoT は document-model Design であり、本節は再定義しない
- **実行主体分類の誤認**: docs 配下の記述は docs 横断診断の意味診断（基準の原本は document-type-responsibilities Design「実行主体分類の査読基準」）で、配布物（Command/Skill 記述）は skill 構造診断（下記の診断単位）の診断観点で扱う

### REQ 構造診断の判断基準

REQ参照ID整合性、第一参照導線、現行/廃止/世代境界、6観点診断（SPLIT、MERGE、MOVE、DUPLICATE、RETIRE、DRIFT）、未処理成果物確認、問題候補出力スキーマの判定基準と検出シグナルを提供する判断基盤である。検査対象を直接修正しない診断専用であり、判定ロジックの提供のみを行い、ファイル変更や成果物処理は行わない。

- **判定基準の分割先**: REQ参照ID整合性確認、第一参照導線確認、現行/廃止/世代境界確認、Design分離基準違反検出、6観点診断（観点、検出シグナル、シグナルの意味評価）、未処理成果物確認、問題候補出力スキーマ7フィールドは [references/req-structure-review.md](references/req-structure-review.md)、配布物 ID 汚染検出と配布物統合性検出（構文健全性、文意保持、責務整合、NG 分類、docs-spec-rebuild-integrity Design 準拠）は [references/distribution-integrity-review.md](references/distribution-integrity-review.md)、Design 三層構造の整合性検出と HOW 除去後の acceptance-criteria 順位検証は [references/structure-consistency-review.md](references/structure-consistency-review.md)
- **cleanup モデル（6処置）と6観点診断の別軸性**: 6観点診断（REQ 体系の構造的問題を検出する軸）と cleanup 6処置（非規範情報の整理処置を表す軸）は別軸である。両者の対応関係は document-model Design が正規所有し、本節は再定義しない。REQ 内の内部実装方式（cleanup モデルの対象カテゴリ）の残留は Design 分離基準違反の検出シグナルとして扱い、検出事項には cleanup 6処置の候補を推奨経路に併記できる。処置に伴う文書変更は行わない（診断専用）

## 診断単位: skill 構造診断

skill 構造診断は診断工程の内側に置く診断単位であり、独立の工程としない（工程単位の節構成〔開始条件、入出力、停止条件の宣言〕は診断工程について宣言し、診断単位は制御構造を持たない）。Command/Skill 参照妥当性、Skill 粒度、Skill 構造、実行主体分類を検査対象とし、検査対象の定義ファイルを直接修正せずに診断する。読み取りと診断結果の出力に限定する。会話経由と docs-check からの route の入口を持つ。

### 制約

- ファイル変更（canonical docs、REQ/Decision/Design、Command/Skill/Template/Script）、Issue 作成、PR 作成、RU 保存、branch/ worktree 操作を行わない。許可される副作用は `.agentdev/backlog/inspect/inbox/inspect-skills-finding-{topic}.md` の生成、および `.agentdev/backlog/inspect/` 配下の git 永続化（commit/ push）のみ
- 診断結果はセッション内テキストで提示する
- 修正案は経路として提示し、実装、保存、自動整形は行わない

### 検出事項のエクスポート

診断結果を処分工程に引き継ぐ必要がある場合、`.agentdev/backlog/inspect/inbox/inspect-skills-finding-{topic}.md` に検出事項を書き出すことができる。
この検出事項は inspect ライフサイクル（`.agentdev/backlog/inspect/` inbox/promoted）の対象であり、処分工程への参照専用中間成果物である。
検出事項には概要（Summary）、対象範囲（Scope）、検出事項（Findings: id, target, classification, evidence, recommended_route, confidence, unresolved_questions）、初期是正方針（Initial Remediation Direction）、対象外（Out of Scope）、推奨 intake/ learning route を含める。

### 診断観点と判定基準の分割先

- 診断観点の一覧（USE FOR 照合、Skill 分割候補、実行主体分類の誤認、gh 直接記述の委譲漏れ、Custom Tool 操作契約整合、廃止 REQ/Design 由来の記述残置、意味的診断、文章品質、決定的破損等）は [references/diagnostic-perspectives-catalog.md](references/diagnostic-perspectives-catalog.md)
- 診断分類の定義は [references/diagnostic-classes.md](references/diagnostic-classes.md)
- 実行主体分類の誤認の判定基準は [references/execution-subject-misclassification.md](references/execution-subject-misclassification.md)
- Design 操作契約テーブルと操作契約実体のフィールド一致性は [references/spec-operation-contract-consistency.md](references/spec-operation-contract-consistency.md)
- SKILL.md frontmatter `name:` バッククォート検出の判定基準は [references/skill-frontmatter-name-backtick.md](references/skill-frontmatter-name-backtick.md)
- 意味的重複・矛盾・逸脱・欠落の判定基準と報告例は [references/semantic-diagnostic-perspectives.md](references/semantic-diagnostic-perspectives.md)、診断手順は [references/semantic-diagnostic-procedures.md](references/semantic-diagnostic-procedures.md)

### 判定ルール

1. Command は公開 API、入力、出力、ガードレール、高レベル導線を保持する
2. Skill は複数 Command で再利用できる判断基準、分類、プロトコルを保持する
3. Template は固定文言、出力構造、プレースホルダーを保持する
4. Script は決定的でテスト可能な検査や変換を保持する
5. references/* は Skill 本文を軽くするための必要時参照に限定する
6. Command から Skill を参照する場合は Skill 名までに留め、内部見出しや Step 名を参照しない
7. `USE FOR` に合致し、`DO NOT USE FOR` に衝突しない参照のみ妥当とする

### cleanup モデルへの適用経路

document-model Design（extension 経由）「恒久基準と非規範情報の整理」の cleanup モデル（6処置: KEEP、MERGE、REFERENCE、MOVE、RETIRE、INFERENCE）に対し、配布物に cleanup 対象カテゴリ（規範または非規範の地位が未宣言の references、移行証跡、リリース証跡等）に該当する記述を検出した場合は 6処置の候補を検出事項の推奨 route に併記して提示する。処置に伴うファイル変更は行わない（制約に従う）。cleanup モデルと処置契約の SSoT は document-model Design であり、再定義しない。

### NG 分類

配布物整合性検査（docs-spec-rebuild-integrity Design 準拠）で検出した事項には以下の NG 分類を付ける。各分類の定義、後続対象は同 Design の NG 分類表に従う。

| 分類 | 意味 |
|------|------|
| false positive | 検査ルールの誤検知 |
| pre-existing | 今回の変更以前から存在する既知の問題 |
| 今回修正対象 | 今回の変更で導入、残存した問題 |

### 出力形式

検出事項の報告形式は診断レポート（セッション内テキスト）、検出事項リスト（対象・観点・分類・根拠・推奨経路）、検出事項ファイル（`.agentdev/backlog/inspect/inbox/inspect-skills-finding-{topic}.md`）の3要素に適合させる。各検出事項は次の形で報告する。

```markdown
- Finding: [短い説明]
- Target: [Command または Skill]
- Perspective: [診断観点名（例: 意味的重複、実行主体分類の誤認、Skill frontmatter 整合 等）]
- Classification: [診断分類ラベル]
- Evidence: [根拠となる参照・本文要約]
- Recommended route: [command / skill / references / template / script / operation skill]
```

### 初期確認候補

初期レビューでは次の既知候補を優先的に確認する。候補は確定した検出事項ではなく、実ファイル読込後に判定する。

| 対象 | 参照先 | 初期分類候補 |
|------|--------|--------------|
| case-open | `agentdev-workflow-lifecycle` | full-skill-needed |
| intake-from-github | `agentdev-workflow-intake-promote`（公開知識節） | full-skill-needed |
| intake-promote | `agentdev-workflow-intake-promote` | full-skill-needed |
| req-define | `agentdev-req-file-manager` | reference-disclosure-needed |
| case-run | `agentdev-workflow-case-run` | full-skill-needed |
| learning-promote | `agentdev-workflow-learning-promote` | full-skill-needed |

## 主要 Capability Skill 連携

本スキルは次の Capability Skill を名レベルで参照する（配布成果物の skill 名レベル参照契約）。

- `agentdev-adversarial-review`: 処分工程の review 呼出（共通契約は同 skill が正規所有）
- `agentdev-git-worktree`: ドメイン状態永続化プロシージャ（並列実行安全ステージング含む）
- `agentdev-workflow-lifecycle`: commit message 規約（reject 時の却下理由記載含む）
- `agentdev-project-extensions`: project extension 読込（5セクション、fail-open）

docs 横断診断と REQ 構造診断の判定基準は本スキルの公開知識節（上記「公開知識節」節）が所有する。

## 候補探索（独立探索手段）

agentdev-traceability の coverage、impact、check を一般文書探索、構造診断、依存関係探索の用途に利用しない。
詳細は [candidate-exploration.md](references/candidate-exploration.md) を参照。

## 共通制約

- **診断工程は診断専用**: 診断工程で許可される副作用は `.agentdev/backlog/inspect/inbox/inspect-docs-finding-*.md` の生成と `.agentdev/backlog/inspect/` 配下の git 永続化のみ（command ガードレールの範囲。処分工程の副作用は「処分工程」節のとおり）
- **source-of-truth priority**: 現行 REQ > 承認済み Decision > Design > guides の順で矛盾を判定する（command 不変条件）
- **Design 参照は extension 経由**: document-model Design、docs-spec-rebuild-integrity Design 等の分類ポリシー・検査パターンは extension 経由で解決し、Design 内部パスを固定知識として参照しない

## 診断工程の終了条件（termination）

- 検出事項ファイル（`.agentdev/backlog/inspect/inbox/inspect-docs-finding-{timestamp}.md`）の出力が完了している
- `.agentdev/backlog/inspect/` 配下の変更が commit/push 済みである（変更なし時は「変更なし」報告済み）
- 完了報告 template（`.opencode/commands/agentdev/templates/inspect-docs/standard.md`）に従った報告を出力した（待ち行列滞留期間〔最古エントリ経過日数〕を付帯情報として含める）

## See Also

- **`agentdev-authoring`**: 配布成果物のオーサリング基準
- **`<workflows/workflow-skill-model>` Design**: Workflow Skill 固有契約の正規所有者（公開知識節と内部工程の併持の宣言方法を含む）
- **inspect-docs command**: 本スキルの呼出元（公開 interface・ガードレール・dispatch を所有）
- **inspect-promote Design**: 処分工程（inspect-promote）の契約の正規情報源
- **backlog-auto workflow**: 呼出元（stage 1 が診断工程を実行し、stage 2 の inspect 系統が処分工程を再開委譲する）
