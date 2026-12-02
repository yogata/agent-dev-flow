---
title: checker 実行契約と検出基盤規則
status: accepted
created: 2026-08-15
updated: "2026-11-18"
---
<!-- ADF-COVERS(design): REQ-010-009 -->
<!-- ADF-COVERS(implementation): REQ-002-035 -->
<!-- ADF-COVERS(implementation): REQ-010-062 -->
<!-- ADF-COVERS(implementation): REQ-010-010 -->
<!-- ADF-COVERS(design): REQ-018-004 -->
<!-- ADF-COVERS(implementation): REQ-061-037 -->
<!-- ADF-COVERS(design): REQ-061-037 -->
<!-- ADF-COVERS(design): REQ-010-084 -->
<!-- ADF-COVERS(implementation): REQ-060-006 -->
<!-- ADF-COVERS(design): REQ-007-016, REQ-060-001, REQ-060-002, REQ-060-003, REQ-060-007 -->
<!-- ADF-COVERS(design): REQ-010-078, REQ-010-079, REQ-010-082 -->
<!-- ADF-COVERS(implementation): REQ-010-078, REQ-010-079 -->
<!-- ADF-COVERS(design): REQ-047-011 -->

# checker 実行契約と検出基盤規則

検査プログラム（checker）の実行時に守る契約、検出対象の除外規定、宣言的データ YAML のスキーマ原則、detector の命名規約を
正規所有する。
配備先の一貫性（RU-0004 と RU-0007 で対象 checker が重複する両 RU の連携注記）を本 Design で担保する。

## 目的

実装済み checker 資産の実行手段、標準実行経路、検出対象除外規定、検出基盤の設計規則を契約化し、
検証実施の属人化と誤検出の反復を防止する。

## checker 共通実行契約

- 起動手段はスクリプト契約（integrity-contracts）に従い bun run で実行する
- 検証エンジン cli.ts（IR-056 として統合）の --scenario モードは、変更経路 routing 等の分岐候補探索における標準実行手段とする。
実行プロファイルは対象変更（extension、command、skill）の種別に応じて選択する
- 共通 CLI 契約（--help、--json、--dry-run、exit code 0/1/2、stdout 機械可読出力）に従う
- CLI 用分割スクリプト（`*_cli.ts` 等）は直接起動時にも検査を実行する top-level エントリポイントを持つことを標準とする。export-only のスクリプトは直接起動で無出力・exit 0 の無検証成功を生むため採用しない。check_distribution_boundary_cli.ts の正規起動経路は check_distribution_boundary.ts 経由（bun run、exit 0/1/2）であることを明示する
- integrity 規則を機械検査する checker（検証エンジン cli.ts、専用検査器、lint 系検査を含む）の出力は、適用した規則の識別子（IR ID）を必ず含める。出力から当該規則文書（rules/IR-NNN-*.md）へ機械的に対応できることを checker 実行契約の一部とする（B3-1、REQ-047-011）

## パターンマッチ・網羅検査設計の標準規約

checker の新規実装・修正時に適用するパターンマッチと網羅検査の設計標準を次のとおり確定する。

- 行全体マッチの統一: 検出パターンは行全体（`^...$` 相当）とのマッチで設計し、部分一致による誤検出を構造的に防ぐ
- 列挙ベース網羅検査と件数整合の二重確認: 対象集合の走査は列挙ベース（例: `Get-ChildItem -Recurse` + `-LiteralPath`、`fs.readdirSync` 再帰）で行い、列挙件数と期待件数の整合を突合する二重確認を持つ
- 階層 ID 検索の3点設計: 階層 ID（`REQ-NNN-NNN` 等）の検索は (1) 単独出現、(2) 行 ID としての先頭出現、(3) 前置一致除外（長い ID への部分一致を検出としない）の3点を満たす設計とする
- 宣言的データの silent skip 禁止: 宣言的データ（YAML）の読み込みでスキーマ不適合・未知キーを検出した場合、黙って読み飛ばさずエラーまたは警告として報告する。当該契約は契約テストで固定する

既存 checker のマッチ実装の一括変更は要求しない。本規約は新規実装・修正時の標準として適用する。

## 参照分離（references/）

単一トピック単位の詳細契約は次の references/ サブファイルへ分離した（REQ-125-011）。

- [検出対象除外と third-party Skill 境界](references/detection-exclusions.md)
- [宣言的データ YAML の schema 原則と運用](references/declarative-data-yaml.md)
- [再帰ファイル探索と CLI 引数解析の標準API移行](references/cli-standard-api.md)
- [bun test 実行形態契約](references/bun-test-execution.md)

## baseline 退避物の役割（baseline 機構撤廃後）

checker 実行 stdout の退避（ok/failures/stats 形式）は比較証跡としての役割を維持する。delta 検査用 BaselineFile（entries 形式）とその cap 更新・provenance 保全の契約は baseline 機構の撤廃（REQ-010-074/079、Epic #4126 Phase 4）に伴い廃止済みである。検出違反は全件を直接修正する。

## detector 命名規約

detector 実装は IR 識別子に基づく命名規約（checkIR_NNN_ 関数接頭辞、@ir タグ等）を持ち、
IR から detector 実装への機械的逆引きを可能にする。共用 detector を許容する場合も、
当該 IR への到達性を逆引き結果から追跡できることを維持する。

## 工程連動索引再生成前置との整合

