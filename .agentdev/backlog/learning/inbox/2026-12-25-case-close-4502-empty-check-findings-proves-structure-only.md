---
id: 2026-12-25-case-close-4502-empty-check-findings-proves-structure-only
created_at: 2026-12-25T08:31:00+09:00
source: case-close capture (Issue #4502〔Epic #4500 Wave 1〕の case-close。PR #4505 本文の Findings / Capture候補 の learning から回収)
status: inbox
---

## 2026-12-24: 完了条件の検証方法が「check の findings が空」だけのとき証明できるのは構造だけである

- **問題事象**: 完了条件の検証方法が「check の findings が空」だけのとき、証明できるのは構造だけであり、意味命題は証明できない。完了条件を書く段階で、意味命題を証明する証拠（恒常的な検証手段か、読取結果の記録先）を特定する必要がある（取りまとめ（case-run）の観測）
- **発生局面**: req-define / case-ready の完了条件定義と case-close の QG-4 判定
- **検知方法**: 独立検証が「findings が空であることは構造のみを証明する」と報告したこと
- **根本原因**: checker の findings 空 = 構造的整合のみを検証する。手順の意味的な妥当性（退行しないこと、名前規則の正しさ等）は別の証拠（機械検査・読取記録）を要する
- **自律対応内容**: Issue #4502 完了条件 8 については、case-close が名前規則の正例・反例照合を手動読取で実施し、読取結果を完了記録コメントの判定根拠へ記録した
- **ユーザー確認有無**: なし
- **REQ・Decision・Design影響**: なし
- **横展開観点**: 完了条件の検証方法には、意味命題に対応する証拠の種別（機械検査・読取記録）を明記する。findings 空だけを検証方法にしない
- **再発条件**: checker の findings 空のみを検証方法とする完了条件を書くとき
- **予防策候補**: req-define のチェックボックス品質基準に「検証方法が意味命題を証明する証拠種別を特定していること」を追加する候補
- **想定反映先**: `agentdev-workflow-req-define`（要件分析の公開知識節）。実現先の選定は learning-promote の判断に委ねる
- **関連**: Epic #4500、Issue #4502、intake item 2026-12-25-case-close-4502-self-referential-verification-declarations-no-durable-check
- **タグ**: `#req-define` `#QG-4` `#検証証拠`

---
