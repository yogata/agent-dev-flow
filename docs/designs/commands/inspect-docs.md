---
title: inspect-docs Design
status: accepted
created: 2026-06-21
updated: "2026-12-20"
---

<!-- ADF-COVERS(implementation): REQ-021-021, REQ-127-001 -->
<!-- ADF-COVERS(implementation): REQ-127-005 -->
<!-- ADF-COVERS(implementation): REQ-036-001, REQ-036-002, REQ-036-006, REQ-036-007, REQ-036-008, REQ-036-010, REQ-036-011, REQ-036-024 -->
<!-- ADF-COVERS(implementation): REQ-036-001, REQ-036-004, REQ-036-006, REQ-036-008, REQ-036-010 -->
<!-- ADF-COVERS(design): REQ-036-002（正規参照表モデルへの現行化の構造判断。OU-001 実行時の現行所有者付け替えを含む） -->
<!-- ADF-COVERS(design): REQ-036-028, REQ-036-029, REQ-036-030, REQ-036-031, REQ-036-032, REQ-036-033, REQ-036-034 -->
<!-- ADF-COVERS(implementation): REQ-036-028, REQ-036-029, REQ-036-030, REQ-036-031, REQ-036-032, REQ-036-033 -->
<!-- ADF-COVERS(implementation): REQ-128-001, REQ-128-002, REQ-128-003, REQ-128-004, REQ-128-005 -->
<!-- ADF-COVERS(implementation): REQ-094-001, REQ-094-004, REQ-094-005, REQ-094-010, REQ-094-011 -->

# inspect-docs Design

## 目的

docs 全体（REQ/Decision/Design/guides）の意味整合性を診断し、検出事項を `.agentdev/backlog/inspect/inbox/` へ出力する。
検査対象を直接修正しない診断専用 workflow。
REQ structure review（SPLIT/MERGE/MOVE/DUPLICATE/RETIRE/DRIFT）に加えて Design、Decision、guides、README の意味診断を含む。
本 Design は診断工程を対象とする。検出事項の分類と処分（inspect-promote）は同じ Workflow Skill（`agentdev-workflow-inspect-docs`）の処分工程が担い、その契約は内部 workflow の Design である docs/designs/commands/inspect-docs/references/disposition-stage.md が正規情報源である。

## 承認・HITL 境界

- 診断工程は承認点を持たない（診断と検出事項出力のみ。採用、分類の判断は同じ Workflow Skill の処分工程（inspect-promote。backlog-auto stage 2 駆動）が担う）。処分工程の承認・HITL 境界は処分工程の Design（docs/designs/commands/inspect-docs/references/disposition-stage.md）が正規情報源である。

## 入力

- なし（workflow 実行時に全対象成果物を自動スキャン）

## 出力

- 診断結果（セッション内テキスト出力 + `.agentdev/backlog/inspect/inbox/inspect-docs-finding-{timestamp}.md`）
- 検出事項リスト（観点、対象、根拠、source-of-truth 判定、推奨 route）

## 副作用

本節は診断工程の副作用を定める。処分工程が行う採用済み成果物の保存、inbox からの削除、git 永続化の副作用は処分工程の Design（docs/designs/commands/inspect-docs/references/disposition-stage.md）が正規情報源である。

- ファイル作成: `.agentdev/backlog/inspect/inbox/inspect-docs-finding-*.md` のみ（診断専用の例外許可）
- git commit/push: `.agentdev/backlog/inspect/` 配下のみ（commit message: `chore(agentdev): capture inspect-docs finding`）
- 実行前同期: `git pull --ff-only`
- 検査対象（docs/, .opencode/）のファイル変更: 禁止
- GitHub Issue/PR 作成、更新: 禁止
- worktree/ブランチ作成: 禁止
- intake/learning/RU 処理: 禁止

## 現在の動作

処理段階（外部から意味のある順序）。
各段階の詳細手順は Workflow Skill（`agentdev-workflow-inspect-docs`）が正規情報源である（本 Design の対象は診断工程であり、read-only-diagnostic 型と同じ節構成の読み取り専用工程として REQ-027-003 により STEP model 対象外）。

