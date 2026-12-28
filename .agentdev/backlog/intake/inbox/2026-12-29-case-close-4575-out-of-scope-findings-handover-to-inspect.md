---
id: 2026-12-29-case-close-4575-out-of-scope-findings-handover-to-inspect
created_at: 2026-12-29T08:36:00+09:00
source: case-close capture (Root Case #4575〔RU-0362〕Epic の最終 case-close。Issue 本文の「後続への引継ぎ事項」「対象外」に後続の inspect 診断へ申し送ぐと記録された所見の引継ぎ)
status: unreviewed
---

# RU-0362 で申し送った対象外の所見（REQ-118 目的節の再編の経緯と承認記録、REQ-118-009 の撤去作業の指示文、REQ-124-008 の IR-044 の番号による引用、REQ-110 の「対象へ追記」残差の成因）を inspect 診断へ引き継ぐ

- **課題**: RU-0362（REQ 本文の設計詳細・履歴残留の除去。11 REQ 文書・38 編集）の合意済み Definition の対象外として、同種の所見が 4 件残された。いずれも RU-0362 の AG-001〜AG-016 に含まれず、Issue #4575 本文が「後続の inspect 診断へ申し送ぐ」と記録していた。(1) REQ-118.md 目的節の再編の経緯と承認記録（履歴記述が REQ 本文に残存）。(2) REQ-118-009 の撤去作業の指示文（作業指示が要件行に残存）。(3) REQ-124-008 の IR-044 の番号による引用（AG-011 が REQ-004-076 で解消したのと同種の IR 番号の層跨ぎ参照。RU-0362 の対象外）。(4) REQ-110 の「対象へ追記」残差の成因（過去の Definition 保存で artifact_actions の content が適用範囲へ逐語追記された名残と推察される。未確認。AG-016 は残差を統合して消込んだが、成因である配布物〔case-open / case-ready の適用経路〕の改善要否の判断は対象外）。
- **期待する処分**: (1)〜(3) は inspect-docs workflow (backlog-auto stage 1) の診断対象として RU-0362 と同じ「REQ 行に残留した Design 所有の内容・作業履歴・IR 番号の層跨ぎ参照」の検出カテゴリで再検出し、要件化するか判断する。(4) は case-open / case-ready の適用経路（artifact_actions の content の適用先）が差分形式の追記行を適用範囲へ残すメカニズムを調査し、配布物の改善要否を判断する。いずれも個別には修正せず backlog-auto の判断に委ねる。
- **出典**: Issue #4575 本文「後続への引継ぎ事項（本 Case では解消しない事項）」第 4 項、「対象外」第 2 項・第 4 項・第 6 項。設計PR #4576（main 18c01ee90）。
- **実証根拠**: 最終 main a8acd2c57 の docs/requirements/REQ-110.md と REQ-118.md・REQ-124.md を case-close の CC7 スポットチェックで機械照合した際、AG-013・AG-016 の除去対象（バッチラベル 9 箇所、「- 対象へ追記:」3 行、「- 対象外へ追記:」2 行）が 0 件であることを確認（上記 4 件は除去対象外のため現存）。REQ-124-008 の IR-044 引用は `git grep -n -F "IR-044" -- docs/requirements/REQ-124.md` で確認可能。
