---
id: 2026-12-21-case-close-4483-gh-api-blocked-by-write-guard
created_at: 2026-12-21T08:19:00+09:00
source: case-close capture (Root Case #4480 Wave-1 の case-close、Issue 本文の読み取りで検出)
status: unreviewed
---

## 2026-12-21: 生の `gh api` は読み取り用途でも write guard にブロックされる。読み取りは `gh issue view --json` 系、書き込みは Custom Tool を使う

- **問題事象**: Issue の読み取りのために `gh api` を実行しようとしたところ、harness の write guard に「agentdev-gh-write-guard: blocked a raw gh WRITE command. GitHub side-effect operations must go through the agentdev-gh Custom Tool.」としてブロックされ、コマンドは実行されなかった
- **発生局面**: Issue #4482 と Issue #4483 のクローズ（本文更新の前後の読み取り）
- **検知方法**: bash ツールのエラー出力。ブロックされたコマンドは何も実行せず、ファイルも作成していないことを確認した
- **根本原因**: `src/common/guards/gh-write/gh-command-detector.ts` の detectGhApiBoundary は `gh api` を、method が未指定なら rule "gh api ambiguous"、書き込み method なら "gh api WRITE method" として block する（L134-142、L197-203、メッセージは L228-234）。副コマンドから method を判定できない呼び出しは読み取りでも block になる
- **自律対応内容**: 読み取りは `gh issue view <N> --json body,updatedAt,state` と `gh issue view <N> --json comments` に切り替えた。書き込みはすべて Custom Tool `agentdev_gh`（issue_update、comment_create、issue_close）で行った。約 1.7 万字の Epic 本文は JSON string のエスケープ形に分割表示して原文を確認しながら body 引数で渡し、書き込み後に `gh issue view` の読み戻しと意図した本文との一致（完全一致）を検証した
- **ユーザー確認有無**: なし
- **REQ・Decision・Design影響**: なし（guard の仕様どおりの動作）
- **横展開観点**: 読み取り目的で `gh api` を選ばない（`gh issue view` / `gh pr view` の `--json` で足りる）。Custom Tool の body 引数に渡す長い本文は、read ツールが 2,000 字を超える行を切り捨てるため JSON string の分割表示で確認し、書き込み後の読み戻し突合を必須とする
- **再発条件**: `gh api` を読み取りに使うとき。2,000 字を超える行を含む本文を read ツールで読んで Custom Tool に渡そうとするとき
- **予防策候補**: なし
- **想定反映先**: なし
- **関連**: agentdev-issue-management（Issue・Comment 操作は Custom Tool 操作契約経由）、docs/knowledge/git-noninteractive-auth.md
- **タグ**: `#gh` `#guard` `#custom-tool` `#agentdev-gh`

---
