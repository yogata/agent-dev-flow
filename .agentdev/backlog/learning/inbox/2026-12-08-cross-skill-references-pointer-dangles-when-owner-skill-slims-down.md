---
id: 2026-12-08-cross-skill-references-pointer-dangles-when-owner-skill-slims-down
created_at: 2026-12-08T05:20:00+09:00
source: case-close capture (PR #4398 の Findings/learning。Epic #4389 Wave 1)
status: unreviewed
---

# クロス skill references 間ポインタは参照先実在で REQ-125-023 に合法でも、所有側スキルのスリム化 Wave で dangling になり得る同型依存である

- **問題事象**: PR #4398 (#4393) の case-run で、agentdev-git-worktree の references から agentdev-quality-gates references（qg-4-final-acceptance.md 2 箇所）と case-close references（cleanup-and-capture.md 1 箇所）への references 間ポインタが残存していることを確認。REQ-125-023 は「references/ は条件付き読込に限定」のみを規定し参照先実在を要求するため字面上は合法だが、参照先スキル自身が同 REQ のスリム化対象（case-run・case-close は Wave 2 で実施）であり、所有側のスリム化で dangling になり得る
- **発生局面**: 実装（case-run。git-worktree スリム化時の参照追随確認）
- **検知方法**: case-run 実行担当サブエージェントの PR 本文 Findings への learning 候補申告（case-close の独立検証で内容を確認）
- **根本原因**: 空参照検査は「参照先の現時点での実在」を検査するが、「参照先が今後の変更 Wave で削除されうる」将来依存は検査しない。windows-git-procedures.md の case-run single.md 依存が本単位で除去されたのと同型の構造（他スキルの内部 references への直接ポインタ）が残存している
- **自律対応内容**: 本単位では該当ポインタを除去せず（参照先実在・字面合法のため）、後続 Wave での参照追随確認を要する事項として Findings に記録し Capture した
- **ユーザー確認有無**: なし
- **Decision/REQ/spec影響**: なし（構造規則 REQ-125-023 の適用解釈の学び）
- **横展開観点**: スキルのスリム化・リファクタ Wave では、自スキル配下の変更だけでなく「自スキルの references を参照している他スキル側のポインタ」の追随確認（逆方向依存の列挙）を Wave 境界の手順に含める
- **再発条件**: 所有側スキル（case-run・case-close・quality-gates 等）の references を削除・改名する Wave を実行した場合。Wave 2（#4394・#4395）で実現可能性が高い
- **予防策候補**: Wave 実行前の影響範囲調査に「自スキル配下への外部参照の列挙（grep）」を定型手順として追加する。または cross-skill references ポインタを所有側 SKILL.md 経由の参照へ置換する方針を REQ-125-023 の適用指針として明文化する
- **想定反映先**: learning-promote workflow（昇華判断）、Wave 2 実行時の参照追随確認（#4394・#4395 の case-run）、workflow-skill-model 関係 Design
- **関連**: #4393、PR #4398、#4394・#4395（Wave 2）、src/common/skills/agentdev-git-worktree/references/ 配下のクロス参照 3 箇所
- **タグ**: `#references-pointer` `#dangling-dependency` `#wave-boundary` `#req125-023`
