# bun test 実行特性・環境差による件数変動・run-gate 解釈知見

## 背景

worktree・main root・CI 環境間で `bun test` や `run-gate` の出力・件数・終了コードの解釈差が繰り返し観測された。

## 問題

CI=true での明細省略、afterAll hook タイムアウトの +1 計上、unhandled error による後続除外、split2 の期待された git fatal stderr、copy 投影の tests 除外、run-gate exit 2 の result=fail 表示、固定出力先スクリプトの上書き等が誤判定を招いている。

## 望ましい変更

テスト実行形態と検証結果解釈に関する知識を `docs/knowledge/` へ整理し、flaky 誤認と証跡上書きを防止する。

## 対象範囲

### 対象

- `bun test` 分割実行、QG-4 検証記録、`run-gate` 出力解釈

### 対象外

- 既存の決定済み恒久契約（REQ/Decision/Design）の根幹を変更する仕様改定（別途 HITL 項目で扱う）

## 反映先候補

learning-promote は実現先を確定しない。以下は req-define の変更影響分析・実現方法決定に参照される情報候補であり、req-define が最終的に選択、修正できる。

| 種別 | パス | 変更内容 |
|---|---|---|
| project knowledge | `docs/knowledge/bun-test-execution-form-drift-signals.md` | CI=true・afterAll +1・unhandled error・split2/3 挙動を補記 |
| project knowledge | `docs/knowledge/`（検証環境・run-gate 知見） | run-gate exit 2 解釈・dirname コピー実行・missing 件数意味を整理 |

## 既存対策確認

- **確認結果**: 一部既存知識あり（不足領域の補完）
- **該当ファイル**: `bun test` 分割実行、QG-4 検証記録、`run-gate` 出力解釈
- **ギャップ分類**: なし
- **ギャップ詳細**: CI=true での明細省略、afterAll hook タイムアウトの +1 計上、unhandled error による後続除外、split2 の期待された git fatal stderr、copy 投影の tests 除外、run-gate exit 2 の result=fail 表示、固定出力先スクリプトの上書き等が誤判定を招いている。

## 制約

- Anti-Bloat Gate に従い、単なる注意書きの追加のみではなく機械検査・手順の構造化・知識文書への整理を優先する。
- 配布領域（`src/` 配下）へ REQ-ID や `docs/` 相対パスを混入させない（配布物ゼロ汚染）。

## 受け入れ条件

- [ ] 統合された 18件の知見・ギャップが該当ドキュメント／手順／知識文書へ反映されていること
- [ ] 既存対策との重複や矛盾が生じていないこと
- [ ] 整合性検査および関連テストが通過すること

## 元learning item / 根拠

