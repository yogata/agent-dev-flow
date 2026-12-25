---
id: 2026-12-25-case-run-4508-skills-structure-test-scan-target-depends-on-projection-presence
created_at: 2026-12-25T21:30:00+09:00
source: case-run capture (Root Case #4508〔RU-0355〕の Wave 1 統合後の main での full suite の件数が merge 直前 HEAD の実測より 7 件少なかった原因を、同一コミットの検証用 worktree との試験名単位の差分で特定した際に観測)
status: unreviewed
---

# skills_structure.test.ts の走査対象が投影 junction の有無で切り替わり、main root では repo-agentdev-integrity の SKILL.md の試験 7 件が生成されない

- **課題**: integrity suite の `skills_structure.test.ts` は、走査対象ディレクトリを、投影 `.agents/skills` に `agentdev-workflow-templates` が実在すれば投影へ、なければ原本 `src/common/skills` へ切り替える（REQ-018-001 の worktree fallback）。投影には link 投影の 34 skill（`agentdev-*` の junction）だけがあり、copy 投影の `repo-agentdev-integrity` は `.opencode/skills` に置かれるため投影の走査対象に含まれない。そのため main root（投影あり）では `repo-agentdev-integrity` の SKILL.md について frontmatter 4 件と See Also 参照 3 件の計 7 件が生成されず、worktree（原本を走査）でのみ生成される。skip としても表示されないため、main root の実行記録だけではこの 7 件が未実行であることと、その理由が読み取れない。QG-4 の件数突合（「Ran N tests across M files」の N/M の突合）が、同一コミットでも実行環境によって不一致になる。
- **期待する処分**: 同試験の走査対象を環境に依存しない形（原本を常に走査する、投影と原本の和集合を走査する、copy 投影を走査対象に加える、など）へ整理する。判断は backlog-review に委ねる。反映先候補は `src/common/skills/repo-agentdev-integrity/scripts/tests/skills_structure.test.ts`。
- **出典**: Epic #4508 の Wave 1 統合後検証（main root と、同一コミットを投影の junction がない検証用 worktree へ取り出した環境での、bun test 分割①の junit reporter による試験名単位の差分）。
- **実証根拠**: 同ファイル 23〜28 行（SKILLS_DIR の切り替え）、54〜69 行（getSkillDirs は SKILLS_DIR の直下のディレクトリだけを列挙する）、106〜130 行（skill ごとの frontmatter 試験の生成）、133〜145 行（See Also 参照試験の生成）。main root の `.agents/skills` は 34 件の `agentdev-*` junction のみで `repo-agentdev-integrity` を含まない。実測（コミット 0e92a994e、bun 1.3.6）: main root の分割①は 1001 pass / 0 fail（4626 expect 呼び出し、32 ファイル）、検証用 worktree の分割①は 1008 pass / 0 fail（4635 expect 呼び出し、32 ファイル）。差分 7 件は `skill: repo-agentdev-integrity` の frontmatter 4 件（has SKILL.md、has valid frontmatter、has 'name' field、has 'description' field）と See Also 参照 3 件（agentdev-decision-file-manager、agentdev-req-file-manager、agentdev-workflow-templates）。観測日は 2026-12-25。
