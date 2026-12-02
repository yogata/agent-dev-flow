---
id: 2026-12-03-textlint-final-check-docs-only-scope-temp-stage-procedure
created_at: 2026-12-03T08:24:00+09:00
source: case-close capture (Epic #4333 / PR #4343 本文「Findings/ Capture候補」learning の回収。委譲 DEL-4333-C2)
status: unreviewed
---

# textlint 最終検査の標準対象は docs/** 配下のみ。配布物 references 編集 Case は一時 stage で検査し検査後に回収する

- **問題事象**: agentdev-textlint-guard gate.ts の標準対象は docs/** 配下のみのため、配布物 references（src/common/skills/**）を編集する Case では編集対象をそのまま検査対象にできない
- **発生局面**: 検証（PR #4343 の textlint 最終検査）
- **検知方法**: gate.ts の標準対象が docs/** 配下に限定されることの確認（worktree stage 方式で 3 inspected・hard 0 件）
- **根本原因**: textlint gate の検査対象の既定スコープが docs/** 配下に限定されている（additional_targets 未設定環境）
- **自律対応内容**: worktree 内の一時 stage（docs/ 形式へコピー）で gate.ts --root を実行し、検査後に stage を回収する運用で対応（2026-12-02・PR #4343）
- **ユーザー確認有無**: なし
- **Decision/REQ/spec影響**: なし
- **横展開観点**: additional_targets 未設定環境での配布物 references 編集 Case の textlint 検査方法として参照可能
- **再発条件**: additional_targets 未設定環境で docs/** 配下以外の配布物を textlint 検査にかけた場合
- **予防策候補**: 検査対象を一時 stage にコピー → 検査 → 回収、の手順を worktree 検証手順へ追加する改善候補
- **想定反映先**: agentdev-textlint-guard の gate 手順、case-run の検証手順
- **関連**: `.agentdev/backlog/learning/inbox/2026-11-23-textlint-vendor-worktree-unpropagation.md`（vendor 未伝播・既存学び）、Issue #4333、PR #4343
- **タグ**: `#textlint` `#docsスコープ` `#一時退避` `#配布物references`
