---
id: 2026-12-28-case-ready-4566-ts-zero-criteria-scope-unscoped-vs-agentdev-non-edit-rule
created_at: 2026-12-28T23:20:00+09:00
source: case-ready capture (Root Case #4566〔RU-0361〕の case-ready。QG-2 の独立検証が、対象範囲を明記しない「参照が 0 件」の合格条件と `.agentdev/` 配下を編集しない規律の矛盾を候補として挙げた。対象外のため登録のみ)
status: unreviewed
---

# req-define の test_strategy は RETIRE 系の「参照が 0 件であること」の合格条件に検索対象範囲を明記せず、`.agentdev/` 配下の RU と証跡を編集しない規律と矛盾する

- **課題**: 要件ドラフトの TS-001 の合格条件「git grep の結果が 0 件であること」は検索対象の範囲を明記していない。RETIRE する REQ の ID は、実現面の編集対象から除かれる `.agentdev/` 配下の RU・要件ドラフト・証跡ファイルと、試験の合成 ID（`REQ-1234` 等）に正当に残るため、追跡ファイル全体への `git grep` では 0 件にならず、条件が字義どおりには到達不能になる（TS-005 は「.agentdev/ 配下の RU と証跡、characterization-lib.ts の fixture、試験の合成 IDのみ」へ 0 件条件を絞っており、TS-001 との間で書きぶれがあった）。case-ready は子 Issue #4569 の TS-001 の合格条件へ「.agentdev/ 配下の RU と証跡、試験の合成 ID を除く」を明記して解消した。
- **期待する処置**: req-define の test_strategy の生成規則（`agentdev-workflow-req-define` の references）に、残存検査の合格条件には検索対象の範囲（`.agentdev/` 配下の RU と証跡、fixture、合成 ID の除外）を既定で明記することを加える。または `git grep` の検索方法に `-- . ':(exclude).agentdev'` の exclude pathspec を既定で採用させる。
- **出典**: 要件ドラフト `.agentdev/drafts/req-draft-req-structure-retire-merge-split.md`（TS-001 393 行、TS-005 421 行、AG-005 46 行の「.agentdev/ 配下の RU と証跡ファイルは編集しない」。case-ready 完了時に削除）、`src/common/skills/agentdev-workflow-req-define/SKILL.md`、Issue #4569 の本文（TS-001）。
- **実証根拠**: Root Case #4566 の case-ready（2026-12-28）。QG-2 独立検証（読取専用サブエージェント）の capture 候補として挙げられた。main 7ea69f036 で `git grep -l "REQ-117" -- traceability/` は 14 ファイル、`git grep -l -E "REQ-117|REQ-113|REQ-123" -- .agentdev/` は追跡ファイル 14 件（RU-0361・RU-0362・RU-0366・RU-0371、要件ドラフト、intake、inspect、backlog-auto の evidence）で、いずれも実現面の編集対象外である。
