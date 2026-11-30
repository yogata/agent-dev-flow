---
id: 2026-11-30-targeted-docs-guard-skip-report-inaccurate
created_at: 2026-11-30T23:35:00+09:00
source: case-close capture (Epic #4244 Wave-4 #4258/#4260/#4261/#4265 の case-close、PR #4290/#4289/#4291/#4288。PR #4289 と #4288 の品質メトリクス表の targeted docs guard 申告、Issue #4260 完了記録コメント 7280643882 (files_checked 10 の実測)、Issue #4265 完了記録コメント 7281328830 (files_checked 12 の実測)、Issue #4258 完了記録コメント 7280072136 (files_checked 15→17 の実測))
status: unreviewed
---

# targeted docs guard の「スキップ (docs 配下の変更なし)」申告は不正確。cli.ts --workflow case-close --files は src 配下の README や SKILL.md も検査対象にするので、実行して記録する

- **問題事象**: PR #4289 と #4288 の品質メトリクス表が targeted docs guard を「スキップ (docs 配下の変更なし)」と申告したが、guard は docs 配下以外も検査するため実行すれば failures 0 の記録が取れた (Issue #4260 で files_checked 10 / failures 0、Issue #4265 で files_checked 12 / failures 0 を実測)。申告と実際の検査範囲がずれていた
- **発生局面**: case-close (完了記録コメントの実測と PR 本文申告の突合)
- **検知方法**: 独立検証サブエージェントが targeted docs guard を実際に実行し、PR 本文の「スキップ」申告と実測値 (files_checked 10〜20 / failures 0) を突合
- **根本原因**: guard の対象範囲 (cli.ts --workflow case-close --files は src 配下の README や SKILL.md を含む) の理解不足。docs/** の変更有無だけを見てスキップ判定していた
- **自律対応内容**: 4 Issue の完了記録コメントに実測値を記録した (files_checked 10〜20 / failures 0)。PR で削除したファイルは not-found として unchecked_reasons に出るが正当であり、failures には計上されないことも確認した
- **ユーザー確認有無**: なし
- **Decision/REQ/spec影響**: なし
- **横展開観点**: targeted docs guard は「docs 配下の変更なし」を理由にスキップせず、実行して files_checked と failures を記録する。PR で削除したファイルの not-found は unchecked_reasons に出るが正当扱い
- **再発条件**: PR 本文の品質メトリクスで targeted docs guard を申告する場合 (とくに docs 配下の変更がない PR)
- **予防策候補**: PR テンプレートの targeted docs guard の記載例に「スキップではなく実行して記録」を明記する。実行担当への委譲書に申告の正確さを確認する項目を置く
- **想定反映先**: case-run の PR 本文申告手順、PR テンプレート、case-close の検証突合手順
- **関連**: intake: 2026-11-30-pr-body-declaration-inaccuracies-w4.md (.agentdev/backlog/intake/inbox/、申告の不正確さの修正対象としての記録)
- **タグ**: `#検証` `#docs-guard` `#PR本文` `#申告の正確さ`
