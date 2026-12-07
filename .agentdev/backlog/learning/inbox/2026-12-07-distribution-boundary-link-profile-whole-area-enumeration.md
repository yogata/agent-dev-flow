---
id: 2026-12-07-distribution-boundary-link-profile-whole-area-enumeration
created_at: 2026-12-07T22:15:00+09:00
source: case-close capture (Root Case #4383 の case-close STEP-3 での観測)
status: unreviewed
---

# 配布依存境界の link profile が junction 先を領域全域で列挙し、source profile と母集団が乖離して検出上限まで不合格となる

- **問題事象**: case-close STEP-3 の必須 gate「配布依存境界 link profile」を main root で実行すると failures 1,025 件 (検出上限 1,024 到達と上限超過通知 1 件) で exit 1 となった。source profile は failures 0 で合格した。計測 baseline: 2026-12-07、PR #4386 head `bfd23e8ca` の checker と main 側 checker (両者の検出差分 0 件)、コマンド `bun run src/common/skills/repo-agentdev-integrity/trusted-distribution-gate/check_distribution_boundary.ts --profile link --json` (source は `--profile source`)、対象 main root (link 走査 1,435 件、source 走査 693 件)
- **発生局面**: 検証（case-close STEP-3、main root での正規 gate 実行）
- **検知方法**: G1 の gate 実行で link profile の exit 1 と failures 1,025 を検出した。worktree 実行は契約上も無効分類のため main root で再実行して確定した。検出の内訳は `.agents/agentdev/common/skills` 配下 1,017 件、README.md 7 件、上限超過通知 1 件だった
- **根本原因**: link profile の列挙 (`distribution-boundary-fs.ts` の `collectTargets`) が `.agents/agentdev/common` (src/common への junction) を領域全域として走査し、source profile が配布集合で列挙しない配布対象外 (検査基盤 `repo-agentdev-integrity` 自身、`src/common/README.md` 等) を検査していた。2 つの profile の列挙母集団が一致していなかった
- **自律対応内容**: main 側 checker と PR head 版 checker の検出差分が 0 件であることを確認し、PR 起因でないことを切り分けた。Design と manifest の配布集合に合わせ、`.agents/agentdev/common` を source と同じ配布集合で列挙するよう `collectTargets` を修正した (commit `97550fe72`。原本と copy 投影の `distribution-boundary-fs.ts` を byte 同期)。回帰テストを追加し、是正なしでは列挙 9 件 (期待 3 件) で失敗することを確認した。是正後は main root で link exit 0 (failures 0、走査 1,320 件)、source exit 0 (走査 693 件) となり、merge 後の main でも link failures 0 (走査 1,253 件)、source failures 0 (走査 640 件) を再確認した
- **ユーザー確認有無**: あり (是正方針を利用者が判断。Design の配布集合を根拠に `.agents` 全体を除外せず照合による最小是正とし、ゲートの無効化と免除は行わない)
- **Decision/REQ/spec影響**: なし (Design 本文と manifest は変更していない)
- **横展開観点**: junction や symlink 先を領域単位で列挙する検査は、対比する検査側の列挙母集団と一致している必要がある。列挙対象の追加時には対比 profile との母集団一致を確認する
- **再発条件**: 片方の profile が junction 先を領域全域で列挙し、もう片方が配布集合で絞っているとき。検出上限に到達すると上限超過通知が実違反と混在し、帰属が読み取れなくなる
- **予防策候補**: 列挙対象の追加時に両 profile の列挙母集団の一致を確認する。検出上限到達時は上限超過通知を実違反と区別して扱う
- **想定反映先**: `src/common/skills/repo-agentdev-integrity/trusted-distribution-gate/distribution-boundary-fs.ts` の列挙規則と `distribution-boundary.test.ts`、`agentdev-workflow-case-close` の `references/docs-gate-checks.md` (link profile の main root 実行時の読み方)
- **関連**: PR #4386、Issue #4383、commit `97550fe72`、`.agentdev/backlog/intake/inbox/2026-12-04-distribution-boundary-link-profile-1025-preexisting-violations.md`
- **タグ**: `#distribution-boundary` `#link-profile` `#junction` `#integrity`
