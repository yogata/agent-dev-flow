---
name: agentdev-quality-gates
description: Defines quality gates QG-1 to QG-4 for the ADF main workflow; use when judging QG integrity or acceptance.
---

# Quality Gates スキル

AgentDevFlow 主ワークフローの品質ゲート QG-1〜QG-4 の判定基準、検査観点を提供する知識ベースである。
本スキルは参照専用であり、ファイル編集、Issue 作成、PR 作成、マージ、テスト実行は行わない。

## 概要

- **役割**: QG-1〜QG-4 の判定基準、検査観点、乖離分類基準を提供する
- **対象**: AgentDevFlow **主ワークフローのみ**（req-define/ case-open/ case-ready/ case-revise/ case-run/ case-close）。Definition の保存・確定は case-ready / case-revise の責務として QG-1 と QG-4 の検証へ接続する
- **特性**: 知識ベースである。コマンドから参照され、判定結果を返すが成果物を直接編集しない
- **依存**: agentdev コマンドから参照される専門スキル

## Quality Gate 一覧

| Gate | 名称 | 配置コマンド | 参照ファイル |
|------|------|-------------|-------------|
| QG-1 | Definition Integrity Gate | req-define/ case-ready/ case-revise | [qg-1-definition-integrity.md](references/qg-1-definition-integrity.md) |
| QG-2 | Acceptance Criteria Coverage Gate | case-open | [qg-2-acceptance-criteria-coverage.md](references/qg-2-acceptance-criteria-coverage.md) |
| QG-3 | Implementation Deviation Gate | case-run | [qg-3-implementation-deviation.md](references/qg-3-implementation-deviation.md) |
| QG-4 | Final Acceptance Gate | case-close | [qg-4-final-acceptance.md](references/qg-4-final-acceptance.md) |

全 Gate 共通の契約（pass/warn/fail/partial 定義、evidence-first 原則、ゲート結果フォーマット）は本ファイル「全 Gate 共通契約」にあり、各 Gate の Gate レベル合否基準は本ファイル「各 Gate の Gate レベル合否基準」にある。観点別判定基準・bun test フル suite 正規形・機械受理基準は各 Gate の reference が持ち、reference に Gate レベル合否基準を複製しない。

## 適用範囲外のワークフロー

以下の補助ワークフローは **実行時コマンドの参照対象ではない**。QG-1〜QG-4 を適用しない:

- `inspect-*`（inspect-docs、inspect-skills、inspect-promote）
- `intake-*`（intake-capture/ intake-from-github/ intake-promote）
- `learning-*`（learning-capture/ learning-promote）
- `backlog-*`（backlog-review）
- `case-revise`（QG 直接参照なし。レビュー NG 対応時は QG-3 の結果を引用する）

## 全 Gate 共通契約

各 Gate は以下のいずれかの判定結果を返す。

### 判定結果

| 結果 | 意味 | 後続アクション |
|------|------|---------------|
| `pass` | 全検査観点を満たす | 次フェーズへ進行 |
| `warn` | 構造は保たれているが改善推奨事項がある | 進行可能（警告を併記） |
| `fail` | 構造的欠陥、重大乖離、未達項目がある | 失敗原因を分類し、原因別処理に応じて処置する。実装不具合は正規所有工程の修正ループ〔case-run 差し戻し〕、証拠不足は証拠再取得、上流成果物の投影・整合不備は正規所有工程への差し戻し。人間判断へ移行するのは正規情報源間の未解決規範矛盾、人間に留保された新しい判断の場合のみ |
| `partial` | 一部検査が未完了、判定保留 | 残余検査の証拠を再取得して判定を完了する（証拠不足の自動回復）。運用上の介入が必要な場合はその旨を報告する |

### pass/ warn/ fail の運用

- QG-1/ QG-2/ QG-3 は `pass`/ `warn`/ `fail` の 3 値を使用する。
- QG-4 は最終受け入れの二値性が強く、`pass`/ `fail` を基本とする（`partial` は CI 保留等の例外的状況のみ）。
- `partial` は判定に必要な証拠が取得できない場合のみ使用し、推論不足の言い訳にしない。

### 判定結果と遷移の写像

Verifier の verdict は `pass`/ `warn`/ `fail`/ `partial` の 4 値であり（「判定結果」節）、Gate predicate への写像は次のとおり。

| verdict | Gate predicate への写像 |
|---------|------------------------|
| `pass` | 遷移可 |
| `warn` | 遷移可（対応記録コメントへの記録を条件とする） |
| `fail` | 遷移不可 |
| `partial` | 判定保留として遷移不可（残余 Obligation の解消後に再判定が必要） |

