---
id: 2026-12-25-case-close-4508-close-mechanical-report-keeps-stdout-only-no-test-counts
created_at: 2026-12-25T23:07:00+09:00
source: case-close capture (Issue #4508〔Root Case、Epic〕の case-close。終了判定の機械工程 pre-merge の報告の読取から回収)
status: unreviewed
---

# 終了判定の機械工程の報告は integrity gate の stdout と終了コードしか保持せず、bun test の件数が報告に残らない

- **課題**: case-close の機械工程（`close_mechanical_steps.ts`）の pre-merge は、full integrity suite の各 gate の結果を終了コードと stdout だけに保持して報告へ出す。`bun test` は件数の集計（`N pass`、`0 fail`、`Ran N tests across M files`）を stderr へ出力するため、報告に残る stdout は `bun test v1.3.6 (d530ed99)` の 1 行（27 バイト）だけで、機械工程内で再実行した試験の件数を報告から読み取れない。機械受理は各 gate の終了コード 0 と、入力側の `integrityMachineAcceptance.suiteRunRecords` に呼出側が記載する件数の申告（期待値）で成立するため、再実行の実測件数を報告だけで突合できない。今回は件数の根拠を、同じ HEAD で先行して実施した QG-4 の実測（1001 / 3073 / 254、fail 0）に置いた。
- **期待する処分**: 報告に stderr（または junit などの構造化された試験結果）を保持するか、`suiteRunRecords` の申告件数と再実行の実測件数を機械工程内で比較するかの要否判断。判断は backlog-review に委ねる。
- **出典**: Issue #4508 の case-close の pre-merge 機械工程の報告。Issue #4508 の工程記録コメント 8067840911（機械工程の結果の追記）。
- **実証根拠**: `src/common/skills/agentdev-workflow-case-close/scripts/src/close_mechanical_steps.ts` の 1954〜1960 行（`integrityResults[gate.name] = { exitCode: result.exitCode, stdout: result.stdout }`）と 2000〜2011 行（`full-integrity-suite` の step 記録）。2026-12-25 22:51〜22:56 JST の実行で、3 分割の stdout がいずれも 27 バイト（`bun test v1.3.6 (d530ed99)`）だったこと。観測時の main は fed13fdca。
