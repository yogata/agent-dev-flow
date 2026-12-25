---
id: 2026-12-26-case-ready-4518-narrow-reverification-after-body-fix-via-delegate-continuation
created_at: 2026-12-26T06:36:00+09:00
source: case-ready capture (Root Case #4518〔RU-0356〕の case-ready。QG-2 独立検証の指摘で子 Issue 本文を修正した際の観測)
status: inbox
---

## 2026-12-26: 独立検証の指摘で Issue 本文を修正したときは、同じ委譲先の continuation で修正差分だけを再検証する

- **問題事象**: QG-2 独立検証が子 #4523 の完了条件 1 の誤記 (現行配置を旧配置と呼ぶ) と目的の前提表記を実証つきで指摘した。本文を修正すると、修正前の本文に対する独立検証の結果は修正後の完了条件の根拠に使えなくなる。一方で、draft 1,439 行と本文 5 件の全文突合をやり直すのは大きい。
- **発生局面**: case-ready の STEP-6 (QG-2 独立検証の後、ready 遷移の前)
- **検知方法**: 独立検証の返却した evidence の Issue 側の引用を、本文の該当行と突合した。
- **根本原因**: 完了条件は判定の基準実体であり、基準を修正したあとの検証結果は修正前の基準に対するものになる。
- **自律対応内容**: 修正箇所を 2 行に限定し、issue_update の後に読み戻しの sha256 が本文ファイルと一致することを確認した。draft 内部 ID の残存報告を更新後の 5 本文で再実行した (0 件)。独立検証は同じ委譲先の continuation (task_id に委譲先の session を指定) で「修正 2 行の忠実性、指摘の解消、他の行の意味が変わっていないこと、ID と scope の不変」の 4 点だけを依頼し、status pass を確認してから ready へ遷移した (所要 1 分 43 秒)。
- **ユーザー確認有無**: なし
- **REQ・Decision・Design影響**: なし
- **横展開観点**: 本文修正後の再検証は、差分が小さければ全文の再委譲ではなく同じ委譲先への継続で差分の検証に限定できる。委譲先は前回の読み取りを覚えているため、変更していないことの確認も依頼できる。修正箇所以外に手を入れないことが前提。
- **再発条件**: 独立検証や QG の警告を受けて Issue 本文を修正するとき。
- **予防策候補**: case-ready の STEP-6 に、本文修正後の再検証は修正差分に対して同じ委譲先で行う旨を追記する。
- **想定反映先**: `agentdev-workflow-case-ready` の references/readiness-and-cleanup.md (STEP-6)
- **関連**: Root Case #4518、子 Issue #4523、learning entry 2026-12-24-case-close-4502-rerun-independent-verification-after-issue-body-fix
- **タグ**: `#case-ready` `#QG-2` `#独立検証`

---
