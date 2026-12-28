---
id: 2026-12-29-case-run-4568-bun-test-integrity-scripts-stderr-fatal-not-a-git-repository
created_at: 2026-12-29T01:45:00+09:00
source: case-run capture (Epic #4566〔RU-0361〕stage 3 の case-run #4568〔DEL-4568-1〕の Findings。bun test の stderr に fail 0 件でも出る環境警告を記録。親の case-close が登録のみ)
status: inbox
---

## 2026-12-29: bun test（repo-agentdev-integrity scripts）は fail 0 件でも stderr に「fatal: not a git repository」を 2 行出す。main root でも worktree でも発生し、fail 判定には影響しない

- **問題事象**: `bun test ./src/common/skills/repo-agentdev-integrity/scripts/` を worktree root で実行すると stderr へ `fatal: not a git repository (or any of the parent directories): .git` が 2 行出る（1045 pass / 0 fail・fail 影響なし）。case-close のマージ後検証で main root でも同一の 2 行が出ることを確認した（1038 pass / 0 fail）。worktree 固有ではない。
- **発生局面**: case-run（実装後の品質検査）と case-close（pre-merge 機械工程・マージ後検証）。
- **検知方法**: run-gate の stderr.log（`warning: in the working copy of '.gitignore', LF will be replaced by CRLF ...` に続く 2 行）。
- **根本原因**: 未特定。特定の試験内の git 呼び出しが git 管理対象外の一時ディレクトリを cwd として git を起動している形跡。由来テストの特定と出力抑止の要否は未評価。
- **自律対応内容**: fail 0 件と終了コード 0 をもって合格判定し、警告は記録のみとした。
- **ユーザー確認有無**: なし。
- **REQ・Decision・Design影響**: なし。
- **横展開観点**: bun test の stderr の環境警告を fail と取り違えない。run-gate の 1 行サマリ（exit・result）で判定し、stderr の内容は証跡として残す。
- **再発条件**: repo-agentdev-integrity scripts の bun test を実行するすべての局面。
- **予防策候補**: 由来テストを特定し、git 呼び出しを git 管理対象の一時ディレクトリで行うか、stderr を抑制する。該当する場合は intake へ昇格する。
- **想定反映先**: `repo-agentdev-integrity` scripts の試験
- **関連**: PR #4572、Issue #4568
- **タグ**: `#case-run` `#case-close` `#bun-test`
