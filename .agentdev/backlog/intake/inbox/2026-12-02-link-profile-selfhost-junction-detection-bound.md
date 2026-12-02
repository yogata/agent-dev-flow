---
id: 2026-12-02-link-profile-selfhost-junction-detection-bound
created_at: 2026-12-02T19:05:00+09:00
source: case-close capture (Issue #4302 / PR #4332 Findings の intake 候補。root 25 最終報告)
status: unreviewed
---

# 配布依存境界 checker の link profile が producer repo の自己ホスト接続 junction で detection bound 超過になる

- **課題**: 配布依存境界 checker の link profile は、producer repo の自己ホスト接続 (`.agents/agentdev/common` が `src/common` 全体への junction) を列挙するため、repo-local skill `repo-agentdev-integrity` 配下の REQ/DEC 参照で detection bound 超過 (1025 failures) となり、origin/main (host root) でも本 PR でも exit 1 になる。link profile の走査対象モデル (`.agents/agentdev/<area>` の列挙範囲) と source profile の走査対象範囲 (tests/ 等の除外) の整合が取れていない
- **期待する処分**: link profile の走査対象モデルを Design (配布依存境界) と integrity 側で検討し、自己ホスト接続による事前存在失敗を区別できる仕様へ正規経路で修正する
- **出典**: Issue #4302 / PR #4332 の最終 gate (STEP-S5-1)
- **実証根拠**: worktree と host root (main) の双方で link profile が exit 1 / failures 1025 (detection bound 超過)。失敗は全て `.agents/agentdev/common/**` 配下の事前存在で、両失敗集合の突合により本 PR 由来の新規違反 0 件を確認済み (PR #4332 本文)
- **関連**: Issue #4302、PR #4332、Design runtime-package-boundary.md
