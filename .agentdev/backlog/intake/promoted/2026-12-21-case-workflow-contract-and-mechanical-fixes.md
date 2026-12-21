# case-open / case-ready / case-run / case-close / case-auto の契約整合と機械工程修正

## 統合概要

- **統合件数**: 8件（自律確定による採用・統合）
- **要約**: close_mechanical_steps.ts の stderr 非保存、prepare_definition_pr.ts の行数減少編集拒否・gate availability 実行順序、epic_hint 依存矛盾検査、case-ready SKILL STEP-4 契約ズレ、case-run 最終段トレーサビリティ・契約試験列挙漏れ、やり直し子 Issue の reflect.ts reset 主体明示を是正する。

## 構成 item と根拠一覧

| 元 item | 優先度 | クラスタ | 根拠 / 対象箇所 |
|---|---|---|---|
| `2026-11-30-mech-gate-no-stderr-persist.md` | medium | case-close 機械工程改善 | `src/common/skills/agentdev-workflow-case-close/scripts/src/close_mechanical_steps.ts` |
| `2026-12-05-case-open-prepare-definition-pr-line-reducing-edit-rejected.md` | medium | case-open機械工程の契約・検証改善 | `src/common/skills/agentdev-workflow-case-open/scripts/src/prepare_definition_pr.ts` |
| `2026-12-15-case-open-prepare-definition-pr-gate-availability-precedes-worktree-creation.md` | medium | case-open・worktree契約整合 | `Root Case #4458, definition-pr-and-idempotency.md` |
| `2026-12-18-case-ready-design-skill-step4-contract-listing-mismatch.md` | medium | case-ready契約整合 | `docs/designs/commands/case-ready.md:42, src/common/skills/agentdev-workflow-case-ready/SKILL.md:66` |
| `2026-12-18-epic-hint-dependency-consistency-check-candidate.md` | medium | case-open・worktree契約整合 | `Root Case #4467` |
| `2026-12-20-case-close-4477-case-run-contract-test-enumeration-method-gap.md` | medium | case-run・case-close 検証手順 | `Issue #4477, PR #4479` |
| `2026-12-20-case-close-4477-case-run-final-stage-traceability-check-gap.md` | high | case-run・case-close 検証手順 | `Issue #4477, PR #4479` |
| `2026-12-21-case-close-4480-retried-child-needs-reset-before-closing.md` | high | case-auto・子Issue再開・状態更新 | `Root Case #4480, src/common/skills/agentdev-epic-tracker/SKILL.md` |

## 各 item の詳細（元ファイル原文抜粋）

### 2026-11-30-mech-gate-no-stderr-persist.md

- **判定理由**: close_mechanical_steps.ts の integrityResults が現在も stdout のみ保持しており fail 時の stderr 証跡が失われるため。

# close_mechanical_steps.ts の integrity gate が stderr を保存しない (bun test の失敗明細と件数が失われる)

- **課題**: case-close の機械工程 (close_mechanical_steps) の integrity gate は stdout しか保存せず、bun test の失敗明細と件数 (stderr 側) が報告に残らない。機械工程の gate が fail したとき、失敗明細・件数・失敗由来の分類 (環境依存 vs 恒常) に別途 bun test の単独再実行が必要になる。Wave-3 の機械工程初回 fail で機械工程の証跡から明細が得られず、独立再実行で補完した
- **期待する処分**: 機械工程の gate 実行の証跡契約に stderr 保持・件数記録を追加する改善の判断 (IntegrityGateResult への stderr 保持)
- **出典**: launch-log.txt 13:40:59 (mech step は stderr を保存しない)、Issue #4254 検証証拠コメント 7269532468 (機械工程初回失敗の記録)、case-close-4254/mech-premerge-run1/mech-premerge-summary.json
- **実証根拠**: 機械工程初回 (HEAD 9ceca29ca、2026-11-30 13:25:25〜13:33:31 JST) の summary JSON に full-integrity-suite / verification-scope-selection の fail があり、bun test の明細 (stderr) は不在。bun test ./src/ 単独実行 4077 pass / 0 fail / 2 skip で環境依存と分類して機械工程を再実行 (run2: 13/13 pass、accepted true)
- **関連**: learning: 2026-11-30-mech-gate-stderr-loss-manual-bun-test.md (失敗時の運用、.agentdev/backlog/learning/inbox/)、2026-11-30-mechanical-gate-keeps-no-test-counts.md (Wave-2 由来の同趣旨 learning)、2026-11-29-bun-test-counts-on-stderr.md