- **要約**: bun test 実行特性・環境差による件数変動・run-gate 解釈知見（統合件数: 18件）
- **根拠**:
- `2026-11-21-sidecar-structural-edit-bun-yaml.md`: traceability sidecar の多階層 YAML 構造編集では正規表現置換でキー喪失を招くため、Bun.YAML による構造保持編集を固有知識として残す価値がある。
- `2026-11-30-bun-test-ci-true-summary-only.md`: CI=true 環境下で bun test が個別失敗明細を出さずサマリーのみになる挙動は、検証環境差の切り分け知見として有用である。
- `2026-11-30-bun-test-unhandled-error-skips-remaining-tests.md`: unhandled error 発生時に当該ファイルの以後のテストが Ran 件数から除外される挙動は、件数突合の誤分類を防ぐ固有知見として有用である。
- `2026-11-30-bun-yaml-parse-date-literal.md`: Bun.YAML.parse が unquoted な日付様スカラーを Date オブジェクトへ変換する挙動は、スキーマ検証や YAML 解析での落とし穴として再利用可能である。
- `2026-12-01-buntest-split2-stderr-git-fatal-expected.md`: bun test分割2のstderrに出るgit fatal出力はテストが意図的に引き起こす期待出力であり失敗ではないという、プロジェクト固有の判定知見である。
- `2026-12-01-copy-projection-excludes-scripts-tests-sync-not-needed.md`: copy投影がscripts/tests/を含まない構造事実と委譲指示が正典と不一致な場合に実測を優先する知見は、プロジェクト固有知識として有用である。
- `2026-12-01-parallel-qg4-verification-buntest-split3-overlap.md`: 独立検証の子を同時起動するとbun test分割3が競合して所要が約1.2倍に伸びる（flakyは出ない）という実行特性は、並列計画の知見として有用である。
- `2026-12-01-ts006-load-dependent-confirmed-w7.md`: 恒久対策は既存intake対象だが、同一HEAD単独5連続再実行合格とreadsChangedFiles=falseで負荷依存flakyを確定する分類知見は知識文書として有用である。
- `2026-12-07-bun-test-summary-stderr-and-dynamic-expect-reference-only.md`: bun test のサマリ出力先が stderr であることと動的 expect 数を前後比較に使わない検証知見としてプロジェクト知識に保存すべきため。
- `2026-12-07-dirname-output-verify-scripts-byte-copy-before-rerun.md`: __dirname 配下へ出力する検証スクリプトの再実行時に証拠フォルダへ byte コピーしてから実行する運用知見であるため。
- `2026-12-07-missing-implementation-verification-count-semantics-ts007-ts010.md`: traceability check の missing-* 件数が基準 HEAD 比較と指定行欠落確認で意味が異なるため両方と行集合を記録する知見として有用なため。
- `2026-12-07-run-gate-scratch-output-format-and-negative-condition-substring-check.md`: run-gate の scratch 出力形式は版ごとに実確認が必要なことと否定条件は不在形の部分文字列直接照合で検査する運用知見であるため。
- `2026-12-07-ts003-git-grep-replacement-without-rg-vocabulary-scan-gap.md`: rg 不在環境での TS-003 代替走査時にパターン外の廃止語を別途 git grep -n -F の語彙走査で補う検証知見であるため。
- `2026-12-09-bun-test-count-varies-with-suite-merges-compare-against-latest-run.md`: bun test 件数はスイートマージで変動するため固定値一致ではなく stderr 退避と直前実績比較で突合する検証運用知見であるため。
- `2026-12-15-run-gate-result-fail-display-for-expected-exit-2-read-meta-json.md`: run-gate の 1 行表示が終了コード 2（要判断）も一律 result=fail 表示するため meta.json と報告 JSON で判定するツール利用知見であるため。
- `2026-12-15-worktree-concurrent-executor-conflict-triage-captured-at.md`: 同一 worktree 並行実行時の競合切り分け（capturedAt と show --stat）および所有範囲内追い commit と HEAD 再実測による回復知見であるため。
- `2026-12-18-case-close-4469-bun-test-count-environment-dependent-registration.md`: junction 投影有無による skills_structure.test.ts の動的件数差の仕組みと junit reporter による環境間差異分類手順の知見であるため。
- `2026-12-20-case-close-4477-leading-dot-missing-detection-substring-false-positive.md`: 欠落形が正規表記の部分文字列となるケースで除外条件なしの部分一致検索が誤判定を生むため、否定先読み等を用いる検索技術知見として有用なため。

### Intake 領域からの移管項目（learning-transfer）

- `2026-12-19-case-close-4476-bun-afterall-hook-timeout-unnamed-count.md`: bun 1.3.6 で afterAll hook タイムアウトが (unnamed) として +1 計上されるランタイム挙動の知見であり、learning への移管が適切。
- `2026-12-19-case-close-4476-typecheck-bun-cwd-usage-exit-zero.md`: bun --cwd 指定時に usage を出力して exit 0 で終了する CLI 挙動の注意点であり、実行知見として learning へ移管する。
- **再発条件**: 対象作業（worktree 整備、sidecar 更新、長文投稿、QG-4 検証、委譲制御等）を実施する際
- **横展開可能性**: AgentDevFlow 開発全般および配布先プロジェクトでの運用で広く再発し得る

## 推奨Issue分類

- **分類**: chore
- **推奨ラベル**: documentation, testing
- **関連Issue**: なし
