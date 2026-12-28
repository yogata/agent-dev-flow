---
id: 2026-12-28-case-close-4558-skills-structure-test-count-depends-on-projection-vs-source-skill-dir
created_at: 2026-12-28T16:10:00+09:00
source: case-close capture (Root Case #4558〔RU-0360〕の Epic 最終 case-close。QG-4 の bun test 件数の前回値との差 7 件の由来特定から)
status: inbox
---

## 2026-12-28: bun test の件数は skills_structure.test.ts が参照先にする Skill ディレクトリ（.agents/skills 投影か src/common/skills か）で変わるため、環境差 7 件（ディレクトリ単位の試験 4 件 + See Also 参照試験 3 件）をテストファイルの差分からは説明できない

- **問題事象**: 同一コミットに対する integrity suite の bun test（37 files）の pass 件数が、参照先ディレクトリが fallback になる環境では 1045、投影がある main root では 1038 となり、差 7 件が生じた。`git diff --name-only <base>..HEAD -- '*.test.ts'` は 0 ファイルで、テストの追加・削除・無効化では説明できない。
- **発生局面**: case-close の QG-4（Epic #4558 の完了条件 5 の件数突合）。
- **検知方法**: 件数差を `git diff` で追っても 0 ファイルだったため、テスト側の動的登録（`for (const dirName of skillDirs)` が Skill ディレクトリ数に応じて `it` を登録する箇所）をテストソースから特定した。
- **根本原因**: `src/common/skills/repo-agentdev-integrity/scripts/tests/skills_structure.test.ts` は、`.agents/skills/agentdev-workflow-templates` が存在すれば投影 `.agents/skills` を、なければ `src/common/skills` へ fallback する（L23–28、REQ-018-001）。投影のエントリ数 35 と src/common/skills のディレクトリ数 36（投影されない repo-agentdev-integrity を含む）が異なり、Skill ディレクトリごとに登録される試験（4 件/dir）と See Also 参照試験（参照数分）の合計が 7 件差になる。
- **自律対応内容**: 件数差を「テストの削除・無効化」ではなく「参照先 Skill ディレクトリの差」として記録し、環境ラベル（main e166f9306、bun 1.3.6、Windows、投影あり）を付けて 1038 pass / 0 fail / 0 skip を正とした。skip 5→3→0 の差は別に `typecheckDepsReady`（node_modules・typescript・@types/bun の不在時に test.skip）で説明した。
- **ユーザー確認有無**: なし。
- **REQ・Decision・Design影響**: なし。
- **横展開観点**: 件数の前回値との比較は、同じ環境ラベル（投影の有無、依存導入の有無）で揃えてから行う。worktree の証拠と main root の証拠は件数をそのまま比較しない。
- **再発条件**: 投影 junction のない worktree と main root で同じコミットの bun test を実行して件数を比較するとき。
- **予防策候補**: skills_structure.test.ts が参照した SKILLS_DIR（投影か src か）と Skill ディレクトリ数を試験出力へ含める。または QG-4 の件数記録様式に環境ラベル（投影有無）を必須項目として加える。
- **想定反映先**: `repo-agentdev-integrity` scripts/tests/skills_structure.test.ts、`agentdev-quality-gates` references `qg-4-final-acceptance.md`
- **関連**: Root Case #4558、learning `2026-12-28-case-close-4546-bun-test-count-delta-breakdown-must-be-derived-from-diff`
- **タグ**: `#case-close` `#QG-4` `#bun-test`
