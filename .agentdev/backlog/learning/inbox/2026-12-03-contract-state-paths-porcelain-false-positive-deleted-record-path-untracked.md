---
id: 2026-12-03-contract-state-paths-porcelain-false-positive-deleted-record-path-untracked
created_at: 2026-12-03T08:24:00+09:00
source: case-close capture (Epic #4333 case-close DEL-4333-C1 対応記録コメント 7361697851 の Epic 横断 learning。委譲 DEL-4333-C2 で永続化)
status: unreviewed
---

# 削除済み state record と同パスの未追跡他案件ファイルは contractStatePaths に入れると porcelain で偽陽性になる（untracked スキャン + humanConfirmedPaths で観測形一致させる）

- **問題事象**: 削除済み state record（RU-0339・tracked 削除済み）と同パスに未追跡の他案件ファイルが存在する場合、contractStatePaths に当該パスを含めると porcelain 検査で「残存 state」として偽陽性になる
- **発生局面**: case-close（Epic #4333 最終 close の contract-state-residue-check）
- **検知方法**: porcelain 出力に同パスの未追跡ファイルが検出されることの確認
- **根本原因**: contractStatePaths は tracked state record の在り処を前提とするため、同パスの未追跡ファイルが状態残存として観測される
- **自律対応内容**: contractStatePaths から当該パスを外し、untracked スキャン + humanConfirmedPaths（人間確認根拠の記録）で観測形一致させると誤検出しない構成へ修正（2026-12-02〜03・Epic #4333）
- **ユーザー確認有無**: なし
- **Decision/REQ/spec影響**: なし
- **横展開観点**: 削除済み state record の同パス未追跡ファイルは contractStatePaths に入れず、untracked スキャン + humanConfirmedPaths で処理する
- **再発条件**: tracked 削除済みパスに未追跡ファイルが存在する状態で契約状態残存検査を実行した場合
- **予防策候補**: contractStatePaths の導出手順に「削除済み record パスの扱い（untracked スキャン + humanConfirmedPaths）」を明記する改善候補
- **想定反映先**: close_mechanical_steps（contract-state-residue-check）、機械工程入力の contractStatePaths 導出手順
- **関連**: `.agentdev/backlog/intake/inbox/2026-12-01-mech-input-json-build-procedure-not-in-distribution.md`（contractStatePaths 導出手順の不在・intake）、Issue #4333、Epic 対応記録コメント 7361697851
- **タグ**: `#契約状態検査` `#porcelain` `#偽陽性` `#未追跡`
