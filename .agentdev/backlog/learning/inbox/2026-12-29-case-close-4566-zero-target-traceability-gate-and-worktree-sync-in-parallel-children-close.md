---
id: 2026-12-29-case-close-4566-zero-target-traceability-gate-and-worktree-sync-in-parallel-children-close
created_at: 2026-12-29T01:45:00+09:00
source: case-close capture (Epic #4566〔RU-0361〕stage 3 の case-close。Wave 1 の子 3 件と Wave 2 の子 1 件の case-close を通じて確立した機械工程の成立条件から)
status: inbox
---

## 2026-12-29: 実現面の chores の case-close は traceability gate を対象 REQ 行 0 件案件の正規経路（main 基線対照）で実行する。main が進んだ後に閉じる子は検証用 worktree を main へ ff 同期してから機械工程を掛ける

- **問題事象**: (1) REQ 文書の削除や参照付替を担う実現面の子 Issue は、完了条件で「削除済み REQ 起因の fail なし」を要求する一方、移管先などの missing-implementation は親 Epic の後払い義務として残る。対象 REQ 行を scoped に指定する traceability gate（`--req`）は必ず fail し、機械工程の `traceability-check` step が fail として close が許可されない。(2) 並列実行した子を順に merge すると、後から閉じる子の検証用 worktree は旧 main の内容のままであり、main 基線との識別子集合対照で「新規違反」と誤検出される（旧 main には存在した REQ-117 行などが、進んだ main の基線には存在しないため）。
- **発生局面**: case-auto stage 3 内のインライン case-close（Issue #4568・#4569・#4570・#4571）。
- **検知方法**: `close_mechanical_steps.ts` の入力契約（`traceabilityReqIds: []` と `traceabilityKnownMissingBaseline` の zero-target regular path、`consumeDefinitionTraceabilityAgainstBaseline`）と `isDependencySatisfied` の依存充足後の rebase 手順の読取。
- **根本原因**: 実現面の子は完了条件の対象 REQ 行の対応（design・implementation・verification）を新たに確立する単位ではなく、scoped gate の前提（対象 REQ 行の完全性の証明）が当てはまらないこと。並列子の worktree は作成時点の main に固定されること。
- **自律対応内容**: 4 子とも traceability gate を zero-target の main 基線対照（全体実行・基線は現在の main の全体実行結果）で実行し、新規 missing 0 件・消えた識別子を記録した。#4571（verify-only）は検証用 worktree を main b97da18cc へ ff 同期し（変更なし・完了条件の対象ファイルの差分 0 件を確認）、完了記録コメントに記録した。いずれも軽微な判断（正規経路の選択と worktree の同期）として記録した。
- **ユーザー確認有無**: なし。
- **REQ・Decision・Design影響**: なし。
- **横展開観点**: 子の完了条件が「特定 REQ 起因の fail なし」を要求し対象 REQ 行の完全性を証明しない場合は zero-target の基線対照を使う。基線は閉じる時点の main で採取する。並列子の検証用 worktree は閉じる前に main へ ff 同期する（変更を持つ worktree は rebase 後の HEAD に対して実行する）。`git worktree add -b <branch> origin/main` は upstream に origin/main を設定するため、委譲前に `git branch --unset-upstream` で外し、push は明示の `-u origin <branch>` で行う。配布依存境界 checker の gate 仕様は `--root <path> --profile source --json`（positional ではない。intake に登録した）。
- **再発条件**: case-auto で並列子を順に merge して閉じる Case、および完了条件が削除済み REQ 起因の fail の不在のみを要求する実現面の子。
- **予防策候補**: case-close の references に zero-target の基線対照の適用条件と並列子の worktree 同期の手順を明記する。
- **想定反映先**: `agentdev-workflow-case-close` references、`agentdev-workflow-case-auto` references
- **関連**: Issue #4568・#4569・#4570・#4571 の完了記録コメント、Epic #4566
- **タグ**: `#case-close` `#case-auto` `#traceability`
