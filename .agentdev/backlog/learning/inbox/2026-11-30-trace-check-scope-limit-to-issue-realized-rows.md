---
id: 2026-11-30-trace-check-scope-limit-to-issue-realized-rows
created_at: 2026-11-30T14:55:00+09:00
source: case-close capture (Epic #4244 Wave-3 #4253/#4254/#4268 の case-close、PR #4286/#4287/#4285。Issue #4253 検証証拠コメント 7269035785、qg4-4253/00-verification-report.md §3、fix-4253/REPORT.md、launch-log.txt 12:18:04)
status: unreviewed
---

# case-close のトレーサビリティ機械工程の対象行は「当該 Issue が実現する行」に限定し、実現行の欠落は sidecar 宣言追加 (差し戻し) で解消する

- **問題事象**: case-close の機械工程の traceability-check は checker の終了コードで判定するため、--req で指定した対象行に base からある欠落 (missing-implementation / missing-verification) があると機械工程が停止する。#4253 では実行担当が広く選んだ --req 104 行のうち 13 行が当該 Issue の実現行で、独立検証 (V1) が実現 8 行・一部関連 5 行・対象外 9 行に区分し、実現行の欠落を 3 完全性ゲートの完了を阻害する差し戻し対象とした。計測 baseline: 2026-11-30、HEAD 7e8b5b68a / base 9885a7229、check.ts --root worktree --req 104 行 (findings 26 = missing-implementation 12・missing-verification 14、全件 base 由来)
- **発生局面**: case-close (QG-4 独立検証と機械工程 STEP-3)
- **検知方法**: 独立検証 (V1) の findings 26 件の行単位分析 (REQ 行本文と当該 Issue の実現区分の照合)
- **根本原因**: --req の対象行集合を実行担当が当該 Issue の実現範囲より広く選ぶと、当該 Issue が実現しない行の base 由来欠落まで対象行に含まり終了コードが非ゼロになる
- **自律対応内容**: 対象行を実現 13 行に限定したうえで、実行担当 (DEL-4253-3) が既存 sidecar 10 ファイルへ 85 行の宣言を追加し、REQ-125-013 は命題未達のため宣言しなかった (不実な covers の回避)。再検証 (V4) が妥当性を支持し、機械工程の --req は 94 行 (104 - 対象外 9 行 - REQ-125-013 1 行) で pass 12 / fail 0・exit 0 を確認
- **ユーザー確認有無**: なし
- **Decision/REQ/spec影響**: なし
- **横展開観点**: Wave-2 の PR #4284 と同じ扱い。対象行は「当該 Issue が実現する行」(広く選んだ --req から、実現しない行と命題未達で宣言できない行を除く) に限定し、実現する行の欠落は差し戻しで sidecar に宣言して解消する
- **再発条件**: 実行担当が実現範囲を超えた行集合を --req で機械工程に渡した場合
- **予防策候補**: 機械工程の --req 対象行の選定手順に「REQ 行本文と当該 Issue の実現区分の照合」を前置する。対象外行は宣言せず後続要求へ (対象外 10 行の欠落 13 件は intake に記録)
- **想定反映先**: case-close workflow (機械工程の traceability-check 手順)、QG-4 独立検証の手順
- **関連**: 2026-11-30-wave3-excluded-rows-known-gaps-13.md (対象外行の欠落の intake、.agentdev/backlog/intake/inbox/)、qg4-4253/00-verification-report.md §3、launch-log.txt 12:18:04 (差し戻し判定)
- **タグ**: `#トレーサビリティ` `#機械工程` `#case-close`
