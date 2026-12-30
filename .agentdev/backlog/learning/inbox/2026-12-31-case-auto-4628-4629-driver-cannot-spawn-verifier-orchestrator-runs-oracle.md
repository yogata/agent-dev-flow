---
id: 2026-12-31-case-auto-4628-4629-driver-cannot-spawn-verifier-orchestrator-runs-oracle
created_at: 2026-12-31T02:15:00+09:00
source: case-auto capture (Root Case #4628〔RU-0367〕と Epic #4629〔RU-0366〕の case-ready QG-2 と case-run QG-4 で、実行担当（Sisyphus-Junior）がサブエージェントを生成できないため、orchestrator が読取専用の oracle を生成して独立検証を実行させ、その結論を証拠ファイルとして実行担当へ渡したことから)
status: inbox
---

## 2026-12-31: 実行担当がサブエージェントを生成できないときは、orchestrator が読取専用の oracle で独立検証を実行し、結論を証拠ファイルで実行担当に渡す

- **問題事象**: case-ready の QG-2 独立検証と case-run/case-close の QG-4 独立検証は「実行担当とは独立な検証者」を要求するが、case-auto から投入される実行担当（Sisyphus-Junior）は task ツールを持たず、検証者を自分で生成できない。実行担当に独立検証を委譲すると、独立検証が実行されないか、実行担当自身の再実行で代用されて独立性が失われる。
- **発生局面**: 運用（case-auto の case-ready QG-2、case-run QG-4、case-close QG-4）
- **検知方法**: stage 2 で実行担当が独立検証を生成できないことを報告。orchestrator 側で `oracle`（読取専用）を背景投入して QG-2 を実行させたところ、round 1 で本文修正事項が検出され、round 2 で pass となった。stage 3 でも同一方式で QG-4 を実行（#4628 で 1 セッション、Epic 子 6 件で 1 セッション＋継続）し、#4636 の SKILL.md L78 言語過大（QG-3 軽微乖離）を検出して merge 前に修正できた。
- **根本原因**: 独立検証の実行者を「workflow を実行する子」の側に置く設計だが、子がそれ以上の子を生成できない harness では構造的に実行できない。case-auto の skill 本体は独立検証の実行主体を規定していない。
- **自律対応内容**: orchestrator が `oracle`（読取専用）を生成して QG-2/QG-4 独立検証（PR 差分確認・テスト再実行・`check --req`・PR 本文証拠照合）を実行させ、結論を `.agentdev/tmp/case-auto-stage3/qg4-verdict-*.md` へ証拠ファイルとして保存し、case-close 実行担当の共通指示（close-common §5）で「独立検証証拠」として参照させた。判定・チェックボックス更新・merge は case-close 実行担当が行う分離とした。run-gate の scratch は oracle と実行担当で別ラベルに分けた。
- **ユーザー確認有無**: なし（orchestrator の運用判断。独立性の担保手段の選択）。
- **REQ・Decision・Design影響**: なし（QG-2/QG-4 の独立性要求は充足。実行主体を orchestrator に置いた運用）。
- **横展開観点**: 独立検証の実行主体は「検証対象を作った子」でも「その子の孫」でもなければならず、子が孫を生成できない harness では orchestrator が直接生成する。oracle は読取専用なので検証による副作用がなく、run-gate の scratch ラベルを分ければ実行担当の証跡と混ざらない。oracle の結論は「判定」ではなく「証拠」として実行担当に渡し、判定と merge は実行担当に残すことで責務分離を保てる。
- **再発条件**: workflow 子に独立検証を委譲しようとし、子がサブエージェントを生成できないとき。
- **予防策候補**: case-auto の skill に「独立検証（QG-2/QG-4）は orchestrator が読取専用サブエージェントで実行し、証拠ファイルを子へ渡す」手順と、証拠ファイルの最小様式（status・pr_diff・test_rerun・traceability・zero_pollution・完了条件突合・pr_body_cross_check・anomalies・capture_handoff）を記載。
- **想定反映先**: `agentdev-workflow-case-auto`（独立検証の実行主体と証拠ファイル様式）、`agentdev-workflow-case-close` references（独立検証証拠の入力形式）
- **関連**: Epic #4629、Root Case #4628、learning `2026-12-26-case-close-4518-recompute-delegated-verifier-summary-from-raw-evidence`、learning `2026-12-29-case-ready-4575-qg2-delegation-prompt-exceeded-two-input-three-viewpoint-contract`
- **タグ**: `#case-auto` `#independent-verification` `#qg2` `#qg4` `#oracle`
