---
id: 2026-12-15-derived-verification-declaration-not-sufficient-delete-needs-optional-registration
created_at: 2026-12-15T23:17:00+09:00
source: orchestrator の case-close 実行（Root Case #4461。PR #4463、merge commit 785cd961c。PR 本文「Findings/ Capture候補 / learning」の stage 4・REQ-125-011 の sidecar 手動宣言除去の発見）
status: unreviewed
---

# 手動の検証対応宣言を削除すると、残存する検証関係が導出のみの行は missing-verification になる（任意登録が必要）

- **問題事象**: sidecar の手動の検証対応宣言を削除したとき、残存する検証関係が導出のみ（テストファイルの ADF-COVERS 宣言等）である要件行（REQ-125-011）で missing-verification が +1 した。導出×手動の重複矛盾検出の不変条件があるため、導出関係がある行に手動宣言を残すことはできない
- **発生局面**: case-run（traceability sidecar の整理、commit 0a436b426）。Root Case #4461
- **検知方法**: traceability check の中間実行（branch 初回）で REQ-125-011 の missing-verification +1 を検出
- **根本原因**: derived な検証対応宣言は検証対応必須行の充足根拠にならない（REQ-012-061 の区分）
- **自律対応内容**: REQ-125-011 を廃止に伴う任意登録（traceability/policy.yaml の verification 軸）へ登録して解消した
- **ユーザー確認有無**: なし
- **Decision/REQ/spec影響**: なし（任意登録は policy.yaml の既存の仕組み）
- **横展開観点**: 手動宣言を削除する変更では、残存する検証関係が導出のみの場合は任意登録が必要。削除前に coverage --req で当該行の当該軸の宣言を確認する
- **再発条件**: sidecar の手動検証宣言を削除し、残存関係が導出のみになる場合
- **予防策候補**: traceability check に「手動宣言の削除によって必須行の充足が導出のみになる」旨の検出を持たせる、または case-run の sidecar 変更手順に coverage --req による事前確認を明記
- **想定反映先**: agentdev-traceability の coverage 運用、traceability/policy.yaml の任意登録の説明
- **関連**: `2026-12-03-traceability-implementation-declaration-placement-vs-derived-conflicts.md`、`2026-12-07-missing-implementation-verification-count-semantics-ts007-ts010.md`、Root Case #4461
- **タグ**: `#traceability` `#任意登録` `#REQ-012-061`
