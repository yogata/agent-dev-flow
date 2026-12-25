---
id: 2026-12-25-case-close-4508-condition6-string-search-scope-wider-than-distribution-set
created_at: 2026-12-25T23:07:00+09:00
source: case-close capture (Issue #4508〔Root Case、Epic〕の case-close。完了条件 6 の検証の実施と完了記録コメントの「理由・根拠」から回収)
status: unreviewed
---

# 完了条件の検証方法が定める文字列検索の対象範囲（`src/common` 配下）は配布集合より広く、checker 自身の試験の刺激文字列が必ず該当する

- **課題**: Epic #4508 の完了条件 6 の検証方法は、変更後の全追加行（`src/common` 配下とホスト接続側の `src/senpi`、`src/codex`、`src/antigravity` 配下）を文字列検索で調べることを定める。`src/common` 配下には配布対象外の skill `repo-agentdev-integrity` が含まれ、配布依存境界 checker 自身の試験 `check_distribution_boundary.test.ts` は検出を確認するための刺激文字列（812 行の `Pattern docs/designs/** is fine.`、822 行の `detection stimulus only: ADR-0123`）を持つため、この検索で必ず該当する。今回は子 4 PR の追加行 779 行のうち 2 行が該当した。条件は緩めず、checker と同じ関数で配布集合（496 件）を列挙し、その中の変更ファイル 20 件の追加行 420 行を同じ検索で調べて該当 0 件であることを確認して成立と判定した。検証方法どおりの実行では条件の文言（配布物への追加行）と探索範囲が一致しないため、判定のたびに個別の説明が必要になる。
- **期待する処分**: 完了条件の検証方法の文字列検索の対象を配布集合（配布依存境界 gate が走査する対象）に合わせるか、探索範囲を広く取る場合は配布対象外の該当を除外する手順を検証方法に明記するかの要否判断。Epic と子 Issue のテンプレート（`agentdev-workflow-templates`）で同様の検証方法の文言が再利用されていないかの確認を含む。判断は backlog-review に委ねる。
- **出典**: Issue #4508 本文の完了条件 6。Issue #4508 の工程記録コメント 8067840911（「理由・根拠」の第 1 項、観測 4）。
- **実証根拠**: `src/common/skills/repo-agentdev-integrity/trusted-distribution-gate/check_distribution_boundary.test.ts` の 67、76、812、822 行。`src/common/skills/repo-agentdev-integrity/trusted-distribution-gate/check_distribution_boundary.ts` の 102 行（`collectTargets(repoRoot, projection)` による配布対象の列挙）。812 行と 822 行が子 PR #4515 の追加であること（変更差分）。観測時の main は fed13fdca。
