---
id: 2026-12-31-case-close-4653-inline-declaration-addition-must-pair-with-sidecar-removal-in-definition
created_at: 2026-12-31T22:52:00+09:00
source: case-close capture (Root Case #4653 の作業 PR #4655 本文「Findings / Capture候補」の learning 候補から。DEL-4653-1 の停止〔Issue コメント 8253838533〕と監督決定〔同 8254050174〕による再開から一般化した学び)
status: inbox
---

# 対応宣言の追加と sidecar 宣言の撤去が対になるときは、宣言の置き場所の決定を Definition に含める

- **問題事象**: 設計 PR（Definition）で実装側 4 行を「要件文書自己対応宣言（inline）」と確定したが、同一 artifact × role を持つ sidecar `traceability/japanese-terminology-correction.yaml` の REQ-003.md ブロック（REQ-094-001、REQ-094-003、REQ-094-010、REQ-094-011 の implementation 宣言）の撤去・移行は Definition の変更対象に含まれていなかった。作業 PR で inline 宣言を追加した時点で duplicate-inconsistencies が 1 件機械検出され、完了条件 [13]（9 検査 findings 0 件）が不成立として case-run が PR 作成前に停止した。
- **発生局面**: 実装（case-run の作業 PR。停止は PR 作成前の実行担当セルフ検証）
- **検知方法**: 対象 50 行の traceability check の duplicate-inconsistencies（同一 artifact × role の情報源間集合一致検査）。base では 0 件、inline 宣言追加後に 1 件
- **根本原因**: Definition 策定時に「inline で宣言を追加する」ことだけを決め、同一 artifact × role の宣言が既に sidecar に存在することとその行集合が inline と一致しないことを確認していなかった。inline 宣言の追加は sidecar の宣言撤去と対になる変更であるにもかかわらず、変更対象の列挙が inline 側だけだった
- **自律対応内容**: 実行担当は変更対象外の sidecar ブロック撤去を自律補完せず停止し、監督が inline 優先規則（`agentdev-traceability` references/policy-and-update-procedures.md「inline declaration 優先規則」節）により sidecar ブロック撤去と REQ-003.md への inline 移行を決定した（判断変更コメント 8254050174）。再開後に check は 0 件、coverage で REQ-094-001、REQ-094-003、REQ-094-010、REQ-094-011 の implementation 対応が REQ-003.md に保持されることを確認した
- **ユーザー確認有無**: なし（監督決定による。利用者が 2026-12-31 に承認した方針〔実装側 4 行は要件文書自己対応宣言で閉じる〕に沿う決定であり、Definition の再合意と Decision の新設は行っていない）
- **REQ・Decision・Design影響**: なし（本 Case では REQ・Decision・Design の文言を変更していない。一般化した予防策の反映先は req-define の realization_actions 策定と case-ready の変更対象確認）
- **横展開観点**: 対応宣言（ADF-COVERS）を inline で追加する実現行為は、同一 artifact × role の sidecar 宣言の有無を必ず確認し、存在する場合は「sidecar の撤去」を同じ変更対象として Definition に含める。宣言の置き場所（inline か sidecar か）の決定そのものを Definition 側に書くと、作業 PR での duplicate-inconsistencies による停止を設計段階で防げる
- **再発条件**: Definition が inline 宣言の追加を要件文書自己対応宣言で指定し、同一 artifact × role の sidecar 宣言が残存したまま作業 PR に着手するとき
- **予防策候補**: req-define の realization_actions 策定契約に「inline 宣言の追加は同一 artifact × role の sidecar 宣言の撤去と対にする」ことを明記し、case-ready の完了条件展開時に sidecar の同一論理関係の存在を確認する検査を追加する
- **想定反映先**: `agentdev-workflow-req-define`（realization_actions の策定契約）、`agentdev-workflow-case-ready`（完了条件への投影）、`agentdev-traceability` references/policy-and-update-procedures.md（適用前確認手順との接続）。判断は backlog-auto 経路で行う
- **関連**: Issue #4653、PR #4654（設計 PR）、PR #4655（作業 PR）、Issue コメント 8253838533（停止）、8254050174（判断変更）、intake inbox `2026-12-31-case-close-4653-traceability-one-sided-deviation-doc-vs-check-mismatch`
- **タグ**: `#traceability` `#inline-declaration` `#sidecar` `#definition` `#case-close`
