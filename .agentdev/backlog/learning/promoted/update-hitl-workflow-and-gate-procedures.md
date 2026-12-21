# HITL 承認済み 既存対策の更新（REQ-055 隔離観測・Definition PR sidecar・QG-4/case-ready/cli.ts 境界）

## 背景

人間の判断境界や設計調整を含む 13 件の既存対策ギャップについて、対話確定により一括で昇格が承認された。

## 問題

REQ-055 隔離観測経路、Definition PR の sidecar 追随ゲート、merge 後条件のみ Case の close 手順、case-ready ファイル単位突合、cli.ts --rule 未知 ID サイレント終了、pre-existing 2点証明、adversarial-review 機械反映 skip 基準、テストパス原本統一、到達目標 REQ と optional 競合、references 統合後旧語彙、case-open 機械工程 README、missing-verification 事前確認、targeted docs guard 直後の 5秒 timeout が未整備である。

## 望ましい変更

各対象スキル・スクリプト・ゲート手順を現行契約および実態に合わせて更新する。

## 対象範囲

### 対象

- `agentdev-workflow-case-open/ready/run/close`、`agentdev-adversarial-review`、`repo-agentdev-integrity`、`agentdev-workflow-req-define`

### 対象外

- 今回確定した対象領域以外の後方互換維持や不要な抽象化レイヤーの追加

## 反映先候補

learning-promote は実現先を確定しない。以下は req-define の変更影響分析・実現方法決定に参照される情報候補であり、req-define が最終的に選択、修正できる。

| 種別 | パス | 変更内容 |
|---|---|---|
| 配布skill / script | 対象各ワークフロー・ゲートスキル | 13件のギャップ（fix gap / guardrail / app miss）を是正 |

## 既存対策確認

- **確認結果**: 既存対策あり（または新規恒久契約候補）
- **該当ファイル**: `agentdev-workflow-case-open/ready/run/close`、`agentdev-adversarial-review`、`repo-agentdev-integrity`、`agentdev-workflow-req-define`
- **ギャップ分類**: fix gap / guardrail insufficiency
- **ギャップ詳細**: REQ-055 隔離観測経路、Definition PR の sidecar 追随ゲート、merge 後条件のみ Case の close 手順、case-ready ファイル単位突合、cli.ts --rule 未知 ID サイレント終了、pre-existing 2点証明、adversarial-review 機械反映 skip 基準、テストパス原本統一、到達目標 REQ と optional 競合、references 統合後旧語彙、case-open 機械工程 README、missing-verification 事前確認、targeted docs guard 直後の 5秒 timeout が未整備である。

## 制約

- 配布領域（`src/` 配下）へ REQ-ID や `docs/` 相対パスを混入させない（配布物ゼロ汚染）。
- 既存恒久契約（REQ/Decision/Design）との整合性を保ち、HITL 確定方針に沿って反映する。

## 受け入れ条件

- [ ] 統合された 13件の知見・契約課題が該当成果物へ反映されていること
- [ ] 整合性検査および関連テストが通過すること

## 元learning item / 根拠

- **要約**: HITL 承認済み 既存対策の更新（REQ-055 隔離観測・Definition PR sidecar・QG-4/case-ready/cli.ts 境界）（統合件数: 13件、HITL 対話確定）
- **根拠**:
- `2026-11-22-req055-isolated-evidence-acquisition-gap.md`: REQ-055 の実 workflow 観測要件を既存の一式境界内で取得する経路または隔離 runner が不在であり、検証設計の修正判断を要する。
- `2026-11-30-definition-pr-sidecar-follow-up-blocks-closing.md`: 正規成果物の削除・統合を伴う Definition PR で sidecar 未追随のままマージされ後続の close が連鎖停止したため、設計側ゲート強化の要否判断を要する。
- `2026-12-06-case-close-root-case-main-only-acceptance-condition-procedure.md`: Root Case 単独構成で merge 後にのみ検証可能な完了条件を持つ場合の手順が case-close に明文化されていないため既存対策の更新とした。
- `2026-12-06-case-ready-baseline-needs-file-level-ra-coverage-check.md`: case-ready の横断検査に削除対象外の検出ファイルを file 単位で実現方針の編集対象と突合する工程を追加する必要があるため。
- `2026-12-07-cli-rule-requires-ir-id-unknown-logical-name-rulesrun-zero.md`: cli.ts --rule に未知の論理名を渡した際に rulesRun=0 でサイレント成功扱いになるのを防ぐエラー処理または手順明記が必要なため。
- `2026-12-07-pre-existing-proof-two-point-criteria-not-origin-main-no-diff.md`: リファクタ対象ファイルには origin/main との no diff 条件を適用できないため pre-existing 証明手順を変更ハンク外確認とエラー行 byte 一致の 2 点へ更新すべきため。
- `2026-12-08-adversarial-review-skip-when-issue-is-mechanical-projection-of-agreed-contract.md`: adversarial-review caller 共通手続に「機械的反映のみで意味的決定なしは skip 可・根拠と代替自己反証を明記」の基準を明文化する必要があるため。
- `2026-12-08-opencode-projection-scripts-exclude-tests-directory-contract-test-paths-in-delegation.md`: .opencode projection が tests/ を投影しない制約を踏まえ、委譲契約やテンプレートのテストパス記述規約を原本側パス（src/common/...）へ統一すべきため。
- `2026-12-08-req125-one-shot-goal-row-with-perpetual-test-conflicts-policy-optional-registration.md`: 一回限り到達目標行への恒続テスト REQ 付けと policy.yaml optional 登録の競合を防ぐため req-define 指針または policy テストエラー案内を更新すべきため。
- `2026-12-12-inspect-docs-caller-procedure-vocabulary-alignment-candidate.md`: references 統合後にリンク切れ 0 件でも呼び出し側手順記述の旧語彙残存を棚卸しする確認項目を手順へ追加すべきため。
- `2026-12-15-case-open-machine-step-contract-findings.md`: prepare_definition_pr.ts の gate spec 例や複数行削除時の definitionEdits 扱い、traceability --req 構成について scripts README と case-open 手順の乖離を修正すべきため（項目4は廃止済み）。
- `2026-12-15-derived-verification-declaration-not-sufficient-delete-needs-optional-registration.md`: 手動検証宣言削除により導出のみとなって missing-verification が増える事象に対し coverage --req 事前確認手順または検査警告を追加すべきため。
- `2026-12-15-targeted-docs-guard-adjacent-bun-tests-hit-default-5s-timeout.md`: case-close 機械工程での targeted docs guard 直後の git 伴走 bun 試験の 5 秒 timeout 回避のため明示 timeout 設定または gate 順序固定を行うべきため。
- **再発条件**: 対象ワークフロー・検証ゲート・配布境界検査の実行時
- **横展開可能性**: AgentDevFlow 開発全般

## 推奨Issue分類

- **分類**: fix
- **推奨ラベル**: enhancement, workflow
- **関連Issue**: なし
