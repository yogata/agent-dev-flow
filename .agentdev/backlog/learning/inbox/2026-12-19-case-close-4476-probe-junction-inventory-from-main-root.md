---
id: 2026-12-19-case-close-4476-probe-junction-inventory-from-main-root
created_at: 2026-12-19T23:43:56+09:00
source: case-close capture (Root Case #4474 Wave-1 #4476 の case-close、PR #4478 本文「Findings/ Capture候補 / learning」)
status: unreviewed
---

## 2026-12-19: 一時 probe 上での checker 件数突合は、probe 側の投影再現の網羅性不足が件数差の主要因となり得る

- **問題事象**: 一時 probe 上で配布依存境界 link profile の checker を実行したところ、main root の基準値に対して件数差（probe の scanned 473 に対し main root の基準値は 947）が生じた。baseline: 2026-12-19、最終 HEAD f73568dff6d0256c1f0752e306a5f0da91d88e07 の git archive にジャンクションを張った probe、check_distribution_boundary.ts（profile link）
- **発生局面**: 検証（case-run の checker 実行記録〔配布依存境界〕の採取）
- **検知方法**: probe と main root の scanned 件数の突合。43 投影を完全再現した計測で probe 構成の不完全性（43 投影のうち 4 投影の欠落）と確定し、環境実体の混入は原因でなかった
- **根本原因**: probe のジャンクション一覧の生成源が main root の reparse point の実測を網羅しておらず、43 投影のうち 4 投影が欠落していた
- **自律対応内容**: ジャンクション一覧を main root の reparse point 実測（本 Case では 43 点）から生成して probe を再構成し（HEAD の git archive にジャンクション 42 本を張り 43 投影を再現）、scanned 947 で基準値と一致することを確認した
- **ユーザー確認有無**: なし
- **REQ・Decision・Design影響**: なし
- **横展開観点**: 基準値の採取環境と検査対象環境の構成差を環境ラベルへ含めると、件数差の由来分類が即座に確定する
- **再発条件**: main root 以外の一時環境で junction 前提の checker を実行し、投影を手で列挙して再現する場合
- **予防策候補**: probe 実行時のジャンクション一覧は main root の reparse point 実測を生成源とする手順の明示
- **想定反映先**: agentdev-git-worktree references（検証環境のジャンクション）、agentdev-quality-gates QG-4 の checker 実行記録
- **関連**: intake: 2026-12-19-case-close-4476-link-profile-junction-inventory-scope.md（.agentdev/backlog/intake/inbox/）。PR #4478、Issue #4476
- **タグ**: `#checker実行記録` `#junction` `#probe`

---
