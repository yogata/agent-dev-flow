---
id: 2026-12-08-opencode-projection-scripts-exclude-tests-directory-contract-test-paths-in-delegation
created_at: 2026-12-08T05:20:00+09:00
source: case-close capture (PR #4398 の Findings/learning。Epic #4389 Wave 1)
status: unreviewed
---

# .opencode projection 側 scripts は tests/ を投影しないため、委譲契約に投影パスのテスト実行パスを書くと worktree で実体がなくなる

- **問題事象**: #4393 の委譲契約に記載された契約テストパス `.opencode/skills/repo-agentdev-integrity/scripts/skills_structure.test.ts` は worktree に実体がなく（.opencode 側 scripts は tests/ を投影しない）、実体は `src/common/skills/repo-agentdev-integrity/scripts/tests/skills_structure.test.ts` である。worktree cwd から ./ prefix 相対パスでの実行は fallback 解決 (REQ-018-001) で可能
- **発生局面**: 実装（case-run。委譲契約記載のテストパス実行時）
- **検知方法**: case-run 実行担当サブエージェントが委譲契約のパス実行時に実体不在を検出し PR 本文 Findings へ learning 候補申告
- **根本原因**: 投影（projection）機構は tests/ を投影対象に含まない構造的制約がある。一方、委譲契約・文書にテストパスを書く際に projection 側パス (.opencode/...) を使うと、tests 配下の実体は原本側 (src/common/...) にしか存在しないため参照切れになる
- **自律対応内容**: 実体パスを特定し worktree cwd から fallback 解決経路 (REQ-018-001) で実行して検証を完遂した。投影パスと原本パスの対応関係を Findings に記録し Capture した
- **ユーザー確認有無**: なし
- **Decision/REQ/spec影響**: なし（REQ-018-001 の fallback 解決の適用事例として記録）
- **横展開観点**: 委譲契約・テンプレート・references にテストや checker のパスを書くときは projection 側パスではなく原本側パス (src/common/... 配下) を正にする。または「projection に存在しない場合は原本側へ fallback」の注記を添える
- **再発条件**: .opencode/... パスで tests 配下のファイルを参照する委譲契約・文書を新設した場合。worktree で実行する case（REQ-018 の構造的制約下）で常に発生し得る
- **予防策候補**: テストパスの記述規約（原本側パスを正とする）を agentdev-workflow-templates または related Design に明文化する。projection 機構の投影対象に tests/ を含めるかどうかの検討（runtime-package-boundary 関係）
- **想定反映先**: learning-promote workflow（昇華判断）、委譲契約 Design・workflow-templates のパス記述規約、runtime-package-boundary 関係 Design
- **関連**: #4393、PR #4398、src/common/skills/repo-agentdev-integrity/scripts/tests/skills_structure.test.ts、REQ-018-001（fallback 解決）
- **タグ**: `#projection` `#test-path` `#worktree` `#req018-001`
