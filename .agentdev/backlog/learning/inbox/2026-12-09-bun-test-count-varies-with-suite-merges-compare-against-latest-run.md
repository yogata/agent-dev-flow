---
id: 2026-12-09-bun-test-count-varies-with-suite-merges-compare-against-latest-run
created_at: 2026-12-09T02:30:00+09:00
source: case-close capture (Epic #4389 受入測定 SSoT コメント 7523900088 の learning 候補。Epic #4389 Wave 4 #4396)
status: unreviewed
---

# bun test の件数 (Ran N tests across M files) はスイート構成のマージで変化するため、件数突合は直前実績との比較であり固定値との一致検査にしない

- **問題事象**: Epic #4389 の受入測定過程で、pre-push Step 3 相当の bun test の件数が 1052 → 1101 → 1103 → 1096 pass と記録ごとに変化した。テストスイート構成はマージで変化し得るため、固定件数との一致を合格条件にすると正規の構成変化を失敗として誤判定する
- **発生局面**: verify-only closure (Epic #4389 Wave 4 #4396 の受入測定)。先行 PR 記録 (#4407: 1101、#4409: 1052 / 1103) と SSoT 測定 (1096) の突合
- **検知方法**: SSoT コメント (7523900088) の「テスト件数が先行記録と異なる点」の記録。case-close の検証差分 (7524309435) でも再確認
- **根本原因**: 件数 (N/M) は観測値であり、スイート構成変化 (テストの追加・削除・分割) で自然に変動する。欠落検出の意義は「直前実績からの減少」にあり、固定値への一致にはない
- **自律対応内容**: SSoT の判定では合格条件を「0 fail・exit 0」とし、件数 (1096 pass / 36 files) は N/M 突合の観測記録として記録した。case-close の最終受入 (Epic #4389 close) でも同様に 0 fail・exit 0 を基準に件数突合 (1096 / 36・SSoT と一致) を記録した
- **ユーザー確認有無**: なし
- **Decision/REQ/spec影響**: なし (close_mechanical_steps.test.ts で pin されている N/M 突合の運用と同型の注意)
- **横展開観点**: 機械受理基準の件数突合 (受理由件4) は「Ran N tests across M files を stderr 退避を根拠に突合し直前実績と比較」であり、N/M の絶対値を合格条件に固定しない。bun test の件数サマリーは stderr に流れるため、機械工程の step detail (stdout のみ) からは観測できず、stderr 退避が必要な点にも注意
- **再発条件**: PR 記録・SSoT 記録間で bun test の件数を突合する場合。または機械工程の detail から件数を直接読もうとする場合
- **予防策候補**: 件数突合の実行手順に stderr 退避と直前実績比較を明記する
- **想定反映先**: learning-promote workflow (昇華判断)、QG-4 の機械受理基準の運用知識、verify-only closure 手順
- **関連**: #4396、SSoT コメント 7523900088、検証差分コメント 7524309435、#4407・#4409 の PR 記録
- **タグ**: `#bun-test` `#test-count` `#machine-acceptance` `#stderr-capture`
