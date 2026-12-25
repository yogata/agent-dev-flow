---
id: 2026-12-25-case-run-4508-worktree-dependency-install-copy-projection-symmetry
created_at: 2026-12-25T20:25:00+09:00
source: case-run capture (Root Case #4508〔RU-0355〕の Wave 1 の子 4 件の PR 本文に共通する観測を親が 1 件に整理)
status: inbox
---

## 2026-12-25: worktree で依存整備するときは canonical 側と copy 投影側の node_modules を同じ状態にしてから全量整合性チェックと pre-push を実行する

- **問題事象**: worktree で `bun install --frozen-lockfile` を canonical 側の `src/common/skills/repo-agentdev-integrity/scripts` だけに実施すると、全量整合性チェックの IR-016 が node_modules 配下のファイルを「copy 投影に欠落」として計上して exit 1 で不合格になり、pre-push フックも失敗する（子 Issue #4510 と #4512 の実行で NG 2413 件、子 Issue #4511 と #4513 の実行でも同種の検出）。
- **発生局面**: case-run の子実行と case-close の merge 直前 HEAD での検証（worktree での全量整合性チェック、pre-push フック）。
- **検知方法**: 全量整合性チェックの NG 明細（IR-016 の "exists in source (canonical) but missing from copy projection"）。失敗メッセージから原因を構造で確認した。
- **根本原因**: worktree では copy 投影が追跡ファイルの実体コピーで、gitignore 対象の node_modules は整備した側にしか存在しない。IR-016 の走査は node_modules を除外しない（構造上の課題は intake item 2026-12-25-case-run-4508-ir-016-counts-worktree-node-modules-as-missing-projection として分離）。
- **自律対応内容**: 子ごとに次のいずれかで回避した。(1) copy 投影側 `.opencode/skills/repo-agentdev-integrity/scripts` へ同じ `bun install --frozen-lockfile` を実施して両側を一致させる。(2) 型検査と試験の実行後に整備物を回収してから全量整合性チェックと push を実行する。lock ファイルの変更はなし。
- **ユーザー確認有無**: なし
- **REQ・Decision・Design影響**: なし（既存統制の変更なし。IR-016 の除外規則の確定は intake として分離）
- **横展開観点**: worktree で依存整備を要する検証は、整備対象を canonical 側と copy 投影側の両方に揃えるか、整備物を回収してから IR-016 を含むチェックと push 前検証を実行する。依存パッケージ前置の対象ディレクトリ集合に copy 投影側が含まれていない場合は、実行者がこの環境差を補う必要がある。
- **再発条件**: copy 投影が junction ではない worktree で、canonical 側だけに依存整備を実施したまま全量整合性チェックまたは pre-push フックを実行したとき。
- **予防策候補**: 依存パッケージ前置の対象ディレクトリ集合への copy 投影側 scripts の追加（intake item 2026-12-25-case-run-4508-qg4-dependency-prerequisite-target-set-lag）、または IR-016 の依存整備物除外規則の確定。
- **想定反映先**: `agentdev-quality-gates` の references/qg-4-final-acceptance.md「依存パッケージ前置」節、`agentdev-git-worktree` の worktree 構造的制約
- **関連**: Root Case #4508、子 Issue #4510、#4511、#4512、#4513
- **タグ**: `#case-run` `#worktree` `#IR-016` `#依存整備`

---
