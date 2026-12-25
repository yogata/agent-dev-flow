---
id: 2026-12-25-case-open-4508-agreed-items-content-without-durable-projection
created_at: 2026-12-25T13:40:00+09:00
source: case-open capture (Root Case #4508〔RU-0355〕の case-open。Root Case 起票前の adversarial review の stream A と Orchestrator の追加所見)
status: unreviewed
---

# draft の agreed_items にのみある内容が Design・REQ の content に投影されず、Root Case 本文の要約では case-ready の draft 削除後に失われる

- **課題**: 要件定義ドラフト（`.agentdev/drafts/req-draft-verification-execution-form-stabilization.md`、commit 2bf08642a）の agreed_items にある、既存統制を変更する項目の仮説・維持条件・問題発生時の処置・再評価条件（AG-001、AG-002、AG-005、AG-006、AG-007）と、閾値 1 秒の根拠（AG-001）が、artifact_actions の content（Design・REQ の本文）には含まれていなかった。case-open の Root Case 本文候補はこれらを「Case の記録へ残す」という趣旨と項目名だけに要約していた。draft は case-ready の成功後に削除されるため、要約のままだと合意済みの内容が正規の記録に残らない。検証義務 TS-002 と TS-010 の合格条件は「記録されていること」を確認するだけで、記録内容の欠落は検証では検出されない。今回は adversarial review が検出し、Root Case 本文へ合意済み入力の原文で追記して起票した（Issue #4508）。
- **期待する処分**: 合意済み入力のうち正規成果物の content に投影されない内容（既存統制変更の仮説・維持条件・処置・再評価条件、規定値の根拠）を、どこに逐語で保持するかを決める。候補は (1) req-define の artifact_actions の content への投影を求める、(2) case-open の Root Case 本文生成で agreed_items の該当内容を逐語投影する手順を定める、(3) test strategy の合格条件で記録内容の存在を検証する。判断は req-define に委ねる。反映先候補は `agentdev-workflow-req-define`、`agentdev-workflow-case-open` の references（root-case-and-definition-package.md）、`agentdev-workflow-req-define/references/test-strategy-guides.md`。
- **出典**: Root Case #4508（RU-0355）の case-open。adversarial review の所見 F-A1（必須）、F-O1（Orchestrator の追加所見。利用者から「1 秒以上は実行側が案として定めた値なので、根拠と対象の選び方をレビューで照合」という指示があった）。
- **実証根拠**: ドラフト 36〜38 行（AG-001 の閾値の根拠と、限定が利用者の指示による旨）、47 行、52〜53 行（AG-002 の仮説・維持条件・処置・再評価条件）、74 行、81 行、87 行、89 行。artifact_actions の ACT-DESIGN-001（147〜162 行）は閾値「1 秒以上」を定めるが根拠を含まない。TS-002（448〜452 行）と TS-010（488〜492 行）の合格条件は「Case の記録に残っていること」を確認する。追記後の Root Case 本文（Issue #4508）は、設計PR の diff とは独立にこれらの内容を含む。ドラフトの削除時期は `.agentdev/README.md`（drafts は case-ready 成功後に削除）。
