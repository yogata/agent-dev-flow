---
id: 2026-12-04-distribution-boundary-link-profile-1025-preexisting-violations
created_at: 2026-12-04T04:20:00+09:00
source: supervisor capture (Epic #4351 の case-auto stage 3 停止記録 issuecomment-7385701308 の判断8。利用者の指示により別件として記録)
status: unreviewed
---

# 配布依存境界 最終 gate の link profile が、main の既存違反 1025 件で fail する

- **課題**: `check_distribution_boundary.ts --profile link` を main (HEAD `311589ee7`) で実行すると exit 1 となり、failures が 1025 件ある。Epic #4351 の変更に起因する違反は 0 件だったが、`case-run` の最終 gate 規定は「source / link のいずれかに違反が残れば通過扱いにしない」ため、毎回の Case で停止原因になる。Epic #4351 では利用者の判断 (判断8・案A) により「本 Epic 起因が 0 件のため合格」として通過した
- **内訳 (2026-12-04 04:19・監督の実行による)**:
  - 配置別: `.agents/agentdev/common` 配下 1024 件、`.opencode/commands/agentdev` 配下 1 件。`.agents/agentdev/common` は `src/common` への junction で、配布対象外のソースがリンク経由で走査される
  - category 別: concrete-id 544 / unclassified-entry 351 / producer-metadata 51 / concrete-path 47 / fixed-url 29 / evasion-attempt 3
  - stats: scanned_files 1479
- **期待する処分**: 配置 (`.agents/agentdev/*` の junction を走査対象から外す) か走査範囲 (`--profile link` の対象定義) のどちらで解消するかを、配布依存境界の Design に照らして確定し、正規経路で修正する。修正後は main で exit 0 になること。`.opencode/commands/agentdev` 配下の 1 件は内容を確認して個別に処分する
- **出典**: Epic #4351 の停止記録 https://github.com/yogata/agent-dev-flow/issues/4351#issuecomment-7385701308 (「理由・根拠」の 1)。同記録の申告は 1025 件 (うち `.agents/agentdev/common` 配下 1017 件)
- **実証根拠**: `bun run src/common/skills/repo-agentdev-integrity/trusted-distribution-gate/check_distribution_boundary.ts --profile link --json` (2026-12-04 04:19・main HEAD `311589ee7`・exit 1・failures 1025)
- **関連**: Issue #4351、Epic #4351 の判断8 (link profile を本 Epic 起因 0 件で合格とした利用者判断)
