---
id: 2026-11-30-test-deletion-loses-verification-declarations
created_at: 2026-11-30T09:01:00+09:00
source: case-close capture (Epic #4244 Wave-2 #4251/#4252/#4257 の case-close、PR #4283/#4282/#4281/#4284。Issue #4252 検証証拠コメント 7264471916、.agentdev/tmp/case-close-4252/qg4/00-verification-report.md §3.3、PR #4282・#4283 本文 Findings)
status: unreviewed
---

# 試験を削除するとき、供給していた verification 対応を代替に引き継がないと missing-verification が発生する

- **問題事象**: 試験を削除したとき、その試験が inline 宣言や sidecar で供給していたトレーサビリティの verification 対応を代替に引き継がないと `missing-verification` が発生する。#4252 の package-release-archive.test.ts 廃止で REQ-002-048・REQ-009-009・REQ-009-045・REQ-012-057 の 4 行が欠落 (うち REQ-009-045 は traceability/policy.yaml の required 対象)。#4251 の archive 試験 3 パス削除でも同種の欠落と invalid-artifact-paths が出現した。
- **発生局面**: 実装 (試験削除) / レビュー (QG-4 差し戻し)
- **検知方法**: QG-4 独立検証が削除試験の inline 宣言の REQ 行を head と base の traceability check で比較して HEAD-only 増分を検出
- **根本原因**: 対応関係の供給源 (inline 宣言・sidecar) と試験ファイルの寿命が独立しており、削除の手順に「削除対象が供給していた対応の棚卸しと移管」が含まれていなかった
- **自律対応内容**: DEL-4252-5 で命題を実際に立証する現行試験 (launcher.test.ts・manifest.test.ts・check_distribution_boundary.test.ts・scripts-layout.test.ts) の sidecar 宣言で供給し直し、既存 inline 宣言を REQ 列挙ごと sidecar へ転記して単一情報源に集約。#4251 (DEL-4251-5) では同じ命題を検証する 15 選択試験の ADF-COVERS 宣言へ移管。再検証 (V6・V7) が head/base byte 完全一致で支持
- **ユーザー確認有無**: なし
- **Decision/REQ/spec影響**: なし
- **横展開観点**: 試験・成果物の削除手順に「削除対象の ADF-COVERS 宣言の一覧と移管先の決定」を前置する。checker は structuralOnly で完了条件を直接否定しないため、findings の完全比較での増分判定が必要
- **再発条件**: inline 宣言または sidecar で verification/implementation 対応を供給している試験・成果物を削除し、同じ命題を立証する代替への移管をしない場合
- **予防策候補**: 削除を含む PR の本文に「削除対象の宣言一覧と移管先」の記載欄を設ける。削除後に traceability check を実行して missing-* の増分 0 を確認する
- **想定反映先**: case-run の検証手順、配布系 skill の削除手順
- **関連**: PR #4282・#4283、Issue #4252 コメント 7264471916。baseline: #4252 QG-4 (V4) 2026-11-30、head `9d62d64b3`、traceability check --req 11 行 (HEAD missing-verification fail 1 [REQ-009-045] / base pass、head-only 増分として検出)
- **タグ**: `#トレーサビリティ` `#missing-verification` `#試験削除` `#case-close`
