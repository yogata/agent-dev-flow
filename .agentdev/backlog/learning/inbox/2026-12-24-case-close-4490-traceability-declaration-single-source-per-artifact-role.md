---
id: 2026-12-24-case-close-4490-traceability-declaration-single-source-per-artifact-role
created_at: 2026-12-24T15:26:45+09:00
source: case-close capture (Root Case #4490〔RU-0353〕の case-close。PR #4498 本文の Findings / Capture候補の learning から回収)
status: inbox
---

## 2026-12-24: トレーサビリティの対応宣言は artifact × role 単位で単一情報源に統一する

- **問題事象**: Issue #4493（PR #4498）の case-run で、対象要件行（REQ-011-036 から REQ-011-038 の GitHub 版の分）の implementation と verification の対応を traceability sidecar へ登録した後のトレーサビリティ検査の 1 回目の実行が、対応宣言の矛盾を検出した。矛盾は、同一 artifact × role での inline 宣言（ソース先頭の ADF-COVERS コメント）と sidecar の併記による二重情報源のものだった（PR #4498 本文の検証記録による）
- **発生局面**: 実装（case-run の対応登録。Issue #4493）
- **検知方法**: case-run のトレーサビリティ検査（`bun src/check.ts --req REQ-011-036,REQ-011-037,REQ-011-038`）の 1 回目の実行。検査は対応宣言の重複と不一致を `duplicate-inconsistencies` として検出する
- **根本原因**: 対応宣言は inline 宣言と sidecar の 2 経路で持ち得る。既存の inline 宣言を持つ artifact について sidecar にも対応が記載され、両者の対応集合が一致しなかった
- **自律対応内容**: 当該 artifact の対応を既存の inline 宣言へ統一して解消した。再実行は exit 0（pass 12 / fail 0、missing-design・missing-implementation・missing-verification の findings は空）。Root Case #4490 の case-close の最終検証（main 66182dd47、対象 13 行）でも同じ検査が exit 0・pass 12 / fail 0・findings 空だった
- **ユーザー確認有無**: なし
- **REQ・Decision・Design影響**: なし（対応宣言の置き場所の変更であり、要件行の内容は変更していない）
- **横展開観点**: 以降の対応登録でも、inline 宣言を持つ artifact へは sidecar へ追記せず inline 宣言を更新する。対応を追加する前に、対象 artifact が inline 宣言を持つかを確認する
- **再発条件**: inline 宣言を持つ artifact へ sidecar だけを更新して対応を追加するとき
- **予防策候補**: トレーサビリティ対応の登録手順に「対象 artifact の inline 宣言の有無の確認」を前置する
- **想定反映先**: `agentdev-traceability` スキル、トレーサビリティ対応の登録手順を担う workflow skill。実現先の選定は learning-promote の判断に委ねる
- **関連**: Issue #4493、PR #4498、Issue #4490（Epic）、`src/common/skills/agentdev-traceability/scripts/lib/check.ts`
- **タグ**: `#case-run` `#トレーサビリティ` `#二重情報源`

---