- スキャン対象の収集（`docs/requirements/`, `docs/decisions/`, `docs/designs/`, `docs/guides/`, `README.md`, `.opencode/`）
- REQ 参照 ID 整合性確認（`agentdev-workflow-inspect-docs`）
- 第一参照導線確認（`agentdev-workflow-inspect-docs`）
- 現行/廃止/世代境界確認（`agentdev-workflow-inspect-docs`）
- Design 意味診断（Design が REQ/Decision/guides の代替、将来計画の混入、実行時依存先としての不適切扱いを確認）
- Decision 意味診断（承認済み Decision のみを現行判断の根拠として扱っているか確認）
- guides 意味診断（guides が navigation layer の範囲を超えていないか確認）。履歴混入検出時は route 追加（guides 意味診断契約は REQ-036-029 系）
- README 索引診断（README 索引が導線の範囲を超えていないか確認）。内容過多検出時は分割誘導
- REQ structure review（6観点）（SPLIT/MERGE/MOVE/DUPLICATE/RETIRE/DRIFT（`agentdev-workflow-inspect-docs`））
- 文書分類一貫性検査（`docs/designs/foundations/document-model.md` の classification policy への適合確認）。REQ 要件行への Design 分離基準違反残留（スキーマ field、enum 値一覧、判定表、file pattern、テンプレート種別、report format、内部アルゴリズム、作業履歴、実装パラメータ等）自動検出
- 配布物整合性検査。配布物（`src/common/commands/agentdev/`、`src/common/skills/agentdev-*/`）について、`docs/designs/integrity/docs-spec-rebuild-integrity.md` が定義する検査パターンに従い、構文健全性（frontmatter 重複、見出し重複、Markdown 構文破損）、文意保持（壊れた括弧、壊れた参照表現、主語/目的語欠落文）、責務整合（command 本体と Design 間の責務説明照合、case-open/run/close/auto の責務境界一致）を診断する（`agentdev-workflow-inspect-docs` 参照）。括弧と引用符の開閉の対応、参照先の実在と一意性は docs-check が検査し、本診断には保持しない（REQ-036-008）
- docs-check route 判定（意味的疑いのうち機械的検査に落とせるものを docs-check ルール／検査データ候補として提示）

## 診断観点レジストリ

診断観点のレジストリ実体は本節が所有し、各観点の判定基準と項目スキーマは [`doc-diagnostics` Design](inspect-docs/references/doc-diagnostics.md)「観点レジストリ」節が所有する（REQ-036-024）。

| 観点ID | 診断カテゴリ | 適用文書種別 | 正規所有者 skill | 詳細参照 |
|---|---|---|---|---|
| design-status-drift | DRIFT | Design | `agentdev-workflow-inspect-docs` | [`doc-diagnostics` Design](inspect-docs/references/doc-diagnostics.md)「Design 状態乖離 DRIFT 診断観点」、[cross-diagnostic-criteria.md](../../../src/common/skills/agentdev-workflow-inspect-docs/references/cross-diagnostic-criteria.md)「Design 状態乖離 DRIFT」 |
| decision-status-drift | DRIFT | Decision | `agentdev-workflow-inspect-docs` | [`doc-diagnostics` Design](inspect-docs/references/doc-diagnostics.md)「Decision 状態乖離 DRIFT 診断観点」、[cross-diagnostic-criteria.md](../../../src/common/skills/agentdev-workflow-inspect-docs/references/cross-diagnostic-criteria.md)「Decision 状態乖離 DRIFT」 |

観点IDは一意の kebab-case とし、レジストリの追加と変更は `doc-diagnostics` Design が所有するスキーマに従う。
移管対応表（integrity-rule-catalog.md references/catalog-rule-notes.md の inspect-docs 移管記録）で名指しされた観点は本レジストリへ登録する。

意味診断系の段階（REQ 参照 ID 整合性確認から文書分類一貫性検査までの、Workflow Skill の工程定義において STEP-2 に属する意味診断・構造診断群）は、範囲が重複しない診断担当への並列委譲で実行できる。各診断担当は読取専用で候補・file:line 形式の根拠・正規情報源・不確実性を親へ返し、親が fan-in して横断矛盾判定・候補の重複排除・6観点の網羅確認を行う。配布物整合性検査は並列化の対象外とし、STEP-2 完了後の後続工程（Workflow Skill の工程定義において STEP-3 に相当）で従来どおり実行して結果品質を維持する。委譲は同期方式（同期委譲で完了できる単位）または非同期方式（子の完了まで親の実行コンテキストを維持）を選択し、失敗した診断担当のみを識別して再実行または取得済みの結果から回収する。finding の生成と .agentdev/backlog/inspect/ 配下の git 永続化は親の単一 writer のまま維持する。担当分割、同期/非同期の選択基準、fan-in と再実行の詳細な実行手順は Workflow Skill（agentdev-workflow-inspect-docs）が正規情報源であり、本 Design は複製しない。

