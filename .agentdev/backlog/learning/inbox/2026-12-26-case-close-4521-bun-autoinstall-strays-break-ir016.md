---
id: 2026-12-26-case-close-4521-bun-autoinstall-strays-break-ir016
created_at: 2026-12-26T10:25:00+09:00
source: case-close capture (子 Issue #4521〔Epic #4518 / RU-0356〕の case-close。PR #4525 本文の Findings と独立検証の後片付けの観測から)
status: inbox
---

## 2026-12-26: worktree の package ディレクトリで bun を実行すると src 配下に node_modules と bun.lock が残り、全量整合性チェックの IR-016 が失敗する。git 追跡対象の bun.lock を stray と誤認して削除しない

- **問題事象**: 子 Issue #4521 の作業ツリーで、実行担当が `trusted-distribution-gate` と `repo-agentdev-integrity/scripts` の package ディレクトリで型検査と bun test を実行したところ、bun の自動インストールにより `node_modules/` と `scripts/bun.lock` (いずれも git 管理外) が src 配下に生成され、全量整合性チェックの IR-016 (canonical と copy projection の差分) が exit 1 になった (実行担当の 1〜3 回目)。4 回目は stray を除去して exit 0 になった。さらに親の検証指示は `trusted-distribution-gate/bun.lock` を stray として削除対象に挙げていたが、このファイルは git 追跡対象であり、検証担当が削除後に `git status` の削除状態を検出して `git restore` で復元した。
- **発生局面**: case-run の実行担当と読取専用の独立検証による、作業ツリー内の package ディレクトリでの bun の実行 (型検査、bun test)。
- **検知方法**: 全量整合性チェックの IR-016 の失敗 (実行担当)。検証担当の後片付け確認での `git status` の読み取り (親の指示の誤り)。
- **根本原因**: 作業ツリーには package の依存が未整備で、bun が自動インストールで補う。src 配下に git 管理外のファイルができると IR-016 は差分として検出する。親は「bun.lock は git 管理外」として扱っていたが、追跡の有無は package ごとに異なる (`scripts/bun.lock` は管理外、`trusted-distribution-gate/bun.lock` は追跡対象)。
- **自律対応内容**: 管理外の stray (`trusted-distribution-gate/node_modules`、`scripts/node_modules`、`scripts/bun.lock`) を除去して再検証した。追跡対象の bun.lock は削除しない指示に訂正した。PR #4525 本文の Findings (learning) に記録した。
- **ユーザー確認有無**: なし
- **REQ・Decision・Design影響**: なし
- **横展開観点**: 作業ツリーで bun を実行したあとは、全量整合性チェックや pre-push の前に src 配下の管理外ファイルを確認して除く。削除対象は `git ls-files --error-unmatch` で追跡対象でないことを確認してから列挙する。
- **再発条件**: 作業ツリー内の package ディレクトリで bun の型検査や試験を実行してから、全量整合性チェックや pre-push を実行するとき。
- **予防策候補**: 作業ツリーの依存整備の手順 (agentdev-git-worktree の references。RU-0357 が所有) に、bun 実行後の管理外ファイルの確認と除去を明記する。case-run の委譲 prompt の後片付けの指示に「追跡対象でないことを確認してから削除する」を明記する。
- **想定反映先**: `agentdev-git-worktree` skill の references (作業ツリーの依存整備)、`agentdev-workflow-case-run` skill の references/delegation-and-result.md
- **関連**: なし
- **タグ**: `#case-run` `#worktree` `#IR-016` `#bun`

---

