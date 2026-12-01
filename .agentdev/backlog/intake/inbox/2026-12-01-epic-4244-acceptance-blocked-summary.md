---
id: 2026-12-01-epic-4244-acceptance-blocked-summary
created_at: 2026-12-01T13:35:00+09:00
source: case-close capture (Epic #4244 Wave-7 #4269 の case-close と横断受入、PR #4296。Epic #4244 横断受入コメント 7300737601 (再開条件の記録先)、epic-acceptance/ac-01-06.json・ac-07-12.json・host.json、launch-log.txt)
status: unreviewed
---

# Epic #4244 横断受入の blocked 6 件 (AC-03・05・06・08・09・10) とホスト OpenCode 実機実行の blocked の一覧化 (Epic はクローズされず、再開条件は Epic コメント 7300737601 に記録済み)

- **課題**: Epic #4244 の横断受入 (RU-0333 の受け入れ条件) で blocked が 6 件 (AC-03・05・06・08・09・10) とホスト OpenCode の実機公開コマンド実行の blocked が残り、Epic はクローズしていない (必須受け入れ条件に blocked が残るため)。fail 相当の具体的な不一致は 0 件で、blocked は「必要証明が未実施」。blocked 6 件の内訳: AC-03 (RU-0329 promote の実データ実証・実配布環境での利用確認)、AC-05 (RU-0317 の実対話代表例検証と DEC-066/DEC-022 統合整理、RU-0320 の実運用確認、RU-0327 の旧詳細個別照合)、AC-06 (phase 系の日常的な関心再編・遷移・受領の実運用での意味確認)、AC-08 (Release 草稿作成と公開の別承認の実経路。リリース実行時にのみ存在する証明)、AC-09 (実 migrate の対話実行による旧版管理文書の移行と読み戻し、移行時の対象外非侵入)、AC-10 (Local 採用形態の正規公開入口での実測、実 Local Case 実行の E2E)。ホスト: OpenCode 実機での公開コマンド実行 (レート制限解消環境での 1 コマンド実行)。本ファイルは blocked の一覧化のみであり、個別の中身は既存 intake と Epic コメントにある
- **期待する処分**: blocked の必要証明の実施要否、後続 Case への切り出し、または利用者による範囲変更 (blocked の命題の対象外判断) は監督・利用者の判断。再開条件は Epic #4244 のコメント 7300737601「次の行動」に記録済み。リリース (タグ作成・GitHub Release・公開) は利用者の明示承認を待つ (次の版の候補 v5.2.7、タグ付与の可否は backlog-auto の版基準点の突合規定どおり利用者判断)
- **出典**: Epic #4244 横断受入コメント 7300737601 (AC 判定表・「製品に残る未達」9 件・「監督・利用者の判断が必要なもの」)、epic-acceptance/ac-01-06.json・ac-07-12.json・host.json、launch-log.txt 13:25 頃の横断受入記録
- **実証根拠**: 24 子 Issue はすべて実装・検証・マージ・クローズ済み (Epic 実行構成表 24/24 completed)。最終 main HEAD 6fae6173c で bun test 正規 3 分割 6487 pass / 0 fail、checker 群全項目違反 0、禁止語 0 件、トレーサビリティ増分 0。blocked は命題単位の評価 (RU-0333 の 14 番の区分) に従う。計測 baseline: 2026-12-01 13:08〜13:25 +0900、main HEAD 6fae6173c
- **関連**: intake: 2026-12-01-ru-0329-0320-acceptance-uncovered-rows.md (AC-03・AC-05 の RU-0329/0320)、2026-12-01-ru-0317-0327-acceptance-uncovered-rows.md (AC-05 の RU-0317/0327)、2026-12-01-host-launch-verification-not-run.md (ホスト実機)、2026-11-30-traceability-check-all-req-missing-lines.md (base 由来 134 findings)、2026-11-30-host-root-copy-projection-stale-imports.md (copy 投影起動不能)、2026-11-30-draft-designs-await-promotion-eval.md (draft Design)、2026-11-30-dec-073-to-077-proposed.md (DEC-073〜077 proposed) (.agentdev/backlog/intake/inbox/、「製品に残る未達」8・9 の個別はこれらの既存 intake に記録済みで関連付けのみ)