case-close は REQ 行 append を伴う Definition 変更のマージ (squash merge) 後、AUTOGEN 対象索引の再生成を標準工程として実行する。再生成は index-auto-generation Design の計測日導出規則 (対象ドキュメント群の最終コミット日付の最大値) に従い、autogen-freshness gate が同一 commit で失敗しないことを確認して完了とする。

REQ 行 append を伴う工程（Definition 保存（case-ready / case-revise）の REQ 追記等）では、AUTOGEN 対象索引（docs/requirements/INDEX.md、req-health-metrics.md 計測例等）の同 commit 再生成を前置として実行する（工程連動再生成前置）。本前置は、case-run 前置 gate の AUTOGEN 索引再生成 前置 gate（PR 対象ファイルに AUTOGEN 生成元文書の変更を含む場合に再生成を委譲へ先行して強制する）と工程側前置として整合し、REQ 行 append 後の鮮度検査（check_autogen_freshness）が exit 0 となることを期待値とする。

AG-009(a)（既存対応計画 ID。本前置とは別の取り組み）の領域（REQ-010-059 gate 仕様およびその本体実装）は本前置の対象外であり、不変である。本前置は gate 仕様を変更せず、工程手順の前置としての整合注記を所有するに留まる。

## 手動管理の索引一覧と実ファイル配置の整合（docs-check 検査対象）

docs-check は、手動管理の索引一覧（docs/INDEX.md ガイド一覧を含む）と実ファイル配置の整合を検査対象とする（REQ-010-078、REQ-010-079）。

- docs/INDEX.md のガイド一覧は docs/guides/ 配下の実ガイドファイル一覧と一致すること（一覧と実ファイルの差分なし）
- docs/knowledge/README.md「現在の知識文書」一覧は docs/knowledge/ 配下の実知識文書一覧と一致し、件数表記は実ファイル数と一致すること
- knowledge README 列挙整合の正規検査経路は check_knowledge_docs.ts（src/common/skills/repo-agentdev-integrity/scripts/ へ移行維持） とし、docs/INDEX.md ガイド一覧等の手動管理索引は README 突合系検査の組合せで整合を検査する。手動管理の一覧更新漏れ（実ファイルの追加・削除に対する一覧の追随漏れ）は本整合検査の検出対象とする

## baseline provenance 実行契約の撤廃（REQ-010-074/079）

IR-055 warning 総数 ratchet（warning_total_cap 比較）、baseline provenance 付きエントリ追加、恒久免除レジストリ（baselines/exemptions.json）の実行契約は baseline 機構の撤廃に伴い廃止済みである。検出された warning は provenance 登録を行わず、対象側の直接修正で解消する。

### 対照実行（baseline 未整備環境での合格判定）の撤廃

baseline 未整備環境での対照実行による合格判定（新規違反 delta 0 実証）の実行契約は、baseline 機構の撤廃（REQ-010-074/079、Epic #4126 Phase 4）に伴い廃止済みである。現行の gate 合格判定は checker 自体の Exit 0（検出違反 0 件）による。検証時の baseline commit との比較が必要な場合は、worktree 汎用手順の detached worktree による baseline 比較手順を検証手段として使用できる（恒久手順の再設置ではない）。

### 実行ランタイム選択規律（依存 API 別対応表）

vendored bundle（blob: URL 動的 import）を含む checker は bun 経由で実行する。node は vendor 非依存 checker 向けの選択肢である。node v26 の既定 ESM loader は blob: URL 動的 import を fail-closed ブロックするため、vendored engine bundle（textlint-engine.bundle.json）を含む checker ラッパを node --experimental-strip-types で実行すると検査不能（exit 1・0 inspected・Case #3970 実測）となる。

checker の依存 API 別の実行経路は次の対応表に従う。

| checker の依存 API | 実行経路 |
|---|---|
| Bun ランタイム API（Bun.YAML 等） | bun 経由（`bun run`） |
| import.meta.path | bun 経由を標準とする（node 互換の import.meta.url 置換可） |
| require（CommonJS） | createRequire 互換化後に node import 経由、または CLI 例外経路 |
| vendored bundle（blob: URL 動的 import） | bun 経由のみ |

安定実行経路の標準（stdout 記録を要する checker の module import 経由）は vendor 非依存 checker の規律として維持する。

## Design frontmatter 必須キー検証観点

docs/designs/** のDesign frontmatterは `title` / `status` / `created` / `updated` を必須キーとして機械検査する。キー欠落、`updated` 値のキー名欠落、値形式不正を検出し、既存のKnowledge frontmatter必須キー検査と同じ検出基準で整合性ルールカタログへ登録する。

## 実行系の実機制約（node/bun）

checker 系スクリプトは bun 前提で記述されており、node 実行系（node --experimental-strip-types 等）での実行は
require is not defined で失敗する。安定実行経路は bun run を使用する（Case #3252 実績）。
spawnSync 型テストの固定 timeout は検査対象規模の増加（third-party 配布物追加等）で超過し得るため、
実測分布に基づく値（30〜60秒）を設定し、main と PR head の同条件比較実行を
環境起因切り分けの標準手順とする。

## See Also

- integrity-contracts.md（スクリプト契約、除外設定の文書化要件）
- targeted-docs-guard-implementation.md（guard 実行契約）
- workflows/workflow-skill-model.md（Workflow / Capability 機械分類表）
