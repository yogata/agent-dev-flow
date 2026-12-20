---
id: 2026-12-21-case-run-4482-compressed-identifier-notation-escapes-bulk-replace
created_at: 2026-12-21T08:19:00+09:00
source: case-close capture (Root Case #4480 Wave-1 #4482 の case-run、PR #4488 本文の Findings / Capture候補)
status: unreviewed
---

## 2026-12-21: 識別子の一括置換では圧縮表記（IR-072/073/074）が全体一致の置換から取りこぼされる

- **問題事象**: 廃止済み識別子の改番（IR-072〜074 から IR-076〜078）で全体一致を条件とした機械置換をかけたところ、「IR-072/073/074」のような一括（圧縮）表記の部分が置換対象にならず、`rules/ir-058.ts` L4 のコメントが「IR-076/073/074」の混在状態になった
- **発生局面**: Issue #4482 のやり直し（修正 PR #4488）での識別子置換
- **検知方法**: 置換後の grep 突合（PR #4488 本文の Findings による）
- **根本原因**: 圧縮表記・範囲表記では 2 番目以降の識別子が前置文字列（IR-）を持たないため、前置付きの全体一致パターンに一致しない
- **自律対応内容**: 混在箇所を手動で修正した（main `da0645172` の `src/common/skills/repo-agentdev-integrity/rules/ir-058.ts` L4 は「IR-076/077/078」で確認）
- **ユーザー確認有無**: なし
- **REQ・Decision・Design影響**: なし
- **横展開観点**: 識別子の改番・一括置換を行うときは、置換計画の段階で圧縮表記（A/073/074）と範囲表記（〜・-）専用の grep パターンを含め、置換後に旧識別子の前置なしの番号だけが残っていないかを確認する
- **再発条件**: 複数識別子をまとめて書く慣習がある ID 体系（IR、REQ、DEC など）で一括置換を行うとき
- **予防策候補**: なし（運用上の確認項目）
- **想定反映先**: なし
- **関連**: learning: 2026-12-21-case-close-4482-ir-number-allocated-without-history、intake: 2026-12-21-case-close-4482-ir-identifier-numbering-not-mechanized（いずれも .agentdev/backlog/ 配下）
- **タグ**: `#identifier` `#bulk-replace` `#renumbering`

---
