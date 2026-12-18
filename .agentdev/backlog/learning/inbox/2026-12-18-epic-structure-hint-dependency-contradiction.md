---
id: learn-20261218-epic-structure-hint-dependency-contradiction
created_at: 2026-12-18
source: case-ready capture (Root Case #4467 の case-ready STEP-5 実行構造確定)
status: unreviewed
---

## 2026-12-18: 依存宣言を示したヒントが単独根と宣言する自己矛盾（Standard flow 構成案の誤生成）

- **問題事象**: 合意済み draft の case_open_hints が「OU-002 は OU-001 に必須依存する」を依存宣言として示した直後に「各 OU は単独根のため Epic 化の対象にならず、それぞれ Standard flow として実行される」と宣言した（自己矛盾）。case-open はヒントに従い Root Case を Standard flow の Issue 構成案で作成し、case-ready STEP-5 が Design 規律（必須依存 DAG・連結成分）から Epic flow へ修正した（Root Case #4467）
- **発生局面**: 実装（case-auto 内部 lifecycle の req-define ヒント生成 → case-open 構成案取り込み → case-ready STEP-5 の連接）
- **検知方法**: case-ready STEP-5 の実行構造確定（operation_units 群の依存グラフ計算・連結成分・単独根判定）がヒントの構成案と一致しない検出
- **根本原因**: case_open_hints の Issue 構成案（単独根判定・Epic 化判定）が依存宣言との突合なしに生成された。依存エッジを示した Case を単独根と判定する判断の欠落
- **自律対応内容**: case-ready STEP-5 が Design 規律に従い Epic flow へ構成を修正し、構成推論の根拠を Epic 本文へ記録。子 Issue #4469・#4470 を Epic 配下で作成
- **ユーザー確認有無**: なし
- **REQ・Decision・Design影響**: なし（case-open Design の Issue 構成規律の現行契約内で解決。ヒント側の生成物の矛盾が構成確定側で検出・修正された契約動作）
- **横展開観点**: 依存宣言を含む構成ヒント（draft hints）を生成・取り込む箇所では、単独根判定・Epic 化判定の前に依存宣言との突合が必要。req-define のヒント生成と case-open の取り込み検査の両方に当てはまる
- **再発条件**: 依存宣言を含む operation_unit 群のヒントを、依存グラフ計算を行わずに単独根判定で生成し、取り込み側も突合せず採用する場合
- **予防策候補**: ヒント生成（または case-open 取り込み時）に依存宣言と Issue 構成案の整合検査を前置する。矛盾検出時は構成案をヒントから外し依存宣言を優先して構成を再判定する
- **想定反映先**: `agentdev-workflow-req-define`（case_open_hints 生成）、`agentdev-workflow-case-open`（Root Case 作成時の構成案取り込み）
- **関連**: Root Case #4467、子 #4469・#4470、RU-0350、`.agentdev/tmp/case-ready-4467/`（本 Case の検証記録）
- **タグ**: `#issue構成` `#依存宣言` `#ヒント整合`

---
