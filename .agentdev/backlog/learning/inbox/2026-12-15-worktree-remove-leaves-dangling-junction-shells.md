---
id: 2026-12-15-worktree-remove-leaves-dangling-junction-shells
created_at: 2026-12-15T05:55:00+09:00
source: orchestrator 最終確認（Root Case #4458 の case-close 後。PR #4460・merge commit `29f066f85`）
status: unreviewed
---

# git worktree remove の exit 0 と worktree list からの消滅の後も、worktree ディレクトリに dangling な junction 殻が残る

- **問題事象**: `git worktree remove .worktrees/4458-feature` が exit 0 で完了し `git worktree list` からも消えた後も、ディレクトリ `.worktrees/4458-feature/` 自体が残存した。配下には `.agents/skills/*`（35 件）と `.opencode/{commands,plugins,tools}/*`（4 件）の dangling な junction 計 39 件と空ディレクトリ 6 件が残っていた（実ファイル 0 件）
- **発生局面**: Root Case #4458 の case-close STEP-6（worktree 回収）。case-run で self-sync apply 済み（`.agents` / `.opencode` の junction が worktree 内の `src/` を指す）の worktree を回収したとき
- **検知方法**: orchestrator の最終確認で `Test-Path .worktrees/4458-feature` が True を返したことと、`Get-ChildItem -Force -Recurse` の Attributes に ReparsePoint が立つこと
- **根本原因**: junction のターゲット（worktree 内の `src/common/skills` など）が git の再帰削除で先に消えて dangling になり、reparse point である junction は git の削除対象から外れて残ると観察された。`git worktree list` の不在だけではディレクトリの残存を検出できない。agentdev-git-worktree の前退避ファイル掃除は `.agentdev/tmp/` と node_modules を対象とし、junction 殻の掃除を手順に持たない
- **自律対応内容**: junction 39 件を再帰なしの `Directory.Delete(path, false)` で削除した（削除前に、ターゲットがすべて当該 worktree 内のパスで dangling であることを確認）。残る空ディレクトリ 6 件とルートも同じく再帰なしで削除し、main 側の実体（`src/common/skills` 配下）が無事であることと `git status --short` が空であることを削除後に確認した
- **ユーザー確認有無**: なし（orchestrator の最終確認で検出し回収）
- **Decision/REQ/spec影響**: なし
- **横展開観点**: self-sync apply 済み worktree の回収では、`git worktree list` の不在に加えて worktree ディレクトリ自体の不存在を読み戻すべき。junction 殻の削除を再帰削除（`Remove-Item -Recurse` 等）で行うと、ターゲットが生きている場合に中身を消す恐れがあるため、junction 自身の再帰なし削除に限定する
- **再発条件**: junction を含む worktree を `git worktree remove` で回収し、ディレクトリの実在を読み戻さない場合。同一 Issue 番号で worktree を再作成する際に残存ディレクトリが競合する
- **予防策候補**: agentdev-git-worktree の worktree 除去手順に、(1) 除去後のディレクトリ不存在確認、(2) junction 殻が残った場合の再帰なし削除、を明記する
- **想定反映先**: agentdev-git-worktree の worktree-operations reference、case-close STEP-6 の資源回収の読み戻し
- **関連**: Root Case #4458（PR #4460、merge commit `29f066f85`）
- **タグ**: `#worktree` `#junction` `#資源回収`
