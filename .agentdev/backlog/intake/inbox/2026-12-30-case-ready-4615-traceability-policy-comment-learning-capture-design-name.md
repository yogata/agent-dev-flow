---
id: 2026-12-30-case-ready-4615-traceability-policy-comment-learning-capture-design-name
created_at: 2026-12-30T14:35:00+09:00
source: case-ready capture (Root Case #4615〔RU-0365〕の case-ready STEP-6 で、QG-2 独立検証〔読取専用サブエージェント〕の intake_candidates から受け取った候補。監督指示により登録のみで処理は backlog-auto に委ねる)
status: unreviewed
---

# traceability/policy.yaml の REQ-038(008) のコメントに Design 名 learning-capture の旧呼称が残存する（src/ 配外）

- **課題**: `traceability/policy.yaml:845`（REQ-038(008) の任意維持のコメント）は「検証は learning-capture の対象ファイルに対する文面確認（grep）の一回限り実行に依存する」と記し、Design 名として `learning-capture` を使う。Design 名 learning-capture とその参照は本 Case の「変更しないもの」であり、トレーサビリティ policy も同じく編集対象外である。同呼称が `src/` 配外に残る位置について、いずれの変更の評価範囲に含まれるかは確認していない。
- **実証根拠**: `git grep -n -E "learning-capture|intake-from-github" -- traceability/policy.yaml` の結果が :845 の 1 行のみ。`src/` 配下の同呼称は 4 ファイル 6 箇所（`agentdev-req-file-manager/references/numbering-and-validation.md:195`、`agentdev-quality-gates/SKILL.md:35`、`repo-agentdev-integrity/scripts/tests/commands_e2e.test.ts:271・273・427`、`agentdev-workflow-backlog-auto/SKILL.md:206`）であり、Root Case #4615 では呼称の変更を検証対象外としている（`docs/requirements/REQ-041.md` の learning-capture の記述は同 Case の対象外として記録済み）。
- **影響**: 機能上の支障はない（コメントであり、機械検査はこの語に依存しない）。Design 名の旧呼称が `src/` 配外の policy コメントに残り、呼称を変更する要件の評価範囲が `src/` 配下のみである場合に取り残される。
- **期待する処置**: backlog-review で、Design 名 learning-capture の旧呼称の残存位置として `traceability/policy.yaml` のコメントを加え、REQ 側の現行化（REQ-041.md の learning-capture の記述）と合わせて判断する。個別の修正は行っていない（本 Case の RA は同ファイルを編集対象に含まない）。
- **出典**: Root Case #4615 の case-ready STEP-6（QG-2 独立検証の intake_candidates）。`traceability/policy.yaml:845`。
