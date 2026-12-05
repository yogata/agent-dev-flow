# 処分区分と既存対策照合の詳細

> **文脈**: 本ファイルは `agentdev-workflow-learning-promote` の補助資料 disposition-and-artifact-schema.md から分割された詳細であり、処分区分（7カテゴリ + duplicate）の判定基準表、継続コラボレーションループと三方対応表、既存対策照合を定義する。
> 分岐の入口は disposition-and-artifact-schema.md 冒頭の参照である。

## 処分区分

learning-promote が各クラスタに対して判定する処分カテゴリ。
処分区分は、学習価値、問題クラス、多軸評価、change_nature、再発条件、知識としての保存適否（docs/knowledge/ 候補判定）、重複・陳腐化、保留要否の learning 固有の評価結果に基づいて判定する。
Skill、Command、script、checker、hook、Custom Tool 等の具体的な実現先を選ぶ分類・マッピングは処分区分に含めない。実現先の選択は req-define の変更影響分析が確定する責務であり、learning-promote は先取りしない。実現物種別の情報は、採用済み成果物の「反映先候補」として req-define 変更影響分析への情報候補に留める。

**昇華可能性評価、無条件自動REQ化禁止**: 各問題クラスについて恒久契約（REQ/Decision/Design）への昇華可能性を評価する。
多軸評価の評価根拠、禁止条件フィルタリングゲート、既存対策照合を基に判定する。
**無条件の自動REQ化は禁止する**。
学びは `promoted/` → backlog-review workflow（backlog-auto stage 3 駆動） → `/agentdev/req-define` → `/agentdev/case-auto`（内部 lifecycle）の昇華経路を経て初めて REQ 化される。

**living pool 維持**: 昇華不能な知見（`deferred` 判定、情報が断片的、出現回数が少ない等）は `deferred.md` の living pool で維持し、REQ 化しない。
living pool は終端保管ではなく、次回 learning-promote workflow（backlog-auto stage 2 駆動）実行時に再評価の対象となる。
`deferred.md` は deferred カテゴリ（処分区分の1つ）のエントリだけでなく、未処理・保留中・再評価対象のエントリも保持する多状態の living pool である。

| # | カテゴリ | 判定基準 |
|---|---|---|
| 1 | 恒久契約候補（REQ） | 要件変更、機能追加の要因となる知見、既存 REQ の更新が必要な内容。**自動 REQ 化ではなく候補扱い**。確定は `/agentdev/req-define` → `/agentdev/case-auto`（内部 lifecycle）経路で行う |
| 2 | 恒久契約候補（Decision） | アーキテクチャに関する設計判断、技術選定の理由を記録すべき内容。禁止条件フィルタリングゲート適用後の候補 |
| 3 | 恒久契約候補（Design） | システム仕様、実装パターン、設計原則として docs 配下の Design 文書群に反映すべき内容 |
| 4 | project knowledge | プロジェクト固有の落とし穴、環境依存の知見、汎用化が難しい内容。保存先の候補判定は「プロジェクト固有知識の反映先振り分け」参照 |
| 5 | 既存対策の更新 | 同種の問題を防止する既存対策が存在するが、陳腐化、不備、適用漏れがある。既存事実の整備状況（ギャップ分類と詳細）として req-define へ引き渡す |
| 6 | deferred | まだ昇華の余地がない、情報が断片的、出現回数が少ない。**living pool（`deferred.md`）で維持し REQ 化しない** |

