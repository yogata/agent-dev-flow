---
id: 2027-01-01-case-close-4659-child-judgment-change-withdraws-parent-allocation-without-parent-body-update
created_at: 2027-01-01T05:16:00+09:00
source: case-close capture (子 Issue #4659 の case-close。意味照合サブエージェントの独立観測と、Root Case #4656 の実行構成表更新時の本文の読み合わせから検出)
status: unreviewed
---

# 子 Issue の判断変更の記録が Root Case 本文の割当の記載を撤回しても、Root Case 本文を更新する手順がなく、割当の記載が旧のまま残る

- **課題**: 子 Issue #4659 の判断変更の記録（Issue コメント 8262954328）は「撤回対象」で、Root Case #4656 本文の割当の表の行「Root Case #4656（横断）: REQ-031-037 の verification 対応の作成（case-close）」と「REQ-031-037 の verification 対応の作成は case-close が行う」の記載を、対応を作成する主体について撤回した。しかし Root Case #4656 の本文は変わっておらず（本 case-close では実行構成表の状態列のみ更新）、91 行・132 行・145 行の括弧書きは旧のまま残る。判断変更の記録コメントは子 Issue へ投稿され、親 Issue 本文へ反映する工程も、親本文と子コメントを突合せる checker もない。
- **実証根拠**: Issue #4659 コメント 8262954328 の「撤回対象」節。Root Case #4656 本文（updatedAt 2026-12-31T20:13:27Z 時点）91 行「REQ-031-037 の verification 対応の作成は case-close が行う（本 Issue の完了条件）」、132 行「Root Case #4656（横断） | Case 横断の完了条件 | 該当なし | REQ-031-037 の verification 対応の作成（case-close）」、145 行「missing-verification は case-close が対応を作成する」。`src/common/skills/agentdev-epic-tracker/scripts/README.md`「契約」節は Epic 本文への書き込みを実行構成表の子状態列に限定し、停止理由・再開条件・判定根拠は子 Issue の記録コメントを正とする。
- **検知方法**: 子 Issue #4659 の case-close の意味照合サブエージェントの独立観測（Root Case 側の義務の先行消費）と、Root Case 本文更新時の読み合わせ。
- **根本原因**: 判断変更の記録種別は撤回対象を記録するが、撤回対象が親 Issue の本文である場合の反映先（親本文を更新するか、子コメントのみを正とするか）が定義されていない。Epic 本文の書き込み制限は状態列に限定され、割当の記載の訂正を許していない。
- **自律対応内容**: Root Case #4656 の本文は監督指示の範囲（実行構成表の #4659 を completed、#4660 を pending）のみを更新し、割当の記載は変更していない。完了記録コメント（8264316514）の観測事項に記録した。
- **ユーザー確認有無**: あり（判断変更は監督が確定。Root Case 本文の割当の記載の取扱いは本 capture では判断していない）
- **REQ・Decision・Design影響**: あり（判断変更の記録の撤回対象と親 Issue 本文の整合、epic-tracker の Epic 本文書き込み制約。判断は backlog-review で行う）
- **横展開観点**: 子 Issue の判断変更が親 Case の割当・完了条件の文言を撤回するとき、親本文は子コメントを参照しないと正しく読めなくなる。Root Case の case-close は完了条件を本文から評価するため、撤回済みの記載と現状の食い違いを照合する必要がある。
- **再発条件**: 子 Issue の判断変更の撤回対象に親 Case 本文の記載が含まれるとき
- **予防策候補**: (a) 判断変更の記録の撤回対象が親 Case 本文の記載を含む場合は親本文の当該記載を更新する手順を case-run に定める、(b) 親本文は更新せず、Root Case の case-close が子 Issue の判断変更コメントを突合して割当の記載を評価する手順を定める
- **想定反映先**: `agentdev-workflow-case-run` references（判断変更の記録）、`agentdev-workflow-case-close` references（Epic 終了時の評価）、`agentdev-epic-tracker` references（Epic 本文への書き込み範囲）
- **関連**: Root Case #4656、子 Issue #4659、Issue コメント 8262954328（判断変更）、8264316514（検証証拠）、intake `2027-01-01-case-close-4659-mechanical-traceability-gate-blocks-child-with-deferred-verification-obligation`
- **タグ**: `#case-run` `#case-close` `#decision_change` `#epic-tracker` `#root-case`
