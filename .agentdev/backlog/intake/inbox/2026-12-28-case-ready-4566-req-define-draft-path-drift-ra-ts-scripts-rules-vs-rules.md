---
id: 2026-12-28-case-ready-4566-req-define-draft-path-drift-ra-ts-scripts-rules-vs-rules
created_at: 2026-12-28T23:20:00+09:00
source: case-ready capture (Root Case #4566〔RU-0361〕の case-ready。実行契約の確定時に要件ドラフトの RA-004・TS-007・TS-009 の実装パスが実在しないと判明。対象外のため登録のみ)
status: unreviewed
---

# req-define の要件ドラフトは agreed_items と realization_actions・test_strategy の間で実装パスが一致していることを保存前に確認せず、case-open の所有ファイル確認もパスの実在を機械確認しない

- **課題**: 要件ドラフト `req-draft-req-structure-retire-merge-split.md` は AG-007・AG-009 に正しい実装パス `src/common/skills/repo-agentdev-integrity/rules/ir-063.ts`・`rules/ir-071.ts` を記す一方、RA-004 の responsibility と ownership_hints、TS-007・TS-009 の検証方法には存在しない `src/common/skills/repo-agentdev-integrity/scripts/rules/ir-063.ts`・`scripts/rules/ir-071.ts` を記していた（`scripts/rules/` 配下に追跡されているのは `rules.test.ts` と `untracked-residue.test.ts` のみ）。req-define の保存前検証はパスの実在を確認しない。case-open の Root Case の所有ファイル確認（RA-001〜004）も内容の前提一致を見たがパスの実在を機械確認せず、「ir-071.ts のパスは RA-004 の scripts/rules/ir-071.ts が正」と誤った訂正注記を Root Case 本文へ追記した。case-ready が `git ls-files` で実在を確認し、子 Issue #4570 と Epic 本文で訂正した。
- **期待する処置**: req-define のドラフト保存前検証（`agentdev-workflow-req-define` の保存工程）に、realization_actions の responsibility・ownership_hints と test_strategy の検証方法に含まれるリポジトリ内パスの `git ls-files` による実在確認を加え、不存在のパスは保存を拒否するか agreed_items と同じパスへ揃える。case-open の所有ファイル確認（`agentdev-workflow-case-open` の STEP）にも ownership_hints のパスの実在確認を加え、訂正注記には確認に用いたコマンド結果を根拠として添える。
- **出典**: 要件ドラフト `.agentdev/drafts/req-draft-req-structure-retire-merge-split.md`（RA-004 528 行・responsibility 530 行・ownership_hints 536-537 行、TS-007 435 行・検証方法 438 行、TS-009 449 行・検証方法 452 行。case-ready 完了時に削除）、`src/common/skills/agentdev-workflow-req-define/SKILL.md`、`src/common/skills/agentdev-workflow-case-open/SKILL.md`。
- **実証根拠**: Root Case #4566 の case-ready（2026-12-28）。`git ls-files src/common/skills/repo-agentdev-integrity/rules/ir-063.ts src/common/skills/repo-agentdev-integrity/rules/ir-071.ts` は両パスを返し、`git ls-files src/common/skills/repo-agentdev-integrity/scripts/rules/` は `rules.test.ts`・`untracked-residue.test.ts` のみを返した。子 Issue #4570 と Epic #4566 の本文は `rules/` 配下を実在パスとして記載（検索はパスを限定しない git grep のため検証方法への影響なし）。
