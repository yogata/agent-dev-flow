---
id: 2026-12-31-case-run-4648-run-gate-cwd-relative-path-resolution
created_at: 2026-12-31T11:29:17+09:00
source: case-close capture (Root Case #4648 の実装PR #4650 本文「Findings / Capture候補」の learning 候補から。case-run が run-gate 経由で配布依存境界 checker を起動した際に cwd 誤りを経験したことによる)
status: inbox
---

## 2026-12-31: run-gate 経由の検証コマンドは起動 cwd 基準で相対パスが解決されるため cwd を明示して起動する

- **問題事象**: run-gate 経由で配布依存境界 checker（source profile）を起動した初回実行（cond8）で cwd 誤りを 1 回検出した。repo root からの再実行（cond8-boundary-r2）で scanned_files 524・全指標 0 件・failures 0・exit 0 の正規の結果を取得した。baseline: 計測対象 = 作業ツリー `.worktrees/4648-feature` の working tree（revision dbccf93f2 に実装内容あり、最終 commit は 71a5d430c）、計測日時 = 2026-12-31、計測範囲 = `bun ./src/common/skills/repo-agentdev-integrity/trusted-distribution-gate/check_distribution_boundary.ts --root <作業ツリー> --profile source --json`（run-gate.ts run 経由）
- **発生局面**: 実装（case-run の検証）
- **検知方法**: checker の実行結果から cwd 誤りを検出。PR 本文の検証差分記録時に判明
- **根本原因**: run-gate は Bun.spawn（シェルなし）で子コマンドを起動するため、子コマンドに渡す相対パスは run-gate 起動時の cwd を基準に解決される。run-gate 自体は子コマンドのために cwd を切り替えない
- **自律対応内容**: 検証コマンドごとに必要な cwd（repo root）を明示して run-gate を起動し直し、再実行で正規の結果を取得した
- **ユーザー確認有無**: なし
- **REQ・Decision・Design影響**: なし
- **横展開観点**: run-gate 経由で検証コマンドを起動するときは、子コマンドの相対パスの基準となる cwd を検証コマンドごとに明示する（run-gate の起動 cwd を検証コマンドの正規 cwd に合わせる）
- **再発条件**: run-gate を起動する cwd が検証コマンドの正規 cwd と異なり、子コマンドに相対パスを渡すとき
- **予防策候補**: run-gate の利用説明へ「子コマンドの相対パスは起動 cwd 基準で解決される」旨を明記する
- **想定反映先**: `agentdev-workflow-case-run` scripts README（run-gate の説明）
- **関連**: Root Case #4648、実装PR #4650、`src/common/skills/agentdev-workflow-case-run/scripts/run-gate.ts`、`src/common/skills/repo-agentdev-integrity/trusted-distribution-gate/check_distribution_boundary.ts`
- **タグ**: `#case-run` `#run-gate` `#cwd` `#bun`
