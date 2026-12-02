---
title: 検証エンジン プラグインアーキテクチャ Design
status: accepted
created: 2026-11-18
updated: "2026-12-02"
---

<!-- ADF-COVERS(design): REQ-010-071, REQ-010-083（走査対象配下の配布 command・skill 全体への決定的整合性検査の適用範囲と、保持する検査能力の既知混入形異言語文字混入検出の設計対応） -->
<!-- ADF-COVERS(design): REQ-010-086, REQ-010-087 -->

# 検証エンジン プラグインアーキテクチャ Design

repo-agentdev-integrity 検証エンジンのプラグイン型アーキテクチャ、共有コンテキストキャッシュ、差分実行、
自動起票、カタログ自動生成の契約を所有する（検証体制中核化 Decision の実行契約）。

## モジュール構成（src/ 原本）

原本は src/ 配下（既存 src/ 構造に準拠）とし、.opencode/ 側を投影として管理する（repo-local・配布対象外は
維持。IR-016/IR-068 の投影マニフェストに copy 投影として登録）。

- scripts/cli.ts: エントリーポイント（--changed / --emit-intake / --rule <id> / --json）
- scripts/generate_indexes.ts: 残存ルールから integrity-rule-catalog.md と各種 README を生成
- scripts/check_autogen_freshness.ts: インデックス鮮度検査
- engine/types.ts: IntegrityRule、IntegrityContext、RuleViolation の型定義
- engine/context.ts: 単一走査・AST/YAML/リンクキャッシュ構築エンジン
- engine/runner.ts: glob フィルタリング・並列実行オーケストレータ
- engine/reporter.ts: 標準出力フォーマットと --emit-intake 自動起票
- rules/index.ts: 全ルールのレジストリ
- rules/ir-001.ts 〜: 1ルール1ファイル（24+IR-075 モジュール）
- lib/: 共通ユーティリティ（minimal-yaml、glob_walk 等）
- trusted-distribution-gate/: 配布境界検証モジュール群
- data/: distribution-targets.yaml、skill-projection-manifest.yaml

## IntegrityRule インターフェース

RuleViolation は ruleId、severity（error / warning / advisory）、filePath、line（任意）、message、remediationHint（任意）を
持つ。IntegrityRule は id、slug、title、description、relatedReqs、targetGlobs（差分実行のトリガーパス）、
globalScan（全体整合が必要な相互参照系は true）、severity、check(ctx) を持つ。

RuleViolation の severity は検出時の報告水準であり、ルールの severity（カタログ表記）とは別の属性である。
advisory の違反は Markdown レポートと --json の results[].violations に他の違反と同じ形式で列挙するが、
NG・Warning の集計、終了コード、失敗判定には含めない（全量実行、差分実行、--rule 指定、targeted docs guard の全モードで同じ）。
targeted docs guard では --fail-level の値によらず failures に含めず、検出内容は warnings チャネルへ表示する。
advisory を用いるルールは、全件修正が完了するまでの間は失敗として扱わない報告に置く IR-075 に限る。
advisory は Warning として計上しないため、warning の解消管理の対象外とする。

## 共有コンテキストキャッシュ

buildContext 実行時に対象ディレクトリ（docs/、src/、.opencode/、.agentdev/、traceability/）配下の
Markdown/YAML を1度だけ走査し、Map<string, ParsedFile> に格納する。ParsedFile は path（リポジトリルート
相対）、rawContent、lines、frontmatter（YAML パース済み）、markdownLinks（抽出済み相対リンク配列）、
reqReferences（抽出済み REQ/DEC 参照配列）を保持する。個別ルール内での fs.readFileSync・glob 直接呼出を
禁止し、ctx.files または ctx.getFilesByGlob(pattern) 経由で取得する。

## 差分実行・自動起票ランナー

cli.ts --changed は git diff --cached --name-only（ステージング空の場合は git diff --name-only HEAD）から
変更ファイル一覧を取得し、各ルールの targetGlobs と照合し、マッチするルール（と globalScan: true の最小限の
相互参照ルール）のみを並列実行する。変更ファイルが対象外のみの場合は即座に Exit Code 0 で終了する。
cli.ts --emit-intake は severity: warning の RuleViolation を
.agentdev/backlog/intake/inbox/YYYY-MM-DD-auto-<rule-id-lower>.md として自動生成し、同一 rule-id の自動起票
ファイルが既に存在する場合は新規作成せずスキップする（冪等性）。severity: advisory の RuleViolation は自動起票の対象としない。

差分実行（--changed）と対象指定実行（--files、--rule）の規則選択は、規則ごとの targetGlobs に対して照合する。glob パターンの正規表現への変換結果のキャッシュはパターン文字列をキーとし、規則間で添字を共有する配列を使わない。選択結果はレジストリへの登録順序に依存せず、変更ファイルに対応する規則の選択漏れと対象外の規則の誤選択を検出する回帰試験を持つ（REQ-010-087）。

## カタログ自動生成（単一ソース）

generate_indexes.ts は rules/index.ts に登録された全 IntegrityRule オブジェクトのメタデータ（id、title、
description、relatedReqs、severity）から docs/designs/integrity/integrity-rule-catalog.md を自動生成する。
ドキュメントと実装の二重管理を廃止し、レジストリが単一ソースとなる。

## 保持する検査能力

旧構造から以下の検査能力を新構造へ移行して保持する: sidecar malformed-declarations 重複キー検出
（REQ-117-006）、未追跡かつ gitignore 管理対象外ファイル検出（REQ-010-084）、既知混入形の異言語文字混入
検出（REQ-010-083）、残存24ルールの全検出内容、
IR-075（対象種別ごとの行数・UTF-8 バイト数判定と超過診断）。

## テスト構成

scripts/rules/rules.test.ts が残存ルールの正常系・異常系をインメモリ IntegrityContext モックで検証する。
trusted-distribution-gate の境界テストは boundary-pipeline.test.ts・boundary-gate.test.ts に統合する。

advisory の報告契約の検証は、`scripts/tests/cli-advisory-report-level.e2e.test.ts`（engine の関数を import して仮の規則を流す内部結合試験）と traceability の verification 宣言が担う。CLI プロセス全体を起動する外部試験は現行版では実施しておらず、その経路については証拠不足として扱う（第 1 波 PR #4313 で実施した外部試験の証拠とは区別する）。advisory を使用するルールを導入する場合は、正規 CLI の実行経路で終了コード・出力・自動起票の契約を検証する（REQ-010-086、DEC-078）。

## 対象外

Git Hook スクリプトの実行契約（local-verification-gates Design）、intake-triage コマンド
（commands/intake-triage Design）、配布境界の意味モデル（distribution-boundary Design）。