### 2026-12-05-case-open-prepare-definition-pr-line-reducing-edit-rejected.md

- **判定理由**: prepare_definition_pr.tsにvalidateEditLineStructureが現存し、行数減少を伴うセクション置換が依然拒否されるため採用する。

# prepare_definition_pr.ts の行構造事前確認が行数の減るセクション置換を拒否する

- **課題**: `prepare_definition_pr.ts` の validateEditLineStructure は newText の行数が oldText を下回る編集を fail-closed で拒否する。Design 節の統合・削除により行が減る artifact_actions（Root Case #4377 では ACT-DESIGN-004 の 12 行 → 10 行）は script で適用できず、手順上の正規の適用経路がない
- **期待する処分**: 別課題化の判断。行構造事前確認の適用範囲を行追加系の編集に限定する、または case-open の reference に行数減少編集の前置適用手順を正規手順として明記する
- **出典**: Root Case #4377 の case-open（設計PR #4378 の検証記録）
- **実証根拠**: draft の全 ACT と現行セクションの行数突合（基準 d58ad9093 = origin/main、2026-12-05）で 43 action 中 1 件が oldText 12 行 / newText 10 行。当該編集を除く 50 編集は --validate-input に合格（exit 0）。当該編集は script 実行前に旧文完全一致・一意置換で適用し、適用後の verbatim 包含突合 43/43 で成立

### 2026-12-15-case-open-prepare-definition-pr-gate-availability-precedes-worktree-creation.md

- **判定理由**: prepare_definition_pr.ts の gate availability 検査と worktree 作成順序が workflow reference の責務記述と矛盾している。

# prepare_definition_pr.ts の gate availability 検査が worktree 作成より先行し、caller による worktree 前置作成が暗黙前提になっている

- **課題**: `prepare_definition_pr.ts` は gate availability 検査（`evaluateGateAvailability` のゲート実行体 exists 確認）を worktree 作成より先行して実行する。ゲート実行体パスは gate spec の cwd（Definition worktree）基準で解決されるため、worktree が存在しない初回実行では 3 ゲートすべてが「実行体不在」となり fail-closed で終了する（`--validate-input` 経路・通常経路の双方）。一方、case-open workflow reference（definition-pr-and-idempotency.md STEP-4 冒頭）は「専用 worktree 作成…は工程別 script 1 回の呼び出しで実行する」と記述し、同 reference 項目 5 は `agentdev-git-worktree` 標準手順による worktree 前置作成を前提に記述しており、reference 内と script 実挙動の間で worktree 作成の担当が不一致のままになっている
- **期待する処分**: 別課題化の判断。STEP-4 冒頭の記述を実際の挙動（caller による worktree 前置作成が前提、script は branch 確認済み worktree を再利用）に整合させる、または script の gate availability 検査を worktree 作成後段へ移動する。いずれも既存の fail-closed 契約の緩和を伴わない最小修正でよい
- **出典**: Root Case #4458 の case-open（設計PR #4459 の検証記録。`.agentdev/tmp/case-open-qg2-simplify-and-epic-projection-guard-report.md`）
- **実証根拠**: 初回 `--validate-input` が `ok: false`・`missing: [generate_indexes, check_integrity, traceability-check]`（resolvedExecutable は worktree 内パス、worktree 未作成のため不在）で終了コード 1。worktree 前置作成（`.worktrees/4458-definition`、branch `definition/issue-4458`、base c8ca0b7f5）後に同一入力で `ok: true`・終了コード 0。再現手順と出力は case-open 実行記録の STEP-4 証跡を参照

### 2026-12-18-case-ready-design-skill-step4-contract-listing-mismatch.md

- **判定理由**: case-ready Design は work_type/scale/Issue 構成を固定しないとする一方、SKILL.md STEP-4 は確定要素として列挙しており不整合がある。

# case-ready Design と workflow SKILL.md STEP-4 の work_type / scale / Issue 構成の契約列挙の文言不整合の是正候補

