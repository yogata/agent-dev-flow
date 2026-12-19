---
id: 2026-12-20-case-close-4477-mech-gate-junction-path-zero-target-rejected
created_at: 2026-12-20T07:15:35+09:00
source: case-close capture (Root Case #4474 Wave-2 #4477 の case-close、case-close の QG-4 判定と最終検証で検出)
status: unreviewed
---

## 2026-12-20: worktree の機械工程の gate に zero-target になる path を含めない

- **問題事象**: pre-merge 機械工程（close_mechanical_steps.ts）の integrityGates に bun test 分割①を copy 投影 path（./.opencode/skills/repo-agentdev-integrity/scripts/）で指定すると、worktree では copy 投影が tests を配布しないため対象 0 test files・exit 1 になり、full integrity suite の fail として扱われて machine-acceptance-record-missing で受理が拒否された（#4476 の case-close の入力 d5 での前例）。Issue #4477 では分割① を source path（./src/common/skills/repo-agentdev-integrity/scripts/）で指定し、junction path は gate に入れず証跡のみ記録して、10 step すべて pass で受理された。baseline: 2026-12-20、main merge commit 117b96b15 の時点の case-close
- **発生局面**: case-close の pre-merge 機械工程の入力組立て
- **検知方法**: 機械工程の報告 JSON（integrityMachineAcceptance.violations）と run-gate の終了コード
- **根本原因**: worktree 環境で zero-target になる path を gate に指定したこと（zero-target の exit 1 は検査を実施していない無効実行で、gate としては fail と数えられる）
- **自律対応内容**: gate を source path 4 件（全量整合性チェック・分割① source・分割②・分割③）で構成した。junction path の実行は gate 外の記録専用（cc-bun-split1-junction・exit 1・0 files）とした
- **ユーザー確認有無**: なし
- **REQ・Decision・Design影響**: なし
- **横展開観点**: worktree で機械工程を実行する場合は、gate に指定した bun test の対象が worktree で tests を持つかを実行前に確認し、zero-target になる path は gate に含めない
- **再発条件**: worktree で copy 投影 path を bun test の gate に指定する場合
- **予防策候補**: 機械工程入力の組立て手順に「gate に指定した対象の test file 数の事前確認」を明記する
- **想定反映先**: agentdev-workflow-case-close SKILL（機械工程の script 呼出し契約）、case-close の scripts README
- **関連**: intake: 2026-12-19-case-close-4476-bun-test-split1-zero-target-structural.md、learning: 2026-12-08-bun-test-filter-zero-targets-exit-1-is-not-pass.md
- **タグ**: `#機械工程` `#bun-test` `#worktree`

---
