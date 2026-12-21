# traceability sidecar 宣言追随・重複回避・削除時確認手順の更新

## 背景

スキル統合やファイル削除・REQ 行削除に伴い `duplicate-inconsistencies` や `missing-verification`、`IR-067` 衝突が繰り返し発生した。

## 問題

sidecar 宣言追加前の `artifact × role` 横断確認、所有 sidecar への移管手順、inline/sidecar 両立時の片側更新禁止、`coverage.ts --artifact` 利用、削除系変更時の参照元確認が徹底・明文化されていない。

## 望ましい変更

`agentdev-traceability`・`case-run`・`req-define` の手順を更新し、宣言追加・削除時の機械事前確認を標準化する。

## 対象範囲

### 対象

- `src/common/skills/agentdev-traceability/`、`agentdev-workflow-case-run`、`agentdev-workflow-req-define`

### 対象外

- 既存の決定済み恒久契約（REQ/Decision/Design）の根幹を変更する仕様改定（別途 HITL 項目で扱う）

## 反映先候補

learning-promote は実現先を確定しない。以下は req-define の変更影響分析・実現方法決定に参照される情報候補であり、req-define が最終的に選択、修正できる。

| 種別 | パス | 変更内容 |
|---|---|---|
| 配布skill | `src/common/skills/agentdev-traceability/references/sidecar-and-policy.md` | 移管・両側同期・coverage.ts 利用手順を明記 |
| 配布skill | `src/common/skills/agentdev-workflow-req-define/` | REQ 行削除時の corpus 引用検索（IR-067 衝突防止）を追加 |

## 既存対策確認

- **確認結果**: 既存対策あり
- **該当ファイル**: `src/common/skills/agentdev-traceability/`、`agentdev-workflow-case-run`、`agentdev-workflow-req-define`
- **ギャップ分類**: application miss / fix gap / guardrail insufficiency
- **ギャップ詳細**: sidecar 宣言追加前の `artifact × role` 横断確認、所有 sidecar への移管手順、inline/sidecar 両立時の片側更新禁止、`coverage.ts --artifact` 利用、削除系変更時の参照元確認が徹底・明文化されていない。

## 制約

- Anti-Bloat Gate に従い、単なる注意書きの追加のみではなく機械検査・手順の構造化・知識文書への整理を優先する。
- 配布領域（`src/` 配下）へ REQ-ID や `docs/` 相対パスを混入させない（配布物ゼロ汚染）。

## 受け入れ条件

- [ ] 統合された 14件の知見・ギャップが該当ドキュメント／手順／知識文書へ反映されていること
- [ ] 既存対策との重複や矛盾が生じていないこと
- [ ] 整合性検査および関連テストが通過すること

## 元learning item / 根拠

- **要約**: traceability sidecar 宣言追随・重複回避・削除時確認手順の更新（統合件数: 14件）
- **根拠**:
- `2026-11-30-sidecar-declaration-aggregation-rules.md`: sidecar-and-policy.mdに集約規則は存在するが、差し戻し手順や宣言追加時の事前確認とchecker検証が徹底されておらず手順の更新が必要である。
- `2026-11-30-sidecar-edit-inline-coverage-before-delete.md`: sidecar修正・削除手順にDesign inline宣言とのcoverage突合と行一覧作成が前置されておらず、REQ行の過剰削除が起きるため更新が必要である。
- `2026-11-30-test-deletion-loses-verification-declarations.md`: 試験削除時にinline/sidecarのverification宣言を代替へ引き継がないとmissing-verificationが生じるため、PR手順への宣言棚卸し欄追加が必要である。
- `2026-12-03-req-define-missing-ir067-conflict-check.md`: req-define に削除対象 REQ 行 ID の corpus 引用検索手順が欠落しており case-open で IR-067 と衝突する構造的ギャップがあるため既存対策の更新とした。
- `2026-12-04-deletion-type-changes-need-sidecar-follow-up-at-source.md`: ファイル削除を含む Wave・委譲において削除側で参照元 sidecar の追随確認を必須化する手順が不足しているため既存対策の更新とした。
- `2026-12-04-precheck-existing-declarations-by-artifact-and-role.md`: sidecar-and-policy.md に事前突合手順は存在するが発見性が低く duplicate-inconsistencies が再発しているため、委譲手順での明示を強化する既存対策の更新とした。
- `2026-12-09-sidecar-covers-duplicate-across-sidecars-detected-as-duplicate-inconsistencies.md`: スキル統合に伴う sidecar 移設時に他 sidecar との論理関係重複を確認して元 sidecar を削除する手順を checker remediation 等へ追記すべきため。
- `2026-12-13-declaration-multiset-count-distinguish-unique-and-occurrence.md`: case-ready 基準測定と case-run test strategy の記録様式に件数の集計単位（一意・出現回数・文書別）を明記する規則を追加すべきため。
- `2026-12-18-pr-4472-sidecar-declaration-move-not-duplicate.md`: agentdev-traceability の sidecar 規律および case-run の宣言追随手順に、コンポーネント横断時の重複登録禁止と移管手順が未整備であるため。
- `2026-12-18-predecessor-declaration-claims-unreliable-grep.md`: 宣言追随の要否を前工程や委譲プロンプトの記述に頼らず、sidecar 実ファイルの grep で確認する手順を case-run へ明記する必要があるため。
- `2026-12-18-same-artifact-role-declaration-check-before-append.md`: 対象 REQ 行の有無だけでなく同一 artifact×role の実在宣言を全 sidecar 横断で確認する手順を agentdev-traceability と case-run へ明記する必要があるため。
- `2026-12-18-sidecar-own-entry-append-same-artifact-role-ok.md`: 所有 sidecar の既存エントリ直下への行追記は重複違反にならない成功パターンとして agentdev-traceability および case-run 手順へ対にして明記する必要があるため。
- `2026-12-20-case-close-4477-sidecar-declaration-check-artifact-origin-coverage.md`: sidecar 宣言有無を文字列部分一致で判定して links 節を誤計上した事例であり、既存の coverage.ts --artifact による artifact 起点判定の使用徹底が必要なため。
- `2026-12-20-declaration-dual-source-set-consistency.md`: 両情報源を持つ artifact に対し sidecar のみへ宣言追加して duplicate-inconsistencies で停止したため、事前確認と同一変更での両側更新を case-open/ready/revise 手順へ追加する必要があるため。
- **再発条件**: 対象作業（worktree 整備、sidecar 更新、長文投稿、QG-4 検証、委譲制御等）を実施する際
- **横展開可能性**: AgentDevFlow 開発全般および配布先プロジェクトでの運用で広く再発し得る

## 推奨Issue分類

- **分類**: fix
- **推奨ラベル**: enhancement, documentation
- **関連Issue**: なし
