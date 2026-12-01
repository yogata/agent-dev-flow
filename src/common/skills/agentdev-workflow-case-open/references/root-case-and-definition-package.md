# STEP-2 / STEP-3: Root Case 確立と Definition Package 生成（root-case-and-definition-package）


> 本 reference は `agentdev-workflow-case-open` SKILL.md の制御平面（STEP 一覧）STEP-2、STEP-3 詳細である。
> SKILL.md は control plane として STEP 遷移を管理し、本 reference は両 STEP の実行詳細を提供する。

## Purpose

合意済み要件doc から Root Case を GitHub Issue として確立し、壁打ち済み内容を Definition Package として生成して Root Case に関連付ける。

## Input Resolution

1. SSoT 再構成: 要件doc（構造化 `draft-data`。`agreed_items`、`artifact_actions`、`operation_units`、`realization_actions`、`review_dispositions`、`case_open_hints`）
2. identifier 保持: 対象 REQ 番号
3. 最小 scalar: work_type、topic-slug
4. runtime artifact: なし

## Preconditions

- STEP-1 の引き継ぎ判定が通過している
- adversarial-review が完了または skip 済みである（references/adversarial-review-integration.md）

## Procedure

### STEP-2: Root Case 確立

#### extension rules の前置読込（最初の書込みより前）

Root Case 本文候補の生成を含む最初の docs 編集・GitHub 書込みに先立って、project extension（`.agentdev/extensions/skills/agentdev-workflow-case-open.yaml`）の rules を読み込む（不在・破損時は `agentdev-project-extensions` の契約に従い標準動作を継続する）。rules の読込を最初の書込みの後段に配置し、投稿後の遡及適用になる配置順序違反を発生させない。extension rules の適用（推敲・lint 等）は各 rule の when 条件に従い、本 STEP 以降の最初の該当書込みの前に適用済みとする。

前提整備の commit、preflight 設定検証、Root Case 本文候補の生成手順、並行 case-open の作業隔離の詳細は [root-case-establishment.md](root-case-establishment.md) を参照する。

### STEP-3: Definition Package 生成と関連付け

1. 要件行（REQ 変更後本文）、Decision、Design、Issue 構成案（`operation_units`、`case_open_hints` 由来）、受入条件一式を Case 単位で集約し Definition Package を生成する
artifact_actions 適用前検証（手順 1.5）、対象セクションの適用直前照合（手順 1.6）、トレーサビリティポリシー追随要否の確認（手順 2）、Design の ADF-COVERS 宣言追随（手順 3）、意味変更行の design 対応事前確認（手順 4）、traceability 実行手順（手順 4.5）、対応宣言の集合一致前置確認（手順 4.6）、受け入れ義務の忠実性照合（STEP-3 実行時）の詳細は [definition-application-checks.md](definition-application-checks.md) を参照する。

5. Issue 構成案に物理削除を伴う docs-chore OU が含まれる場合、当該 OU の対象範囲に extensions、templates 等の実行時設定からの参照を明示的に含める。削除対象の参照先を事前確認し、OU 分割時は他 OU・実行時設定からの参照責務に隙間がないか検査する（原本は `<workflows/references/execution-unit-construction>` Design「docs-chore OUの削除起因参照追随」節。根拠事例: E6-2〔Epic #2984 コメント記録〕、Case #2979）。checkExtensions 等の fan-in 事後検査は維持する
6. `realization_actions` は Definition Package の構成要素として保持する（実現面変更方針の構造化ハンドオフの Decision）。case-open が execution contract を確定しない
6.5. 受け入れ義務の忠実性照合を実施する: 合意済み入力の必須受け入れ義務との照合を下記「受け入れ義務の忠実性照合（STEP-3 実行時）」節の手順で実施する。抑止条件（欠落・縮小・反転の検出）と投影不完全の処置を完了するまで手順 7 へ進まない
7. 生成した Definition Package を Root Case に関連付ける（Definition Package を独立した Issue 本文物項目として生成しない〔Issue Execution Contract REQ 条項、case-open 実行契約 REQ〕。所在は設計PRと case-ready の canonical 再取得経路から相関する）
8. Definition Package の構成、索引・補助メタデータの具体形式は case-open / case-ready Design の管理下とする

## Result