QG-4 は `partial` を不可として扱い、再判定は当該 close 内で完了させる。
QG-1〜QG-4 は lifecycle 級 semantic Gate であり、遷移に直接接続せず、lifecycle-state-machine の deterministic gate predicate 接続点（唯一の接続点）を経由して遷移を制御する。
遷移接続点は lifecycle-state-machine の deterministic gate predicate 接続点であり、QG-1〜QG-4 はこれを経由して遷移を制御する。

### Evidence-First 原則

全 Gate の判定は**証拠（evidence）に基づく**。
推測、記憶、暗黙前提で判定してはならない。

### 証拠の種類

| 証拠種別 | 例 | 取得方法 |
|---------|---|---------|
| 機械的証拠 | ファイル存在、チェックボックス構文、テーブル列数、CI 終了コード | ツール呼び出し（Read/ Grep/ Glob/ gh CLI）で取得 |
| 構造的証拠 | frontmatter 形式、必須セクション有無、Decision 記録有無 | Read tool で対象ファイルを読み取って確認 |
| 推論証拠 | チェックボックスの測可能性、乖離の重大度、網羅性 | 本スキルの基準を適用してエージェントが推論 |

### 証拠の記録

判定結果には、どの証拠に基づき判定したかを明示する。
特に `warn`/ `fail` 判定時は根拠となる証拠を報告に含める。

### 証拠分類と Verifier 分類の直交

「証拠の種類」節の証拠 3 分類（機械的/ 構造的/ 推論）は Evidence の属性であり、Verifier 分類（deterministic/ semantic）とは直交する。
構造的証拠はいずれの Verifier からも生成され得る。
二つの分類を 1:1 対応として扱わない。

### Gate 結果フォーマット

各 Gate の判定結果は以下の形式で報告する。

```markdown
## QG-{N}: {Gate名}

- **判定**: pass / warn / fail / partial
- **対象**: {検査対象成果物}
- **証拠**: {判定根拠}
- **推奨アクション**: {pass: 進行 / warn: 警告併記して進行 / fail: 失敗原因分類と差し戻し先}
```

### QG-3 の拡張フォーマット

QG-3 は乖離検出結果を含むため、上記に加えて乖離報告を付加する。
詳細は `qg-3-implementation-deviation.md` の報告フォーマットを参照。

### 完了条件単位の評価区分と Gate 判定値の写像境界

完了条件単位の評価は、次の 4 値の評価区分を取り得る。

| 評価区分 | 意味 |
|---------|------|
| `pass` | 当該条件を証拠で達成判定した |
| `fail` | 当該条件の未達・未証明 |
| `blocked` | 当該条件の判定に必要な証拠が取得できない。残余証拠の取得後に再判定する |
| `not applicable` | 正規契約上の根拠をもって当該条件が対象外と判定された |

この評価区分は完了条件単位の評価値であり、Gate の判定値（`pass`/ `warn`/ `fail`/ `partial`）ではない。
新しい結果状態を追加しない。
Gate 判定値への写像は上の「判定結果と遷移の写像」であり、本節は写像境界のみ扱う。

- 必須条件の未達・未証明を Gate 全体の `warn` で通過させない
- 完了条件単位の評価を既存の Gate 判定結果・Issue 状態と混在させない。完了条件の達成判定を既存の Gate 判定の結果で代替しない
- `not applicable` の判定には正規契約上の根拠を要求する。根拠の確認手順は QG-4 の not applicable 根拠確認（qg-4-final-acceptance.md）を参照する

### 受け入れ義務保存の機構追加禁止

受け入れ義務保存（正規契約からの検証義務導出と完了判定への適用）の実現に際して、次の機構を追加しない。

- 新しい中央判断ルーター
- 恒久的な受け入れ義務台帳
- 新しい品質ゲート
- 新しい結果状態

検証義務の導出と適用は既存の QG-1〜QG-4 判定手順、既存の証拠チャネル（Gate 結果コメント、PR 本文検証差分、SSoT コメント）で実現する。
既存責務だけでは実現不能と判明した場合は自動的に機構を追加せず、追加設計判断として停止する。

## 共通の検査原則

### 1. 局所性の原則

各 Gate は配置コマンドのフェーズ内で完結する。
次フェーズ、前フェーズの成果物を再検証しない（ただし直前フェーズの出力を入力として参照するのは可）。

### 2. 委譲接続点の尊重

サブエージェントに探索を委譲する場合、サブエージェントは**候補、根拠のみを返し、判定の確定は親エージェントが行う**。
サブエージェントが Gate の最終判定を下さない。

### 3. 修正の所有境界

