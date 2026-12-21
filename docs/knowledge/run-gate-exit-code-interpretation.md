---
title: run-gate の終了コード・scratch 出力・missing 件数の解釈
created: 2026-12-22
updated: 2026-12-22
---

# run-gate の終了コード・scratch 出力・missing 件数の解釈

## 知識内容

run-gate の出力と件数は表示の見かけと意味が異なる。次の解釈規律で扱う。

1. **exit 2 の result=fail 表示**: run-gate の 1 行表示は終了コード 2（要判断）も一律 result=fail と表示する。判定は 1 行表示に依存せず、meta.json と報告 JSON を読んで行う。
2. **scratch 出力形式**: run-gate の scratch 出力形式は版ごとに異なり得るため、出力形式は版ごとに実確認する。否定条件の検査は不在形の部分文字列直接照合で行う。
3. **missing 件数の意味**: traceability check の missing-* 件数は意味が異なる 2 系統がある（基準 HEAD 比較の増分と指定行欠落確認）。両方の意味と行集合を記録し、単一の「件数」として混同しない。

## 適用条件

- run-gate の終了コードと 1 行表示から結果を判定する場合。
- run-gate の scratch 出力を証跡として読む場合。
- traceability check の missing-* 件数を報告・突合する場合。

## 適用対象

- QG-4 検証記録における run-gate 出力の解釈と報告。
- traceability check の missing-* 件数の意味記録。
- 本知識は run-gate の出力・終了コード・missing 件数の解釈に限定する。bun test 側の実行形態・件数突合は関連知識を参照する。

## 根拠

- learning entry `2026-12-15-run-gate-result-fail-display-for-expected-exit-2-read-meta-json`: run-gate の 1 行表示が終了コード 2（要判断）も一律 result=fail 表示するため、meta.json と報告 JSON で判定する観測。
- learning entry `2026-12-07-run-gate-scratch-output-format-and-negative-condition-substring-check`: run-gate の scratch 出力形式は版ごとに実確認が必要であり、否定条件は不在形の部分文字列直接照合で検査する観測。
- learning entry `2026-12-07-missing-implementation-verification-count-semantics-ts007-ts010`: missing-* 件数が基準 HEAD 比較と指定行欠落確認で意味が異なるため、両方の意味と行集合を記録する観測。

## 関連知識

- [bun test 実行形態逸脱の検知条件と判別観点](bun-test-execution-form-drift-signals.md)（run-gate が解釈する bun test 実行結果の実行形態・件数突合観点）。
- [Windows Git Bash 経由 checker 観測の規律（終了コード・出力分離・パス形式・0件合格の区別）](windows-checker-observation-discipline.md)（checker 終了コード・出力観測の隣接規律）。
