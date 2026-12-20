---
id: 2026-12-21-case-close-4482-cli-utils-old-ir-074-mention-residual
created_at: 2026-12-21T08:19:00+09:00
source: case-close capture (Root Case #4480 Wave-1 #4482 の case-close、PR #4488 本文の Findings / Capture候補)
status: unreviewed
---

# 検査コアのコメントに廃止済みの旧 IR-074 への言及が残り、改番後の識別子と誤読され得る

- **課題**: `src/common/skills/repo-agentdev-integrity/lib/cli_utils.ts` L403 のコメント「rules/IR-NNN-*.md の rule_id と一致していなければならない（IR-074 機械検査対象）」は、廃止済みの旧 IR-074（ir-rule-classification-traceability。commit `abe27dd60` で削除）を指す。修正 PR #4488 の改番（IR-072〜074 から IR-076〜078）の後は現行の IR-074 は存在せず、読者は新設 3 ルールのいずれかを指すものと誤読し得る。copy 投影（`.opencode/skills/repo-agentdev-integrity/lib/cli_utils.ts`）の同一行にも残る（PR #4488 本文による）。Issue #4482 の対象外（KEEP）のため本 Case では変更していない
- **期待する処分**: コメントの参照を現行の仕組みへ合わせて修正する（ルール文書の rule_id と rules/*.ts の対応を検証する現行の検査名、または識別子による言及をやめた文言）。`src/common/` 配下の配布物であるため PR 単位で変更する
- **出典**: case-close capture（Root Case #4480 Wave-1 #4482 の case-close、PR #4488 本文の Findings / Capture候補）
- **実証根拠**: main `da0645172b21ca19b230ef22251bc3bc1a7fa4c7` の `src/common/skills/repo-agentdev-integrity/lib/cli_utils.ts` L403。旧 IR-074 の削除は commit `abe27dd60`、改番は取り込み commit `bfcdc0fe7486c9e532af39e364780cb268d2bd1e`（PR #4488）。main の旧識別子 IR-072〜074 の言及は、PR #4488 本文の KEEP 11 行と `.agentdev/backlog/` 配下の capture 3 行の計 14 行（capture の追記で増える）。関連: intake 2026-12-21-case-close-4482-ir-identifier-numbering-not-mechanized
