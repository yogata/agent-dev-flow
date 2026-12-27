---
id: 2026-12-27-case-ready-4546-embed-verbatim-req-rows-from-canonical-and-mirror-method-checks-into-criteria
created_at: 2026-12-27T22:45:00+09:00
source: case-ready capture (Root Case #4546〔RU-0359〕の case-ready。STEP-5 の子 Issue 本文作成と STEP-6 の QG-2 独立検証での検出)
status: inbox
---

## 2026-12-27: 逐語で一致が求められる引用は canonical から機械的に埋め込み、検証方法へ追加した確認は合格条件へ対応づける

- **問題事象**: 子 Issue 本文を手で書いた際、REQ 行の引用の全角括弧が半角になり、完了条件の「REQ ファイルの行が引用と一致すること」が到達不能になった (子 Issue は REQ を編集できない)。また投影判断で編集対象へ 6 件目を追加したが、合格条件の件数と反例条件の範囲は draft の TS のままだった。
- **発生局面**: case-ready STEP-5 の子 Issue 本文作成。
- **検知方法**: 読取専用サブエージェントによる QG-2 独立検証 (観点1・3) の fail / warn。作成者本人の読取では気づかなかった。
- **根本原因**: 逐語引用を本文へ手で書き直したこと (正規化の変化が目視で分からない) と、検証方法・合格条件・反例条件の 3 要素を追加変更時にまとめて更新しなかったこと。
- **自律対応内容**: REQ 行は docs/requirements から行を抽出して code span で埋め込み、script でバイト一致を assert した。grep リテラルと describe 名は draft の「…」内の原文へ復元した。6 件目のファイルには明示的な合格条件を加え、反例条件を配布物 4 ファイルへ範囲限定した。修正後に 6 Issue を読み戻して sha256 を突合した。
- **ユーザー確認有無**: なし。
- **REQ・Decision・Design影響**: なし。
- **横展開観点**: 一致条件や 0 件検出の根拠になる文字列は手書きしない (canonical または原本から機械的に取り出す)。本文を更新したら、検証方法の各確認が合格条件か反例条件のいずれかに対応しているかと、件数の整合を確認する。
- **再発条件**: 子 Issue 本文を手で作成・修正し、逐語引用や件数を含む完了条件を書くとき。
- **予防策候補**: case-ready の子 Issue 作成を本文ファイルの組立 script で行い、逐語引用は埋め込み、更新時には 3 要素の対応を機械確認する。
- **想定反映先**: `agentdev-workflow-case-ready` skill の STEP-5 (Child Issue 本文) の手順
- **関連**: intake `2026-12-27-case-ready-4546-projection-normalizes-fullwidth-parens-in-verbatim-req-quotes-and-grep-literals`、`2026-12-27-case-ready-4546-added-check-in-verification-method-not-mirrored-in-pass-criteria-count`
- **タグ**: `#case-ready` `#issue-body` `#verbatim`

---
