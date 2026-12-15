---
id: 2026-12-15-identifier-zero-hit-condition-must-exclude-definition-rows
created_at: 2026-12-15T23:17:00+09:00
source: orchestrator の case-close 実行（Root Case #4461。PR #4463、merge commit 785cd961c。PR 本文「Findings/ Capture候補 / learning」の stage 2〜4 の発見）
status: unreviewed
---

# 識別子列挙型の合格条件（全文検索 0 件）は、除去を定義する REQ 本文の定義箇所に必ずヒットする

- **問題事象**: 除去対象の識別子を列挙して「対象範囲で全文検索 0 件」を合格条件とすると、除去を定義する REQ 本文（識別子の定義箇所）に必ずヒットする。REQ-129 では docs/requirements/REQ-129.md の 12・20・21 行が該当した
- **発生局面**: req-define（要件展開）から case-close（QG-4）まで。Root Case #4461
- **検知方法**: stage 2〜4 の識別子全文検索（10 種・大文字小文字を区別しない）が定義箇所で 3 件ヒット
- **根本原因**: 合格条件側に「定義箇所を除外する」記述がなく、対象範囲に docs/requirements/ が含まれていた
- **自律対応内容**: 親オーケストレーターの作業仮定として定義箇所の 3 件を対象外とし、利用者が承認した。要件本文は変更していない
- **ユーザー確認有無**: あり（作業仮定の承認）
- **Decision/REQ/spec影響**: なし（要件本文は不変）
- **横展開観点**: 識別子列挙型の合格条件では、定義箇所（当該 REQ ファイルや要件行そのもの）を除外する記述を合格条件側に明示的に書く
- **再発条件**: 除去系の要件で識別子 0 件を合格条件とし、定義箇所を除外していない場合
- **予防策候補**: req-define の除去系要件の展開時に、合格条件へ定義箇所の除外を明記する
- **想定反映先**: req-define workflow の要件展開の公開知識、REQ の記載規約
- **関連**: `2026-12-15-definition-pr-removal-identifiers-in-distribution-conflict-zero-hit.md`、Root Case #4461（PR #4463）
- **タグ**: `#req-define` `#合格条件` `#識別子検索`
