---
id: 2026-12-26-case-close-4523-routing-contract-test-registers-zero-tests-from-worktree-root-cwd
created_at: 2026-12-26T12:52:00+09:00
source: case-close capture (子 Issue #4523〔Epic #4518 / RU-0356〕の case-close。PR #4526 に対する独立検証 (差分検証) の non-blocker の観測から)
status: unreviewed
---

# 独立 package の gate 配下の試験が worktree root を cwd にした bun test で登録 0 件・exit 0 になる

- **課題**: `src/common/skills/repo-agentdev-integrity/trusted-distribution-gate/distribution_boundary_routing_contract.test.ts` を worktree root を cwd にして `bun test <ファイル>` で実行すると、テスト登録 0 件でヘッダのみ表示・exit 0 になる。trusted-distribution-gate が独立 package (package.json、bun.lock、tsconfig.json) を所有するため、bun 1.3.6 の root cwd からのフィルタ解決に含まれない挙動と観測した (原因は未確定)。gate を cwd にした実行では 29 pass / 0 fail / exit 0 になる。root cwd の bun test だけを実行すると、この試験が実行された証拠が空のまま終了コード 0 になる (偽の合格)。
- **期待する処分**: 完了条件の検証方法がこの試験を「root cwd の bun test」で実行する定義になっている Issue では、gate を cwd にした実行を検証方法に明記する。QG-4 の試験の実行記録で「登録 0 件・exit 0」を検出する検査 (実行件数が 0 の場合は不合格とする) を検討する。
- **出典**: PR #4526 に対する差分検証 (VERIFY-4523-2、HEAD c036d7256) の non-blocker NB-1。PR #4526 本文の Findings には未記載 (親の Capture)。
- **実証根拠**: 子 Issue #4523 の case-close (2026-12-26)。独立検証の観測: worktree root を cwd にした実行はテスト登録 0 件・サマリなし・exit 0 (2026-12-26 11:43:32 JST)。直後に trusted-distribution-gate を cwd にして再実行し 29 pass / 0 fail / 1 file、exit 0 (2026-12-26 11:44:35 JST)。合格判定には gate を cwd にした実行を用いた。
