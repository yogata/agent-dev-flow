---
title: bun test の件数計上と出力解釈の落とし穴（CI・afterAll・unhandled error・分割実行 stderr・copy 投影）
created: 2026-12-22
updated: 2026-12-25
---

# bun test の件数計上と出力解釈の落とし穴（CI・afterAll・unhandled error・分割実行 stderr・copy 投影）

## 知識内容

bun test の実行結果を解釈する際、実装の欠陥ではない環境・ランタイム由来の挙動が件数差や出力差として現れる。誤判定を避けるため、次の挙動を判別観点として扱う。

1. **CI の設定と失敗明細の出力**: bun 1.3.6 の実測（非 TTY・リダイレクト出力で、失敗を含む fixture 試験を単独実行）では、CI を設定しない場合と CI=true の場合の stderr の失敗明細（(fail) の行、error: の明細、Expected/Received）に差がなかった。失敗明細が取得できない場合は CI の設定ではなく、出力設定や reporter の指定等の別の要因を判別する。
2. **afterAll hook タイムアウトの +1 計上**: bun 1.3.6 では afterAll hook のタイムアウトが (unnamed) としてテスト件数へ +1 計上される。件数突合で +1 の差が出た場合は hook タイムアウト由来か判別する。
3. **unhandled error 後続除外**: unhandled error 発生時、当該ファイルの以後のテストが Ran 件数から除外される。件数減は fail ではなく実行打ち切りとして判別する。
4. **分割実行の期待された stderr**: bun test 分割 2 の stderr に出る git fatal 出力はテストが意図的に引き起こす期待出力であり、失敗ではない。
5. **copy 投影の tests 除外**: copy 投影は scripts/tests/ を含まない。投影構造に関する委譲指示が正典と不一致な場合は実測を優先する。

## 適用条件

- bun test の実行件数を突合し、件数差の由来を判別する場合。
- CI 環境・worktree・分割実行など実行環境が異なる bun test の出力を解釈する場合。
- bun test の stderr 出力（git fatal 出力・サマリー等）を証跡として読む場合。

## 適用対象

- case-run / case-close での bun test 実行結果の件数照合と出力解釈。
- QG-4 検証記録における bun test 件数の由来分類。
- copy 投影構造を前提とする委譲指示と実測の突合。
- 本知識は件数計上と出力解釈に限定する。実行形態逸脱（cwd・パス指定形式）由来の判別は関連知識を参照する。

## 根拠

- 2026-12-25 の実測（bun 1.3.6、非 TTY・リダイレクト出力で、CI を設定しない場合と CI=true の場合の stderr を比較）では、失敗明細に差がなかった。
- learning entry `2026-12-19-case-close-4476-bun-afterall-hook-timeout-unnamed-count`（Case #4476）: bun 1.3.6 で afterAll hook タイムアウトが (unnamed) として +1 計上される観測。
- learning entry `2026-11-30-bun-test-unhandled-error-skips-remaining-tests`: unhandled error 発生時に当該ファイルの以後のテストが Ran 件数から除外される観測。
- learning entry `2026-12-01-buntest-split2-stderr-git-fatal-expected`: bun test 分割 2 の stderr の git fatal 出力がテストの意図的な期待出力であるという判定の観測。
- learning entry `2026-12-01-copy-projection-excludes-scripts-tests-sync-not-needed`: copy 投影が scripts/tests/ を含まない構造事実と、正典不一致時に実測を優先する観測。

## 関連知識

- [bun test 実行形態逸脱の検知条件と判別観点](bun-test-execution-form-drift-signals.md)（実行形態逸脱由来の fail・0 件実行の判別。件数突合観点を併用）。
- [bun test の fail 証跡は junit reporter で構造化取得する](bun-test-junit-reporter-evidence.md)（明細が必要な場合の fail 証跡の構造化取得）。
