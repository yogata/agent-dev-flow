---
id: 2026-12-03-node-26-rmdirsync-recursive-removed-fs-rmsync-review
created_at: 2026-12-03T08:24:00+09:00
source: case-close capture (Epic #4333 / PR #4344 本文「Findings/ Capture候補」learning の回収。委譲 DEL-4333-C2)
status: unreviewed
---

# Node 26 では fs.rmdirSync(path, { recursive: true }) が使用不能。junction・node_modules の recursive 削除手順は fs.rmSync への更新検討対象

- **問題事象**: Node 26 では `fs.rmdirSync(path, { recursive: true })` が ERR_INVALID_ARG_VALUE で使用不能。`agentdev-git-worktree` references/worktree-bun-test-environment.md の junction・node_modules 削除手順は「node fs.rmdirSync が正規手段」と記載するが、recursive 削除は fs.rmSync への更新検討対象
- **発生局面**: 検証（worktree 依存整備の回収・PR #4344）
- **検知方法**: rmdirSync の recursive 削除実行時の ERR_INVALID_ARG_VALUE
- **根本原因**: Node 26 での recursive オプション付き rmdirSync の廃止。参照先手順は旧 Node の挙動を前提に記載されている
- **自律対応内容**: fs.rmSync で回収済み（参照先 main 側実体は破壊していない・2026-12-02・PR #4344）
- **ユーザー確認有無**: なし
- **Decision/REQ/spec影響**: なし
- **横展開観点**: worktree junction 削除手順の正規手段の記載は処理系のバージョン差を考慮して更新する必要がある
- **再発条件**: Node 26 以上で recursive オプション付き fs.rmdirSync を実行した場合
- **予防策候補**: references/worktree-bun-test-environment.md の削除手順を fs.rmSync への更新検討（recursive 削除は fs.rmSync、junction エントリのみの削除手段のバージョン別動作確認を含める）
- **想定反映先**: agentdev-git-worktree references/worktree-bun-test-environment.md
- **関連**: `.agentdev/backlog/learning/inbox/2026-11-21-worktree-prepush-junction-unpropagation.md`（junction 削除運用・既存学び）、Issue #4333、PR #4344
- **タグ**: `#node` `#rmdirSync` `#junction` `#worktree`
