---
id: 2026-12-29-case-auto-4566-delegation-prompt-paths-verify-with-git-ls-files
created_at: 2026-12-29T01:45:00+09:00
source: case-auto capture (Epic #4566〔RU-0361〕stage 3 の実行委譲 DEL-4570-1。委譲 prompt に記載した PR 本文テンプレートのパスが実在せず、実行担当が実在パスを特定して続行した運用から)
status: inbox
---

## 2026-12-29: 委譲 prompt に書くリポジトリ内パスは git ls-files で実在確認してから書く。過去の委譲や記憶に基づくパスは鵜呑みにしない

- **問題事象**: 実行委譲（DEL-4570-1）の prompt に PR 本文テンプレートのパスとして `src/common/commands/agentdev/templates/case-run/pr_desc.md` を記載したが、実在は `src/common/skills/agentdev-workflow-templates/templates/pr_desc.md` だった。実行担当が実在パスを特定して続行したため成果物への影響はないが、PR 本文の intake に「パス参照の陳腐化の可能性」として記録され、親で製品の不具合ではないと切り分ける必要が生じた。
- **発生局面**: case-auto stage 3 の実行委譲の prompt 組立。
- **検知方法**: 実行担当の返却（Findings 要点）と親の `git grep -n "commands/agentdev/templates/case-run/pr_desc" -- ":(exclude).agentdev"` が 0 件であること（リポジトリに陳腐化した参照はない。委譲元の記述誤り）。
- **根本原因**: 委譲 prompt のパスを過去の記憶から書き、実在確認をしなかったこと。case-ready の学び（要件ドラフトの RA・TS の実装パスは git ls-files で実在確認する）と同型の誤りが委譲 prompt 組立の局面で再発した。
- **自律対応内容**: PR 本文の intake 候補を製品の不具合ではないとして登録対象外とし、本 learning に記録した。
- **ユーザー確認有無**: なし。
- **REQ・Decision・Design影響**: なし。
- **横展開観点**: エージェントが別のエージェントへ渡す文書（委譲 prompt・Issue 本文・PR 本文）にリポジトリ内パスを書くときは、書く直前に `git ls-files <path>` で実在を確認する。テンプレートは `agentdev-workflow-templates` skill の `templates/` 配下を `git ls-files | Select-String <name>` で特定する。
- **再発条件**: エージェントが記憶に基づいてパスを書くすべての局面。
- **予防策候補**: 委譲 prompt の組立規律へパス実在確認を加える。
- **想定反映先**: `agentdev-workflow-case-run` references（delegation-prompt-construction）、`agentdev-workflow-case-auto` references
- **関連**: Issue #4570、PR #4574、learning `2026-12-28-case-ready-4566-draft-implementation-path-verify-with-git-ls-files`
- **タグ**: `#case-auto` `#case-run` `#delegation`
