---
id: 2026-12-27-case-ready-4546-preexisting-failure-carveout-inside-pass-criteria-is-ambiguous
created_at: 2026-12-27T22:45:00+09:00
source: case-ready capture (Root Case #4546〔RU-0359〕の case-ready。STEP-6 の QG-2 独立検証)
status: unreviewed
---

# 品質検査の合格条件の内側にある「変更前の main でも失敗する項目は…由来を分けて記録する」が、fail 0 件の合格条件を緩和するのか不明

- **課題**: 必須品質統制を完了条件へ統合する際に使われる文言「合格条件: いずれも終了コード 0 で fail 0 件であること (変更前の main でも失敗する項目は同じ条件で実行して由来を分けて記録する)」は、先例 (Epic #4536 の完了条件 5 と子 Issue) から引き写されて横断的に使われている。変更前由来の失敗の例外が合格条件の内側に置かれるため、「終了コード 0 / fail 0 件」を緩和するのか、記録義務なのかが本文から確定しない。main に変更前からの失敗があれば、条件は到手不能か、黙って緩和されるかのいずれかに読める。
- **期待する処分**: `agentdev-workflow-templates` Design「完了条件検証項目の記述ガイドライン」または QG-4 reference で、変更前由来の失敗の扱い (同じ条件での再実行によって変更前からの失敗であることを記録すれば当該 Issue の不合格に数えない。由来を記録できない fail は不合格) を正規の文言として定める。
- **出典**: `src/common/skills/agentdev-workflow-templates/` (issue_desc_child.md の完了条件のコメント)、`src/common/skills/agentdev-quality-gates/references/qg-4-final-acceptance.md`
- **実証根拠**: 2026-12-27 の case-ready 実行。読取専用サブエージェントの独立検証が、全子共通の品質検査条件と Epic 完了条件 4 について warn (変更前由来の失敗の例外と Warning 0 の根拠) を検出。#4546 では例外を明示的に有界化した文言 (記録すれば数えない、記録できない fail は不合格) へ書き換え、Epic 完了条件 4 には Warning 0 の基線 (受入時点の実測 OK 24・NG 0・Warning 0・Error 0) を記載した。
