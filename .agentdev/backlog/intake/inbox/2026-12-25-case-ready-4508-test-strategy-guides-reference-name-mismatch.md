---
id: 2026-12-25-case-ready-4508-test-strategy-guides-reference-name-mismatch
created_at: 2026-12-25T15:20:00+09:00
source: case-ready capture (Root Case #4508〔RU-0355〕の case-ready。QG-2 独立検証の intake 候補を親が検索で確認)
status: unreviewed
---

# test-strategy-guides.md が参照するガイドラインの名称が、正規所有側 Design の節名と一致しない

- **課題**: 配布 Skill `agentdev-workflow-req-define` の `references/test-strategy-guides.md` は「共通 pass_criteria と正規所有」節で、運用基準の正規所有先を「test strategy 記述ガイドライン（`agentdev-workflow-templates` が正規所有）」と呼ぶ。正規所有側の docs/designs/skills/agentdev-workflow-templates.md に同名の節はなく、実在する節名は「完了条件検証項目の記述ガイドライン」である。参照名から参照先の節を機械的に特定できず、読み手は語義で推測する必要がある。Root Case #4508 の子 Issue は当該の参照へ項目を 1 つ加えるが、この名称の不一致は合意済みの対象外のため当該 Case では修正しない。
- **期待する処分**: 参照名を実節名へ合わせるか、Design 側に参照名を受ける節を設けるかを決める。判断は backlog-review に委ねる。反映先候補は `src/common/skills/agentdev-workflow-req-define/references/test-strategy-guides.md`（配布物のため agentdev-authoring Design の執筆基準に従う）。
- **出典**: `src/common/skills/agentdev-workflow-req-define/references/test-strategy-guides.md` の「共通 pass_criteria と正規所有」節、`docs/designs/skills/agentdev-workflow-templates.md` の「完了条件検証項目の記述ガイドライン」節。
- **実証根拠**: test-strategy-guides.md の 101 行「…の運用基準は test strategy 記述ガイドライン（`agentdev-workflow-templates` が正規所有）に従う。」。agentdev-workflow-templates.md には「test strategy 記述ガイドライン」の語が 0 件で、節の見出しは 66 行「## 完了条件検証項目の記述ガイドライン」である（2026-12-25、main 49dc8432b で検索）。QG-2 独立検証（ラウンド2）の intake 候補として報告され、親が上記の検索で確認した。
