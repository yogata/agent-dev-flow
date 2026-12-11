# 処分区分スキーマと採用済み成果物

本ファイルは `agentdev-workflow-learning-promote` SKILL.md の公開知識節（learning pipeline 共通知識）の処分区分スキーマ参照ファイルであり、処分区分（7カテゴリ + duplicate）の判定基準、継続コラボレーションループと三方対応表、既存対策照合、採用済み成果物スキーマ、req-define 変更影響分析への情報候補、プロジェクト固有知識の振り分け、prune 方針、成果物ライフサイクル、反映ルートを扱う。
昇格の入口フィルタ（Anti-Bloat Gate）と昇華可能性評価・無条件自動REQ化禁止・living pool 維持の不変条件の正は SKILL.md の公開知識節と「共通制約」節であり、本ファイルは重複定義しない。

## 目次

- [処分区分（7カテゴリ + duplicate）](#処分区分7カテゴリ--duplicate)
- [継続コラボレーションループと三方対応表](#継続コラボレーションループと三方対応表)
- [既存対策照合](#既存対策照合)
- [採用済み成果物スキーマ](#採用済み成果物スキーマ)
- [req-define 変更影響分析への情報候補](#req-define-変更影響分析への情報候補)
- [プロジェクト固有知識の反映先振り分け](#プロジェクト固有知識の反映先振り分け)
- [Prune 方針](#prune-方針)
- [成果物ライフサイクル](#成果物ライフサイクル)
- [反映ルート](#反映ルート)

## 処分区分（7カテゴリ + duplicate）

learning-promote が各クラスタに対して判定する処分カテゴリ。
処分区分は、学習価値、問題クラス、多軸評価、change_nature、再発条件、知識としての保存適否（プロジェクト知識領域の候補判定）、重複・陳腐化、保留要否の learning 固有の評価結果に基づいて判定する。
Skill、Command、script、checker、hook、Custom Tool 等の具体的な実現先を選ぶ分類・マッピングは処分区分に含めない。実現先の選択は req-define の変更影響分析が確定する責務であり、learning-promote は先取りしない。実現物種別の情報は、採用済み成果物の「反映先候補」として req-define 変更影響分析への情報候補に留める。

| # | カテゴリ | 判定基準 |
|---|---|---|
| 1 | 恒久契約候補（REQ） | 要件変更、機能追加の要因となる知見、既存 REQ の更新が必要な内容。**自動 REQ 化ではなく候補扱い**。確定は `/agentdev/req-define` → `/agentdev/case-auto`（内部 lifecycle）経路で行う |
| 2 | 恒久契約候補（Decision） | アーキテクチャに関する設計判断、技術選定の理由を記録すべき内容。禁止条件フィルタリングゲート適用後の候補 |
| 3 | 恒久契約候補（Design） | システム仕様、実装パターン、設計原則として Design 文書群に反映すべき内容 |
| 4 | project knowledge | プロジェクト固有の落とし穴、環境依存の知見、汎用化が難しい内容。保存先の候補判定は「プロジェクト固有知識の反映先振り分け」参照 |
| 5 | 既存対策の更新 | 同種の問題を防止する既存対策が存在するが、陳腐化、不備、適用漏れがある。既存事実の整備状況（ギャップ分類と詳細）として req-define へ引き渡す |
| 6 | deferred | まだ昇華の余地がない、情報が断片的、出現回数が少ない。**living pool（deferred/）で維持し REQ 化しない** |
| 7 | rejected | ユーザーが明示的に却下、すでに別の対策で十分対応済み、世の中の標準仕様・公式ガイド・モデルが既に保持する一般論の再記述や翻訳コピーをプロンプトやスキルへ追加する提案（昇格の入口フィルタ〔Anti-Bloat Gate〕の Delta-Only 適用。棄却理由に Delta-Only への該当を記録する） |
| + | duplicate | 同等の内容が既存の恒久契約、知識、配布物で十分にカバーされている |

**deferred エントリの反映先実在性確認**: deferred エントリは `想定反映先` フィールドに反映先候補（skill 名、保存先パス等）を持つ。living pool で維持されている間に反映先が消滅（skill 廃止、保存先の削除、改名等）することがあるため、learning-promote は再評価時に反映先候補の実在性を実測（grep・ファイル存在確認等）で確認する。反映先が消滅している場合は、(a) 現行の恒久所有先・現行配布物への現行化、または (b) 廃棄判定（prune）のいずれかへ処理する。実在性確認は記録根拠（実測コマンドと結果）を伴って行い、推定で消滅と判定しない。skill 廃止系 Case の capture 段階では、deferred の該当反映先有無確認を案内する。

## 継続コラボレーションループと三方対応表

本処分区分は継続コラボレーションループの Learning 段で参照される。
Learning 評価結果の 7 系統・処分区分・8 寿命を次の三方対応表で対応づける。

**二層注記**: 7 系統はループ全体の集計ビュー（最終振り分け先）であり、処分区分は learning-promote の局所判定である。ループの正規状態側の整合表（durable state 5 分類 × 8 寿命）と本表は振り分け処分区分側を担う（役割分担）。

| 系統（最終振り分け先） | 対応する処分区分 | 最終振り分け先の寿命 |
|---|---|---|
| 1: Knowledge | 4 project knowledge | reusable Knowledge |
| 2: Decision | 2 恒久契約候補（Decision） | Architecture lifetime |
| 3: Project Policy | 対応区分なし（下流の req-define が実現先を選択する） | Project lifetime |
| 4: Design update | 3 恒久契約候補（Design） | Architecture lifetime |
| 5: REQ update | 1 恒久契約候補（REQ） | Requirement lifetime |
| 6: Intake/Backlog | 対応区分なし（capture 時点の Split Rule により実現される。learning-promote 時点の振替経路は現行の処分区分に存在しない） | 未評価 Observation（RU 化で Change/Case lifetime、要件化後は Requirement lifetime） |
| 7: 一時的記録の終了 | 7 rejected（duplicate・prune 対象を含む） | 寿命外（情報寿命の終結であり、8 寿命のいずれにも分類されない） |

- 系統 1 の「Knowledge」はプロジェクト知識領域への再利用可能知識、系統 7 の「一時的記録の終了」は評価終了を指す（7 系統の列挙の正は継続コラボレーションループの正規所有箇所）
- 処分区分 5（既存対策の更新）は採用済み成果物経由で req-define の変更影響分析へ情報候補として引き渡され、系統 2〜5 のいずれかに合流する（実現先の確定は req-define）
- 処分区分 6（deferred）は振り分け先外である。未評価 Observation として living pool（deferred/）に滞留し、次回 learning-promote 実行時に再評価される

## 既存対策照合

既存対策の確認は、学びが既存事実で十分にカバーされているか、既存対策の整備状況にギャップがあるかを評価する learning 固有の評価である（重複・陳腐化の評価）。
確認結果は、req-define が変更方針を確定できる既存事実の整備状況として採用済み成果物へ記録する。実現先の選択は行わない。

既存対策の確認対象:

- 要件・Design・Decision 文書群（恒久契約。各領域の保存先の正は `agentdev-req-file-manager`、`agentdev-design-file-manager`、`agentdev-decision-file-manager` が宣言する配置規約）
- プロジェクト知識領域（配置と保存契約の正は backlog-auto の公開知識節「バックログレビュー統合知識（公開知識節）」）
- `.opencode/commands/`, `.opencode/skills/` 配下（配布 command・skill。templates、scripts、hook、Custom Tool の契約を含む）

ギャップ分類:

- **fix gap**: 対策内容に不備、欠落がある
- **application miss**: 対策は存在するが適用されていないケースがある
- **load miss**: 対策は存在するが該当コマンド/skillがロードされていない
- **guardrail insufficiency**: ガードレール、禁止事項が不十分

## 採用済み成果物スキーマ

learning-promote が出力する採用済み成果物の形式。
採用済み成果物は、問題、根拠、望ましい状態、制約、既存事実を req-define が既存 REQ・Decision・Design と実装を再調査して変更方針を確定できる自足的な情報として保持する。
learning-promote は実現先を確定せず、「反映先候補」は req-define 変更影響分析への情報候補である。

採用済み成果物の生成には昇格の入口フィルタ（Anti-Bloat Gate。SKILL.md の公開知識節の不変条件が正）を適用する。該当するクラスタは処分区分の rejected として処理し、棄却理由に Delta-Only への該当を記録する。
backlog-review workflow（backlog-auto stage 3 駆動） が読み込み、RU 化後に `/agentdev/req-define` に合流する。learning 由来でプロジェクト知識領域への知識文書保存に分類された成果物は、backlog-review の利用者承認後にプロジェクト知識領域へ直接保存され、RU 化を経ない。
採用済み成果物は backlog-review 以前の段階（pre-backlog-review）であり、RU への変換は backlog-review が行う。

```markdown
# {name}

## 背景

{なぜこの変更が必要になったか。問題が発生した文脈と動機}

## 問題

{解決すべき問題の明確な記述。現状の何が悪いか}

## 望ましい変更

{問題解決のためにどのような変更が望ましいか}

## 対象範囲

### 対象

- {対象となるファイル・モジュール・機能}

### 対象外

- {対象外とする内容}

## 反映先候補

learning-promote は実現先を確定しない。以下は req-define の変更影響分析・実現方法決定に参照される情報候補であり、req-define が最終的に選択、修正できる。

| 種別 | パス | 変更内容 |
|------|------|----------|
| {REQ・Decision・Design・配布command・配布skill・template・知識文書・AGENTS.md 等の情報候補} | {ファイルパス} | {何を変更するか} |

## 既存対策確認

- **確認結果**: {既存対策あり/なし}
- **該当ファイル**: {既存コマンド/skill/template/知識文書のパス、なしの場合は「なし」}
- **ギャップ分類**: {fix gap / application miss / load miss / guardrail insufficiency / なし}
- **ギャップ詳細**: {具体的な不備・欠落の内容、なしの場合は「なし」}

## 制約

{実装時の制約・注意事項。既存機能への影響、後方互換性、環境依存等}

## 受け入れ条件

- [ ] {完了条件1}
- [ ] {完了条件2}
- [ ] {完了条件3}

## 元learning item / 根拠

- **要約**: {クラスタのテーマ概要}
- **根拠**: {判定の根拠となった事象・原因・対策の要約}
- **再発条件**: {同じ問題が再発する可能性のある条件}
- **横展開可能性**: {他のプロジェクト/コンテキストでも発生しうるか}

## 推奨Issue分類

- **分類**: {feature / fix / refactor / chore}
- **推奨ラベル**: {enhancement, bug, ...}
- **関連Issue**: {関連するIssue番号、なしの場合は「なし」}
```

## req-define 変更影響分析への情報候補

learning-promote は、学びの性質ごとの情報を req-define の変更影響分析への情報候補として採用済み成果物へ保持できる。
以下は情報候補の観点であり、実現先を最終選択する固定的なマッピングではない。

- **knowledge**（汎用知見）: 手順、ガードレール、判断基準として価値を持つ知見
- **procedures**（手順）: 繰り返し現れる操作フロー、自動化すべき手順
- **constraints**（制約、注意事項）: 禁止事項、環境依存の制約
- **format**（フォーマット）: ドキュメント、Issue、PR 等の形式に関する知見
- **user-confirmed work**（ユーザー確認済み作業フロー）: 承認境界を含む作業フロー
- **architecture**（アーキテクチャ決定）: 設計判断、技術選定の理由
- **system spec**（システム仕様）: 現在のシステム事実として固定すべき内容
- **requirement change**（要件変更）: 要件、機能の変更要因
- **project-specific pitfalls**（プロジェクト固有の落とし穴）: 汎用化が難しいプロジェクト固有の知見

これらの観点は、req-define が実現先（既存 REQ・Decision・Design、配布 command・skill、template、プロジェクト知識領域、AGENTS.md 等のどの実現面を変更するか）を変更影響分析で確定する際の情報として採用済み成果物へ記録できる。
learning-promote はこの観点で実現先を分類・確定しない。

## プロジェクト固有知識の反映先振り分け

project knowledge を一律 1 ファイルに保存せず、内容に応じて振り分ける。
技術固有知識（リスク判断知識）の恒久所有先は、プロジェクト知識の所有と workflow 利用の契約に従い、Design（現在のシステム事実）とプロジェクト知識領域の知識文書（プロジェクト知識の正規知識層）に分担する。

| 内容の性質 | 反映先 |
|---|---|
| 常時必要な短いルール | `AGENTS.md` |
| 現在のシステム事実として固定すべき技術事実 | Design 文書（Design 領域の保存先の正は `agentdev-design-file-manager` が宣言する配置規約） |
| 再利用可能な判断知識（リスク導出規則） | プロジェクト知識領域の知識文書（配置と保存契約の正は backlog-auto の公開知識節「バックログレビュー統合知識（公開知識節）」。backlog-review の利用者承認後に直接保存され、RU → req-define の要件化経路を通らない） |
| 設計判断 | Decision 文書（Decision 領域の保存先の正は `agentdev-decision-file-manager` が宣言する配置規約） |
| 要件変更 | REQ 文書（要件領域の保存先の正は `agentdev-req-file-manager` が宣言する配置規約） |

プロジェクト知識領域の知識文書は、利用可能なハーネスの探索能力を通じて関連知識が判断材料として利用される（プロジェクト知識の所有と workflow 利用の契約）。本ファイルはその機構の契約を再定義せず名レベルで参照する。
配布成果物（ADF core）は一般規則のみを保持し、技術固有知識を保持しない（配布成果物の責務境界の原則）。一般規則へ昇華できる内容のみ、恒久契約（REQ・Decision・Design）の経路を経て配布成果物へ反映する。
プロジェクト知識領域向けの知識文書は、利用者承認を経て backlog-review が直接保存する正規昇華経路（backlog-review workflow の知識文書保存手順が正）を経由して流入し、判断の材料として使われる成長する資産として扱う。知識文書保存にも既存恒久所有先への昇華にも該当しない知識は deferred として保留する。

## Prune 方針

### promote 内部分析フェーズ時 prune

deferred/ 内の古い単発レアケースを削除候補として特定する。
**必須ではない。**

#### prune 対象の特定基準（全てを満たすもの）

- 記録から一定期間（目安: 3ヶ月以上）経過している
- その後、本質的に同じ問題が再発していない
- 評価根拠の意味記述において影響が小さいと判断されている
- 再発条件が曖昧（空または汎用的すぎる記述）
- 評価根拠の意味記述において横展開性、コスト対効果とも低いと判断されている

#### 削除禁止エントリ

- **判断基準**を含む learning item（「〜すべき」「〜してはならない」等の明確な判定ルール）
- **技術知識**を含む learning item（API仕様、設定値、制約事項等の技術的事実）
- **プロジェクト固有知識**を含む learning item（プロジェクト特有のアーキテクチャ、ワークフロー、環境依存の知識）

### promote 時 prune

- **prune 対象**: staged（採用済み成果物生成済み）/ rejected/ duplicate のエントリのみ
- **prune 非対象**: deferred/ 未処理/ 再評価対象のエントリは deferred/ に残す
- **証拠保存**: staged エントリを除去する際、採用済み成果物の「元learning item/ 根拠」セクションに保存してから除去

## 成果物ライフサイクル

pipeline 各層を構成する 4 成果物の役割、性格、command 間の振る舞い:

| 成果物 | 役割 | 性格 | Command 間の振る舞い |
|---|---|---|---|
| inbox/ | 未整理 learning エントリの現行キュー（1トピック1ファイル）。capture で蓄積し、promote 成功後に処理済みエントリファイルが削除される。永続ストレージではない | 一時キュー。promote の入力として取り込みされ、処理完了後に空になる | capture が書き込む（追記）。promote が読み取り、移動後に削除する |
| deferred/ | 保留プール（living pool。終端保管ではない。1トピック1ファイル）。promote 内部分析フェーズで inbox から移動したエントリを保持。昇華判定フェーズの入力として参照され、promote 時の prune により動的に変化する多状態プール（deferred / 未処理 / 再評価対象を保持） | 動的プール。promote のたびに内容が変化し、未処理エントリは次回 promote の対象として残る | promote が inbox から移動して書き込み、読み取り、prune する。capture は参照しない |
| evaluation-report.md | promote 内部で生成される境界成果物。毎回上書きされ長期履歴ではない。promote の分析フェーズで生成され、昇華判定フェーズの主入力として取り込みされる | 境界成果物。promote 内部の分析→昇華判定間の受け渡し専用。履歴蓄積は行わない | promote が生成（上書き）し、読み取り、取り込みする。capture は参照しない |
| promoted/ | 採用済み成果物の staging 領域。生成された成果物は backlog-review workflow（backlog-auto stage 3 駆動） が読み込み、RU 化後に `/agentdev/req-define` に合流する。learning 由来でプロジェクト知識領域への知識文書保存に分類された成果物は、backlog-review の利用者承認後に直接保存され、RU → req-define を経ない。`.opencode/` や実装コードへの直接反映は禁止。`case-run` への直接受け渡しも禁止 | staging 専用。promote が生成し、backlog-review が取り込みする。pipeline 外への直接反映は不可 | promote が採用済み成果物を生成する。backlog-review が明示的に読み取る |

**制約**: raw learning item を実行時コマンド/ skill の直接参照対象にしない。
学びは昇華（promote → 採用済み成果物 → backlog-review → RU → req-define。プロジェクト知識領域への知識文書保存に分類された learning 由来分は、backlog-review の利用者承認後に直接保存され、RU → req-define を経ない）を経て初めて command/ skill/ template/ AGENTS.md へ組み込まれる。

## 反映ルート

```
promoted/ → backlog-review workflow → /agentdev/req-define → /agentdev/case-auto（内部 lifecycle）
```

- 採用済み成果物は backlog-review workflow（backlog-auto stage 3 駆動） が読み込み、RU 化後に `/agentdev/req-define` の明示入力として扱われる
- learning 由来でプロジェクト知識領域への知識文書保存に分類された成果物は、backlog-review workflow（backlog-auto stage 3 駆動） の利用者承認後にプロジェクト知識領域へ直接保存される。この経路では RU を生成せず、`/agentdev/req-define` の要件化経路を通らない（保存先の配置と保存契約の正は backlog-auto の公開知識節「バックログレビュー統合知識（公開知識節）」、保存手順の正は backlog-review workflow の知識文書保存手順）
- 採用済み成果物の形式要件は本ファイルの「採用済み成果物スキーマ」参照
- `case-run` への直接受け渡しは禁止（`backlog-review` → `req-define` を経由すること）
