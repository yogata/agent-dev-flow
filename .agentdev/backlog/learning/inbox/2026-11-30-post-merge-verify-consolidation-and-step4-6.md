---
id: 2026-11-30-post-merge-verify-consolidation-and-step4-6
created_at: 2026-11-30T23:35:00+09:00
source: case-close capture (Epic #4244 Wave-4 #4258/#4260/#4261/#4265 の case-close、PR #4290/#4289/#4291/#4288。launch-log.txt 22:53:36 (監督判断)・22:54:47 (STEP-4-6 実施)・23:19 (最終 HEAD 検証)、Issue #4261 完了記録コメント 7281242347 と #4265 完了記録コメント 7281328830 (最終 main HEAD 79d769d53 の検証))
status: unreviewed
---

# 同一マシンでの連続 merge ではマージ後検証を最終 main HEAD に 1 回にまとめられる。ただし共有ファイルのある merge の都度の重複行実検査 (STEP-4-6) は省略しない

- **問題事象**: 4 PR を直列に squash merge する Wave-4 で、契約が各 Issue ごとの merge 後 full suite を求めない一方、毎回の full 検証は所要時間の重複負担になる。統合後検証の実施粒度の判断基準が明示されていなかった
- **発生局面**: case-close (STEP-5 マージ後検証のスケジューリング)
- **検知方法**: case-close の契約 (各 Issue ごとの merge 後 full suite を求めない) と所要時間の確認
- **根本原因**: 検証粒度は契約の最低要件と実際の所要のトレードオフであり、判断基準が未記録だった
- **自律対応内容**: 監督判断で、マージ後検証 (bun test 正規 3 分割を含む) を最終の main HEAD (79d769d53) に 1 回にまとめた (分割 2 は base 4077 に 4 Issue の増分 9、8、27、18 を加えた 4139 と一致し、個別 merge 後の増分の足し合わせで妥当性を確認できた)。ただし STEP-4-6 (同一ファイルに接触する PR を直列に merge した場合の merge 後重複行実検査) は共有ファイルのある merge の都度に実施した (Issue #4260 と #4261 の共有 2 ファイルで、target_version x1 と bodyDigest x2 の追記行の重複なしを確認。コードフェンスの行は base から重複するため除外して数える)
- **ユーザー確認有無**: なし
- **Decision/REQ/spec影響**: なし
- **横展開観点**: 直列 merge の case-close では、マージ後検証は最終 main HEAD に 1 回で足りる (増分の足し合わせで個別妥当性を確認)。共有ファイルのある merge の都度は STEP-4-6 の重複行実検査を省略せず、コードフェンス行を除外して重複を数える
- **再発条件**: 同一マシンで複数 PR を直列に squash merge する場合
- **予防策候補**: case-close workflow に検証粒度の判断基準 (full suite は最終 HEAD に 1 回、重複行実検査は共有 merge の都度) を明記する
- **想定反映先**: case-close workflow (STEP-4/STEP-5 の実施粒度)
- **関連**: Issue #4261 完了記録コメント 7281242347、Issue #4265 完了記録コメント 7281328830、launch-log.txt 22:53:36・22:54:47・23:19
- **タグ**: `#case-close` `#マージ後検証` `#工程設計` `#重複行検査`
