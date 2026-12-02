---
id: 2026-12-03-section-move-pin-breakage-minimal-follow-plugins-scripts-suite
created_at: 2026-12-03T08:47:00+09:00
source: case-close capture (CC-4275-A: Issue #4275 / PR #4348 本文 Findings learning + DEL-4275-3〜5 の実観測)
status: unreviewed
---

# SKILL.md の節丸ごと移動は見出し境界ピンを破壊し、その検知は src/common/skills/ の suite では漏れて plugins + scripts suite が必要。ピンの指す節位置を SKILL.md 側に維持すると追随変更が最小化される

- **問題事象**: SKILL.md 本文を references/ へ分離する際、(1) セクション丸ごとの移動で `scripts/self/release/` 配下の見出し境界ピン 4 本が破壊された（この破壊は `bun test ./src/common/skills/` の suite では検出されず、plugins + scripts suite のみが検出した）、(2) phase 4 で backlog-auto の SKILL.md から終了条件（termination-condition）箇条書きを移動した結果 `end-to-end-contract.test.ts` のピン 2 本が破壊された
- **発生局面**: 実装（DEL-4275-3〜5、2026-12-03 06:43〜07:44 JST、batch 分離作業中。最終リビジョン 44a38779312a200e15aa003806e4a692e9f7a629 ではピンは移動先参照への差し替えまたは reader 拡張で解消済み・アサーション削除 0）
- **検知方法**: plugins + scripts suite（`./src/opencode/plugins/ ./scripts/` 相当・792 tests）の fail、および `end-to-end-contract.test.ts` の pin fail。`bun test ./src/common/skills/ ./src/antigravity/` 単独では scripts 配下のピン破壊は検出できない
- **根本原因**: 契約テストのピンが SKILL.md の見出し・節位置を基準に張られているため、本文から references/ への節移動はピン基準点の喪失そのもの。検証範囲を skills 配下に限定すると、scripts 配下のピンを所有する suite が実行対象から外れる
- **自律対応内容**: 破壊された 4 ピン + 2 ピンを移動先 reference へのピン対象差し替えで修復（アサーション削除なし）。以降の分離では「ピンの指す節位置は SKILL.md 側に維持し、詳細本文だけを移す」方針に統一し、テスト 11 ファイルすべてが reader 拡張またはピン差し替えのみで収束（弱体化 0）
- **ユーザー確認有無**: なし
- **Decision/REQ/spec影響**: なし（REQ-125-013 の実装内の内部手順）
- **横展開観点**: 見出し・節位置に依存する pin を持つ文書（SKILL.md、command 本文、docs/ の大型設計書）の分離・再編すべてに適用。分離前に pin の所在を `scripts/self/release/` と skills 契約テストの双方で棚卸しする
- **再発条件**: 節丸ごとの移動を含む分離を、plugins + scripts suite を実行しない検証範囲で行った場合
- **予防策候補**: SKILL.md 分離を含む変更の検証ゲートに plugins + scripts suite を明示的に含める。ピンは節位置でなく安定識別子（節名 + ファイル名）に張る運用へ寄せる
- **想定反映先**: `agentdev-skill-authoring` の分離手順、検証範囲の定義（worktree 検証ゲートの suite 選定）、関連 learning の promote 統合
- **関連**: Issue #4275、PR #4348、`scripts/self/release/*.test.ts`、`end-to-end-contract.test.ts`、`src/common/skills/agentdev-workflow-backlog-auto/`
- **タグ**: `#pin-test` `#references-split` `#test-scope`
