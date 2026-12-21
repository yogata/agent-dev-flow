# command-authoring-standards 等の「>250行: 必須抽出」基準の目安化（REQ-125-015 整合）

## 統合概要

- **統合件数**: セッション合意由来 1件（HITL 対話確定による採用）
- **要約**: `src/common/skills/agentdev-authoring/references/command-authoring-standards.md` L6-13 の「`>250行 | ❌ 必須抽出`」および `review-checklist.md` L11 の「総行数が250行以内か（超過する場合は抽出必須）」の表記は、スキル・コマンド本文のサイズ数値上限検査を行わないとする `REQ-125-015` の趣旨と誤読の余地がある。分割検討の目安としての位置づけを維持しつつ、「サイズのみを理由に必要な記述の追記を拒まない」旨へ文言を緩和・明確化する。

## 対象箇所と望ましい変更

- `src/common/skills/agentdev-authoring/references/command-authoring-standards.md`（L6-13）: 「❌ 必須抽出」を「分割検討の目安（SKILL/references/script への切り出しを検討。サイズのみを理由に必要な追記を阻まない）」へ改訂。
- `src/common/skills/agentdev-authoring/references/review-checklist.md`（L11）: 「超過する場合は抽出必須」を「分割検討の目安」表現へ整合。