- Root Case GitHub Issue 作成済み（対象 REQ 番号埋め込み、状態 open）
- Definition Package 生成済み、Root Case 関連付け済み
- 受け入れ義務の忠実性照合結果（欠落・縮小・反転の有無、投影不完全の有無と処置）

## Evidence

- Root Case Issue 番号、本文生成根拠、Definition Package の構成要素と関連付け状態
- 受け入れ義務の忠実性照合の実行証跡（照合対象の義務列挙、最新の合意済み入力起点の照合結果、検出時は抑止と構成差し戻し・投影不完全処置の記録）

## Completion Verification

- GitHub Issue/PR を使用するリポジトリ種別では、preflight 設定検証が実施済みであり（設定無効・設定照会不能時は区別した警告が報告済みであり、設定理由だけでは後続処理を停止していないこと。実操作の安全性確認不能時は既存の安全契約に従って停止済みであること）、ローカル版ではスキップされていること
- Root Case 作成前に前提整備の commit（入力 RU・要件doc draft・当該要件定義に伴い生成された git 管理契約の状態記録の未追跡分の明示パス指定 commit。未追跡分がない場合は確認結果の記録）が実施されており、スイープ操作を行っていないこと
- Root Case 起票前に起票前重複確認（手順 4.5。冪等キー検索と同一基準の前置検索）が実施されており、既存 Root Case 検出時は当該 Issue の再利用が行われていること
- 最初の docs 編集・GitHub 書込み（Root Case 本文候補の生成を含む）の前に extension rules の前置読込が実施されていること
- Definition Package の docs 適用前に artifact_actions 適用前検証（採番衝突検査・target 系パス実在検証・可変メタデータ再実測・content 完全性検証・対応宣言集合一致検証）が実施され、差異検出時は適用中止と要件doc・RU への差し戻しが行われていること
- REQ 行変更・対応宣言の追加・更新・移行を伴う場合は、STEP-3 の対応宣言集合一致前置確認（手順 4.6）が実施され、inline/sidecar 片側逸脱検出時の適用中断と報告が行われていること
- append / update の書込み直前に、組立時の対象セクション・anchor・旧文と適用先の現状が照合され、一致時のみ既存の Definition 保存内部責務で適用されていること。不一致時は書込み前に停止し、差異を提示して影響する判断を再確認していること
- Root Case 本文に対象 REQ 番号が埋め込まれていること
- Definition Package が Root Case に関連付けられ、構成要素が揃っていること
- REQ 行追加を伴う場合はトレーサビリティポリシー追随要否の確認（必要エントリの Definition 包含、または不要判断の記録）が行われていること
- REQ 行変更を伴う場合は Design の ADF-COVERS 宣言追随要否の確認（必要な宣言の Definition 包含）が行われていること
- 既存行の意味変更を含む場合は、coverage --req による design 対応有無の事前確認が実施され、design 対応が欠落する意味変更行の artifact_actions（artifact: design）への組込み（または欠落行なしの確認記録）が行われていること
- 物理削除を伴う docs-chore OU を含む場合は、当該 OU の対象範囲への実行時設定参照の明示包含が確認されていること
- 受け入れ義務の忠実性照合が投影後成果物の自己整合ではなく最新の合意済み入力起点で実施されていること。欠落・縮小・反転検出時に Root Case の確定・実行を抑止して構成へ戻した記録があること。対応先のない義務が投影不完全として処置され（非該当扱いではなく）、下流検証基準の確定まで完了していること
- 並行 case-open 実行時に、Definition 変更作業が Case 専用 worktree かつ origin/main HEAD 起点の独立 branch で行われ、1-writer 侵害の検知手順が実行されていること
- 状態が open であり実装開始が許可されていないこと

## Resume-Idempotency

- 再実行時は冪等キーで既存 Root Case を検出し再利用する（STEP-5）。2件目の Root Case を作成しない

## resume point

- preflight 設定検証の実施状態（GitHub Issue/PR 使用リポジトリ種別。警告報告済みの再確認時は再照会する）
- 前提整備の commit 実施状態（未追跡分の確認結果と commit 済みパス。再実行時は commit 済み分を再 commit しない）
- Root Case Issue 番号と作成状態、Definition Package の生成・関連付け状態

## 関連 STEP

- 前: STEP-1（handoff）
- 次: STEP-4 / STEP-5（definition-pr-and-idempotency）
