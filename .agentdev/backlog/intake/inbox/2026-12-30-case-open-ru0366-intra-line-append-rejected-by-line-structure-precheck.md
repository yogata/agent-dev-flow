---
id: 2026-12-30-case-open-ru0366-intra-line-append-rejected-by-line-structure-precheck
created_at: 2026-12-30T23:20:00+09:00
source: case-open capture (Root Case #4629〔RU-0366〕の case-open STEP-4 機械工程で実観測した deviation。本 Case 内で等価形状により回避済みであり、契約整合の恒久対応の処理は backlog-auto に委ねる)
status: unreviewed
---

# draft 合意の newText が行末連結の行内文追記の場合、prepare_definition_pr.ts の行構造事前確認が fail-closed 拒否し入力契約で直接表現できない（src/ 配外）

- **課題**: RU-0366 の ACT-DESIGN-012・ACT-DESIGN-013（docs/designs/commands/req-define/references/current-behavior-details.md）は draft 合意の newText が oldText 行末へ文を連結する行内文追記（段落 1 行の末尾へ「。追記では、…」「照合の比較対象は…」を加える）である。prepare_definition_pr.ts の `validateEditLineStructure` は行追加系（newText が oldText を接頭辞として保持）の編集で追加内容が改行で始まらない（oldText の末尾行に連結された）組立形状を fail-closed に拒否するため、行内文追記は DefinitionEdit 入力契約で直接表現できない。行構造事前確認の `--validate-input` で exit 1（`definition edit fails the line structure pre-check ... current-behavior-details.md`）を確認。
- **実証根拠**: validate-input の stderr（.agentdev/tmp/case-open-ru0366/prepare-stderr.txt）。回避後は `bun .agents/.../prepare_definition_pr.ts --input ... --validate-input` が exit 0。等価形状適用後のファイルには draft 合意の newText 行（連結後 1 行）が逐語的に含まれる（verbatim 突合 33/33 pass）。
- **検知方法**: prepare_definition_pr.ts の検証専用経路（--validate-input）の事前実行（高価な検査の前の fail-closed 早期検出）。
- **根本原因**: draft の artifact_actions の newText 表現では行内文追記（同一行への文の連結）と行追加（新しい行の追加）を区別する記述がなく、script の行構造事前確認は「行追加系の組立ミス（行区切り欠落）」のみを区別対象とする。行内文追記は意味的には正しいが機械的な接頭辞保持＋非改行連結の形状として検出され、入力契約では表現不能。
- **自律対応内容**: 等価形状で回避: oldText に連結点の改行と次行の先頭部分（ACT-DESIGN-012 は `\n- 検査順序は`、ACT-DESIGN-013 は `\n\n## 調査委譲の全文機械抽出・安全な書込み・独立作業の並列化`）を含め、newText で「行末連結後の 1 行 + 同じ次行先頭部分」へ置換する置換形状にする。newText が oldText を接頭辞として保持しなくなるため行構造事前確認を通過し、適用後のファイルは draft 合意の newText と byte 等価になる。一意性は oldText の延長で維持（hits=1 を実測）。
- **ユーザー確認有無**: なし（draft 意図の byte 等価な適用であり、合意内容の変更はない）
- **REQ・Decision・Design影響**: なし（適用結果の本文は draft 合意どおり）
- **横展開観点**: draft の newText が行末連結形のときは、oldText に連結点直後の改行＋次行先頭（一意性を保つ数文字以上）を含める等価形状を使う。req-define の壁打ち対話で「既存段落の文末へ文を追記」系の合意を artifact_actions に投影する際は、本回避パターンの記録が DefinitionEdit 組立に必要。
- **再発条件**: draft 合意の newText が oldText 行末への文の連結であり、連結点直後に次行が存在する場合（次行が無いファイル末尾では oldText に末尾改行を含める等の別形状が必要）。prepare_definition_pr.ts は DefinitionEdit 契約を拡張しない（create 操作を追加しないと同様、行内文追記の専用操作も追加しない契約）ため再発する。
- **予防策候補**: req-define Design（artifact_actions の content 表現）に行内文追記の表現規約（連結点を含む oldText/newText の書き方）を明文化する。または case-open 側の DefinitionEdit 組立手順に「行内文追記は連結点の改行＋次行先頭を oldText/newText の双方に含める等価形状へ正規化する」手順を追加する。
- **想定反映先**: req-define Design（draft-data artifact_actions の表現規約）または agentdev-workflow-case-open references（definition-pr-and-idempotency.md の DefinitionEdit 組立手順）。
- **関連**: src/common/skills/agentdev-workflow-case-open/scripts/src/prepare_definition_pr.ts（validateEditLineStructure）、.agentdev/tmp/case-open-ru0366/edits-parsed.json、Root Case #4629、設計PR #4631。
- **タグ**: `#case-open` `#definition-edit` `#fail-closed`
