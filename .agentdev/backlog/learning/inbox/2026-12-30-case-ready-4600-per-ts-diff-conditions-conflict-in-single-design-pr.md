---
id: 2026-12-30-case-ready-4600-per-ts-diff-conditions-conflict-in-single-design-pr
created_at: 2026-12-30T03:00:00+09:00
source: case-ready capture (Root Case #4600〔RU-0364〕の case-ready STEP-6 で、Epic の子 Issue 分割時の QG-2 独立検証〔読取専用サブエージェント〕の capture_handoff から受け取った学び候補。監督指示により登録のみで処理は backlog-auto に委ねる)
status: inbox
---

## 2026-12-30: Definition 編集を設計 PR 1 本に統合すると、ドラフトの test strategy に書かれた per-TS の差分条件が同一 PR 内の他 TS の編集と字義的に衝突する

- **問題事象**: 要件ドラフトの test strategy は検証義務（TS）単位で「docs/requirements は REQ-009.md の当該行のみに差分があること」「他の Decision に差分がないこと」形式の条件を持つ。一方、同じドラフトの artifact_actions は REQ-099.md と DEC-022.md も編集しており、Design 編集 90 件は設計 PR 1 本に統合される。このため TS 単位の差分条件は、PR 差分全体を対象に読むと同じ PR に含まれる他の TS 担当の編集（ACT-REQ-002、ACT-DECISION-005）と字義的に矛盾し、文面どおりでは到達不能になる。
- **発生局面**: case-ready STEP-6 の QG-2 独立検証（観点 3: 完了条件の到達可能性・前提矛盾）。ドラフトから子 Issue 本文への展開時には、作成者（親エージェント）の QG-2 判定前の読みでは検出されなかった。
- **検知方法**: 読取専用サブエージェントがドラフトの test_strategy（TS-009・TS-013・TS-014）と artifact_actions の対象ファイルを突合し、子 Issue #4608 の完了条件との両立性を検証した。
- **根本原因**: ドラフトの test strategy が「差分」の評価範囲（PR 差分全体か、当該 TS が検証する ACT 起因の差分か）と基準 commit を明示せず、TS 単位で条件を書いている。設計 PR を 1 本に統合する運用では、PR 差分全体には必ず他 TS 担当の編集が含まれる。
- **自律対応内容**: 子 Issue #4608 の TS-009・TS-013 の検証方法と合格条件を「ACT-REQ-001 起因の差分が REQ-009-002 の行のみ」「ACT-DECISION-001〜004 起因の差分が DEC-066.md の 4 箇所のみ」など ACT 単位の差分帰属へ明示し、差分の基準（設計 PR #4601 の差分、base 52a88aee9）と復元文の比較基準（97646e2e9 は決定2 と結果と影響のみ）を本文へ記載した。合意内容の意味は変えていない。軽微な判断として推奨案を採り、理由を Issue コメントの case-ready 記録へ残した。
- **ユーザー確認有無**: なし（評価範囲の明示であり、仕様・範囲の変更と受け入れ条件の緩和には当たらないと判断）。
- **REQ・Decision・Design影響**: なしと判断する。要件定義（req-define）の test strategy 記述様式と case-ready の子 Issue 展開時の読みの知見。
- **横展開観点**: 複数の TS が同一の設計 PR に含まれる Definition 编集を検証するすべての Case で成立する。子 Issue を TS 単位で分割するほど顕在化しやすい。
- **再発条件**: ドラフトの test strategy に「〜のみに差分がある」「他の〜に差分がない」形式の条件があり、同じドラフトの artifact_actions がその条件の対象外のファイルも編集している場合。
- **予防策候補**: (1) req-define の test strategy 記述様式へ、差分条件には起因（ACT 単位）と基準 commit の明記を要求する。(2) case-ready の子 Issue 展開時の QG-2 観点 9（評価範囲の明示）の確認項目へ「同一設計 PR 内の他 TS 担当の編集との両立」を加える。(3) 何もしない（独立検証で検出される。本観測の対応で支障はない）。
- **想定反映先**: `agentdev-workflow-req-define` の test strategy 策定の記述様式、`agentdev-quality-gates` references `qg-2-acceptance-criteria-coverage.md`（観点 9）、`agentdev-workflow-case-ready` references `readiness-and-cleanup.md`（STEP-6 の QG-2 独立検証委譲）。
- **関連**: Root Case #4600、子 Issue #4608、設計 PR #4601、TS-009・TS-013・TS-014。
- **タグ**: `#case-ready` `#qg-2` `#test-strategy` `#definition-pr`
