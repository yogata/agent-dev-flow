---
id: 2026-12-21-case-close-4480-issue-number-input-not-bound-to-req-draft
created_at: 2026-12-21T20:27:00+09:00
source: case-close capture (Root Case #4480 の case-close〔Epic クローズ〕、設計修正PR #4489 本文の Findings / Capture候補 4〔req-define から申し送られた契約上の空白〕)
status: unreviewed
---

# Issue 番号の入力が要件ドラフトと結び付かない（指定された Root Case と要件doc を照合する契約がない）

- **課題**: case-auto の入力解決は Issue 番号・URL 入力を要件doc 入力より優先すると定めるが、指定された Root Case と要件doc を照合する契約はない。両者を別々に指定したとき、食い違っていても機械には検出できない
- **期待する処分**: Root Case 本文の対象要件と要件doc の対象要件を照合する手順を case-auto の入力解決へ加えるか、入力を一つに絞るかの方針判断
- **出典**: case-close capture（Root Case #4480 の case-close〔Epic クローズ〕、設計修正PR #4489 本文の Findings / Capture候補 4〔req-define から申し送られた契約上の空白〕）
- **実証根拠**: 設計修正PR #4489（取込 commit `1bd31ada0ebdebf0f4b5861f530ee34bfe8b8780`）本文の Findings / Capture候補 4。同 PR では要件doc の AG-004 と Root Case 本文の対象要件を目視で突合した
