---
id: 2026-12-03-git-status-stale-stat-hides-working-tree-changes
created_at: 2026-12-03T23:02:00+09:00
source: case-open capture (Root Case #4351、設計PR #4352。STEP-4 事後突合と stagePaths 外派生物の補正 commit d74fcac58)
status: unreviewed
---

# git status は stale stat で working tree の実変更を空表示することがある（update-index --refresh または git diff HEAD で内容比較を前置する）

- **問題事象**: worktree の working tree に実変更（INDEX 2 件の AUTOGEN 派生物）が存在したにもかかわらず `git status --short` が空を返した。直後の `git diff HEAD --stat` と node での `Buffer.equals` 直接比較では差分が実在（docs/INDEX.md +1、docs/decisions/INDEX.md +5/−1）。`git update-index --refresh` 後は status が M 2 件を正確表示した。
- **発生局面**: case-open STEP-4（prepare_definition_pr.ts の `git commit --only` 実行後の changedFiles 事後突合・stagePaths 外派生物の補正 commit 判定）
- **検知方法**: generate_indexes が「no changes（already up-to-date）」を返しながら HEAD の INDEX に派生物差分が見えない矛盾を追跡し、`git diff HEAD` と node の readFileSync 比較で実変更を確認
- **根本原因**: git index の stat 情報（mtime/size）が stale になり、status の高速判定（stat 一致なら変更なしとみなす最適化）が working tree の実変更を検出しなかった。git 操作（commit --only 等の index 再構築）と外部書込みが混在する局面で発生し得る
- **自律対応内容**: `git update-index --refresh` で index を refresh してから status 再取得し、M 2 件を正確検出。references の標準 contingency（stagePaths 外派生物の明示パス指定補正 commit）どおり補正 commit（d74fcac58）を作成
- **ユーザー確認有無**: なし
- **Decision/REQ/spec影響**: なし
- **横展開観点**: script 経路での changedFiles 事後突合・補正 commit の判定では、git status の空表示を実変更なしの根拠にしない。`git update-index --refresh` の前置、または `git diff HEAD --stat` / 内容比較（Buffer.equals）での機械突合を前置する
- **再発条件**: index 書き換えを伴う git 操作後、外部プロセス（generate_indexes・node write 等）による working tree 書込みを行い、status で working tree 状態を判定する場合
- **予防策候補**: 事後突合手順に update-index --refresh の前置を追加する。または判定根拠を status 表示から diff HEAD / 内容比較へ変更する
- **想定反映先**: case-open・case-run の stagePaths 外派生物補正手順、references/quality-gates-and-traceability-gate.md「generate_indexes 派生物の事後突合」の運用、他 workflow の git 状態確認手順
- **関連**: 2026-12-03-explicit-stage-before-cli-full-run-order.md、2026-12-03-contract-state-paths-porcelain-false-positive-deleted-record-path-untracked.md（git porcelain 判定の誤差クラス）
- **タグ**: `#git` `#stale-stat` `#status表示漏れ` `#事後突合` `#worktree`
