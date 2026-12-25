---
id: 2026-12-25-case-run-4508-bun-windows-spawnsync-path-order-resolution
created_at: 2026-12-25T20:25:00+09:00
source: case-run capture (Root Case #4508〔RU-0355〕の Wave 1 の子 Issue #4510 の PR 本文「Findings/ Capture候補」の learning 候補を親が登録)
status: inbox
---

## 2026-12-25: bun 1.3.6 の Windows での spawnSync のプログラム解決は PATH の並び順に従う

- **問題事象**: 子 Issue #4510 の ocenv 試験は bash の解決を前提とするが、Windows で PATH の先頭に Git Bash の usr/bin を置くと `bash` が MSYS bash として解決され、CreateProcess 既定の探索順（System32 優先）とは異なる結果になった。
- **発生局面**: case-run の子実行（ocenv 試験の環境前提条件の確認）。
- **検知方法**: 実測（PATH の並びを変えた場合の解決結果の比較）。
- **根本原因**: bun の spawnSync の実行プログラム解決が PATH の並び順に従う。
- **自律対応内容**: ocenv.test.ts の bash 解決判定をこの解決順に忠実に実装した（子 Issue #4510 の PR #4517）。
- **ユーザー確認有無**: なし
- **REQ・Decision・Design影響**: なし
- **横展開観点**: Windows でプログラム名だけで起動する子プロセスの試験は、PATH の並びで解決先が変わることを前提に判定を書く。解決順を前提としない形（絶対パスの特定または which 相当の探索）を検討する。
- **再発条件**: PATH の先頭に別の実装（MSYS の bash 等）を置いた Windows 環境で、プログラム名だけで子プロセスを起動する試験を実行したとき。
- **予防策候補**: なし（試験側で対応済み。知識としての登録）
- **想定反映先**: 該当なし（必要なら docs/knowledge の Windows 環境関連文書）
- **関連**: Root Case #4508、子 Issue #4510
- **タグ**: `#case-run` `#Windows` `#bun`

---