**deferred エントリの反映先実在性確認**: deferred エントリは `想定反映先` フィールドに反映先候補（skill 名、docs パス等）を持つ。living pool で維持されている間に反映先が消滅（skill 廃止、docs 削除、改名等）することがあるため、learning-promote は再評価時に反映先候補の実在性を実測（grep・ファイル存在確認等）で確認する。反映先が消滅している場合は、(a) 現行の恒久所有先・現行配布物への現行化、または (b) 廃棄判定（prune）のいずれかへ処理する。実在性確認は記録根拠（実測コマンドと結果）を伴って行い、推定で消滅と判定しない。skill 廃止系 Case の capture 段階では、deferred の該当反映先有無確認を案内する。
| 7 | rejected | ユーザーが明示的に却下、すでに別の対策で十分対応済み、世の中の標準仕様・公式ガイド・モデルが既に保持する一般論の再記述や翻訳コピーをプロンプトやスキルへ追加する提案（Delta-Only 昇格フィルタ。注意書きの追加だけを対策とする提案の棄却と同じ入口フィルタで適用し、棄却理由に Delta-Only への該当を記録する） |
| + | duplicate | 同等の内容が既存の恒久契約、知識、配布物で十分にカバーされている |

## 継続コラボレーションループと三方対応表

本処分区分は継続コラボレーションループ（`<workflows/collaboration-loop>` Design）の Learning 段で参照される。
Learning 評価結果の 7 系統・処分区分・8 寿命を次の三方対応表で対応づける。

**二層注記**: 7 系統はループ全体の集計ビュー（最終振り分け先）であり、処分区分は learning-promote の局所判定である。ループ Design の .agentdev/ 整合表は durable state 5 分類 × 8 寿命の repo 内正規状態側の整合表であり、本表は振り分け処分区分側を担う（役割分担）。

| 系統（最終振り分け先） | 対応する処分区分 | 最終振り分け先の寿命 |
|---|---|---|
| 1. Knowledge | 4 project knowledge | reusable Knowledge |
| 2. Decision | 2 恒久契約候補（Decision） | Architecture lifetime |
| 3. Project Policy | 対応区分なし（下流の req-define が実現先を選択する） | Project lifetime |
| 4. Design update | 3 恒久契約候補（Design） | Architecture lifetime |
| 5. REQ update | 1 恒久契約候補（REQ） | Requirement lifetime |
| 6. Intake/Backlog | 対応区分なし（capture 時点の Split Rule により実現される。learning-promote 時点の振替経路は現行の処分区分に存在しない） | 未評価 Observation（RU 化で Change/Case lifetime、要件化後は Requirement lifetime） |
| 7. 一時的記録の終了 | 7 rejected（duplicate・prune 対象を含む） | 寿命外（情報寿命の終結であり、8 寿命のいずれにも分類されない） |

- 系統 1 の「Knowledge」は docs/knowledge/ への再利用可能知識、系統 7 の「一時的記録の終了」は評価終了を指す（7 系統の列挙の正はループ Design）
- 処分区分 5（既存対策の更新）は採用済み成果物経由で req-define の変更影響分析へ情報候補として引き渡され、系統 2〜5 のいずれかに合流する（実現先の確定は req-define）
- 処分区分 6（deferred）は振り分け先外である。未評価 Observation として living pool（`deferred.md`）に滞留し、次回 learning-promote 実行時に再評価される

## 既存対策照合

既存対策の確認は、学びが既存事実で十分にカバーされているか、既存対策の整備状況にギャップがあるかを評価する learning 固有の評価である（重複・陳腐化の評価）。
確認結果は、req-define が変更方針を確定できる既存事実の整備状況として採用済み成果物へ記録する。実現先の選択は行わない。

既存対策の確認対象:
- docs 配下の requirements / designs / decisions 文書群（恒久契約）
- `docs/knowledge/` 配下（プロジェクト知識）
- `.opencode/commands/`, `.opencode/skills/` 配下（配布 command・skill。templates、scripts、hook、Custom Tool の契約を含む）

ギャップ分類:
- **fix gap**: 対策内容に不備、欠落がある
- **application miss**: 対策は存在するが適用されていないケースがある
- **load miss**: 対策は存在するが該当コマンド/skillがロードされていない
- **guardrail insufficiency**: ガードレール、禁止事項が不十分
