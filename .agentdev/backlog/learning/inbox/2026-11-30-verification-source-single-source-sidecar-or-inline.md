---
id: 2026-11-30-verification-source-single-source-sidecar-or-inline
created_at: 2026-11-30T09:01:00+09:00
source: case-close capture (Epic #4244 Wave-2 #4251/#4252/#4257 の case-close、PR #4283/#4282/#4281/#4284。PR #4282 本文 Findings/learning、検証差分 DEL-4252-5 行)
status: unreviewed
---

# 対応関係の情報源は同一論理関係について sidecar と inline 宣言のいずれか一方のみに置く

- **問題事象**: 対応関係の情報源は同一論理関係 (artifact パス × role) について sidecar と inline 宣言のいずれか一方のみに置く必要がある。双方で REQ 列挙が不一致だと `duplicate-inconsistencies` で検出される。既存 inline 宣言を持つ試験へ sidecar から verification 宣言を追加すると二重宣言になる。
- **発生局面**: 実装 (sidecar 宣言の新設) / 検証
- **検知方法**: traceability check の duplicate-inconsistencies 検出 (#4252 の DEL-4252-5 で 2 件)
- **根本原因**: 同一論理関係の二重宣言 (sidecar と inline での REQ 列挙の重複)
- **自律対応内容**: 既存 inline 宣言を REQ 列挙ごと sidecar へ転記し、単一情報源へ集約して解消した
- **ユーザー確認有無**: なし
- **Decision/REQ/spec影響**: なし
- **横展開観点**: 宣言の新設時は既存宣言の有無を grep で確認してから単一情報源へ集約する
- **再発条件**: sidecar と inline の双方に同一論理関係の宣言を置いた場合
- **予防策候補**: 宣言追加手順に「既存宣言の検索」を前置する
- **想定反映先**: トレーサビリティ sidecar の運用、case-run の検証手順
- **関連**: 2026-11-30-test-deletion-loses-verification-declarations.md (削除時の宣言移管の学び)
- **タグ**: `#トレーサビリティ` `#単一情報源` `#duplicate-inconsistencies`
