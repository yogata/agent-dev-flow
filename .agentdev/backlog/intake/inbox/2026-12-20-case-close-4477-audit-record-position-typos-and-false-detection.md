---
id: 2026-12-20-case-close-4477-audit-record-position-typos-and-false-detection
created_at: 2026-12-20T07:15:35+09:00
source: case-close capture (Root Case #4474 Wave-2 #4477 の case-close、case-close の QG-4 判定と最終検証で検出)
status: unreviewed
---

# 監査記録の索引コメントの fix 表の位置表記 2 件と ru0352 処分 1 件の誤検出の可能性（監査記録の是正候補）

- **課題**: 監査記録の索引コメント 7873529254 の §6 fix 表の位置列 2 件が誤っている。U10-V4-01 の位置列 `src/common/skills/agentdev-workflow-templates/scripts/README.md:40` は実在しない path（実体は agentdev-adopted-conventions/scripts/README.md:40 のほか 5 file。同業の要約列は正しい）。U12-V3-2 の位置列 `call-form.md:36` は実ファイル名 `call-form-and-search-discipline.md` の略称（同業の要約列は正しい）。また ru0352 処分の U02-V9-02（.agentdev 表記の先頭ドット欠け）は、PR HEAD で非ドット形（`agentdev/drafts/` 等）が 0 行・正規表記 `.agentdev/` が 4 行で、監督が誤って検出した可能性がある（停止記録コメント 7874083973）。是正の実体（PR 差分）と完了判定への影響はない。
- **期待する処分**: 監査記録（Issue #4477 の SSoT コメント）の位置表記の是正と、U02-V9-02 の処分（ru0352）の再確認を RU-0352 で実施する。
- **出典**: case-close の独立検証（Issue #4477 の検証証拠の記録コメント）。
- **実証根拠**: baseline: 2026-12-20、PR HEAD 5d4d29e92 で `git grep -n -E '(^|[^.[:alnum:]_/-])agentdev/(drafts|tmp|backlog|extensions)/' -- src/common/skills/agentdev-req-file-manager/` が 0 行、`.agentdev/` を含む行が 4 行。索引コメントの位置列と PR 差分（`git diff --name-only f4d4e0d30..5d4d29e92`）の突合。
