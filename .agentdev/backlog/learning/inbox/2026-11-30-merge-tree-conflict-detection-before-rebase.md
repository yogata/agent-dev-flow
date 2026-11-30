---
id: 2026-11-30-merge-tree-conflict-detection-before-rebase
created_at: 2026-11-30T09:01:00+09:00
source: case-close capture (Epic #4244 Wave-2 #4251/#4252/#4257 の case-close、PR #4283/#4282/#4281/#4284。launch-log.txt 06:56:31 の Level 1 rebase 記録)
status: unreviewed
---

# git merge-tree --write-tree で rebase 前に競合を検出し、競合時は Level 2 へ委譲する

- **問題事象**: 複数 branch の連続 merge で、rebase の競合を実行してから気づくと Level 1 (監督工程の単純 rebase) の中断と復旧コストが発生する。
- **発生局面**: case-close (統合・rebase)
- **検知方法**: #4252 の Level 1 rebase で 4 ファイルの競合を検出 (distribution-exclusion.ps1、distribution-exclusion-consistency.test.ts、scripts-layout.test.ts、textlint-guard-distribution.test.ts)
- **根本原因**: 事前の競合予測を経路に含めていなかった
- **自律対応内容**: `git merge-tree --write-tree <branch1> <branch2>` (読み取りのみ) で rebase 前に競合を検出できる。Level 1 は競合したら abort して HEAD を復旧し、Level 2 (実行担当の 3 方向読み) へ委譲した。競合解消は range-diff で変化が競合 commit に限ることを確認してから独立検証 (V8) で支持
- **ユーザー確認有無**: なし
- **Decision/REQ/spec影響**: なし
- **横展開観点**: rebase 前の競合予測を常設化する。読み取りのみの merge-tree は tree を汚さない
- **再発条件**: 兄弟 branch を連続 merge する wave 実行で、先行 branch の統合が後続 branch の同一領域と交差する場合
- **予防策候補**: Level 1 rebase の手順に merge-tree による事前検出と競合時の abort・Level 2 委譲を明文化する
- **想定反映先**: case-close workflow の conflict 対応手順
- **関連**: 2026-11-30-rebase-conflict-resolution-pin-existence-set-truth.md (競合解消の解釈の学び)、launch-log.txt (06:56:31)
- **タグ**: `#git` `#rebase` `#競合解消`