- 未処理 artifact 確認（`agentdev-workflow-inspect-docs`）
- 検出事項出力（`.agentdev/backlog/inspect/inbox/inspect-docs-finding-{timestamp}.md`）。source-of-truth priority: 現行 REQ > 承認済み Decision > Design > guides
- 実行前同期（`git pull --ff-only`、失敗時は git-error-messages template で停止）
- `.agentdev/backlog/inspect/` 変更の commit と push（変更なし時は commit/push せず「変更なし」報告、変更あり時は `.agentdev/backlog/inspect/` のみ `git add`、commit、push、push 失敗時は停止）
- 完了報告

## 所有関係と委譲

- public contract（公開目的、入力、出力、副作用、安全境界、承認・HITL 境界、停止状態、外部から意味のある順序）の正規文書は本 Design である（DEC-076）。
- workflow 実装本体（工程構成、各診断観点の実行手順、reference 構成）は Workflow Skill（`agentdev-workflow-inspect-docs`）が所有し、本 Design はこれらを複製しない。Workflow Skill（`agentdev-workflow-inspect-docs`）は標準型であり、診断工程と処分工程を内部工程として持つ。診断工程は読み取りと診断結果の出力に限定する工程であり、read-only-diagnostic 型と同じ節構成を持ち、STEP model の対象外である（REQ-027-003）。診断工程は resume point、export、import を持たず、工程一覧のラベルは順序ラベルであり、中断時は先頭から再実行する。処分工程は STEP model の resume point を持つ。
- Workflow Skill の単独起動防止（soft guard）は Workflow Skill description の DO NOT USE FOR トリガーにより実効する。
- Capability Skill は See Also 記載のとおり名レベルで参照し、その内部構造へ依存しない。

## 候補探索（独立探索手段）

inspect-docs の構造診断候補の探索は、README 索引、正規成果物の直接読取、`rg` 等の独立探索手段で行う（REQ-021-021）。
agentdev-traceability の coverage, impact, check を一般文書探索、構造診断、依存関係探索の用途に利用しない。

- 候補には未解決参照、superseded 成果物への現行参照、参照先が取得できない記述、正規所有者のいない成果物、構造的重複候補を含める
- 決定的検査（参照実在, 委譲先 skill 実在, YAML 構文, 必須 field）は docs-check, 整合性ルール群が所有する。inspect-docs は REQ-036-006〜011 が定める意味診断を担当し、探索で得た候補を未検証 evidence として意味診断の入力に利用する
- 構造診断と意味診断を区別し、SPLIT, MERGE, MOVE, DUPLICATE, RETIRE, DRIFT 等の意味判断を候補の構造情報だけから確定しない

## 参照する横断 Design

- [workflows/lifecycle-state-machine.md](../workflows/lifecycle-state-machine.md)（コマンド分類）
- [workflows/capture-boundaries.md](../workflows/capture-boundaries.md)（検出事項プロトコル）、[workflows/collaboration-loop.md](../workflows/collaboration-loop.md)（ループ統合: 検出事項の入力経路）

## 対象外

- ファイル変更、作成、削除（`.agentdev/backlog/inspect/inbox/inspect-docs-finding-*.md` 生成は例外）
- GitHub Issue/PR 作成、更新
- worktree/ブランチ作成
- intake/learning/RU 処理
- source-of-truth priority 違反（現行 REQ > 承認済み Decision > Design > guides）

## 検証観点

- source-of-truth priority 遵守
- 6観点診断の網羅性: SPLIT/MERGE/MOVE/DUPLICATE/RETIRE/DRIFT
- 文書分類一貫性: classification policy 適合確認
- 検出事項の source-of-truth 判定、推奨 route 明示

## エラー処理

| エラー | 対処 |
|--------|------|
| スキャン対象ディレクトリが存在しない | 該当カテゴリを空として扱い、警告を出力 |
| ファイル読込失敗 | 該当ファイルをスキップし、警告を出力 |

## 停止状態

- 実行前同期（`git pull --ff-only`）失敗時（エラーを報告して停止する）。
- `.agentdev/backlog/inspect/` 変更の push 失敗時（停止して報告する）。
- スキャン対象ディレクトリ不存在、ファイル読込失敗は停止条件としない（「エラー処理」のとおり空扱い、スキップ継続）。

## See Also

- [skill-structure-diagnostics.md](inspect-docs/references/skill-structure-diagnostics.md)（Command/Skill 参照妥当性検出）
- [disposition-stage.md](inspect-docs/references/disposition-stage.md)（検出事項分類、昇格）
- `agentdev-workflow-inspect-docs` skill（workflow 実装本体（工程構成、冪等性、終了条件））
- [inspect-docs/references/req-structure-diagnostics.md](./inspect-docs/references/req-structure-diagnostics.md)（REQ 構造検査ロジック）
- REQ-036（inspect-docs / REQ 再構成運用）
- REQ-036（inspect-* 検出コマンド群）