- **課題**: docs/designs/commands/case-ready.md の内部構成「実行契約の確定」は work_type・scale・Issue 構成分類を Issue-body 契約として固定しない旨を規定する一方、src/common/skills/agentdev-workflow-case-ready/SKILL.md STEP-4 は work_type / scale / Issue structure を Root Case 本文へ確定する要素として列挙しており、両者の文言が整合していない
- **期待する処分**: 両者の文言整合の是正の要否判断（Design が正のため SKILL.md STEP-4 側の列挙表現を Design の規定へ整合させる修正、または Design 側の規定文言の精緻化のいずれか）
- **出典**: Root Case #4467 の case-ready STEP-4（2026-12-18。Epic 本文から work_type / scale / Issue 構成行を除去した処置時に観測）
- **実証根拠**: case-ready は Design 側の規定に従い Epic 本文から該当行を除去済み（#4467 本文は Design 規律どおり work_type・scale・Issue 構成分類を本文契約として保持しない）。SKILL.md STEP-4 の列挙は現行のまま残存しており修正対象として残る

### 2026-12-18-epic-hint-dependency-consistency-check-candidate.md

- **判定理由**: case_open_hints の依存宣言と Issue 構成案の自己矛盾を検出する整合検査がなく、誤って Standard flow を提案し得る。

# case_open_hints の依存宣言と Issue 構成案の整合検査の追加候補

- **課題**: case_open_hints の Issue 構成案（単独根判定・Epic 化判定）が依存宣言との整合検査を持たないため、依存エッジのある Case を Standard flow として提案しうる（Root Case #4467 で実観測。ヒントは「OU-002 は OU-001 に必須依存」を宣言した直後に「各 OU は単独根」と宣言した）
- **期待する処分**: req-define の case_open_hints 生成（または case-open の構成案取り込み時）に、依存宣言と Issue 構成案の整合検査（矛盾検出時は構成案を外し依存宣言を優先して構成を再判定）を追加する修正の要否判断
- **出典**: Root Case #4467 の case-ready STEP-5（2026-12-18。合意済み draft の case_open_hints の自己矛盾観測。learning にも分割保存: `.agentdev/backlog/learning/inbox/2026-12-18-epic-structure-hint-dependency-contradiction.md`）
- **実証根拠**: case-ready STEP-5 は Design 規律（必須依存 DAG・連結成分・単独根判定）から Epic flow へ修正済み（#4467 本文の「構成判断の根拠」。子 #4469 Wave 1・#4470 Wave 2）

### 2026-12-20-case-close-4477-case-run-contract-test-enumeration-method-gap.md

- **判定理由**: case-run の契約試験列挙手順が import 参照・値 pin・fixture 参照を捕捉できず試験漏れを起こす構造的欠陥がある。

# 契約試験の列挙手順が import による参照・値の pin・fixture 参照を検索対象にしていない

- **課題**: 変更した配布物を参照する契約試験の列挙を path・basename の文字列検索で行うと、変更 file を直接 import する試験、変更 README を規則で参照する試験、変更 .ts の値を pin する試験、変更 README の path を fixture として使う試験が漏れる。Issue #4477・PR #4479 では 4 file が漏れ、case-close の独立列挙で追加した。
- **期待する処分**: case-run の契約試験の特定・列挙の手順に、import graph（`from "…<変更 file>"`）と値の pin（toContain / toBe / toMatch に変更 file の値）と fixture 参照の検索を加える。
- **出典**: case-close の最終検証（Issue #4477 の検証証拠の記録コメント）。
- **実証根拠**: baseline: 2026-12-20、PR HEAD 5d4d29e92 で追加特定した 4 file（tim_declarations_contract.test.ts 5 tests・rules.test.ts 46 tests・assemble-draft-section.test.ts 29 tests・check_distribution_boundary.test.ts 29 tests）はすべて exit 0（証跡 `.agentdev/tmp/4477/close/run-gate/cc-contract-extra-*`）。

### 2026-12-20-case-close-4477-case-run-final-stage-traceability-check-gap.md

- **判定理由**: case-run 最終段が --req 指定のトレーサビリティ check を確認せず PR を作成し case-close QG-4 で停止する手戻り構造がある。

