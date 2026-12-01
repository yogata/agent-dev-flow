---
id: 2026-12-01-write-guard-block-byte-read-oldstring-rebuild-del4269-2
created_at: 2026-12-01T13:35:00+09:00
source: case-close capture (Epic #4244 Wave-7 #4269 の case-close と横断受入、PR #4296。PR #4296 本文 Findings / Capture候補 learning 2 件目 (DEL-4269-2 の実装体験))
status: unreviewed
---

# 書込み guard の fail-closed ブロック後は node による現在内容の byte 級読み出しで実文字列を確認してから oldString を組み立て直すと 1 回で成功する

- **問題事象**: DEL-4269-2 の文書再編の実装中に書込み guard による fail-closed のブロックが発生した (edit の oldString が現在のファイル内容と合わない)
- **発生局面**: 実装 (case-run DEL-4269-2、禁止語置換と文書再編の連続編集)
- **検知方法**: 書込み guard のブロック (編集操作の拒否)
- **根本原因**: guard ブロック後にファイルの現在内容の想定がずれており、想定に基づく oldString では再適用できない
- **自律対応内容**: node による現在内容の byte 級読み出しで実文字列を確認してから oldString を組み立て直し、1 回で編集に成功した。guard の解除・迂回は行わなかった
- **ユーザー確認有無**: なし
- **Decision/REQ/spec影響**: なし
- **横展開観点**: guard ブロック後の再適用手順として「byte 級読み出し → oldString 再組立て → 1 回の再適用」が反復可能な手順として機能した
- **再発条件**: 書込み guard のブロック後、内容の想定を更新せずに oldString を再利用したとき
- **予防策候補**: guard ブロック後は必ず現在内容を byte 級で読み出してから oldString を組み立てる (AGENTS.md の Windows 環境のファイル入出力規律の追認)
- **想定反映先**: agentdev-git-worktree (worktree-operations.md の書込み guard 手順)、エディタ操作手順
- **関連**: PR #4296 本文 Findings / Capture候補、AGENTS.md「Windows 環境のファイル入出力規律」、src/common/skills/agentdev-git-worktree/references/worktree-operations.md
- **タグ**: `#書込みguard` `#edit` `#byte検証` `#Windows`
