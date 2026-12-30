---
id: 2026-12-30-case-close-4600-worktree-missing-plugins-junction-and-release-behavior-tests
created_at: 2026-12-30T11:20:00+09:00
source: case-close capture (Epic #4600〔RU-0364〕の case-run で、作業ツリーでは bun test 分割③の plugins 対象が不在で scripts/self/release の behavior tests が実行不能だったことの観測。監督指示により登録のみで処理は backlog-auto に委ねる)
status: inbox
---

## 2026-12-30: 作業ツリーでは `.opencode/plugins` の junction が伝播しないため bun test 分割③の plugins 対象が不在になり、`scripts/self/release` の behavior tests は REPO_ROOT への同期スクリプト実行を含むため実行不能である。未実施を検証差分へ明示し、Epic の case-close で main のルートの全分割を実行して補う

- **問題事象**: 作業ツリーでは `.opencode/plugins` の junction が未伝播のため、bun test 分割③（`./.opencode/plugins/ ./scripts/`）の plugins 対象が不在になる。`scripts/self/release` の behavior tests は REPO_ROOT に対する同期スクリプトの実行を含むため作業ツリーでは実行不能である（子 #4607・#4608）。作業ツリーで実行できない範囲を検証差分へ「未実施」として明示する運用が機能した（Epic #4600 の stage3 記録コメント 8206251017 の Findings）。
- **発生局面**: 子 Issue の case-run での QG-4 bun test（作業ツリーで実行）。
- **検知方法**: 作業ツリーで `.opencode/plugins` の junction 不在を確認し、分割③の対象の有無を確認した。
- **根本原因**: git worktree は gitignore 対象（`.opencode/plugins/agentdev-*/`、`.opencode/plugins/agentdev-*.ts`）を伝播しない。release behavior tests は main のルートの投影状態を対象とする。
- **自律対応内容**: 作業ツリーで実行不能な分割を検証差分へ「未実施（作業ツリーの構造的制約）」として明示し、Epic #4600 の case-close で main のルートの全分割（① 1038 pass / ② 3121 pass / ③ 264 pass、fail 0）を実行して補った。この運用は軽微な判断として採り、手順の変更はしていない。
- **ユーザー確認有無**: なし
- **REQ・Decision・Design影響**: なしと判断する。
- **横展開観点**: 作業ツリーで bun test を実行するすべての子 Issue。
- **再発条件**: 作業ツリーで分割③または `scripts/self/release` の behavior tests を実行する場合。
- **予防策候補**: (1) case-run の検証手順に、作業ツリーで実行不能な分割と main のルートでの補完実施を明記する。(2) 何もしない（現行の未実施明示の運用で機能）。
- **想定反映先**: `agentdev-workflow-case-run` references（QG-4 の試験実行）、`agentdev-git-worktree` references（作業ツリーの構造的制約）。
- **関連**: learning `2026-12-28-case-close-4546-worktree-does-not-inherit-gitignored-node-modules`、子 Issue #4607・#4608、Epic #4600 の stage3 記録コメント 8206251017。
- **タグ**: `#worktree` `#bun-test` `#plugins` `#qg-4` `#case-run`
