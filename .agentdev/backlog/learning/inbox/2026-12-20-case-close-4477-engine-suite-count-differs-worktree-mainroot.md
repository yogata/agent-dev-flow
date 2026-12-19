---
id: 2026-12-20-case-close-4477-engine-suite-count-differs-worktree-mainroot
created_at: 2026-12-20T07:40:00+09:00
source: case-close capture (Root Case #4474 Wave-2 #4477 の case-close、case-close の QG-4 判定と最終検証で検出)
status: unreviewed
---

## 2026-12-20: bun test の件数差はまとめ行でなく junit の試験名の対比で特定する

- **問題事象**: マージ後の main root での bun test の件数が worktree より 7 試験少なく（検証エンジンのテストスイート 1031 → 1024、`./src/` 3057 → 3050）、skip は 2 → 0 だった。まとめ行（pass・skip・fail の行数）だけを保存した log では差の内訳を特定できず、検証サブエージェントは原因を UNVERIFIED として報告した。baseline: 2026-12-20、PR #4479 HEAD 5d4d29e92（worktree）と main merge commit 117b96b15（main root。ツリーは同一）
- **発生局面**: case-close のマージ後 main HEAD 検証（読取専用サブエージェント）と、case-close での main root と worktree の件数突合
- **検知方法**: 件数突合で差を検出し、同じ対象へ `--reporter=junit --reporter-outfile` を付けて両環境で再実行し、testcase 名の集合差を取って特定した
- **根本原因**: 実行環境に依存する試験登録の差。差の 7 試験は skill `repo-agentdev-integrity` 自身に対して skill 列挙から生成される試験（REQ-0030-003 の frontmatter 4 試験と See Also 参照 3 試験）で、main root ではこの skill が列挙されなかった。skip 2 件は case-run scripts と agentdev-gh/local の tsc --noEmit を確認する 2 試験が、worktree で依存（typescript・@types/bun）未解決のため自己 skip したもの（main root では実行して pass）
- **自律対応内容**: 修正は行わず、差の内訳を特定して完了記録コメントへ記録した。両環境とも 0 fail。配布依存境界 gate（source）の走査 488 と 487 の差も、worktree にのみある git-ignored の bun.lock 1 件と特定できた（PR 本文の記録と整合）
- **ユーザー確認有無**: なし
- **REQ・Decision・Design影響**: なし
- **横展開観点**: bun test の pass・skip の件数は実行環境（worktree か main root か、依存整備の有無、投影の有無）で変わる。件数だけの突合は差の説明にならない。差があるときは junit reporter の試験名で対比し、skip が 0 でないときは skip の理由を確認する
- **再発条件**: worktree と main root で同じ bun test の対象を実行して件数を突合する場合。skip を含む結果を 0 fail だけで受理する場合
- **予防策候補**: マージ後検証の証跡へ junit の出力を含める。worktree の依存整備で、typecheck 試験の対象になる package（case-run scripts・agentdev-gh/local）の依存も解決する
- **想定反映先**: agentdev-workflow-case-close（マージ後検証の証跡）、agentdev-git-worktree（依存整備の手順）
- **関連**: learning: 2026-12-19-case-close-4476-typecheck-package-mechanical-derivation.md、learning: 2026-12-08-bun-test-filter-zero-targets-exit-1-is-not-pass.md、intake: 2026-12-19-case-close-4476-bun-test-split1-zero-target-structural.md（.agentdev/backlog/ 配下）
- **タグ**: `#bun-test` `#件数突合` `#worktree`

---
