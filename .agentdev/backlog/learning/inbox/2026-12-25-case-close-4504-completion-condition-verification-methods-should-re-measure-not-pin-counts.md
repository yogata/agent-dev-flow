---
id: 2026-12-25-case-close-4504-completion-condition-verification-methods-should-re-measure-not-pin-counts
created_at: 2026-12-25T02:52:03+09:00
source: case-close capture (Issue #4504〔Epic #4500 Wave 2〕の case-close。PR #4507 本文の Findings / Capture候補 の learning から回収)
status: inbox
---

## 2026-12-25: 配布文書へ規定を追加する変更の完了条件の検証方法は実測値の固定記載ではなく実測を取り直して分類する手順を書く

- **問題事象**: 配布文書へ規定を追加する変更では、grep ベースの完了条件の検証方法が時点依存の実測値を固定で含むと base の移動で陳腐化した（Issue #4504 完了条件 1 の事前実測 103 ファイル 224 行が base 79f716c27 では 104 ファイル 229 行に変動）。
- **発生局面**: case-run の完了条件検証と case-close の最終受入判定（Issue #4504 完了条件 1）。
- **検知方法**: 実装着手前の独立検証で事前実測値と再実測値の乖離を検出。
- **根本原因**: 検証方法の文言に検出件数・ファイル数のような時点依存の実測値を固定で書くと、対象リポジトリが動くたびに記載が事実でなくなる。
- **自律対応内容**: オーケストレーター実測（104 ファイル 229 行）と自再実測を併記して検証した。本文の検証方法は実測を取り直して候補箇所を列挙し分類する手順としてそのまま成立するため、完了判定は乖離を理由に拒否しなかった。
- **ユーザー確認有無**: なし（着手前の判断変更コメントで検証方法の範囲拡大を記録済み）。
- **REQ・Decision・Design影響**: なし（既存の検証方法文言の運用知見。本文修正は判断変更コメントで処理済み）。
- **横展開観点**: grep や件数突合を含む完了条件の検証方法を書くときは、手順（コマンドと分類基準）を書き、実測値は実行時の証跡として記録する。テンプレート類に数値を embed しない。
- **再発条件**: 完了条件の検証方法に grep 件数・走査数等の時点依存の実測値を固定記載した Issue を、base の移動を伴って検証する場合。
- **予防策候補**: req-define / case-ready のチェックボックス品質基準に「検証方法へ時点依存の実測値を固定記載しない（実測を取り直して分類する手順を書く）」の観点を追加する候補。
- **想定反映先**: `agentdev-workflow-req-define`、`agentdev-workflow-case-ready`（チェックボックス品質基準）、Issue テンプレートの完了条件書き方ガイド。実現先の選定は learning-promote の判断に委ねる。
- **関連**: Issue #4504、PR #4507、intake item 2026-12-25-case-close-4504-cc1-fixed-baseline-measurement-stales-as-base-moves、Issue #4502 の intake item 2026-12-24-case-close-4502-issue-completion-condition-verification-method-gaps（別問題系：検証方法の要素被覆不足）。
- **タグ**: `#case-close` `#完了条件` `#検証方法` `#陳腐化`

---