# case-run の最終段が対象要件行の implementation 宣言の有無を確認せずに PR を作成し、case-close の QG-4 完全性ゲートで停止した

- **課題**: case-run の最終段（DEL-4477-7: 最終 HEAD での統合検証と PR 作成）は、対象要件行 REQ-132-001〜003 の implementation 宣言の有無を、要件行を指定したトレーサビリティ check（--req）で確認しないまま PR #4479 を HEAD 55a46a16f で作成した。case-close の QG-4 完全性ゲート（2026-12-20 05:20 JST・Issue #4477 の停止記録コメント 7874083973）が missing-implementation 3 件で停止し、差し戻し分（DEL-4477-8・commit 5d4d29e92・traceability sidecar 26 file への宣言追加）で解消した。
- **期待する処分**: case-run の最終検証に、対象要件行を --req で指定したトレーサビリティ check の実行と PR 本文への結果記録を必須化する候補（case-run の実行契約・最終段の検証義務、PR template の検証差分）。
- **出典**: Issue #4477 の停止記録コメント 7874083973、PR #4479 本文「traceability 対応」（QG-4 完全性ゲートで停止した項目）。
- **実証根拠**: baseline: 2026-12-20、HEAD 55a46a16f で `--req REQ-129-005,REQ-130-003,REQ-131-001〜005,REQ-132-001〜003` の check が exit 2・missing-implementation 3 件（REQ-132-001〜003）。HEAD 5d4d29e92 では exit 0・12 pass / 0 fail（run-gate labels rework-trace-scoped と cc-trace-scoped。証跡 `.agentdev/tmp/4477/run-gate/` と `.agentdev/tmp/4477/close/run-gate/`）。

### 2026-12-21-case-close-4480-retried-child-needs-reset-before-closing.md

- **判定理由**: やり直し完了した子 Issue の実行構成表を failed から completed へ更新するための reflect.ts reset の実行主体と時点が未明示。

# やり直しで完了した子 Issue の実行構成表を failed から completed へ確定させる手順が case-auto と case-close のどちらにも明示されていない

- **課題**: case-close の QG-4 不合格で子 Issue が `failed` になり、その後の case-run のやり直しで completed-pr となった場合、実行構成表の行は `failed` のまま残る。case-close の closing 書込み（agentdev-epic-tracker の applyClosingStatus）は「既に終端子状態の行は更新対象外」のため `failed` を `completed` へ置換できず、子の completed を前提とする後続 Wave が選択対象にならない。`reflect.ts reset`（blocked / failed から pending への戻し）は agentdev-epic-tracker の「再試行の pending 戻し」にあるが、実行時点は「実行側 workflow の判断」とされるのみで、case-auto の再委譲と case-close の closing 書込みのいずれの手順にも reset の実行が書かれていない。本 Case では stage 3 のやり直しも reset を行わず（記録は「completed の書き込みは case-close が行う」と期待）、case-close が reset と closing を続けて適用して初めて completed となった
- **期待する処分**: 再試行が completed-pr で終わった子の行を `pending` へ戻す処理を、case-auto の再委譲時と case-close の QG-4 合格後の closing 書込み時のいずれかに正規の手順として記載する。あわせて agentdev-epic-tracker の case-close 判断順序に「行が failed のときは reset を先行させる」旨を加える
- **出典**: case-close capture（Root Case #4480 Wave-1 の case-close、Epic #4480 実行構成表への反映）
- **実証根拠**: `src/common/skills/agentdev-epic-tracker/SKILL.md`「主要な判断順序（case-close: completed/ blocked/ failed 更新）」のべき等性確認（既に終端子状態ならスキップ）と「再試行の pending 戻し」節、`references/epic-reflect-coordination.md`「再試行の pending 戻し」節。agentdev-workflow-case-auto と agentdev-workflow-case-close の本文・references に reset・pending 戻しの記述はない（main `da0645172` で grep を実施）。本 Case では 2026-12-21 08:15 JST に `reflect.ts reset` と `reflect.ts closing --status completed` を #4482・#4483 の順で適用し、Epic #4480 本文を 1 回で更新した（updatedAt 2026-12-20T23:15:10Z）。関連: agentdev-workflow-case-auto、agentdev-workflow-case-close、agentdev-epic-tracker
