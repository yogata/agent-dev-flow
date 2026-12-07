---
id: 2026-12-07-pr-issue-body-update-via-adapter-utf8-json-byte-compare
created_at: 2026-12-07T21:50:00+09:00
source: case-close capture (PR #4386 の Findings/learning。Root Case #4383)
status: unreviewed
---

# GitHub の PR / Issue 本文の更新は agentdev_gh 共通 adapter へ UTF-8 JSON ファイルで渡し、読戻しとの byte 比較で確定する

- **問題事象**: GitHub の PR / Issue 本文を更新する際、tool 引数への本文の転記は誤りの元である
- **発生局面**: 実装（case-run の PR 本文更新。委譲単位 DEL-4383-08 (PR-BODY)）
- **検知方法**: PR 本文の記載範囲では未記録
- **根本原因**: PR 本文の記載範囲では未記録
- **自律対応内容**: 本文は agentdev_gh の共通 adapter (`src/codex/github/agentdev-gh-adapter.ts --input <request.json>`) へ UTF-8 JSON ファイルで渡して更新し、読戻しとの byte 比較で確定した
- **ユーザー確認有無**: なし
- **Decision/REQ/spec影響**: なし
- **横展開観点**: PR / Issue 本文の更新は、tool 引数への転記を避け adapter 経由の UTF-8 JSON ファイル渡しで行う
- **再発条件**: PR / Issue 本文を tool 引数へ直接転記して更新する場合
- **予防策候補**: 本文は UTF-8 JSON ファイルで adapter に渡し、読戻しとの byte 比較で確定する
- **想定反映先**: PR 本文の記載範囲では未記録
- **関連**: PR #4386、Issue #4383、`src/codex/github/agentdev-gh-adapter.ts`、DEL-4383-08 (PR-BODY)
- **タグ**: `#github` `#utf8-json` `#byte-compare`
