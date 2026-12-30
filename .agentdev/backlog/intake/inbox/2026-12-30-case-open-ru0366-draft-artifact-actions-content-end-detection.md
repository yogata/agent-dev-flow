---
id: 2026-12-30-case-open-ru0366-draft-artifact-actions-content-end-detection
created_at: 2026-12-30T23:20:00+09:00
source: case-open capture (Root Case #4629〔RU-0366〕の case-open STEP-4 機械工程で実観測した deviation。本 Case 内で修復済みであり、機構の恒久修正の処理は backlog-auto に委ねる)
status: unreviewed
---

# req-define 下書きの artifact_actions content の終端検出不足で最終アクションに draft 後続セクションが混入した（src/ 配外）

- **課題**: `.agentdev/drafts/req-draft-definition-contract-alignment-and-designs-link-check.md`（RU-0366）の `artifact_actions` 最終アクション ACT-DESIGN-029 の `content`（YAML ブロックスカラー）を機械解析で抽出した際、content の終端が 6 空白インデント行の継続として判定されるため、artifact_actions の後続セクション（`conflict_resolutions`〜`test_strategy`、0 インデント行を含む約 259 行）が newText に混入した。prepare_definition_pr.ts の DefinitionEdit 適用により `docs/designs/skills/agentdev-traceability.md` へ 13072 バイト（260 行）の誤挙入が発生し、コミット 5692d8ca7 として記録された。
- **実証根拠**: `git diff --numstat ee7ce61a0 5692d8ca7 -- docs/designs/skills/agentdev-traceability.md` が 260 insertions / 0 deletions（正しい適用は +1 行）。誤挙入内容は draft の `conflict_resolutions:` 以降の全文を含む。修復コミット 4c1c9963（amend、`Removed bytes: 13072`、適用後 150 行 = main 149 行 + 追記 1 行）。
- **検知方法**: script 実行後の verbatim 包含突合（合意済み content 行照合）と merge-base 起点の `git diff --stat` の挿入行数の実測（77 insertions になるはずが最初は 336 insertions）。
- **根本原因**: draft YAML 解析で content ブロックの終端を「次の `- id:` 行まで」ではなくインデントレベル（6 空白）で判定する実装が必要だが、今回の呼出側解析は 0 インデント行（`conflict_resolutions:`）を content として取り込んだ。req-define 側の draft 組立機構に「content の終端はインデントレベルで判定する」規約の明文化または組立器の検証追加が存在しない。
- **自律対応内容**: worktree の agentdev-traceability.md から誤挙入区間を除去して正しい 1 行追記に戻し、edits/input JSON を修正、`git commit --amend --no-edit` で 4c1c9963 へ書き直し（push 前のため安全）、修正後 HEAD に対して check_integrity（OK 24 / NG 0）と traceability check（pass 12 / fail 0）を再実行して証拠を再取得。
- **ユーザー確認有無**: なし（case-auto 内部 lifecycle の case-open として実行。監督の事前承認済み範囲内の修復）
- **REQ・Decision・Design影響**: なし（本 Case の合意範囲内の適用品質確保であり、REQ/Decision/Design の内容は変わらない。main に merge された成果物には欠陥を含まない）
- **横展開観点**: draft の `artifact_actions`（および `operation_units` 等の YAML ブロックスカラー）を機械解析する実装（case-open / case-ready / case-revise の Definition 編集組立）はすべて content 終端をインデントレベルで判定すべき。最終アクションが対象セクションの末尾にある場合に再発する。
- **再発条件**: draft の最終 artifact_action の content を「次のセクション見出し行まで全行連結」で解析し、0 インデント行を除外しない場合。特に 6 空白インデント以外の行（空行、0 インデントの後続セクション）が content に混入する。
- **予防策候補**: req-define の draft 組立（または case-open 側の DefinitionEdit 組立）に「content は 6 空白インデント行のみで構成し、インデントが下がった行で終端」の決定的検証を追加する。prepare_definition_pr.ts の入力検証に「newText に draft の後続セクション見出し行（例: `conflict_resolutions:`）を含まない」の形式検査を追加する代替もある。
- **想定反映先**: req-define Design（draft 組立契約）または agentdev-workflow-case-open の scripts（DefinitionEdit 組立の検証）。
- **関連**: docs/requirements/REQ-010.md（REQ-010-073 系）、.agentdev/tmp/case-open-ru0366/prepare-report.json、prepare_definition_pr.ts、Root Case #4629、設計PR #4631。
- **タグ**: `#req-define` `#draft-assembly` `#case-open`
