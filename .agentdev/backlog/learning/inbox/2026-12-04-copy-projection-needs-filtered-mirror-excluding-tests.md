---
id: 2026-12-04-copy-projection-needs-filtered-mirror-excluding-tests
created_at: 2026-12-04T09:10:00+09:00
source: case-close capture (PR #4362 の Findings/learning。Epic #4351 stage 4)
status: unreviewed
---

# copy 投影（.opencode 側）の同期は fs.cpSync の丸ごとコピーではなく filter 付きミラー（テスト除外）が正規手順

- **問題事象**: copy 投影を fs.cpSync で丸ごとコピーすると、src 側のテスト資産（scripts/tests/・*.test.ts）まで投影側へ流入する。IR-016 の比較除外（scripts/tests/・*.test.ts）により検査は通るが、投影の正規状態（テスト除外・git 追跡 98 ファイル）から逸脱する
- **発生局面**: repo-agentdev-integrity の src→.opencode 投影同期（Issue #4353 完了条件2 の除去適用時）
- **検知方法**: 投影後の git status・追跡ファイル数の確認
- **根本原因**: cpSync の既定挙動は再帰コピーで、投影の除外規則（テスト除外）を反映しない
- **自律対応内容**: filter 付きミラー（テスト除外）で投影し、投影の正規状態へ戻した
- **ユーザー確認有無**: なし
- **Decision/REQ/spec影響**: なし
- **横展開観点**: copy 投影の同期手順は「src 側原本・.opencode 側 copy 投影・テスト含まず」の配置契約に従い、同期スクリプト・手順に除外 filter を明示する
- **再発条件**: src→.opencode への投影同期を cpSync 等のフルコピーで実施する場合
- **予防策候補**: 投影同期に filter（テスト除外）を必須化し、投影後の追跡ファイル数突合を手順に追加する
- **想定反映先**: repo-agentdev-integrity の投影同期手順・IR-016 関連手順
- **関連**: なし
- **タグ**: `#投影同期` `#cpSync` `#filter` `#テスト除外`
