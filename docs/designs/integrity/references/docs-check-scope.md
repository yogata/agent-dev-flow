---
title: docs-check 項目役割範囲
status: accepted
created: "2026-12-03"
updated: "2026-12-03"
---

# docs-check 項目役割範囲（REQ-010-004）

> 本ファイルは ../integrity-rule-catalog.md（整合性ルールカタログ）から分離した単一トピックの詳細である。カタログ本体（スキーマ・AUTOGEN ルールインデックス・メタ整合性）は親 Design を正とする。

## docs-check 項目役割範囲（REQ-010-004）

docs-check（`/repo/docs-check`、検証エンジン cli.ts）と skill 定義（SKILL.md、references/）の責務分担。
検出ルールは docs-check が機械的検出を担い、skill 定義は判定基準、運用手順の説明を担う。

### バックエンド対象 vs skill 定義対象

| 項目 | docs-check（バックエンド） | skill 定義（references/） |
|------|---------------------------|---------------------------|
| 検出パターン（正規表現、構造判定） | ✓ 実装 | ✗ 参照のみ |
| severity 分類（strict/heuristic/observation） | ✓ 実装 | ✗ 運用基準の説明のみ |
| exemption 条件の判定 | ✓ 実装 | ✗ 境界ケースの文書化のみ |
| 新規ルール追加判定フロー | ✗ | ✓ SKILL.md に定義（下記「新規カテゴリ追加判定フロー」参照） |
| catalog↔実装同期運用 | ✗ | ✓ integrity-contracts.md に定義 |

### 対象ファイル設計

| 対象 | 拡張子 | 備考 |
|------|--------|------|
| 検査対象 | `.md` のみ | Markdown 形式の永続文書（REQ/Decision/Design/guides/SKILL.md/command 定義） |
| 除外 | `retired/` 配下 | 履歴参照用、検出対象外 |
| 除外 | code block 内部 | 例示、パターン説明は検出対象外 |
| 正当使用例外 | integrity-rule-catalog.md / gate-levels.md / remediation-routing.md | 検出ルール自体の記述。語彙基準の対照表の正は品質仕様（quality-specs.md）が所有 |

### NG ルール間依存関係マップ

主要な NG ルールの依存関係。
あるルールの修正が他ルールに影響する場合の参照用。

```
checkReferencePathIntegrity (REQ-010-010)
├── depends on → SCRIPT_TEMPLATE_REF_PATTERNS（正規表現定義）
├── depends on → resolveReferencePath（パス解決・src fallback）
└── affects → なし（独立ルール）

checkSourceProjectionConsistency
├── depends on → isInsideWorktree（worktree skip・REQ-010-010）
├── depends on → listDirs（junction 対応付きディレクトリ一覧）
└── affects → checkBrokenJunctions（projection 側 junction 健全性）

checkReqSpecBoundaryViolation (IR-044)
├── depends on → IR044_SIGNAL_PATTERNS（Design 詳細キーワード）
├── depends on → META 規則行 exemption（行構造マッチ・REQ-010-012）
└── affects → なし（独立ルール）。文脈 exemption は inspect-docs へ委譲（REQ-010-003）

checkWorkflowStatusProhibition
├── depends on → sixPhasePattern（6-phase + stateWord）
├── depends on → isInsideCodeSpan（enum リテラル除外・REQ-010-002）
└── affects → なし（独立ルール）
```

### 新規カテゴリ追加判定フロー（REQ-010-005）

新規 NG ルール、検査カテゴリを追加する際の副作用評価フロー。
`repo-agentdev-integrity` SKILL.md が主体となり、以下を満たしてから追加する。

1. **既存 NG への副作用評価**: 新ルールが既存ルールの誤検知を増加させないか。特に exemption 条件、severity 分類の整合性を確認する
2. **catalog エントリ追加**: `integrity-rule-catalog.md` に12フィールド以上の IR エントリを追加する（DEC-013 適用後、field 数 ≥ 12）。新規 IR 登録 gate（(a)/(b)）の確認を必須とする
3. **実装追加**: 検証エンジン rules レジストリ（rules/ 配下プラグイン）へ検出関数を実装し、rules/index.ts に登録する。exemption 条件、false_positive_risk を実装に反映する
4. **テストデータ更新**: 検証エンジン rules レジストリの有効なテストデータ（valid fixture）が新ルールで NG とならないことを確認する（drift detection smoke test。bun test 実行）
5. **語彙基準同期**: 新ルールが語彙検出に関わる場合、品質仕様（quality-specs.md）の語彙基準へ反映する
6. **categoryToCheckPattern map 更新**: 検証エンジン rules レジストリへ新規ルールを登録する（plugin 型アーキテクチャ、integrity-engine-plugin-architecture Design）（skill-category-gap 解消、REQ-010-005）

追加可否判定: 上記 1-6 全て満たす場合のみ追加可。
副作用が確認できない場合は追加を見送り、別途 inspect-docs / inspect-skills で評価する。

### docs-check バックエンド適用範囲（REQ-010-004）

検証エンジン cli.ts（docs-check バックエンド）と inspect-* skills の項目役割範囲を以下の通り確定する。
対象ファイル設計（`.md` のみ）、NG ルール間依存関係マップと合わせて明文化する。

