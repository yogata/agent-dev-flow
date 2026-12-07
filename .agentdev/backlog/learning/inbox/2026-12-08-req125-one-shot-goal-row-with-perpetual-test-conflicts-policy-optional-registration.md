---
id: 2026-12-08-req125-one-shot-goal-row-with-perpetual-test-conflicts-policy-optional-registration
created_at: 2026-12-08T05:20:00+09:00
source: case-close capture (PR #4397 の Findings/learning。Epic #4389 Wave 1)
status: unreviewed
---

# REQ の一回限り到達目標行へ恒続テスト対応を REQ 付けすると policy.yaml の verification optional 登録と不変条件が競合する

- **問題事象**: PR #4397 (#4391) の case-run で、REQ-125-024（一回限りの到達目標行）へ新設恒続テスト (tests/merge-retry.test.ts) の verification 対応を sidecar に REQ 付けしたところ、policy 不変条件テスト (traceability_policy_content.test.ts・pre-push hook 由来) が「対応宣言が実在する行は optional に登録しない」で 1 fail した。sidecar から REQ-125-024 対応を除去し REQ-125-023（恒続対象行）のみへの対応付けで解消した
- **発生局面**: 実装（case-run。sidecar への verification 対応登録時）
- **検知方法**: pre-push hook の policy 不変条件テストによる機械検出（case-close での独立検証でも PR 本文検証差分から確認）
- **根本原因**: policy.yaml は REQ-125-024 を「一回限りの到達目標行で恒続的な検証手段を持たない（測定は実行 Issue の受入時と case-close の受理で行う一回限りの実行に依存する）」として optional 登録しており、到達目標行への恒続テスト REQ 付けはこの現行判断と直接矛盾する。恒続テスト自体は有意味だが、REQ 付けすべき対象行は恒続性を持つ行（本件では REQ-125-023 の決定的待機の規定）である
- **自律対応内容**: sidecar の REQ-125-024 verification 対応を除去し REQ-125-023 への対応付けのみに絞って再確認し pre-push を通過させた。PR 本文の learning 候補として記録し、case-close の Capture 回収で inbox へ蓄積
- **ユーザー確認有無**: なし
- **Decision/REQ/spec影響**: なし（REQ・policy.yaml は変更していない。関連 REQ-125-023・REQ-125-024 の区分判断の学びとして記録）
- **横展開観点**: 到達目標型の REQ 行（REQ-125-024 型・REQ-125-015 型等の「一回限りの実行に依存する」区分）へテストを書いたときは、テストの REQ 付け先がそのテストが恒続的に検査する規定の行かを policy.yaml の optional 列挙と突き合わせて判断する
- **再発条件**: 一回限りの到達目標行を REQ-ID で pin した恒続テストを新設し、その verification 対応を sidecar に登録した場合
- **予防策候補**: REQ 新設時（req-define）に policy.yaml への optional 登録区分と「恒続テストを付けうる行か」の区別を要件行の書き方で明確化する。または policy 不変条件テストの fail メッセージへ「恒続対象行への REQ 付け変更」の解消指針を追記する
- **想定反映先**: learning-promote workflow（既存対策照合と昇華判断）、req-define（REQ 行設計ガイドがある場合）、traceability check 関係の Design
- **関連**: #4391、PR #4397、#4392（blocked。REQ-125-003・012・023 の policy.yaml 登録判断待ち）、src/common/skills/repo-agentdev-integrity/scripts/tests/traceability_policy_content.test.ts
- **タグ**: `#traceability` `#policy-yaml` `#req-attachment` `#pre-push-hook`
