---
id: 2026-12-27-case-close-4536-epic-final-close-mechanical-rerun-heavy-gate-minimization
created_at: 2026-12-27T18:55:00+09:00
source: case-close capture (Epic #4536〔RU-0358〕の最終 case-close。STEP-5 の機械工程再実行と「重い検証は重ねず」の両立を図った運用から)
status: inbox
---

## 2026-12-27: Epic 最終 close では pre-merge 機械工程を 2 回実行するため、integrityGates に bun test 3 分割を入れると同一コミットへのフル suite が 2 回起動する

- **問題事象**: Epic #4536 の最終 close では、STEP-5 の「Issue 書込み完了後に fresh revision で機械工程を冪等再実行して終了判定記録を再生成し、直後に issue_close」により pre-merge 機械工程 (`close_mechanical_steps.ts`) を 2 回 (判定時と Issue 書込み後) 実行する構成になった。機械工程は `integrityGates` に指定した gate を毎回実起動し、bun test の件数サマリーは stderr に出るため報告 JSON (`integrityResults` は exitCode と stdout のみ) からは読み取れない。`integrityGates` に bun test 3 分割を入れると、同一コミットに対する重い検証 (フル suite) が 2 回起動し、監督指示「重い検証は重ねず」と衝突する。
- **発生局面**: case-close (Epic の最終終了。PR なし・worktreeRoot == main root の構成)。
- **検知方法**: `close_mechanical_steps.ts` の `runCloseMechanicalSteps` (pre-merge の gate 実行と `evaluateIntegrityMachineAcceptance` の入力契約) と case-close SKILL.md STEP-5 の再実行規定の突合。
- **根本原因**: 機械工程は gate の実行と受入評価を同一実行内で行い、再実行時のゲート構成の縮小を規定していない。`IntegrityMachineAcceptanceRecord.suiteRunRecords` は形式検査のみで実行 gate との突合を持たないため、独立実行の記録を渡せるが、その運用が手順に書かれていない。
- **自律対応内容**: bun test 3 分割は stdout/stderr 分離退避の独立スクリプトで 1 回だけ実行し (判定時の証拠)、機械工程の `integrityGates` は `check_integrity` のみとして `integrityMachineAcceptance.suiteRunRecords` に独立実行の 3 分割の記録を渡した。2 回目の再実行は repo のコミットが 1 回目と不変 (Issue 本文のみ変更) であることを根拠にフル suite を省いた。push 時の pre-push フック (全量整合性チェック + 検証エンジンの試験スイート) は push の gate として別目的で 1 回起動された。
- **ユーザー確認有無**: なし (監督指示「重い検証は重ねず、独立した軽い検証は並列に」に従う運用判断として QG-4 判定根拠コメントへ記録)。
- **REQ・Decision・Design影響**: なし。
- **横展開観点**: 機械工程の `integrityGates` (受入評価と終了判定記録の生成が目的) と独立実行の検証 (証拠の保存が目的) の役割分担を case-close の手順に明記すると、Epic 最終 close や verify-only closure での重い検証の重複起動を構造的に避けられる。
- **再発条件**: pre-merge 機械工程を 2 回以上実行する完了構成 (Epic 最終 close、Issue 書込み後の冪等再実行、終了判定記録の再生成)。
- **予防策候補**: `close_mechanical_steps.ts` の報告に gate の stderr 退避または bun test 件数サマリーの抽出を加える。または case-close STEP-5 の再実行時のゲート構成 (repo 不変時は suite 系 gate を省き `check_integrity` のみ、`suiteRunRecords` は 1 回目の独立実行の記録を引用) を規定する。
- **想定反映先**: `agentdev-workflow-case-close` skill (STEP-5 再実行時のゲート構成)、`close_mechanical_steps.ts` (gate の stderr 保持)。
- **関連**: QG-4「bun test フル suite 正規形」の「重い検証の並行抑制」、Epic #4536 の QG-4 判定根拠コメント。
- **タグ**: `#case-close` `#QG-4` `#機械工程` `#Epic最終close`
