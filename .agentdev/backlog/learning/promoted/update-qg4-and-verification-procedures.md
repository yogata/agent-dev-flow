# QG-4 検査実行形・引数契約・残存語形検索・試験導出手順の更新

## 背景

QG-4 検証において、コマンド引数誤り（`bun --cwd`、`--req` カンマ区切り）、`--root` 省略、`zero-targets`、残存語形漏れ、影響試験の列挙漏れが再発した。

## 問題

`run-gate` の `meta.json` キーと `--scratch` 絶対パス、`typecheck` 対象 package 機械導出、`scripts/self` golden 確認、残存検索の番号残骸・述語語形クラス、契約試験の import/値 pin 検索、`re-grep` 0件記録が手順に不足している。

## 望ましい変更

`agentdev-quality-gates` および `agentdev-workflow-case-run` の検証手順を更新する。

## 対象範囲

### 対象

- `src/common/skills/agentdev-quality-gates/references/qg-4-final-acceptance.md`、`agentdev-workflow-case-run`

### 対象外

- 既存の決定済み恒久契約（REQ/Decision/Design）の根幹を変更する仕様改定（別途 HITL 項目で扱う）

## 反映先候補

learning-promote は実現先を確定しない。以下は req-define の変更影響分析・実現方法決定に参照される情報候補であり、req-define が最終的に選択、修正できる。

| 種別 | パス | 変更内容 |
|---|---|---|
| 配布skill | `src/common/skills/agentdev-quality-gates/references/qg-4-final-acceptance.md` | 引数正規形・package 導出・残存語形検索・hook 確認を追記 |
| 配布skill | `src/common/skills/agentdev-workflow-case-run/` | 契約試験 import/値 pin 検索・`re-grep` 記録・`scripts/self` 確認を追加 |

## 既存対策確認

- **確認結果**: 既存対策あり
- **該当ファイル**: `src/common/skills/agentdev-quality-gates/references/qg-4-final-acceptance.md`、`agentdev-workflow-case-run`
- **ギャップ分類**: fix gap / guardrail insufficiency
- **ギャップ詳細**: `run-gate` の `meta.json` キーと `--scratch` 絶対パス、`typecheck` 対象 package 機械導出、`scripts/self` golden 確認、残存検索の番号残骸・述語語形クラス、契約試験の import/値 pin 検索、`re-grep` 0件記録が手順に不足している。

## 制約

- Anti-Bloat Gate に従い、単なる注意書きの追加のみではなく機械検査・手順の構造化・知識文書への整理を優先する。
- 配布領域（`src/` 配下）へ REQ-ID や `docs/` 相対パスを混入させない（配布物ゼロ汚染）。

## 受け入れ条件

- [ ] 統合された 15件の知見・ギャップが該当ドキュメント／手順／知識文書へ反映されていること
- [ ] 既存対策との重複や矛盾が生じていないこと
- [ ] 整合性検査および関連テストが通過すること

## 元learning item / 根拠

- **要約**: QG-4 検査実行形・引数契約・残存語形検索・試験導出手順の更新（統合件数: 15件）
- **根拠**:
- `2026-11-24-scan-count-diff-relative-path-set.md`: 異なる root 間の走査件数比較では絶対パス差や未追跡生成物（reports・vendor）を除外する必要があり、既存の差分突合知見へ手順を補うべきである。
- `2026-11-30-bun-test-single-file-path-filter-mismatch.md`: bun test の単一ファイルパス指定が一部ファイルで一致しない事象を踏まえ、既存の実行形態知見にディレクトリ指定基本の原則を補う必要がある。
- `2026-11-30-design-candidate-attribution-excluded-by-design.md`: Design 確定候補が Design の「位置づけ」で対象外と明記された実装領域に属する場合の帰属判定手順が case-close STEP-3 に不足している。
- `2026-11-30-dist-scanned-counts-vary-by-env.md`: 実行環境により走査対象件数が異なるため、checker 結果の比較・合否基準を scanned 件数ではなく failures 内訳と正規化差分比較で統一する必要がある。
- `2026-11-30-docs-guard-profile-files-scope.md`: targeted docs guard の files 取得範囲と profile 選択が工程間で揃っておらず、PR 変更全体取得と工程別 profile 指定の手順固定が必要である。
- `2026-11-30-manual-powershell-tests-escape-gates.md`: scripts/git-hooks/pre-pushやbun test対象外の.Tests.ps1が検証計画から漏れるため、前置手順への組込みが必要である。
- `2026-11-30-pin-expected-grep-scripts-below.md`: 文面固定テストは廃止されたがscripts/self/release/配下等に契約試験が存在するため、変更前grep対象にscripts/配下を含める手順更新が有効である。
- `2026-11-30-targeted-docs-guard-skip-report-inaccurate.md`: targeted docs guardはsrc配下のREADMEやSKILL.mdも検査対象とするため、PRテンプレートと申告・突合手順に実行必須を明記する必要がある。
- `2026-12-03-explicit-stage-before-cli-full-run-order.md`: 新規ファイルを含む変更で stage 前に cli.ts 全量を実行すると未追跡残存 NG になる順序制約を case-run / case-close 手順へ明記する必要があるため既存対策の更新とした。
- `2026-12-03-run-gate-meta-json-stdout-path-points-to-log-files.md`: run-gate の退避ログファイル名が *.log であり stdout.txt と誤認する事象が複数回再現しているため、証跡回収手順に meta.json の stdoutPath / stderrPath 参照を明記する必要がある。
- `2026-12-03-textlint-final-check-docs-only-scope-temp-stage-procedure.md`: textlint gate が既定で docs/** のみを対象とするため、配布物 references を検査するための一時 stage 手順を既存検査手順へ追記する必要があるため既存対策の更新とした。
- `2026-12-03-wrapper-permanent-skip-masks-base-preexisting-type-errors.md`: wrapper 試験がパス解決誤り等で恒常 skip し下位型エラーを隠すのを防ぐため、正式な skip 機構と依存欠如・検査対象の明記をテスト規約へ反映する必要があるため既存対策の更新とした。
- `2026-12-05-qg4-buntest-split1-path-zero-match.md`: qg-4-final-acceptance.md L311 の分割①パスがテスト実体のない .opencode 側を指定しており 0 件マッチになる不整合が残存しているため既存対策の更新とした。
- `2026-12-15-distribution-boundary-checker-root-flag-mandatory.md`: check_distribution_boundary.ts の実行手順で --root 明示を必須化し zero-targets 結果を無効実行として扱うよう手順を更新すべきため。
- `2026-12-15-machine-step-script-contract-change-check-scripts-self-golden.md`: case-run 実装・独立検証の確認リストに src 外の scripts/self/** golden 確認と bun test ./scripts/self/ 実行を追加すべきため。
- **再発条件**: 対象作業（worktree 整備、sidecar 更新、長文投稿、QG-4 検証、委譲制御等）を実施する際
- **横展開可能性**: AgentDevFlow 開発全般および配布先プロジェクトでの運用で広く再発し得る

## 推奨Issue分類

- **分類**: fix
- **推奨ラベル**: enhancement, documentation
- **関連Issue**: なし
