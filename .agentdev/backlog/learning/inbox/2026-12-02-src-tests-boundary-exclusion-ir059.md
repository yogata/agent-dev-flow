---
id: 2026-12-02-src-tests-boundary-exclusion-ir059
created_at: 2026-12-02T19:05:00+09:00
source: case-close capture (Issue #4302 / PR #4332 Findings の learning 候補。root 25 最終報告)
status: unreviewed
---

# src/common 配下以外の tests/ 配置と IR-059 の検出対象

- **問題事象**: `src/codex/tests`・`src/antigravity/tests` など src/common 配下以外の tests/ は配布依存境界の除外対象外のため、test 名に開発用 ID を入れると IR-059 で検出される
- **発生局面**: 実装 / 新ホスト接続領域 (src/codex・src/antigravity) への test 追加
- **検知方法**: 配布依存境界 checker の IR-059 findings
- **根本原因**: 境界 checker の除外定義が src/common の tests/ を想定しており、ホスト接続領域の tests/ は走査対象になる
- **自律対応内容**: test 名に開発用 ID を入れない構成で PR #4332 を作成 (境界 gate 合格)
- **ユーザー確認有無**: なし
- **Decision/REQ/spec影響**: なし
- **横展開観点**: 新ホスト接続領域に test を書くときは test 名・test 内 ID の使い方に注意する
- **再発条件**: src/codex・src/antigravity 等 (src/common 以外) に test を追加する場合
- **予防策候補**: 境界 checker の除外範囲と test 配置の規則を Design 側で整理する (intake 候補としても扱える)
- **想定反映先**: Design (配布依存境界) と各ホストの test 規約
- **関連**: Issue #4302、PR #4332
- **タグ**: `#distribution-boundary` `#ir-059` `#tests`
