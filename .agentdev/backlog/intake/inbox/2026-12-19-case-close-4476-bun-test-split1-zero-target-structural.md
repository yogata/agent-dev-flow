---
id: 2026-12-19-case-close-4476-bun-test-split1-zero-target-structural
created_at: 2026-12-19T23:43:56+09:00
source: case-close capture (Root Case #4474 Wave-1 #4476 の case-close、PR #4478 本文「Findings/ Capture候補 / intake」)
status: unreviewed
---

# QG-4 bun test 正規形の分割①が copy 投影の tests 非配布により対象 0 件で exit 1 を返す

- **課題**: QG-4 bun test フル suite 正規形の分割①（./.opencode/skills/repo-agentdev-integrity/scripts/）は、copy 投影（.opencode/skills/repo-agentdev-integrity）が tests を配布しない構成のため、main root・worktree の両環境でテスト対象 0 件となり bun test が exit 1（filters did not match）を返す。実質的な検証は producer 側 tests の分割②実行に移管されている
- **期待する処分**: 正規形の分割①の対象定義と実在構造の現行差分の整理
- **出典**: PR #4478 本文「Findings/ Capture候補」の intake。Issue #4476（Root Case #4474 Wave-1）
- **実証根拠**: 最終 HEAD f73568dff6d0256c1f0752e306a5f0da91d88e07（2026-12-19）の bun test フル suite 正規形（3 cwd 分割）の分割① bun test ./.opencode/skills/repo-agentdev-integrity/scripts/ で対象テストファイル 0 件・bun test は対象不在で exit 1。記録は PR #4478 本文のテスト結果節と検証差分。関連: REQ-131・QG-4 正規形
