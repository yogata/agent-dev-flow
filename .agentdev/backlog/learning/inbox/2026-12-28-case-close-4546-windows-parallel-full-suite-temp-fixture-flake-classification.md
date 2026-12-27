---
id: 2026-12-28-case-close-4546-windows-parallel-full-suite-temp-fixture-flake-classification
created_at: 2026-12-28T02:00:00+09:00
source: case-close capture (Epic #4546 / RU-0359 の case-auto stage 4 の取りまとめでの観測から)
status: inbox
---

## 2026-12-28: 並列 Wave の worktree フル suite で TEMP 配下 fixture git 操作・cleanup の一過性 fail は単独再実行と baseline 比較で実行形態由来に分類する

- **問題事象**: Epic #4546 Wave 1（5 子並列）の case-close 検証（PR #4556・#4557 の worktree 上の分割② `bun test ./src/`）で、`trusted-distribution-gate` の `launcher.test.ts` 由来の一過性 fail が発生した。（a）afterAll cleanup が OS 共有 TEMP 配下の `trust-*` prefix を一括削除する際の EBUSY（`resource busy or locked`、(unnamed) 計上）、（b）TEMP 配下の fixture git リポジトリ操作（`git init`/`commit`/`rev-parse`）が `not a git repository` で失敗し `first-bootstrap seed mode`・`protected-path rejection` に計上。フル再実行で fail 対象が別テストへ移動した（状態依存性の確認）。
- **発生局面**: case-auto stage 4（case-close 機械工程・QG-4）のフル suite。複数 worktree・複数 Case の実行が並行する Windows 環境。
- **検知方法**: gate の終了コードと bun test の fail 行（fail/pass/error 行のフィルタ抽出）。fail が実行ごとに別テストへ移動することで非決定性を確認。
- **根本原因**: `launcher.test.ts` が OS 共有の一時ディレクトリ配下に fixture git リポジトリを作成し、並行実行する他 worktree・他実行の同一試験と一時リソース競合する（EBUSY）。並行する削除・作成の干渉により fixture ディレクトリが途中状態になると後続の git 操作が `not a git repository` として計上される。
- **自律対応内容**: 由来分類を「実行形態由来（Windows 環境の一時リソース競合）」とし、規律適合再実行（同 cwd・`./` prefix・同ランナー）の結果（fail 0）を採用（PR #4556: 単独再実行 2 回目 45 tests 全 pass、PR #4557: baseline 同環境同構成の再実行 fail 0）。本差分が Markdown のみの場合は当該 gate への因果経路なしとして変更由来を排除した。
- **ユーザー確認有無**: なし
- **REQ・Decision・Design影響**: なし
- **横展開観点**: 並列 Wave のフル suite 実行では同系 fail の出現をあらかじめ想定し、fail 行の抽出と単独再実行・baseline 比較による由来分類（競合クラスの確認）を検証記録に含める。fail の移動性は決定性欠如の根拠として使える。
- **再発条件**: Windows 環境で複数 worktree・複数実行のフル suite を並行実行する場合。
- **予防策候補**: fixture git 操作の直列化、一時ディレクトリ作成先の実行単位分離（script 変更を伴うため要件化は別途判断）。
- **想定反映先**: `agentdev-workflow-case-run` skill（テスト実行の再実行規律と由来分類）、`repo-agentdev-integrity`（trusted-distribution-gate の試験）
- **関連**: Issue #4549（PR #4556）、Issue #4552（PR #4557）、Epic #4546（RU-0359）
- **タグ**: `#case-close` `#Windows` `#bun-test` `#flake`

---
