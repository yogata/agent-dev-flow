---
id: 2026-12-31-case-run-4651-root-case-start-date-initial-value-rejected-by-validate-progress-date-recurrence
created_at: 2026-12-31T15:07:29+09:00
source: case-close capture (Root Case #4651 の実装PR #4652 本文「Findings / Capture候補」の intake 候補から。case-ready から case-run への申し送りで観測された Root Case 本文の開始日時の初期値と validateProgressDate の受理様式の食い違いによる。同日 Case #4648 で観測した同一事象の再発)
status: unreviewed
---

# Root Case 本文の開始日時の初期値「N/A（case-run での初回実装・検証着手時に設定）」が validateProgressDate を通らない（2 件目の発生）

- **課題**: テンプレート（`agentdev-workflow-templates` の `templates/case-ready/root-case.md`、`templates/case-open/root-case.md`、`templates/issue_desc_*.md`）が Case Issue 本文の進行状況セクションへ展開する開始日時の初期値「N/A（case-run での初回実装・検証着手時に設定）」が、`agentdev-workflow-case-run` の `record-comments.ts` の `validateProgressDate` を通らない。Root Case #4651 でも case-ready 展開直後の本文に初期値が残っており、case-run が実着手の実測値（2026-12-31T14:23:15+09:00）へ置換してから適用した。Case #4648（PR #4650）で同日に観測した同一事象であり、配布物を修正しない限り Root Case ごとに毎回発生する。
- **実証根拠**: Issue #4651 の case-ready 展開時点の本文（開始日時行）と、case-run での `validateProgressDate` の拒否（PR #4652 本文「Findings / Capture候補」の intake 記録）。先例 item `2026-12-31-case-ready-4648-root-case-start-date-initial-value-rejected-by-validate-progress-date.md`（Issue #4648、PR #4650）に記録した同じ受理分岐（N/A 完全一致・BOUNDED_RE・MEASURED_PREFIX_RE）
- **検知方法**: case-run の記録反映時に実測で確認（case-ready から case-run への申し送り観測）。2 Case 連続で同一経路で検出
- **根本原因**: テンプレート側の初期値の文言（注釈付き N/A）と、validator 側の受理様式（「N/A」完全一致のみ）が別々に定義されており、双方を突合させる検査がない
- **自律対応内容**: case-run が初期値を実測値へ置換してから適用した（本 Case の範囲外のため配布物は修正していない）。先例 item と併せて食い違いの解消を要請する
- **ユーザー確認有無**: なし
- **REQ・Decision・Design影響**: あり（修正対象はテンプレート側の初期値を「N/A」に統一するか、validator 側が注釈付き N/A を受理するかのいずれか。該当 REQ・Design の特定と Design 変更の要否は backlog-review で判断）
- **横展開観点**: 配布 skill 間で「初期値の生成元（テンプレート）」と「初期値の検証元（validator）」が分かれている項目では、生成元の文言と検証元の受理様式を突合させる
- **再発条件**: case-ready が Root Case 本文をテンプレートどおりに展開し、case-run が最初の記録反映で `validateProgressDate` に初期値を渡すとき（Root Case を実行するたびに必ず成立する）
- **予防策候補**: テンプレートの初期値を「N/A」へ統一する（注釈は HTML コメントへ移す）、または `validateProgressDate` が注釈付き N/A を受理する。どちらか一方に統一した上で、テンプレート初期値と validator の受理様式を突合させる試験を追加する
- **想定反映先**: `agentdev-workflow-templates` の `templates/case-ready/root-case.md`・`templates/case-open/root-case.md`・`templates/issue_desc_{feature,epic,child,bug}.md`、または `agentdev-workflow-case-run` scripts の `record-comments.ts`。判断は backlog-auto 経路で行う
- **関連**: Issue #4651、PR #4652、先例 item `2026-12-31-case-ready-4648-root-case-start-date-initial-value-rejected-by-validate-progress-date.md`（Issue #4648、PR #4650）
- **タグ**: `#case-ready` `#case-run` `#progress-date` `#template`
