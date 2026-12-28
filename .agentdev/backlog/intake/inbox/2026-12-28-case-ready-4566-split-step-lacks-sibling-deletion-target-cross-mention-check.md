---
id: 2026-12-28-case-ready-4566-split-step-lacks-sibling-deletion-target-cross-mention-check
created_at: 2026-12-28T23:20:00+09:00
source: case-ready capture (Root Case #4566〔RU-0361〕の case-ready。QG-2 の独立検証が単一変更前提で書かれた test_strategy の残存条件を並列分割後に到達不能と検出。対象外のため登録のみ)
status: unreviewed
---

# case-ready の実行単位への分割は兄弟単位の削除対象ファイル内の相互言及を検出する手順を持たず、単一変更前提の「参照が 0 件」の残存条件が並列単位単独で到達不能になる

- **課題**: 要件ドラフトの test_strategy が 1 変更（全 REQ の RETIRE を同一変更で行う）を前提に書かれ、operation_units が独立（`depends_on: []`）の並列単位へ分割されるとき、削除対象の REQ 文書同士が参照し合っていると、各単位の残存条件（「REQ-NNN への参照が … のみに残ること」「git grep の結果が 0 件であること」）がその単位のブランチ単独では到達不能になる。本 Case では `docs/requirements/REQ-123.md` 12 行の文書単位の言及「REQ-117 を正規アンカーとする」と `docs/requirements/REQ-117.md` 22 行の行 ID の言及（REQ-113-001/002・REQ-113）が該当した。REQ-117 を削除する #4568 の TS-002 は REQ-123.md を編集しないため合格できず、REQ-113 を削除する #4569 は rebase 前のブランチで IR-067（行 ID の存在確認）が REQ-113-001 のファントム引用で strict fail する。`agentdev-workflow-case-ready` の references と `agentdev-workflow-case-run` の references `execution-unit-construction.md` に、分割時に兄弟単位の削除対象ファイル内の自単位の REQ への言及を grep し、遷移として子の残存条件へ明記するか、後続単位の検証前提（rebase）を実現方針へ記録する手順がない。あわせて、`docs/requirements` 本文の文書単位の言及（bare `REQ-NNN`）は IR-067 の正規表現（`REQ-(\d+)-(\d+)`）の対象外であり、文書単位の不在 REQ 参照を検出する規則が現時点で存在しない。
- **期待する処置**: case-ready の分割 STEP に「兄弟単位の所有ファイル（削除対象を含む）に対する自単位の REQ の残存 grep」を加え、検出された言及を (a) 子の合格条件の遷移として明記するか、(b) 後続単位の検証前提（rebase）として実現方針へ記録するか、(c) 依存関係（depends_on）へ反映するかの判別手順を references に持たせる。マージ順序の選択基準（行 ID の言及を残す単位を後にする）を明記する。文書単位の不在 REQ 参照の検出を IR-067 の拡張または別規則として要検討とする。
- **出典**: `src/common/skills/agentdev-workflow-case-ready/references/readiness-and-cleanup.md`、`src/common/skills/agentdev-workflow-case-run/references/execution-unit-construction.md`、`src/common/skills/repo-agentdev-integrity/rules/ir-067.ts`（16 行 `REQ_ROW_ID_RE`）、要件ドラフト `.agentdev/drafts/req-draft-req-structure-retire-merge-split.md`（TS-001 393 行、TS-002 400 行、operation_units の depends_on 361・370 行。case-ready 完了時に削除）、Issue #4566・#4568・#4569 の本文。
- **実証根拠**: Root Case #4566 の case-ready（2026-12-28）。QG-2 独立検証（読取専用サブエージェント）の初回が status warn・non-blocking 1 件として検出。`git grep -n "REQ-117" -- docs/requirements/REQ-123.md` は 12 行の 1 件、`git grep -n -E "REQ-113|REQ-123" -- docs/requirements/REQ-117.md` は 22 行の 1 件、`docs/requirements/REQ-113.md` への REQ-117・REQ-123 の言及は 0 件。`engine/context.ts` の `reqReferences` を消費する規則はなく、bare `REQ-NNN` を読む規則はない（REQ-123.md 12 行は削除済みの REQ-122 の言及を既に含み、検出されていない）。親エージェントが #4568 の TS-002 へ遷移の明記、#4569 の実現方針と TS-001 へ rebase 前提の明記、Epic の競合リスクと TS 担当への反映を行い、差分検証は status pass を返した。
