---
id: 2026-12-23-assembly-evidence-hash-driven-replay-conventions
created_at: 2026-12-23T23:57:34+09:00
source: case-open capture (Root Case #4490。RU-0353 定義ドラフトの DefinitionEdits 機械導出と assembly_evidence 再構築実行)
status: inbox
---

## 2026-12-23: assembly_evidence と req-define アセンブラの hash-driven 再構築規約

- **問題事象**: case-open（Root Case #4490）で、RU-0353 の req-define ドラフト（`.agentdev/drafts/req-draft-agentdev-gh-body-file-sha256-and-catalog-expansion.md`、main 保存コミット 62c2d72c7）の draft-data の `artifact_actions`（11 action）から case-open 用の DefinitionEdits（oldText/newText）を機械的に導出し、`assembly_evidence`（22 レコード）のハッシュで検証した際、アセンブラの挙動規約を知らないと正当な証拠を stale と誤判定して再構築が詰まる事象が起きた。baseline: リポジトリ HEAD a3eb9583a31773ee6493ef1184cb3d2eaeb786f0（main、origin/main と一致）、計測日 2026-12-23、bun 1.3.6、計測範囲は上記ドラフトの draft-data YAML block（`artifact_actions`・`assembly_evidence`）に対する helper スクリプト実行（レコード順の部分操作適用と境界ハッシュ照合）。結果は 11 artifact_actions のうち 5 action で境界ハッシュ一致、6 action で再構築一致、定義 worktree 適用後の 7 ファイルが期待 sha256 と全件一致、11 action の verbatim 包含検査合格（適用コミット 38e033ac441f3d5f4ca2f31fc93251bb6ea72a35、ブランチ definition/issue-4490、PR #4491）
- **発生局面**: 実装（case-open 内部 lifecycle の Definition 編集組み立てと検証）
- **検知方法**: helper スクリプトの再構築実行中の境界ハッシュ不一致（`target_content_sha256` の照合失敗）を検知し、アセンブラソース（`assemble-draft-section.ts`）の読解で突合して原因を確定
- **根本原因**: `assembly_evidence` は「生の組立入力・出力を含まない」設計で、old_text/new_text は sha256 のみを保持する。そのため導出と再構築はハッシュ駆動（各レコードの部分操作を記録順に適用し、レコード境界で全文ハッシュ `target_content_sha256` を照合、action 境界で期待 sha256 を照合）でなければならない。さらに append の `new_text_sha256` は渡された content 原文そのもののハッシュであり、実際に挿入されるテキストのハッシュではない（アセンブラは content から末尾の EOL を 1 つ除去して挿入し、セクション末尾が改行で終わらない場合は区切り空行を追加するため、挿入テキストのバイト列とハッシュ対象が一致しない）。この契約を知らないと stale 証拠と誤判定する。測定事実: RU-0353 では、evidence レコード10（ACT-DESIGN-002 の append レコード）の `new_text_sha256` が、draft-data block から読み込んだ content の末尾の改行を除去した値の sha256 と一致し、末尾の改行を含む content の sha256 とは一致しない（ドラフトの YAML block scalar は末尾に改行を持つ）。再構築への帰結: `sha256(input.content)` は呼出側が content を末尾の改行を含めて渡したか否かに依存するため、証拠との突合ではハッシュ計算の前に末尾の改行を除去するか、両形式を受容すること。末尾の改行のみに起因する不一致を stale 証拠として扱わない。呼出側が末尾の改行を含めずに content を渡した理由は検証されていないため、本エントリでは記述しない
- **自律対応内容**: アセンブラソースを読んで再構築に必要な挙動規約を確定し、helper を規約準拠へ修正して 11 action 全ての再構築と検証を完了した。(1) replace は `replaceAll(old_text, () => new_text)` の関数レプレサーで実装され、new_text 中の `$` パターンが置換パターンとして解釈されるのを避けており、適用後に old_text が残存しないことを検査する。(2) セクション全置換では new_text の末尾改行を old_text と同一に維持する。末尾の改行を落とすと次の境界ハッシュが不一致になり、改行を復元すると期待値（ACT-DESIGN-002 append の境界 `target_content_sha256: 034ccc1c09de14f9...`）と一致した。(3) frontmatter の `updated:` 行は引用符の有無がファイルごとに異なり（`docs/designs/commands/case-ready.md` は `updated: "2026-12-15"`、`docs/designs/skills/agentdev-issue-management.md` は `updated: 2026-11-18`）、ヘッダ編集の oldText はファイルごとに生成する。(4) `docs/requirements/REQ-011.md` は EOF に改行がない（git diff で `\ No newline at end of file` を確認）ため、ハッシュ照合と追記に改行を追加しない
- **ユーザー確認有無**: なし
- **REQ・Decision・Design影響**: 本 capture では判断しない。DefinitionEdits の機械抽出と適用後 verbatim 突合の手順化の判断候補は RU-0359（`.agentdev/backlog/req-units/RU-0359.md`）に含まれる（ドラフト RD-007 で out_of_scope として rejected され RU-0359 へ引き継ぎ済み）。恒久契約への影響の判断は反映ルート（backlog-review → req-define → case-auto）で行う
- **横展開観点**: ハッシュのみの証拠設計を持つ決定論的手順（draft-data、evidence-match 等）を再利用・検証する場合は、証拠スキーマのハッシュ対象の定義（原文そのものか加工後か）をソースで確認してから突合する。複数ファイルに同種の行（oldText）を生成する場合は、frontmatter の引用符差のようなファイル差を前提に per-file 生成とする。EOF 改行なしファイルへは末尾正規化を適用しない
- **再発条件**: draft-data の `assembly_evidence` から DefinitionEdits を機械導出する際、(a) append の `new_text_sha256` を「実際に挿入されるテキストのハッシュ」と仮定する、(b) セクション全置換の new_text の末尾改行を old_text から変更する、(c) 複数ファイルに共通の oldText を使い回す、(d) EOF 改行なしファイルに末尾改行を追加する、のいずれかのとき
- **予防策候補**: ハッシュ駆動再構築の手順（レコード順適用＋レコード境界の全文ハッシュ照合＋action 境界での期待 sha256 照合）を case-open の機械工程（RU-0359 の機械抽出・verbatim 突合の手順化）の入力規約として組み込む検討。append の `new_text_sha256` が content 原文のハッシュであることを evidence スキーマの記述とアセンブラのテストに明文化する検討
- **想定反映先**: RU-0359 の要件定義の入力として（case 系 workflow の機械工程スクリプト `prepare_definition_pr.ts` と `agentdev-workflow-case-open` の references が想定範囲）。実現先の選定は learning-promote / req-define の判断に委ねる
- **関連**: `src/common/skills/agentdev-workflow-req-define/scripts/src/assemble-draft-section.ts`、`.agentdev/drafts/req-draft-agentdev-gh-body-file-sha256-and-catalog-expansion.md`（RU-0353、保存コミット 62c2d72c7）、`.agentdev/backlog/req-units/RU-0359.md`、コミット 38e033ac441f3d5f4ca2f31fc93251bb6ea72a35（ブランチ definition/issue-4490、PR #4491）、Issue #4490
- **タグ**: `#assembly_evidence` `#sha256` `#case-open` `#DefinitionEdits`

---
