---
id: 2027-01-01-case-ready-4656-baseline-values-must-come-from-one-canonical-measurement
created_at: 2027-01-01T02:30:00+09:00
source: case-ready capture (Root Case #4656〔RU-0369・RU-0370・RU-0377〕の case-ready STEP-6。QG-2 独立検証の観点3 の指摘から回収)
status: inbox
---

## 2027-01-01: 完了条件の基準点（件数・pass/fail）は canonical 再取得後の main の実測値を Root と子 Issue で共通に使う。STEP-1 の作業ツリーで測った値を子 Issue の基準点へ流用しない

- **問題事象**: 同じ main bfa6cff34 を基準点として、Root Case #4656 の完了条件には main root での実測（`bun test ./src/common/skills/repo-agentdev-integrity/scripts/` = 1070 pass・0 fail、38 ファイル）を記載しながら、子 Issue #4658 の完了条件には STEP-1 の機械ゲートの結果（設計 PR #4657 の作業ツリー `.worktrees/4656-definition` での 1072 pass・5 skip・0 fail）を「設計 PR #4657 の push 時点」と書いて流用した。同一 commit に対する基準点が Root と子で不一致になった
- **発生局面**: case-ready STEP-5 の子 Issue 本文作成。STEP-1 の Definition 受入検査（作業ツリーで実行）の結果を QG-2 観点6 の基準点として再利用した
- **検知方法**: QG-2 判定に先立つ読取専用サブエージェントの独立検証（観点3）が「1070 vs 1072/5skip」の不一致として検出した。親は設計 PR head（48b2066cf）と merge 後の main（bfa6cff34）の木が異なること（`git rev-parse <rev>^{tree}`。差は `.agentdev/backlog/` の inbox 4 ファイル）と、件数差のパターン（作業ツリーで +5 skip / +2 pass）が Issue #4615 の case-run 記録と同じであることを確認した
- **根本原因**: STEP-1 の機械ゲートは設計 PR の作業ツリーで走るため、その件数は作業ツリー環境の値である。子 Issue の基準点は「merge 後の main で検証する」条件に対する参考値なので canonical main での実測値を使うべきところ、手元にあった STEP-1 の値をそのまま使った。Root の基準点は main で測り直していたが、子 Issue へは反映しなかった
- **自律対応内容**: #4658 の基準点を main bfa6cff34 の実測（1070 pass・0 fail、38 ファイル）に統一し、作業ツリーとの件数差が投影の有無による既知の環境差である旨を併記した。合否は fail 0 と本 Issue 起因の fail 増分なしで判定する条件は変えていない
- **ユーザー確認有無**: なし
- **REQ・Decision・Design影響**: なし
- **横展開観点**: 完了条件の基準点は 1 回の canonical な測定（設計 PR merge 後の main root）から取り、Root とすべての子 Issue で同じ値を使う。STEP-1〜2 の作業ツリーで測った件数を基準点として引用しない。合否は fail 0・増分 0 など環境に依存しない条件で書き、件数は参考値として扱う
- **再発条件**: STEP-1 の Definition 受入検査や作業ツリーでの検証結果を、QG-2 観点6 の基準点として子 Issue の完了条件へ流用するとき
- **予防策候補**: case-ready の QG-2 観点6 の手順に「基準点は canonical 再取得後の main で実測し、Root と子 Issue で同じ値を使う」ことを明記する。観点6 の事前実行を子 Issue 本文の作成前に完了させ、その実測値だけを本文へ使う
- **想定反映先**: `agentdev-workflow-case-ready` references（readiness-and-cleanup.md の QG-2 関連、SKILL.md の検証ゲート節）
- **関連**: Root Case #4656、子 Issue #4658、既存 learning `2026-12-30-case-close-4615-bun-test-count-diff-skip-and-projection-registration`、既存 learning `2026-12-30-case-ready-4600-definition-branch-behind-main-merged-before-remeasure`
- **タグ**: `#case-ready` `#QG-2` `#baseline` `#independent-verification`
