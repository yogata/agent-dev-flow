# check finding の段階判定と completeness・inline 役割タグの解釈

check 結果の解釈（check-interpretation.md）から分割した --req 限定実行時の検出結果計上性格判定（3段判定）、completeness の 2 層解釈（lifecycle gate と corpus）、inline 宣言の役割タグと coverage 役割解釈の関係である。

## --req 限定実行時の検出結果計上性格判定（3段判定）

check を `--req` で対象要件行へ限定した実行では、検出された finding の計上性格を次の3段で判定する。3段判定は、限定実行の結果を対象要件行の判定（lifecycle gate 判定）と corpus 既存状態へ正しく振り分けるための運用手順であり、check の検出条件・判定・計上自体を変更しない。

| 段 | 判定内容 | 扱い方 |
|---|---|---|
| 1. 対象帰属 | finding の reqId が `--req` で指定した対象要件行集合に含まれる（対象行の missing 系欠落、対象行に関係する宣言不備・重複等） | 対象要件行への計上として扱う。lifecycle gate 判定の対象であり、fail-closed で処理する（対象範囲内で解消するか blocked まで維持） |
| 2. 対象外既出 | finding が対象要件行集合外の既存状態に由来する（対象外要件行の既知債務、対象外パスの既存不備等）。限定実行の走査範囲で観測された既出の検出 | 対象要件行への計上としない。既出として検証記録に残し、是正は所管の Case または corpus 債務方針（本 reference「completeness の 2 層解釈」参照）で扱う。対象要件行の判定を不合格にしない |
| 3. 検査不能 | 実行不能・読取不能・前提崩れ（`--root` の解決失敗、policy 読取不能、検査対象の見かけ上の全件欠落等） | 計上性格の判定以前に完全性判定不能である。合格として扱わない（fail-closed）。実行前提を修正して再実行する |

判定手順:

1. finding に reqId が付与されている場合、その reqId が `--req` 対象集合に含まれるかを確認する。含まれれば段1、含まれなければ段2
2. 検査自体が成立していない形跡（実行エラー、policy 読取不能、検査対象の見かけ上の全件欠落）がある場合は段1・段2の判定を行わず段3として扱う
3. 段判定の結果は、段と判定根拠を伴って検証記録へ残す

## completeness の 2 層解釈（lifecycle gate と corpus）

missing 系検出項目（`missing-design` / `missing-implementation` / `missing-verification`）の完全性は、ADF v4 Traceability モデル Design（traceability-model、docs/designs/<foundations/traceability-model>.md）「completeness の 2 層」節の定義に従い、次の2層で解釈する。

| 層 | 対象 scope | 判定性格 | 運用 |
|---|---|---|---|
| lifecycle gate completeness | 対象要件行 scope（当該 Case の対象要件行） | fail-closed | case-ready のトレーサビリティ完全性ゲート、case-close の QG-4 が対象要件行の design 対応・implementation 対応・verification 対応（policy が required と判定する行）の欠落を不合格とする |
| corpus completeness | corpus 全体（全現行要件行） | advisory・fail-open | missing 系の計数を診断指標として数値追跡する。corpus の到達目標状態の診断に用い、lifecycle gate の判定には使用しない |

- 完全性規則を規定する要件行群は corpus の到達目標状態を定め、lifecycle gate での判定対象（対象要件行 scope）はワークフロー統合側の要件行群が所有する。この区分の正は traceability-model Design「解釈 clause」節を参照する
- corpus 債務方針: v4 移行期間の corpus 計数（missing-design・missing-implementation の既知債務）は診断指標として数値追跡し、是正評価は full validation（第13段）で行う。corpus 計数は lifecycle gate を阻害しない（traceability-model Design「corpus 債務方針」節）
- check を `--root` 指定のみで実行した場合の missing 系計数は corpus completeness（corpus 全体）の診断指標である。lifecycle gate の完全性判定は `--req` で対象要件行へ限定した実行で導出する（fail-closed）

## inline 宣言の役割タグと coverage 役割解釈の関係

成果物本文に埋め込まれる inline 宣言の役割タグ（design、implementation、verification の役割名を丸括弧で付与した宣言形式）は、coverage / check の4役割（decision / design / implementation / verification）と対応して解釈される。

- **役割タグ → 役割の対応**: design 役割タグ付き inline 宣言は design 役割の対応関係、implementation 役割タグ付きは implementation 役割、verification 役割タグ付きは verification 役割として coverage の役割付き対応関係に帰属する。coverage `--req` の出力（`relations`、`counts`）では、inline 宣言由来の対応はこの役割で分類されて返る
- **decision 役割に対応するタグは inline 宣言に通常存在しない**: Decision 対応は対応完全性規則の任意役割であり、Decision 文書からの対応付けは sidecar 側の `decision` セクションまたは Design 文書内の Decision 参照から解釈される（inline タグの欠如は decision 対応の欠落を意味しない。Decision 対応はどの検出項目にも計上されない）
- **coverage 実装の役割解釈仕様は現状正**: 本節は現行 coverage 実装の解釈を説明するものであり、実装仕様の変更を要求しない。coverage は advisory・fail-open であり、対応完全性の完了条件判定は check の責務（本reference「completeness の 2 層解釈」節）
- **タグ形式の原本**: inline 宣言の書式と配置規約の正は ADF v4 Traceability モデル Design（traceability-model）と `agentdev-traceability` Design である。形式違反は check の `malformed-declarations` として検出される
