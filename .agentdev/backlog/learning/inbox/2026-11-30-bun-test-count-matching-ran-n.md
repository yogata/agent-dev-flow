---
id: 2026-11-30-bun-test-count-matching-ran-n
created_at: 2026-11-30T14:55:00+09:00
source: case-close capture (Epic #4244 Wave-3 #4253/#4254/#4268 の case-close、PR #4286/#4287/#4285。PR #4287 本文 Findings/learning と検証差分 (件数突合の最初の近似を「無効」に区分)、Issue #4254 検証証拠コメント 7269532468)
status: unreviewed
---

# bun test の件数突合は test の呼び出し数の grep 集計ではなく bun の実行数 (Ran N tests) を正とする

- **問題事象**: base と HEAD の件数突合で test の呼び出し数の grep 集計 (+37) が bun の実行数の実測差 (+28) と不一致した。test.each の展開を含む grep 集計は近似に過ぎない (PR #4287 検証差分で「無効」に区分)。計測 baseline: 2026-11-30、bun 1.3.6、baseline worktree 9885a7229 での third-party 関連 2 単位実測 75 pass、HEAD 実測 103 pass、差 +28 が分割 2 の実測差 +28 と突合
- **発生局面**: case-run (PR #4287 の base 件数突合)
- **検知方法**: baseline worktree での third-party 関連実測と分割 2 の実測差の突合
- **根本原因**: grep 集計が test.each の展開を正しく数えない
- **自律対応内容**: 件数突合の最初の近似 (grep 集計) を「無効」に区分し、bun の実行数 (Ran N tests / pass 件数) を正として突合し直した
- **ユーザー確認有無**: なし
- **Decision/REQ/spec影響**: なし
- **横展開観点**: bun test の件数突合は「Ran N tests」(stderr の実行数要約) を正とし、grep 集計は近似値として扱う
- **再発条件**: test.each を含む試験集合の件数を grep 集計で数えた場合
- **予防策候補**: 件数突合手順に「bun 実行数 (Ran N tests) を正とする」を明記する
- **想定反映先**: 検証手順 (bun test の件数突合)
- **関連**: 2026-11-29-bun-test-counts-on-stderr.md (件数サマリーは stderr 側、の既存学び)、PR #4287 本文 Findings/learning
- **タグ**: `#bun-test` `#件数突合`
