---
id: 2026-12-03-body-budget-8-10kb-mentions-are-intake-history-record
created_at: 2026-12-03T08:24:00+09:00
source: case-close capture (Epic #4333 / PR #4344 本文「Findings/ Capture候補」の回収。委譲 DEL-4333-C2)
status: unreviewed
---

# intake 履歴記録 2026-11-30-skill-md-body-budget-7-over.md の「8〜10 KB 目安」記述は規定ではなく履歴記録として残存する

- **課題**: `.agentdev/backlog/intake/inbox/2026-11-30-skill-md-body-budget-7-over.md` が「8〜10 KB 目安」を述べる。BodyBudget 撤去後（サイズ規定の REQ-125-015 一本化後）の残存検索でヒットするが、同記録は REQ-125-013 旧命題の intake capture 履歴記録であり規定ではない。`.agentdev/backlog/` は直接変更禁止のため対応不要と判断済み（記録として残存させる）
- **期待する処分**: 処置不要。本項目は既存記録の分類事実の保存を目的とする。後続の intake-promote では採用せず reject 相当の処分を想定する（既存記録 2026-11-30-skill-md-body-budget-7-over.md 自体の変更・削除は行わない）
- **出典**: PR #4344 本文「Findings/ Capture候補」（8〜10 KB 規定の残存検索ヒットの分類記録）。Epic #4333 対応記録コメント 7361697851 の intake 候補 3 件目
- **実証根拠**: リポジトリ全体の git grep（8〜10 KB パターン・docs/reports/ 除外なし）でヒット 2 行 = 同履歴記録 1 ファイルのみ・REQ / Design / 配布物 / checker / 試験は 0 件（2026-12-02・PR #4344 対応記録コメント 7358702959）
- **関連**: `.agentdev/backlog/intake/inbox/2026-11-30-skill-md-body-budget-7-over.md`、Issue #4333、PR #4344
