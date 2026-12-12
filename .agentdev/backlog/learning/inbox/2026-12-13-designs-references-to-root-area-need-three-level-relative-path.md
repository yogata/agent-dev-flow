---
id: 2026-12-13-designs-references-to-root-area-need-three-level-relative-path
created_at: 2026-12-13T06:48:00+09:00
source: case-close capture (Epic #4440 の最終受入で回収。PR #4446 の Findings/learning。Issue #4443)
status: unreviewed
---

# docs/designs の references 配下から designs ルート領域への相対リンクは 3 レベル上 (`../../../`) が必要で、2 レベルの `../../` は静かに壊れる

- **問題事象**: docs/designs の `references/` 配下の Design 文書から、designs ルート直下の領域 (workflows、responsibilities、skills、integrity、quality、foundations) への相対リンクを `../../` で書くと、`docs/` 配下へ解決されてリンク切れになる。Issue #4443 (PR #4446) のリンク修復で 14 件を初回に `../../` で適用し、検査で検出して修正した
- **発生局面**: 実装（Design 文書の相対リンクの修復。階層ずれの修正 45 件のうち references 配下からルート領域へ向かう分）
- **検知方法**: リンク実在検査スクリプトの resolved 表示 (実解決パス) で未解決として検出
- **根本原因**: references 配下は `docs/designs/<領域>/<対象>/references/` の 3 階層下にあり、designs ルートへ戻るには 3 レベル上が必要なため。親 Design と同じ階層へ向かう `../../` の形を流用した
- **自律対応内容**: `../../../` へ修正し、resolved 表示で実解決パスを確認して再検査した (Epic #4440 の最終受入で docs/designs 配下は 186 ファイル・469 リンク・未解決 0 件を確認)
- **ユーザー確認有無**: なし
- **REQ・Decision・Design影響**: なし
- **横展開観点**: references 配下から別領域へ相対リンクを書くときは、参照先の領域の階層 (ルート直下か、領域配下か) ごとに必要なレベル数を確認する。移動を伴う統合でも同じ階層依存が起きる
- **再発条件**: references 配下の文書から designs ルート領域へ `../../` でリンクを書く場合
- **予防策候補**: リンク修復の検査では未解決件数に加えて resolved 表示 (実解決パス) を必ず確認する。`docs/<パス>` へ誤解決されたリンクを検出対象にする
- **想定反映先**: docs-check の docs/designs 配下の相対リンク検査 (REQ-010-073) の検出観点、agentdev-design-file-manager の参照記述基準
- **関連**: PR #4446、Issue #4443、Epic #4440、learning inbox の `2026-12-05-case-close-link-resolution-check-during-move.md`
- **タグ**: `#相対リンク` `#docs-designs` `#階層ずれ`