全 Gate で、fail 判定後の修正そのものを Gate が所有しない（品質ゲート所有境界の規定）。
Gate は証拠、合否判定、乖離・失敗原因の分類と推奨アクションの提示を所有する。修正の実行は正規所有工程（実行担当サブエージェント委譲内の自律修正ループ、または case-run 差し戻し後の修正ループ）に任せる。
例外は実行担当サブエージェント委譲内の自律修正ループ（test-fix ループ: CI/lint 失敗の機械的再試行）のみで、これは Gate の外にある。

### 4. トレーサビリティ対応関係の参照

Gate が成果物と要件の対応関係（coverage、impact、check）を参照する場合、対応関係は decision / design / implementation / verification の4役割で表現される役割付きモデルを前提とする。

- Decision 対応は任意役割であり、Decision 対応の欠落を Gate 不合格の理由にしない（Decision 欠落非計上）
- Design 対応と implementation 対応は全要件行で必須、verification 対応の要否は検証スコープポリシー（project の `traceability/policy.yaml`）が決定する
- 対応関係の参照・検査の実行手順と検査結果の解釈は `agentdev-traceability` スキルを参照する

## 各 Gate の Gate レベル合否基準

### QG-1: Definition Integrity Gate

- **pass**: 上記 1〜12 の全てを満たす。
- **warn**: 構造は保たれているが改善推奨事項がある（主に観点 3 の粒度、観点 6 の境界曖昧候補、観点 7 の安定契約例外適用境界、観点 8 の推奨アクション未確認、観点 9 のユーザー承認未確認、観点 12 の対応づけ曖昧）。進行可能。
- **fail**: 構造的欠陥がある（観点 1, 2, 5, 6, 7, 8, 9, 10, 11, 12 の fail）。req-define へ差し戻し。

### QG-2: Acceptance Criteria Coverage Gate

- **pass**: 検査観点 1〜9 の全てを満たす。全必達要件が完了条件に traceable に対応づけられ、数値閾値と対象外整合性も確認済み、artifact-specific quality control の投影も検証済み、受け入れ義務の投影完全性・評価範囲・検証義務の確定可能性も確認済み。legacy Issue（Execution Contract 必須セクション不存在）は観点8を適用せず観点1〜7、9で判定する。
- **warn**: 対応づけはあるが表現が曖昧、または一部網羅性に疑義がある、閾値根拠が曖昧、完了条件の評価範囲の記述が曖昧。Issue 作成可能（警告併記）。
- **fail**: 必達要件の完了条件への対応が欠落している、完了条件セクション自体が欠けている、到達不能な数値閾値が設定されている、対象外と矛盾するテスト戦略が含まれる、必須品質能力が test strategy に反映されていない、完了条件が必須能力の呼出自体を完了状態としている、対応先のない受け入れ義務が存在する、検証義務が確定できない完了条件が存在する。Issue 作成前に req-define 差し戻しを推奨。

### QG-3: Implementation Deviation Gate

- **pass**: `no-deviation`。実装は Issue/ REQ/ Decision/ Design/ work plan に整合。
- **warn**: 軽微乖離のみ（`scope-creep` 等）。そのまま進行可能（乖離内容を実装記録に併記）。
- **fail**: 重大乖離あり（`impl-bug`/ `spec-bug`）。失敗原因を分類して報告する。修正の実行は Gate が所有せず、impl-bug は case-run 修正ループ、spec-bug は case-revise 経路という正規所有工程へ任せる。fail 判定は PR 化を不可とする。人間判断へ移行するのは正規情報源間の未解決の規範矛盾、または人間に留保された新しい判断の場合のみ。

### QG-4: Final Acceptance Gate

- **pass**: 上記 1, 2, 6, 7, 8, 11, 12 を満たし（3, 4, 5, 9 は warn 以下、10 は検証義務がリポジトリ全体の試験を要求する対象ではフル suite 機械受理を必須とし、試験範囲を選択した case では選択範囲の実行・除外記録を必須とする）、マージ可能。
- **fail**: 観点 1（未達チェックボックス）、観点 2（CI 失敗）、観点 6（test strategy 未処理項目）、観点 7（機械横断是正の再 grep 証拠未記載）、観点 8（PR 範囲 vs 全体の評価スコープ決定不能、または決定スコープで未達）、観点 10（検証義務がリポジトリ全体の試験を要求する対象でのフル suite 機械受理基準の記録欠落・由来不明 fail の残存、試験範囲選択 case での実行・除外記録の欠落・根拠のない除外・省略された実行義務、明示要求がある case での範囲縮小による全試験未確認）、観点 11（正規契約に根拠のない非該当化、独自必須化、合格申告依存の判定、単一手段の全義務代替、根拠のない not applicable）、観点 12（形式的一致のみの達成証拠、評価範囲を被覆しない反例探索、工程状態の循環利用、反例の分類のみによる達成扱い、同等性未確認の検証方法変更、必須未達の残存または warn 通過、親横断義務未成立での Epic/Root close）。構造化エラーで停止。
- **partial**: CI pending 等、判定に必要な証拠が未取得。証拠取得後に再判定。

