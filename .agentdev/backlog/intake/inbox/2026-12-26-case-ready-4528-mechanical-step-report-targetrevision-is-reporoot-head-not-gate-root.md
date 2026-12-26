---
id: 2026-12-26-case-ready-4528-mechanical-step-report-targetrevision-is-reporoot-head-not-gate-root
created_at: 2026-12-26T21:16:00+09:00
source: case-ready capture (Root Case #4528〔RU-0357〕の case-ready。機械工程 (accept_definition_checks の acceptance-checks) の報告 JSON の証跡ラベルの確認から)
status: unreviewed
---

# 機械工程 (accept_definition_checks) の報告 JSON の targetRevision は入力の repoRoot の HEAD を示し、--root で向けた検査対象の作業ツリーの HEAD と食い違う

- **課題**: case-ready の機械工程 `scripts/src/accept_definition_checks.ts` (phase acceptance-checks) の報告 JSON は、各 gate の証跡 (`targetRevision`) として入力の repoRoot で `git rev-parse HEAD` を実行した値を載せる。設計PR の受入では、repoRoot には main root を指定し、全量整合性チェックとトレーサビリティ検査の `--root` には設計枝の作業ツリーを指定して検査するため、報告の targetRevision は main root の HEAD (merge 前) を示し、実際に検査した作業ツリーの HEAD と一致しない。報告 JSON だけを読むと、merge 前の main の版を検査したように読める (gate の args に作業ツリーのパスは残るが、作業ツリー側の HEAD の記録はない)。
- **期待する処分**: 次のどちらかに決める。(a) 各 gate の証跡の targetRevision を、その gate が対象とする root (`--root` の値または gate の cwd) で `git rev-parse HEAD` を実行した値にする。(b) repoRoot の HEAD (機械工程の実行基準) と検査対象 root の HEAD を別の欄に分けて記録する。あわせて scripts/README の報告の説明を同じ変更で更新する。call 側が targetRevision を検査対象の版の証跡として使えることを基準にする。
- **出典**: `src/common/skills/agentdev-workflow-case-ready/scripts/src/accept_definition_checks.ts` (acceptance-checks の targetRevision の算出と buildGateEvidence)、同 `scripts/README.md` の I/O 契約。
- **実証根拠**: Root Case #4528 の case-ready (2026-12-26)。機械工程の報告 JSON (保存先 `.agentdev/tmp/4528/acceptance-checks.stdout`) の `result.steps[1].detail.check_integrity.targetRevision`、`steps[2].detail.targetRevision`、`steps[3].detail.targetRevision` はいずれも `cf53fa9a39ff4db4645863f37066bcfdcadbe075` (当時の main root の HEAD) であった。入力 (`.agentdev/tmp/4528/acceptance-input.json`) の repoRoot は main root、integrityGates[0] の args は `--root C:/Users/ogatay/work/agent-dev-flow/.worktrees/4528-definition` であり、検査された作業ツリーの HEAD は `6243470700f9b497ec8ce168149a9544b7d5ec1c` (設計PR #4529 の head) であった。作業ツリー側の HEAD は親 agent が `git -C .worktrees/4528-definition rev-parse HEAD` で別途記録した。実装の 486〜488 行目は `runner.run({ command: "git", args: ["rev-parse", "HEAD"], cwd: repoRoot })` で値を得ており、gate ごとの root は参照していない。
