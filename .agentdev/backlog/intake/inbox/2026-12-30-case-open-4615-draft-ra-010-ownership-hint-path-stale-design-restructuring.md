---
id: 2026-12-30-case-open-4615-draft-ra-010-ownership-hint-path-stale-design-restructuring
created_at: 2026-12-30T13:10:00+09:00
source: case-open capture (Root Case #4615〔RU-0365〕の case-open STEP-1c で、要件ドラフトの RA-010 の ownership_hints と RD-030 の evidence path が指す design-restructuring.md の所在が main に存在しなかったことの観測。監督指示により登録のみで処理は backlog-auto に委ねる)
status: unreviewed
---

# 要件ドラフトの RA-010 の ownership_hints と RD-030 が design-restructuring.md を agentdev-authoring/references/ 配下に記すが、実在するのは agentdev-design-file-manager/references/ 配下のみ

- **課題**: req-define が生成する要件ドラフトの RA-010（ownership_hints）と RD-030（evidence path）は `src/common/skills/agentdev-authoring/references/design-restructuring.md` を編集対象として記す。main c40af7254 に当該パスは存在しない（agentdev-authoring/references/ は 8 ファイルで design-restructuring.md を含まない）。同名ファイルは `src/common/skills/agentdev-design-file-manager/references/design-restructuring.md`（「構造再編（分割・統合・項目移動）」）にのみ実在する。AG-010 はファイル名のみを記すため対象は一意に解決されるが、RA のパスをそのまま実装 PR の適用先に使うとファイル不在で失敗する。
- **実証根拠**: `src/**/design-restructuring.md` の glob が 1 件（agentdev-design-file-manager 配下）のみを返したこと。`src/common/skills/agentdev-authoring/references/*.md` の glob が 8 ファイル（common-policy-identifiers・runtime-path-rules・review-checklist・placement-and-granularity・design-principles・review-protocol・delegation-standards・command-authoring-standards）を返し design-restructuring.md を含まないこと。case-open の並行調査（explore）と oracle の忠実性照合が独立に同一の結果を確認した。
- **影響**: Definition（ACT-DESIGN-001〜008）への影響はない。影響は実現面 RA-010 の適用先と、Root Case 本文の「主な変更対象」にドラフトのパスを転記した場合の誤記伝播である。本 Case では Root Case 本文へ実在するパスと備考を記録し、AG-010 の 5 点の内容は変えていない。
- **期待する処置**: backlog-review で、(1) req-define のドラフト生成時に ownership_hints・evidence path の実在確認を保存前検証へ加える、(2) 何もしない（下流は所有ファイルの内容と AG を正とし、RA のパスは補助情報であるという運用を case-open の手順へ既に明記済み）、のいずれかを判断する。個別の修正は行っていない。
- **出典**: Root Case #4615 の case-open STEP-1c・STEP-2b。設計 PR #4616。既存の同型の学び・観測（再発）: learning `2026-12-28-case-ready-4566-draft-implementation-path-verify-with-git-ls-files`、intake `2026-12-28-case-ready-4566-req-define-draft-path-drift-ra-ts-scripts-rules-vs-rules`。
