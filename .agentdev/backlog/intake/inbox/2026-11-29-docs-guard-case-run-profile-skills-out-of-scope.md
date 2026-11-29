id: 2026-11-29-docs-guard-case-run-profile-skills-out-of-scope
created_at: 2026-11-29T17:05:00+09:00
source: case-close capture（PR #4278 本文 Findings/intake・case-run DEL-4263-3 記録の回収。委譲 DEL-4244-W2-CLOSE-2）
status: unreviewed
---
targeted docs guard の case-run profile が skill 文書変更を appliesTo 外にする乖離
**課題**: targeted docs guard の case-run profile（REQ-010-077）の appliesTo は docs / traceability / AGENTS.md / README.md のみで、case-run が実際に変更する `src/common/skills/agentdev-workflow-*/SKILL.md` と references を含まない。実運用では skill 文書変更時に TARGET-EMPTY（fail-closed 検出は正しく機能）となり、docs-check / case-close profile への代替指定が必要になる。TARGET-EMPTY 恒常化禁止方針との乖離。
- **期待する処分**: case-run profile の appliesTo 拡張、または実運用での代替 profile 指定（docs-check / case-close）の明文化。profile 拡張の場合は REQ-010-077 の更新を伴う。
- **出典**: PR #4278 本文「Findings/ Capture候補」intake 項（発見元: case-run の gate-docs-guard-host 実行。TARGET-EMPTY → docs-check profile 代替で failures 0 を確認済み）。
- **実証根拠**: PR #4278 検証差分「targeted docs guard」行（初回 case-run profile: TARGET-EMPTY 9 ファイル out-of-profile → docs-check profile: 9 ファイル検査 / failures 0）。case-close 側でも case-close profile による 20 files checked / failures 0 を再確認（2026-11-29、完了記録コメント参照）。
