---
id: 2026-12-13-issue-4442-designs-not-listed-in-index
created_at: 2026-12-13T03:40:00+09:00
source: case-close capture (PR #4444 本文 Findings/Capture候補/intake。Issue #4442、Epic #4440 Wave 1)
status: unreviewed
---

# docs/designs/INDEX.md にパスもファイル名も現れない Design 配下の文書が 85 件ある

- **課題**: `docs/designs` 配下の `.md` (INDEX.md と _template.md を除く) 183 件のうち、INDEX.md に行のパス・リンクとして現れないものが 100 件ある。うち 15 件は親 Design 行の備考欄にファイル名で言及がある (掲載規則どおり)。残る 85 件のうち `integrity/rules/` 配下が 22 件、`references/` 配下などが 63 件で、INDEX.md にパスもファイル名も現れない。PR #4444 は後継 14 文書の記載と移動 2 件の行の再構成のみを行い、その他の既存文書の掲載は対象外とした
- **期待する処分**: INDEX の掲載規則 (`references/` 配下は親 Design 行の備考欄で言及し、独立行には登録しない) と実態の差を棚卸しし、掲載が必要な文書を登録するか、掲載不要であることを確定する
- **出典**: PR #4444 本文「Findings / Capture候補 / intake」。Issue #4442 (Epic #4440 Wave 1)
- **実証根拠**: PR #4444 HEAD `23ae67b62` で INDEX.md の全文と `docs/designs/**/*.md` の一覧を突合 (パス文字列とファイル名の部分一致による機械的判定)。同 HEAD の全量整合性検査は OK 23 / NG 0
- **関連**: intake: 2026-12-06-case-close-designs-index-omission-context-budget-execution.md (個別事例の記録。`workflows/context-budget-execution.md` は今回も上記 85 件に含まれる)
