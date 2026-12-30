---
id: 2026-12-30-case-open-4615-req-case-flow-guide-residual-old-case-run-phase-name
created_at: 2026-12-30T13:10:00+09:00
source: case-open capture (Root Case #4615〔RU-0365〕の case-open STEP-2b で、docs/designs 配下の旧 case-run フェーズ呼称の全域 grep を docs/ 全域へ広げたところ、要件ドラフトの AG-011・TS-011・RA-004 の対象外に旧呼称 1 件が残ることを検出した観測。監督指示により登録のみで処理は backlog-auto に委ねる)
status: unreviewed
---

# docs/guides/req-case-flow.md に case-run の旧フェーズ呼称「委譲フェーズ」が残存する（RU-0365 の AG-011 は docs/designs のみ、RA-004 の docs/guides は troubleshooting.md のみが対象）

- **課題**: `docs/guides/req-case-flow.md` の引用節に「委譲フェーズのサブエージェント作業」という旧 case-run フェーズ呼称が残る。RU-0365 の AG-011（Design の case-run フェーズ呼称を配布 SKILL.md の現行 3 フェーズ名〔準備フェーズ／実装フェーズ／提出フェーズ〕へ統一）の対象は docs/designs の 4 ファイル 8 箇所のみであり、TS-011 の「docs/designs を grep し旧呼称 0 件」も docs/designs 限定、RA-004 の docs/guides の対象は troubleshooting.md の「Findings/ Capture候補」の見出し綴りのみである。そのため Definition 8 編集の適用後も、docs/ 配下ではこの 1 件が旧呼称で残る（src/ は 0 件）。
- **実証根拠**: docs/ 全域の `委譲フェーズ|クリーンアップフェーズ` の grep が 9 件・5 ファイル（docs/designs 4 ファイル 8 箇所と docs/guides/req-case-flow.md の 1 箇所）を返したこと。src/ 配下の同一 grep が 0 件。設計 PR #4616 の worktree HEAD 5e3750d63 で docs/designs 配下と src/ 配下の旧呼称が 0 件であることを確認済み（req-case-flow.md は本 PR の変更対象外のため残存する）。
- **影響**: RU-0365 の定義する完了条件（TS-011 は docs/designs 限定）には影響しない。影響は、配布 Design と利用者向けガイドで case-run のフェーズ呼称が一致しなくなる点にある。マークダウン引用の中の語でありリンク・識別子ではないため、整合性チェックやトレーサビリティ check の検出対象ではない。
- **期待する処置**: backlog-review で、(1) 後続の別 RU として req-case-flow.md の当該言及を現行呼称（実装フェーズ）へ合わせる、(2) 何もしない（引用節は説明文言であり、Design と SKILL.md が正である）、のいずれかを判断する。RU-0365 の範囲は変えない（本 Case では修正していない）。個別の修正は行っていない。
- **出典**: Root Case #4615 の case-open STEP-2b（oracle の忠実性照合による draft 側の gap の検出）。設計 PR #4616。
