---
id: 2026-12-26-case-close-4523-tests-referencing-edit-targets-found-by-wording-not-filename
created_at: 2026-12-26T12:52:00+09:00
source: case-close capture (子 Issue #4523〔Epic #4518 / RU-0356〕の case-close。PR #4526 本文の Findings の回収から)
status: inbox
---

## 2026-12-26: 編集対象を参照・消費する試験の特定は、ファイル名検索に加えて参照箇所を示す文言でも検索する

- **問題事象**: 子 Issue #4523 の case-run で、親の予備調査では編集対象 (case-run と case-close の配布 references 3 ファイル) を参照する試験は split-routing-pins.test.ts のみとされていた。実行担当が変更前の最新状態で grep したところ、trusted-distribution-gate 配下の distribution_boundary_routing_contract.test.ts も 3 references を参照して routing トークンを pin していることが判明した。
- **発生局面**: case-run の編集対象を参照・消費する試験の特定 (完了条件 4 の検証方法「編集対象を参照・消費する試験」の選定)。
- **検知方法**: 実行担当が着手時に変更前の最新状態で grep したことによる。
- **根本原因**: 試験の特定をファイル名で行うと、編集対象のファイル名をファイル名に持たない試験を取りこぼす。参照は試験本文内のパスや文言で行われる。
- **自律対応内容**: 実行担当が当該試験を実行対象に加えた (実行担当の記録は 5 ファイル一括で 287 pass / 0 fail、2026-12-26 11:31 JST)。親の差分検証も gate を cwd にした実行で 29 pass / 0 fail を確認した。
- **ユーザー確認有無**: なし
- **REQ・Decision・Design影響**: なし
- **横展開観点**: 「編集対象を参照・消費する試験の特定」は、ファイル名検索だけでは試験を取りこぼす。参照箇所を示す文言 (STEP-S5-1、STEP-3-1、detector entrypoint 等) でも検索する。
- **再発条件**: 編集対象のファイル名が試験ファイル名に現れず、試験本文のみが参照している場合。
- **予防策候補**: agentdev-workflow-case-run の references の試験特定の手順に「ファイル名検索に加えて、参照箇所を示す文言でも検索する」ことを明記する。
- **想定反映先**: `agentdev-workflow-case-run` skill の references/delegation-and-result.md
- **関連**: `2026-12-26-case-close-4523-routing-contract-test-registers-zero-tests-from-worktree-root-cwd` (intake。この試験を worktree root の cwd で実行すると登録 0 件になる観測)
- **タグ**: `#case-run` `#test` `#grep`

---
