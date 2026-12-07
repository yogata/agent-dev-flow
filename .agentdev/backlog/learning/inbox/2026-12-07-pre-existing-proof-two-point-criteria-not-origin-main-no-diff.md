---
id: 2026-12-07-pre-existing-proof-two-point-criteria-not-origin-main-no-diff
created_at: 2026-12-07T21:50:00+09:00
source: case-close capture (PR #4386 の Findings/learning。Root Case #4383)
status: unreviewed
---

# pre-existing 証明は origin/main との no diff ではなく変更ハンク外とエラー行出力の byte 一致の 2 点で成立させる

- **問題事象**: 「pre-existing 証明 = origin/main と no diff」はリファクタ対象ファイルそのものには適用できない。本 PR の TS-002 では既存 tsc エラー 6 件 (`src/common/skills/agentdev-workflow-case-close/scripts/src/close_mechanical_steps.ts` L702/703/722/723/732 の 5 件、`src/common/skills/repo-agentdev-integrity/trusted-distribution-gate/launcher.test.ts(603,16)` TS7053 の 1 件) を基準時点から存在する本変更起因外として記録した
- **発生局面**: 検証（case-run の TS-002 既存 tsc エラー比較）
- **検知方法**: TS-002 の既存エラー比較補助スクリプト `node verify/ts002-preexisting.cjs <worktree>` が delta 計算バグで verdict を誤判定し exit 1 となったため、エラー行が変更ハンク外であること (作業 L702 と HEAD L706 が byte 一致) を `verify/ts002-preexisting-proof.txt` で確認した (証跡 `verify/36-ts002-preexisting`)
- **根本原因**: リファクタ対象ファイルそのものは origin/main との差分を持つのが前提のため、no diff 条件では pre-existing を証明できない
- **自律対応内容**: (a) エラー行が変更ハンク外にあること、(b) エラー行出力が前回 run と byte 一致することの 2 点で pre-existing を証明した (エラー行はいずれも変更ハンク外。作業 L702 と HEAD L706 が byte 一致、case-run #2 のエラー出力は前回と byte 一致)
- **ユーザー確認有無**: なし
- **Decision/REQ/spec影響**: なし
- **横展開観点**: リファクタ対象ファイルの既存エラーは、変更ハンク外確認と前回 run のエラー行出力との byte 一致確認の 2 点で pre-existing 証明する
- **再発条件**: リファクタ対象ファイルに基準時点から存在するエラーが残り、origin/main との no diff で pre-existing を証明しようとする場合
- **予防策候補**: pre-existing 証明の手順を origin/main との no diff に代えて、(a) 変更ハンク外確認、(b) 前回 run のエラー行出力との byte 一致確認の 2 点として実施する
- **想定反映先**: PR 本文の記載範囲では未記録
- **関連**: PR #4386、Issue #4383、TS-002、`src/common/skills/agentdev-workflow-case-close/scripts/src/close_mechanical_steps.ts`、`src/common/skills/repo-agentdev-integrity/trusted-distribution-gate/launcher.test.ts`、`verify/ts002-preexisting.cjs`、`verify/ts002-preexisting-proof.txt`、Findings (c)
- **タグ**: `#pre-existing` `#tsc` `#byte-compare`
