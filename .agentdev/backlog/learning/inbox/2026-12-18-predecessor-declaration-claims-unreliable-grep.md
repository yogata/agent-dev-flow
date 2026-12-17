---
id: 2026-12-18-predecessor-declaration-claims-unreliable-grep
created_at: 2026-12-18T07:39:00+09:00
source: case-run (Root Case #4464 モジュール R-5。PR #4466 本文の Findings 節から分離)
status: unreviewed
---

# 前工程・前委譲の「宣言は既にある」という記述は当てにならず、sidecar 全量の grep で判定する

- **問題事象**: 「当該ファイルの REQ-130 宣言は既にある」という前工程・前委譲の記述が当てにならず、実際には REQ-130 行が不在な場合があった。`qg-4-final-acceptance.md` は implementation エントリ自体は既存だが REQ-130 行がなく、R-5 の委譲プロンプトは「宣言済み」と記載していた
- **発生局面**: case-run（Root Case #4464）モジュール R-5 の宣言追随
- **検知方法**: sidecar 全量の grep による事前確認（宣言の実在を実ファイルで確認）
- **根本原因**: 宣言追随の要否判定を記述の引用で行っていた（記述は実際の sidecar 内容と一致しない場合がある）
- **自律対応内容**: grep による事前確認で誤追記と欠追記の双方を回避した。宣言の実在は常に sidecar の実ファイルで確認する運用に統一
- **ユーザー確認有無**: なし（case-run の自律判断として報告済み）
- **Decision/REQ/spec影響**: なし
- **横展開観点**: 委譲プロンプトや前工程記述の「宣言済み」系の記述は検証せずに引用しない。全量 grep で実ファイルを確認する
- **再発条件**: 前委譲の記述を根拠に sidecar 追記の要否を判定する場合
- **予防策候補**: 宣言追随の判定は常に sidecar 全量 grep で行う手順の明記
- **想定反映先**: case-run の宣言追随手順、委譲プロンプト構築の記述規律（`agentdev-workflow-case-run` references `delegation-prompt-construction.md`）
- **関連**: `2026-12-13-declaration-multiset-count-distinguish-unique-and-occurrence.md`、Root Case #4464
- **タグ**: `#トレーサビリティ` `#sidecar` `#委譲プロンプト`