QG-4 は最終受け入れの二値性が強く、`pass`/ `fail` を基本とする。
`partial` は CI 保留等の例外的状況のみ。

## 責務境界

本スキルは**判定基準の提供と判定結果の提示**に限定する。

- **本スキルが行うこと**: 各 Gate の pass/warn/fail 判定、乖離の分類（QG-3）、推奨アクションの提示。判断方法の帰属: 判定は機械的証拠の突合（決定的処理）と確定済み検査観点の適用（閉じた意味評価）で構成し、乖離・失敗原因の分類は確定済み分類基準からの導出（決定的処理）である。確定権限: 判定・分類とも正規契約（検査観点・分類基準）からの導出であり、Gate が人間判断を取得しない
- **本スキルが行わないこと**: ファイル編集、REQ 更新、Issue チェックボックス更新、PR 作成、マージ、テスト実行。fail 判定後の修正の所有（正規所有工程の責務）

### QG-3 と docs 全体レビューの関係

QG-3 は実装と Issue/ REQ/ Decision/ Design/ work plan の乖離検出ゲートであり、docs 全体の意味レビューの代替ではない。
docs 全体の意味レビューは inspect-docs workflow（backlog-auto stage 1 駆動）が担う。

### case-revise 連携

QG-3 は乖離の分類と推奨アクションの提示までを責務とし、再合意済み Definition 変更の最終反映は case-revise（ユーザー承認入力）に委譲する。
乖離分類 → case-revise フラグの mapping は `references/qg-3-implementation-deviation.md` を参照。

## 自動ループバック禁止

QG-3/ QG-4 の fail 判定時、エージェントは失敗原因の分類と推奨アクションを提示する。Gate 自身は差し戻し・修正を実行せず、修正の実行は正規所有工程（case-run 修正ループ、case-revise 等）へ任せる。人間判断へ移行するのは、正規情報源間の未解決の規範矛盾がある場合、または人間に留保された新しい判断である場合のみ。

## bun test フル suite 正規形の所有

検証義務がリポジトリ全体の試験を要求する対象（試験範囲を安全に限定できない案件、利用者または正規契約による明示要求、正式リリースのリリース対象コミット）における QG-4（full integrity suite 合格基準）では、bun test フル suite 正規形（正規ランナー構成確認前置・3 cwd 分割実行・./ prefix・環境ラベル）を本スキルが品質統制側として所有する。
試験範囲を選択した case（リポジトリ全体の試験を明示要求しない case）では、選択した検証範囲の実行対象・結果・除外根拠の記録（変更対象と関連試験の対応づけを含む）を要求範囲成立証明として要求し、フル suite の一律実行を完了条件としない。明示要求がある案件で選択機構による範囲縮小が行われ、全試験の実施・受理が確認できない場合は完了を拒否する。
要求範囲成立証明の記録様式の帰属先は既存の証跡チャネル（PR 本文検証差分セクション、verify-only closure では SSoT コメント）であり、新しい証跡基盤を追加しない。bun test 実行形態の統一に係る実行形態契約とフル suite 正規形の所有権を侵食しない。
正規形の定義は [qg-4-final-acceptance.md](references/qg-4-final-acceptance.md)「bun test フル suite 正規形（実行形態契約）」を参照。
フル suite の受理判断は機械受理基準（正規ランナー構成確認・正規形実行記録・環境ラベル・件数突合・fail 全件由来分類の記録存在検証、由来不明 fail 0 件）により行う。
手動判断（記録を伴わない裁量判断）で受理しない。
基準の定義は同ファイル「機械受理基準」を参照。
テスト環境前提（worktree 構造的制約、依存パッケージ未伝播、bun install 前置）は `agentdev-git-worktree` の worktree 構造的制約を参照する。

## See Also

- 本スキルの観点別判定基準は Quality Gate 一覧表の各 Gate の reference（qg-1-definition-integrity.md、qg-2-acceptance-criteria-coverage.md、qg-3-implementation-deviation.md、qg-4-final-acceptance.md）
- **agentdev-workflow-req-define**: 要件分析手法、チェックボックス品質基準（QG-1 の基準）
- **agentdev-workflow-lifecycle**: work_type 判定、フェーズ定義、レビュー NG 対応手順（QG-3 結果の消費先）
