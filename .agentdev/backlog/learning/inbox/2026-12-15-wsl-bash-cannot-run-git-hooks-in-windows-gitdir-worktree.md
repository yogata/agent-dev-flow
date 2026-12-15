---
id: 2026-12-15-wsl-bash-cannot-run-git-hooks-in-windows-gitdir-worktree
created_at: 2026-12-15T23:17:00+09:00
source: orchestrator の case-close 実行（Root Case #4461。PR #4463、merge commit 785cd961c。PR 本文「Findings/ Capture候補 / learning」の stage 4・s4-prepush-dry-run の失敗経験）
status: unreviewed
---

# WSL bash は Windows 形式の gitdir を持つ worktree の git フックを検証できない（Git for Windows の bash を使う）

- **問題事象**: WSL bash（/mnt/c パス）から worktree の pre-push フックを直接実行すると失敗する。worktree の `.git` ファイルに書かれた gitdir が Windows 形式のため、WSL 側で解決できない
- **発生局面**: case-run の push 前検証の dry-run（s4-prepush-dry-run）。Root Case #4461
- **検知方法**: フックの直接実行が MSYS パス解釈の段階で失敗
- **根本原因**: Windows 形式の gitdir を持つ worktree と WSL のパス体系の不一致
- **自律対応内容**: Git for Windows の bash（`C:\Program Files\Git\bin\bash.exe`）でフックを直接実行し、Step 1（cli.ts NG 0）と Step 2（bun test 1029 pass / 0 fail）の dry-run を完了した。実 push（commit 0a436b426 と e56811469）でも pre-push 2 段を通過した
- **ユーザー確認有無**: なし
- **Decision/REQ/spec影響**: なし
- **横展開観点**: Windows 環境の worktree で git フックを直接実行するときは Git for Windows の bash を使う。WSL bash は使わない
- **再発条件**: WSL bash で Windows リポジトリの worktree に対して git フックを直接実行した場合
- **予防策候補**: agentdev-git-worktree の Windows 環境向けの手順に、フックの直接実行は Git for Windows の bash を使う旨を明記
- **想定反映先**: agentdev-git-worktree の Windows 環境の reference、docs/knowledge/windows-*
- **関連**: Root Case #4461（PR #4463）、`docs/knowledge/windows-powershell-bulk-io-corruption.md`（Windows 環境の入出力規律の既存知識）
- **タグ**: `#git-hook` `#worktree` `#Windows` `#WSL`
