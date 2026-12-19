---
id: 2026-12-19-case-close-4476-search-exclude-glob-after-include-glob
created_at: 2026-12-19T23:43:56+09:00
source: case-close capture (Root Case #4474 Wave-1 #4476 の case-close、PR #4478 本文「Findings/ Capture候補 / learning」)
status: unreviewed
---

## 2026-12-19: 検索ツールの除外 glob は肯定 glob の後に置く

- **問題事象**: 検索ツールの除外 glob を肯定 glob より前に置いたところ、後方の glob が優先されるため tests 配下の除外が無効になり、対象外のテストコードを検出した。baseline: 2026-12-19、最終 HEAD f73568dff6d0256c1f0752e306a5f0da91d88e07 の再開条件 1〜5 の対象文言の再検索（除外を修正して再実行した結果に差し替えた。PR #4478 本文の検証差分）
- **発生局面**: 検証（case-run DEL-4476-13 の再開条件 1〜5 の対象文言の再検索）
- **検知方法**: 検出結果に tests 配下のテストコード（3 行）が含まれることから検出
- **根本原因**: 検索ツールの glob は後方の指定が優先されるため、除外を先に置くと肯定の指定が除外を打ち消す
- **自律対応内容**: 除外を肯定 glob の後ろへ置いて再実行し、除外が無効だった測定の記録を再実行の結果に差し替えた
- **ユーザー確認有無**: なし
- **REQ・Decision・Design影響**: なし
- **横展開観点**: 肯定 glob と除外 glob を併用する検索では、除外を必ず後ろに置く
- **再発条件**: 肯定 glob より前に除外 glob を置く場合
- **予防策候補**: 検索手順に glob の指定順序を明記する
- **想定反映先**: agentdev-workflow-case-run の検索手順（Grep ツールの使用規律）
- **関連**: PR #4478 本文「Findings/ Capture候補」の learning・検証差分
- **タグ**: `#検索` `#glob` `#残存検索`

---
