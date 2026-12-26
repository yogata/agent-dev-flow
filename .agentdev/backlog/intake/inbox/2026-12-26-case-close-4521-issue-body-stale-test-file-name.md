---
id: 2026-12-26-case-close-4521-issue-body-stale-test-file-name
created_at: 2026-12-26T10:25:00+09:00
source: case-close capture (子 Issue #4521〔Epic #4518 / RU-0356〕の case-close。PR #4525 本文の Findings の回収から)
status: unreviewed
---

# Issue #4521 の完了条件が参照する試験ファイル名が実在しない (ハイフンとアンダースコアの表記の違い)

- **課題**: 子 Issue #4521 の完了条件 8 の検証方法が参照する `trusted-distribution-gate/distribution-boundary-routing-contract.test.ts` は実在しない。実在するファイルは同ディレクトリの `distribution_boundary_routing_contract.test.ts` (アンダースコア区切り) である。親の case-run は着手前の参照パスの実在確認で検出し、実行担当には実在するファイルを明示して委譲した (試験は gate package の bun test 354 件に含まれて実行済み)。Issue #4521 は完了済みで、Issue 本文は修正していない。
- **期待する処分**: 完了条件の検証方法にファイルパスを書く Issue 本文では、Issue 本文の作成時点で参照パスの実在確認を行う (本文のパスを抽出して追跡対象ファイルと突合する)。親 Epic #4518 の残る子 Issue (#4522、#4523) の着手時の確認で同じ種類の違いが見つかった場合は、委譲時に実在するファイルを明示するか、case-revise で本文を直す。
- **出典**: PR #4525 本文の `## Findings/ Capture候補` の stale-reference。
- **実証根拠**: 子 Issue #4521 の case-close (2026-12-26)。親が 2026-12-26 08:21 JST にハイフン区切りのファイルパスの不存在を確認した。子 Issue #4520 の case-close でも同種の実在しない参照 (`scripts/install.ps1` の旧ファイル名) を検出している。
