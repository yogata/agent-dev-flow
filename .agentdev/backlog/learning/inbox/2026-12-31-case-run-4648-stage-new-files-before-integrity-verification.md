---
id: 2026-12-31-case-run-4648-stage-new-files-before-integrity-verification
created_at: 2026-12-31T11:29:17+09:00
source: case-close capture (Root Case #4648 の実装PR #4650 本文「Findings / Capture候補」の learning 候補から。case-run が新規ファイルを含む変更の commit 前検証で untracked-residue NG を経験したことによる)
status: inbox
---

## 2026-12-31: 新規ファイルを含む変更では commit 前の検証前に明示パス指定の stage を前提整備として行う

- **問題事象**: 新規ファイル（src 側と copy 投影側の `rules/ir-080.ts` の 2 件）を含む変更の commit 前に検証エンジンの全量実行を実行したところ、初回実行が untracked-residue NG 2 件（未 stage の新規ファイル 2 件）を返した。stage 後の再実行は NG 0。baseline: 計測対象 = 作業ツリー `.worktrees/4648-feature` の working tree（HEAD dbccf93f2 に実装内容がある commit 前、最終 commit は 71a5d430c）、計測日時 = 2026-12-31、計測範囲 = `bun src/common/skills/repo-agentdev-integrity/scripts/cli.ts --root <作業ツリー> --json` の全量実行（初回 cond2 → 再実行 cond2-cli-full-r2）
- **発生局面**: 実装（case-run の commit 前検証）
- **検知方法**: 全量整合性チェックの NG（untracked-residue）。PR 本文の検証差分記録時に判明
- **根本原因**: `git grep` は untracked の新規ファイルを検索対象にせず、検証エンジンの untracked-residue 検査は未 stage の新規ファイルを NG とする。commit 前の検証は、新規ファイルが stage 済みでないと変更集合の一部として扱えない
- **自律対応内容**: 検証の前提整備として、commit 前に変更ファイルを明示パス指定で stage し（未 stage の新規ファイル 2 件を含む。commit 時点で改めて明示パス指定を再確認）、全量実行の再実行で NG 0 を確認した。変更集合自体は不変
- **ユーザー確認有無**: なし
- **REQ・Decision・Design影響**: なし
- **横展開観点**: 新規ファイルを含む変更で commit 前に全量整合性チェックや `git grep` 系の検索を実行するときは、検証実行前に明示パス指定の stage を前提整備として行う。untracked-residue NG は実装差分の問題ではなく stage 前提の検出として読み分け、stage 後の再実行で解消を確認する
- **再発条件**: 新規ファイルを作成した直後、stage せずに全量整合性チェックまたは `git grep` を実行するとき
- **予防策候補**: case-run の検証手順へ「新規ファイルを含む場合は検証前に明示パス指定で stage する」前提整備を明記する
- **想定反映先**: `agentdev-workflow-case-run` スキルの検証手順（references）
- **関連**: Root Case #4648、実装PR #4650、`src/common/skills/repo-agentdev-integrity/scripts/cli.ts`
- **タグ**: `#case-run` `#integrity` `#git` `#untracked-residue`
