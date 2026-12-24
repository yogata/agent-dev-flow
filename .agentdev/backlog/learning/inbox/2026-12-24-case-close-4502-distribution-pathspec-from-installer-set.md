---
id: 2026-12-24-case-close-4502-distribution-pathspec-from-installer-set
created_at: 2026-12-24T23:32:00+09:00
source: case-close capture (Issue #4502〔Epic #4500 Wave 1〕の case-close。PR #4505 本文の Findings / Capture候補 の learning から回収)
status: inbox
---

## 2026-12-24: 「配布物全体」を検索する完了条件の pathspec は installer の配布集合から起こす

- **問題事象**: 「配布物全体」を検索する完了条件の pathspec は installer の配布集合から起こす。case-ready は skills・commands・README 2 件を配布物全体と誤認した（同一 Epic の Issue #4504 では `-- src/common src/opencode src/senpi src/codex src/antigravity` へ修正済み）（取りまとめ（case-run）の観測）
- **発生局面**: case-ready の Issue 定義と case-run の検証
- **検知方法**: 検索結果のファイル集合が配布境界 gate の走査集合と一致しないこと
- **根本原因**: 配布物の集合の正は installer の配布設定であり、ディレクトリの主観的な集合ではない。pathspec を書く側が配布集合の定義を確認せずに書くと集合の取りこぼしが起きる
- **自律対応内容**: Issue #4504 で pathspec を修正済み。本 entry は再発防止知見の記録
- **ユーザー確認有無**: なし
- **REQ・Decision・Design影響**: なし
- **横展開観点**: 配布物全体の検索・検査を書くとき、pathspec は install.ps1 の配布対象定義（src/common・src/opencode・src/senpi・src/codex・src/antigravity）から導出する
- **再発条件**: 「配布物全体」を対象とする grep や検査の pathspec を手で書くとき
- **予防策候補**: 配布集合の pathspec を定数化して参照する
- **想定反映先**: `agentdev-workflow-req-define`（完了条件の検証方法の書き方）、`agentdev-workflow-case-ready`。実現先の選定は learning-promote の判断に委ねる
- **関連**: Epic #4500、Issue #4504
- **タグ**: `#case-ready` `#pathspec` `#配布境界`

---