| バックエンド | 適用範囲 | 根拠 |
|--------------|----------|------|
| 検証エンジン cli.ts（docs-check + IR ルール） | REQ/Design/reference 整合性の**決定論的**検出。frontmatter 許可フィールド、ID 一意性、リンク到達性、Step 形式、ADR status 正規化、配布物内の導入先未解決参照検出等、本カタログ（現行 IR。IR-045、IR-009/014/021/046/054/057/065/066 は削除済み）が定義する検出 | 機械的検出層（[integrity-contracts.md](../integrity-contracts.md)「3層検出構造の責務分担」、REQ-010-003、REQ-036-008、REQ-029-002/080/081） |
| inspect-* skills（inspect-docs / inspect-skills） | 配布物整合性検査（REQ-002-006/007）。構文健全性の重複検出、文意保持の意味解析、責務説明照合など意味判断を含む診断 | 意味的診断層。詳細は [docs-spec-rebuild-integrity.md](../docs-spec-rebuild-integrity.md)「検査バックエンド責務分担」参照 |

**配布物整合性検査（REQ-002-006/007: 文意保持・構文健全性・責務整合などの意味的観点）は 検証エンジンに追加せず、inspect-* skills に集約する**。
配布物に対する決定論的検出（IR ルール）は既存カテゴリおよび REQ-029-002/080/081 に基づく機械検出（IR-055 runtime-unresolved-reference）で構成し、機械的検出層（docs-check + IR）と意味的診断層（inspect-* skills）の責務境界は 3層検出構造（[integrity-contracts.md](../integrity-contracts.md)）に従う。
これにより `categoryToCheckPattern` map への新カテゴリ追加（skill-category-gap、REQ-010-005）を不要とし、ターゲットング隠退化を防ぐ。

### targeted docs guard の workflow profile rules と Design 記載項目の対応関係（REQ-010-009）

case-ready / case-revise（Definition 保存）/ case-close 各 Design が記載する検査項目と、targeted docs guard の workflow profile が返す `rules`（profile rules）の対応関係は 1:1 を要求しない。
1 つの Design 記載項目に対して専用 profile rule を実装しなくても、既存 rule 群による包括カバーを許容する。
本方針は今後の Design / rule 追加時の判断基準となる。

**新規 Design 記載項目追加時の判断手順**:

1. 既存 profile rules が当該項目を包括カバーするかを `profileFor()` の各 rule 実装で確認する
2. 包括カバーされる場合、専用 rule の追加を省略する
3. 既存 rules でカバーできない検出漏れが実用上発生した場合のみ、新規 profile rule を追加する。追加時は本カタログ「新規カテゴリ追加判定フロー（REQ-010-005）」に準拠する

Design 記載項目と profile rules の厳密な 1:1 対応を維持するための機械検証（drift detection 等）は設けない。
両者の乖離が実用上の検出漏れを招かない限り、文書と実装の差分を許容する。

**背景**: targeted docs guard は限定変更ファイルに対する delta guard であり、全 Design 記載項目を個別 rule で再実装すると検査重複と保守負荷増大を招く。
包括カバーにより実用上十分な検出精度を保ちつつ、Design と実装の過剰な結合を避ける。

### 検証エンジン test suite 責務分担（REQ-010-008/009）

検証エンジンに関わる test suite の責務分担。

| test file | 責務 | 根拠 |
|-----------|------|------|
| scripts/tests/generate_indexes_catalog.test.ts | カタログ registry 単一ソース化検証（レジストリ 25 構成・再生成冪等性） | （RETIRE 判定済み REQ の検証行） |
| scripts/rules/rules.test.ts | 残存ルールの正常系・異常系インメモリ検証（IR-044 を含むルール適合検証）、保持3能力の回帰テスト | REQ-010-008 |

両ファイルの使い分け基準（regression 検出 vs ルール適合検証）を明文化し、後続エージェントが誤ったファイルを編集するリスクを排除する。

**regression test fixture mirroring 方式**:

regression test の fixture copy は実ファイル構成の完全ミラーリング（全 `.ts` ファイルコピー）を行う。
手動 copy 対象更新運用は禁止し、新規モジュール追加時に `copyScripts()` が自動的に全ファイルをコピーすることで追従する。
旧 checker 時代の `copyScripts()` による fixture mirroring 方式は Wave-2 の検証エンジン再構築で廃止済みであり、現行は `scripts/rules/` 配下と `scripts/tests/` 配下のテストが実ファイルを直接検証する。

### 候補語網羅性規定（IR-044 連携）

`document-type-responsibilities.md` 訳語表に掲載される散文英語普通名詞（finding, promoted artifact, drift, regression, gate, severity, category, schema, observation 等）を候補語として網羅検証し、各語を検出対象（IR-044 drift 検出候補）または正規使用（対象外）のいずれかに分類する。

候補語対照表の運用は品質仕様（quality-specs.md）の語彙基準と連携して最新状態を保ち、対象外とする語には IR-044 適用除外の根拠を併記する。
候補語の限定は訳語表全体で検証した結果に基づき、限定の根拠を対照表へ明記する。

## ガードレール識別体系検査（Gxx 検査の置換）

Gxx 連番検査（開始番号・欠番・重複・未定義参照）を廃止し、次の検査へ置換する（REQ-051-005、REQ-010-064）。

- 共通ポリシー意味識別子の未定義参照検出（参照先が定義済みであること）
- 共通ポリシー意味識別子の重複定義検出
- 廃止済み Gxx 表記の残存検出（G[0-9]{2} パターンの現行契約残存）
- Command / Workflow Skill 間の workflow 契約重複の回帰検出（工程表・公開順序の要約の Command 残存）

個別ルールの IR 登録は、本セクションを正規所有者として整理する。

