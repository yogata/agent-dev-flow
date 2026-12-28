---
id: 2026-12-29-case-close-4566-contract-deferred-implementation-obligation-not-counted-as-blocking-unmet
created_at: 2026-12-29T02:36:00+09:00
source: case-close capture (Epic #4566〔RU-0361〕の最終 case-close。移管行 REQ-010-091 の implementation 対応 0 件を受入評価で必須未達に数えるかの判定から)
status: inbox
---

## 2026-12-29: 正規契約が「後払いされる対応作成義務」として事前に切り離した実装義務は、完了条件に「未達として記録されていること」を置くことで Epic を close でき、受入評価では必須未達に数えず義務は intake へ登録する

- **問題事象**: policy.yaml は implementation 軸の既定を required とし、新規行の欠落は解消義務として optional 化しない。検証対応の 3 完全性ゲートは対象要件行の implementation 欠落を完了阻止とするため、字義どおりに適用すると AG-013 の目安「REQ-010-091 が未達のままの 36 側」を完了条件に持つ Epic が永遠に close できない。
- **発生局面**: case-close（Epic 最終終了。移管・新設した要件行の implementation 宣言を合意済み Definition に含めない Case）。
- **検知方法**: policy.yaml の記録規約（新規行の欠落は解消義務として optional 化しない）と、Issue 本文の「後払いされる対応作成義務」「本 Case では解消しない事項」、完了条件 8 の合格条件（未達として他の不合格と区別して記録されていること）を突合した。
- **根本原因**: 3 完全性ゲートの「対象要件行」の範囲は正規契約が決めるが、契約が対象外と明示した軸の欠落の扱いが QG-4 reference に明文でない。
- **自律対応内容**: QG-4 観点 11（正規契約で対象外とされた事項を独自に必須化しない）と観点 12（あらかじめ定められた項目固有処置による切り離し）を根拠に、完了条件 8 を pass とし、REQ-010-091 の implementation は未達のまま intake へ登録した。基線 e73edfc3f から存在した欠落（REQ-117-006→REQ-010-091、REQ-103-020、REQ-010-064、REQ-051-003/004）を本変更起因の新規欠落として扱わず、全現行要件行の corpus 計数は診断用として扱った。子 #4568・#4570 の close と同一の取り扱い。
- **ユーザー確認有無**: あり（監督指示: 合格としては扱わず、義務が残る場合は intake へ登録し backlog-auto に判断を任せる。必須未達に数えるかは policy.yaml と品質ゲートの規則に従って判定）。
- **REQ・Decision・Design影響**: なし（QG-4 reference「完了阻止条件」節に「正規契約で後払いと明示された軸の欠落は必須未達に数えない」ことを明記するかは backlog 判断）。
- **横展開観点**: REQ 行の移管や新設で implementation 宣言を Definition に含めない Case では、完了条件に「未達として記録されていること」を置き、受入評価では必須未達に数えない。残る義務は intake 登記で追跡する。Epic の traceability gate は case-ready 基線（設計PR 取り込み後）の既知欠落集合を known-missing baseline に使い、完了条件の基線と同じ集合で新規出現 0 件を機械証明すると一貫する。
- **再発条件**: REQ 行の移管や新設で implementation 宣言を合意済み Definition に含めない Case の case-close。
- **予防策候補**: QG-4 reference「完了阻止条件」節への明記。case-ready の QG-2 で「後払い義務の完了条件への投影（未達の記録を求める条件の存在）」を検査項目にする。
- **想定反映先**: `agentdev-quality-gates` references `qg-4-final-acceptance.md`（完了阻止条件）
- **関連**: Epic #4566、Issue #4566 の完了記録コメント 8158658926、learning `2026-12-28-case-close-4536-epic-final-close-mechanical-rerun-heavy-gate-minimization`、learning `2026-12-28-case-close-4558-skills-structure-test-count-depends-on-projection-vs-source-skill-dir`
- **タグ**: `#case-close` `#QG-4` `#トレーサビリティ` `#後払い義務`
