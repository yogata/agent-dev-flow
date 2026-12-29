---
title: 操作契約の構成要素
status: accepted
created: "2026-12-29"
updated: "2026-12-29"
---

<!-- 親: docs/designs/responsibilities/custom-tool-contracts.md から参照される詳細仕様（遅延読み込み）。 -->

# 操作契約の構成要素

操作契約の構成要素に入力契約と失敗分類の厳格化を追加する。

入力契約（操作単位の定義）:
- 各操作は操作単位の入力フィールド定義（必須、任意、型）を持ち、操作の入力定義に存在しないフィールドを含む要求は副作用発生前に invalid-input で拒否する
- 必須フィールドの不足も副作用発生前に invalid-input で拒否し、問題となったフィールドまたは不足フィールドを特定できる情報（フィールド名を含む）を返す。検証結果は構造化されたエラー情報として操作スペックから engine へ返す
- 一つの flat schema に操作ごとの必須条件を文章だけで補う運用を解消する。公開される Tool スキーマは契約型（contracts.ts）に追従し、実行時 validator と矛盾しない。実行時検証が公開スキーマより厳密であることを妨げない。スキーマと validator の一致性（実行時受理集合が公開スキーマ許容集合に含まれること）はテストで検証する

失敗分類:
- GhToolFailureKind は invalid-input、operation-failed、verification-incomplete、enforcement-crashed、config-uninterpretable、path-unresolvable の6種を維持し、相互に集約しない
- runner と engine の間の実行応答は失敗クラス情報を持ち、外部操作の失敗（HTTP エラー、対象不在）と Tool / runner 自体の異常を engine が区別して分類する
- 入力契約違反は invalid-input とし、外部操作の失敗・検証未了・Tool 異常と同一分類に集約しない

runner 応答 before 契約（追跡軸保持 VERIFY の実行前状態接合）:
- issue_update、issue_reopen の追跡軸保持 VERIFY は、副作用後の読み戻しのみでは自己保持できない実行前状態を必要とするため、runner の成功応答 payload は実行前状態（before）を正規化済み導出値として含める。含める導出値は state、labels、role、closeReason とし、正規化規則は契約型（contracts.ts）と追跡スキーマ（tracking-schema.ts）の実装に従う
- runner と engine の間の内部契約を拡張する場合は、GitHub 版と Local 版へ同時に反映する。Local 版の実装が未完了の間は、最低限の型整合を維持し、当該操作の VERIFY は fail-closed で verification-incomplete として返ることを許容する
