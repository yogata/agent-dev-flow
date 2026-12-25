---
id: 2026-12-26-case-ready-4518-ru-0357-handover-pre-push-worktree-measurement-and-docs
created_at: 2026-12-26T06:36:00+09:00
source: case-ready capture (Root Case #4518〔RU-0356〕の case-ready。QG-2 判定と実行構成の確定で、対象外とした事項を RU-0357 へ引き継いだ際の観測)
status: unreviewed
---

# RU-0357 へ引き継ぐ事項 (pre-push の worktree 環境の実測と文書の是正) が Epic の本文にしか記録されていない

- **課題**: Root Case #4518 では、監督の判断 (2026-12-26、Q3) により pre-push の hook と正規 push 手順を変えず、検証ゲート Design に worktree 環境の前提を明記することにした。実測と是正は RU-0357 が担う。引継ぎ事項は、(1) pre-push の worktree 環境での実測 (RU-0357 の冒頭で実施)、(2) QG-4 reference の worktree 環境での checker 実行の fallback の記載 (.opencode/skills/* のジャンクションを前提とする) の現行配置への編集協調、(3) worktree の手順の文書 2 箇所の是正 (worktree-bun-test-environment.md の「commands と skills の junction のみが伝播し」という記述、worktree-operations.md の checkSourceProjectionConsistency への参照)、の 3 件である (IR-016 と IR-068 の実装と文書、pre-push hook の文言は元から RU-0357 が所有する)。これらは Epic #4518 本文の「対象外」と「実行時の申し送り」に記載されているが、RU-0357 の本文への反映は本 case-ready の範囲外であり実施していない。
- **期待する処分**: 上記 3 件を RU-0357 の作業範囲へ反映するかどうかを backlog-review で判断する。Epic の完了報告にも同じ内容を記載する。
- **出典**: Epic #4518 本文の「対象外」(3) と「実行時の申し送り」、子 #4523 の完了条件 3、`docs/designs/integrity/local-verification-gates.md` の「pre-push（scripts/git-hooks/pre-push）」節、`.agentdev/backlog/req-units/RU-0357.md`。
- **実証根拠**: Root Case #4518 の case-ready (2026-12-26)。子 #4523 は Design の記載のみを変更し、hook (scripts/git-hooks/pre-push) と worktree の手順の文書と QG-4 reference の fallback の記載が、基準 commit d1ca99b11 からの差分で変更されていないことを完了条件 3 で確認する。
