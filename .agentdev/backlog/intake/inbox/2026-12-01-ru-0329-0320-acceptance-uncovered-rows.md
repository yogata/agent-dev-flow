---
id: 2026-12-01-ru-0329-0320-acceptance-uncovered-rows
created_at: 2026-12-01T08:54:00+09:00
source: case-close capture (Epic #4244 #4266/#4262 の case-close、PR #4295/#4294。PR #4295/#4294 本文 RU 受け入れ条件確認節、Issue #4266 完了記録コメント 7294979582 所見 (4)、Issue #4262 完了記録コメント 7295539124 所見 (1)、qg4-4266/00-verification-report.md 6.2、qg4-4262/00-verification-report.md 2.7 (c)・7.1・7.2)
status: unreviewed
---

# RU-0329・RU-0320 の受け入れ条件のうち完了条件の文言が被覆しない部分 (横断受入 AC-03/06/10/11 と AC-05/06/09 の照合事項、RU-0320 AC4 は本 PR で未確認)

- **課題**: (1) RU-0329 (Issue #4266): 完了条件 TS-021 の文言が被覆しない部分として、AC1 の正規の評価経路での実運用確認 (実データを用いた promote 実行の実証) と AC4 の実配布環境で ADF 自己開発文書がなくても利用できることの確認が横断受入 (AC-03、AC-06、AC-10、AC-11) の照合事項として残る。(2) RU-0320 (Issue #4262): AC2・AC3・AC5 の確認範囲外の実運用確認 (正規工程入口を通した実運用、外部検討の持出し実例での確認と利用者の送出判断の保持、実運用での保存・別セッション実行の運用確認) と AC4 の外部結果の構造走査・採否記録の生成の未確認が横断受入 (AC-05、AC-06、AC-09) の照合事項。RU-0320 の AC4 は本 PR で該当試験を特定・確認していない (phase-theme-collaboration suite の実行合格 125 pass は立証を代替しない) ため、取りまとめ側の横断受入の対象管理が必要
- **期待する処分**: Epic #4244 の横断受入での照合と対象管理 (RU-0320 AC4 の確認の実施を含む)
- **出典**: PR #4295 本文 (完了条件の RU-0329 対応)・PR #4294 本文「RU-0320 の受け入れ条件の確認」の (c)「確認範囲外」記録、Issue #4266 完了記録コメント 7294979582 所見 (4)、Issue #4262 完了記録コメント 7295539124 所見 (1)、qg4-4266/00-verification-report.md 6.2 (要判断事項 2)、qg4-4262/00-verification-report.md 2.7 (c) (被覆区分の正確さの照合)・7.1・7.2
- **実証根拠**: PR 本文の確認範囲外の明示記録と独立検証の照合 (RU-0320 の AC 5 件は set-state.json の obligations_snapshot から extract-ru0320.cjs で取得)。計測 baseline: 2026-12-01、最終 main 68fcbed11
- **関連**: intake: 2026-12-01-ru-0317-0327-acceptance-uncovered-rows.md (.agentdev/backlog/intake/inbox/、Wave-5 の同種 intake)、intake: 2026-12-01-host-launch-verification-not-run.md (.agentdev/backlog/intake/inbox/、実機確認の保留境界)
