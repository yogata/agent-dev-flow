---
id: 2026-12-05-case-ready-overlap-input-shared-areas-unpersisted
created_at: 2026-12-05T12:36:00+09:00
source: case-ready capture (Root Case #4377 の case-ready STEP-1)
status: unreviewed
---

# 横断依存検査の共有領域定義は永続化されておらず、先行報告からの復元は path の陳腐化と kind の不明を生む

- **問題事象**: case-ready STEP-1 の overlap 突合 (mode case-ready) で、共有領域 (shared_areas) の定義を先行 Case (#4368) の報告 JSON から復元したところ、3 つの不整合が生じた。(1) 当時の検査入力は「検査後削除」指針により残っていない。(2) 報告 JSON は kind を保持しないため推定するしかなく、誤った kind (adf-covers-declarations) では当該領域の全ファイル registered_rows が 0 になった。(3) 先行定義の 2 パス (traceability/agentdev-command-authoring.yaml、traceability/agentdev-decision-guidelines.yaml) は現行ツリーに存在せず detection_unavailable 2 件 (ENOENT) となった。baseline: 対象 653fbaa00 (definition/issue-4377)、2026-12-05T03:25Z、`bun accept_definition_checks.ts --input acceptance-input.json` (phase acceptance-checks) の overlap-cross-check step (warnings=0 detection_unavailable=2、adf-covers-declarations 領域 93 ファイル中 registered_rows 合計 0)
- **発生局面**: 実装 (case-ready STEP-1、機械工程入力の組立)
- **検知方法**: 報告 JSON の stdout 原証跡を読み、condition_b の registered_rows が全ファイル 0 であることと detection_unavailable 2 件 (ENOENT) を確認した (summary の warnings=0 だけでは検出できない)
- **根本原因**: 共有領域定義のプロジェクト側の正 (project-extensions の context 等) が本リポジトリに存在せず、実行のたびに手組で再構成される。報告 JSON は kind を出力せず、検査入力は検査後に削除されるため、再現に必要な情報がどこにも残らない
- **自律対応内容**: kind を area_id ごとに判別し (traceability-policy=req-row-list、autogen-index と adf-covers-declarations=req-row-mentions)、file_paths を sidecar 全件と ADF-COVERS(design) を持つ Design の和集合として現行ツリーで再構成して再実行し、detection_unavailable 0 件・全ファイル read_ok (154 ファイル) を確認した。1 回目の報告は superseded として保存した
- **ユーザー確認有無**: なし
- **Decision/REQ/spec影響**: なし
- **横展開観点**: 検査入力を毎回手組する系の検査 (cross-dependency の case-open / case-ready 両モード) で同じことが起きる。summary の件数だけでなく stdout 原証跡の登録件数と read_ok を読む規律が検出に機能した
- **再発条件**: 先行 Case の報告から共有領域定義を復元する場合。拡張に共有領域定義を持たないプロジェクトで case-open / case-ready を実行する場合
- **予防策候補**: 報告 JSON の condition_b に kind を出力する。共有領域定義を project-extensions の context で保持する、または検査入力を工程完了まで保持する
- **想定反映先**: agentdev-workflow-case-open scripts (inspect_cross_dependencies.ts の報告契約、scripts/README.md の検査入力 JSON 置き場所指針)、agentdev-workflow-case-ready references/cross-dependency-and-cleanup-details.md
- **関連**: Root Case #4377、設計PR #4378、`.agentdev/tmp/4377/acceptance-report-superseded-run1-stdout.txt`、`.agentdev/tmp/4377/overlap-input-superseded-run1.json`
- **タグ**: `#case-ready` `#cross-dependency` `#overlap`
