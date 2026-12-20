---
id: 2026-12-21-case-close-4483-worktree-vs-main-root-test-count-diff
created_at: 2026-12-21T08:19:00+09:00
source: case-close capture (Root Case #4480 Wave-1 の case-close、マージ前後の bun test の突合で検出)
status: unreviewed
---

## 2026-12-21: bun test のテスト数は worktree 環境と main root で増減する（fail には影響しない）

- **問題事象**: 同一の変更内容でも、worktree（および worktree 上で組んだ trial integration の tree）で実行した bun test は main root より分割①と分割②がそれぞれ 7 tests 多い。PR #4488 では分割①が worktree の 1062 tests（1060 pass / 2 skip）に対し main `bfcdc0fe7` は 1055 tests、分割②は 3088 に対し 3081。PR #4486 では分割①が trial integration tree の 1005 に対し main `da0645172` は 998、分割②は 2978 に対し 2971。分割③は 254 で同一。fail はすべて 0
- **発生局面**: case-close のマージ前検証（worktree）とマージ後検証（main root）の結果を突合するとき
- **検知方法**: 分割①の junit XML の項目単位の差分（証跡 `.agentdev/tmp/0352-case-close/v3-4482/m4482-junit-diff.txt`）
- **根本原因**: 項目単位の差分では、worktree 側にのみ `skill: repo-agentdev-integrity` の skill 単位の動的生成テスト 7 件（frontmatter 必須フィールド 4 件と See Also 参照 3 件）が現れ、main root 側にはない。逆に tsc gate の 2 件（REQ-117-007、REQ-113-002）は worktree では依存が未解決のため skip し、main root では pass する。列挙数が変わる仕組みは未特定。分割②の 7 件差は項目単位の差分を実施していないが件数差は同一
- **自律対応内容**: 項目単位の差分で増減の内訳を特定し、fail 0 と fail していない項目の一致をもって合格と判定した
- **ユーザー確認有無**: なし
- **REQ・Decision・Design影響**: なし
- **横展開観点**: worktree と main root の bun test の件数を突合するときは pass 数ではなく fail 数と項目単位の差分で判定する。件数差だけを回帰や欠落として報告しない
- **再発条件**: worktree で実行した bun test の件数を main root の件数と比較するとき
- **予防策候補**: なし
- **想定反映先**: なし
- **関連**: learning: 2026-12-21-case-close-4482-split1-zero-target-also-on-main-root（.agentdev/backlog/ 配下）
- **タグ**: `#bun-test` `#worktree` `#QG-4`

---
