---
id: 2026-12-18-case-close-4469-bun-test-count-environment-dependent-registration
created_at: 2026-12-18T19:52:53+09:00
source: case-close for Issue 4469 の post-merge 検証（PR #4471 merge 後の main root 実行で PR head 記録との件数差異を検知し特定）
status: unreviewed
---

# bun test の件数は junction 投影の有無で動的に変化する（skills_structure.test.ts の SKILLS_DIR 解決差）

- **問題事象**: 同一 tree（merge 後 main = PR head と完全一致）でも bun test の件数が環境で異なる。main root（junction 投影あり）の repo-agentdev-integrity scripts テストは 1024 tests / 4602 expect、worktree（junction 未伝播）では 1031 tests（1030 pass + 1 skip）/ 4610 expect
- **発生局面**: case-close for Issue #4469 の post-merge 検証。PR head 記録 1031（worktree 実測）と main root 1024 の差異の特定
- **検知方法**: bun test の stderr サマリ（Ran N tests across M files）が記録値と不一致。`bun test --reporter=junit --reporter-outfile` で per-file 件数を取得し両環境を突合
- **根本原因**: skills_structure.test.ts が読み込み時に SKILLS_DIR を解決する（`.agents/skills` 投影に agentdev-workflow-templates が実在すれば投影側を採用、なければ REQ-018-001 fallback で `src/common/skills`）。投影には repo-local スキル（repo-agentdev-integrity）がなく、fallback 元の src/common/skills には存在するため `skill: repo-agentdev-integrity` スイート 7 件（frontmatter 4 + See Also 3）の登録が環境で変わる。local_package_typecheck.test.ts の skip 1 件も同様に環境条件付き
- **自律対応内容**: junit per-file 突合で差異 7 件を当該テスト群に特定。PR 変更 20 ファイルに当該テスト群が含まれないこと、merge 後 main tree が PR head と完全一致であることを確認し、PR 由来でない環境依存の既存挙動と判定。main root の合格基準を 1024 pass / 0 fail として検証記録に明記
- **ユーザー確認有無**: なし
- **REQ・Decision・Design影響**: なし
- **横展開観点**: 既存学習（2026-12-09-bun-test-count-varies-with-suite-merges-compare-against-latest-run.md）の suite merge による変動に加え、環境差による変動がある。件数を合格基準に使う検証は基線と同一環境で比較する
- **再発条件**: junction 投影の有無が異なる環境（main root vs worktree）間で bun test 件数を比較する場合
- **予防策候補**: 件数比較は同一 root・同一環境の直近実測と行う。環境をまたぐ比較では junit reporter の per-file 件数で差異を分類してから判定する
- **想定反映先**: 特になし
- **関連**: Issue #4469、PR #4471、`.agentdev/tmp/case-close-4469/integrity-suite-count-discrepancy.md`（tmp・非永続の分析記録）
- **タグ**: `#bun` `#テスト` `#検証`
