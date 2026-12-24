---
id: 2026-12-25-case-close-4502-rerun-independent-verification-after-issue-body-fix
created_at: 2026-12-25T08:31:00+09:00
source: case-close capture (Issue #4502〔Epic #4500 Wave 1〕の case-close。PR #4505 本文の Findings / Capture候補 の learning から回収)
status: inbox
---

## 2026-12-24: QG-2 の警告を受けて Issue 本文を修正した後は修正差分に対する独立検証を完了状態へ遷移する前に再実行する

- **問題事象**: QG-2 の警告を受けて Issue 本文を修正した後は、修正差分に対する独立検証を完了状態へ遷移する前に再実行する必要がある（取りまとめ（case-run）の観測）
- **発生局面**: case-ready / case-run の Issue 本文修正と独立検証の関係
- **検知方法**: 独立検証が修正前の Issue 本文を対象にしていたことで、修正後の完了条件の一部が未評価のまま完了判定に至るリスクの検出
- **根本原因**: 完了条件は判定の基準実体である。基準実体を修正した後の検証結果は修正前の基準に対するものであり、そのまま完了判定の根拠には使えない
- **自律対応内容**: 本 Issue（#4502）では独立検証を修正後の HEAD で再実行（第 2 回、76de2c0d8）して完了判定に用いた
- **ユーザー確認有無**: なし
- **REQ・Decision・Design影響**: なし
- **横展開観点**: Issue 本文（完了条件・受け入れ義務）を修正する工程は、修正後に検証の再実行を要求する。基準実体の変更は検証の無効化を意味する
- **再発条件**: QG-2 等の警告で Issue 本文を修正し、修正前の検証結果をそのまま利用するとき
- **予防策候補**: Issue 本文修正時の検証再実行を工程手順に明記する
- **想定反映先**: `agentdev-workflow-case-ready`、`agentdev-workflow-case-run`。実現先の選定は learning-promote の判断に委ねる
- **関連**: Epic #4500、Issue #4502
- **タグ**: `#case-run` `#独立検証` `#QG-2`

---
