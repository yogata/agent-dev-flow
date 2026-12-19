---
id: 2026-12-19-case-close-4476-commands-e2e-stale-exclusion-branch
created_at: 2026-12-19T23:43:56+09:00
source: case-close capture (Root Case #4474 Wave-1 #4476 の case-close、PR #4478 本文「Findings/ Capture候補 / intake」)
status: unreviewed
---

# commands_e2e.test.ts の配布物から削除した見出しを除外条件とする成立しない分岐

- **課題**: src/common/skills/repo-agentdev-integrity/scripts/tests/commands_e2e.test.ts:571-581 は、配布物から削除した見出し「廃止コマンドの移行案内」を除外条件の文字列として持つ。見出しが存在しないため分岐は成立せず、テストは README 全体を検査して pass する（検査は強くなっている）。成立しなくなった除外分岐と注釈の整理候補
- **期待する処分**: 成立しなくなった除外分岐と注釈の整理
- **出典**: PR #4478 本文「Findings/ Capture候補」の intake。Issue #4476（Root Case #4474 Wave-1）
- **実証根拠**: src/common/skills/repo-agentdev-integrity/scripts/tests/commands_e2e.test.ts:571-581（main の実在コード。README の走査先は commands ディレクトリの投影または原本）。除外の条件になる見出し「## 廃止コマンドの移行案内」は main の src/common/commands/agentdev/ 配下に存在しない（2026-12-19 の main HEAD 59772814f6ea3ed23b3563d84674c022f8b1489e で grep し 0 件）。配布対象外スキルのため PR #4478 では変更していない。関連: agentdev-workflow-case-run scripts README
