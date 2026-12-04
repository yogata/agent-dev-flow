---
name: agentdev-req-analysis
description: Provides requirement analysis methods with quality criteria and Decision threshold judgment. USE FOR: analyzing requirements, defining acceptance criteria, evaluating requirement completeness. DO NOT USE FOR: creating requirement files, architecture decision evaluation, implementation planning.
---

# 要件分析スキル

要件分析のための**知識ベース**である。
分析観点、品質基準、定義を提供し、壁打ちフェーズでの壁打ち品質を担保する。

- **このスキル（知識）**: 分析観点、品質基準、定義
- **適用先**: 要件定義プロセス全般（壁打ち、Issue作成、実装検証）

---

## 入力

- RU（採用済み成果物）、セッションコンテキスト、明示入力ファイル。エラー・ログ・障害情報、外部課題、finding も入力種別として扱う（`standard-lifecycle` Design「req-define の入力意味と要件化責務」節）

## 出力

- 要件doc候補（draft）: 目的、要件テーブル、適用範囲、Design候補セクション、`draft-meta`（spec-candidates, split-forecast 含む）
- 壁打ち出力: Confirmed / Inferred / Unknown / User Decision / Out of Scope の5分類と根拠

## 副作用

- なし（知識ベース）。REQ/Decision ファイル操作は `agentdev-req-file-manager`、`agentdev-decision-file-manager` が担当する

## 責任境界

- **扱う**: 分析観点、品質基準、壁打ちメソドロジー、REQ/Design 境界判定基準、Decision 閾値判定ブリッジ、アーキテクチャ助言サブエージェントの委譲契約（実行条件、相談入力の 5 要素テンプレート、出力の 4 ラベル soft-contract、親エージェントの分類権限、利用不可時のブロッカー報告）、変更誘発境界リスク分析（5観点境界からの case-specific risk 導出、リスク導出規則の参照契約と不在時挙動、test strategy への投影）、検証手段の質基準（production-equivalent verification の一般原則と test strategy 設計時点への適用、完了時点の証跡契約を正規所有する要件群との時点分担）、プロジェクト知識の参照観点（docs/knowledge/ 配下の知識を判断材料へ加える適用条件判定と知識不在時の分析続行）
- **扱わない**:
  - REQファイルの採番、CREATE/APPEND/UPDATE、frontmatter更新、README更新（→ `agentdev-req-file-manager`）
  - コードレベルの work plan（実装計画、タスク分割等の確定）（→ case-auto 内部 lifecycle 段階 case-run の work plan）。どの実現面を変更すべきかの確定は req-define 責務であり case-run へ先送りしない（実現面確定の先送り禁止）
  - Decisionファイルの作成、更新（→ `agentdev-decision-file-manager`）。Decision閾値に達する判断候補の抽出は行うが、ファイル操作は扱わない

## 常に守る不変条件

- 要件doc（目的/要件/適用範囲）に反映できるのは Confirmed のみ。Inferred/ Unknown は混入しない
- 要件成立に必要な Unknown が残存する場合、壁打ちを終了しない
- 状態要件と反映作業を分離する（現行 REQ の要件行に作業手段語を混入させない）
- Design 等に配置すべき要件行候補を REQ 要件行に残留させず、Design候補セクションへ分離する
- 主たる文意は肯定文で記述する（文書品質契約の肯定文規定に準拠）。否定文は境界条件、例外、補足として併記する

## 主要な判断順序

1. 入力データの性質に応じた分析フレームで全体構造を先行提示（論点漏れ、手戻り防止）
2. 未決分岐を依存順（目的 → 対象 → 対象外 → 責務境界 → 粒度 → 永続化 → 判定基準）に解消
3. evidence-first で証拠ベース解決を優先し、ユーザー質問は最後（1問1論点）
4. 回答を5種（Confirmed/ Inferred/ Unknown/ User Decision/ Out of Scope）に分類し、Confirmed のみ要件docへ射影
5. 状態要件に REQ/Design 境界判定を適用し、Design候補を `draft-meta.spec-candidates` へ分離
6. REQ 健全性メトリクスを補助情報として計上し、SPLIT 予兆を意味評価して `draft-meta.split-forecast` に記録
7. 変更誘発境界リスク分析により5観点境界から case-specific risk を導出し、test strategy 定義の入力として提示する
8. test strategy 定義時に検証手段の質基準（production-equivalent verification）を適用し、検証手段が対象リスクに関係する実行・依存・環境境界を十分再現することを確認する

## プロジェクト知識の参照観点

要件分析・壁打ちでは、docs/knowledge/ 配下のプロジェクト知識（プロジェクト固有の再利用可能な判断材料）を判断材料として参照できる。
参照は docs/knowledge/ を正規知識領域とし、利用可能なハーネスの探索能力を通じて関連知識を検索する。Project Knowledge の所有と workflow 利用の要件が正規所有する利用契約に従い、知識の探索のために ADF 独自の検索機構を追加しない。
知識の適用条件が分析対象に一致する場合のみ、判断材料へ加える。
知識が不在の場合、または適用条件が一致しない場合は ADF core の一般規則のみで分析を実行する。分析を省略しない（変更誘発境界リスク分析の要件が正規所有する知識不在時の分析省略禁止に従う）。
知識の存在を理由に REQ/Decision/Design への確認を省略しない。

## アーキテクチャ助言サブエージェントの委譲契約

req-define が要件を確定する前にアーキテクチャ上の影響を確認するため、アーキテクチャ助言サブエージェント（harness 側で選定）へ委譲する際の契約を本スキルが所有する。助言は判断材料であり、最終的な分類と確定は親エージェントが行う。委譲契約の様式の正規所有は delegation-contracts Design であり、本節は ADF 固有の接続要点を記述する。アーキテクチャ助言サブエージェントはファイル編集主体ではなく、ドラフト、REQ、Decision、Design、Issue、PR を直接更新しない。

### 実行条件

req-define は次のいずれかに該当する場合、ドラフト完了前かつ Decision 判断の確定前にアーキテクチャ助言サブエージェントへ確認する。

- 既存 REQ、Decision、Design との衝突可能性
- 新規 Decision 作成または既存 Decision 更新の候補
- command、skill、workflow、docs の責務境界変更
- 外部実行手段、OpenCode プラグイン、サブエージェントの責務境界への影響
- 複数コマンドにまたがるアーキテクチャ判断
- ユーザー合意だけでは技術的妥当性を確定しづらい場合

呼出位置は req-define の要件展開の後、Decision 判断の前である。Decision 判断が確定した後の確認は対象外である。

### 相談入力の標準テンプレート

親エージェント（req-define）が次の 5 要素の標準テンプレートで入力を組み立て、欠落要素がないか確認してから渡す。

| 要素 | 内容 |
|------|------|
| 要件候補 | 今回確定しようとする要件行候補、対象範囲 |
| 衝突候補 | 既存 REQ、Decision、Design との矛盾、責務境界変更候補 |
| Decision 候補 | 新規 Decision 作成または既存 Decision 更新の候補 |
| 既存 Decision との関連 | 既存 Decision との意味的重複、適用範囲の重なり、relates-to 関係 |
| 親エージェントの判断質問 | アーキテクチャ助言サブエージェントに答えてほしい具体的質問、未決分岐 |

Design 分離候補は要件候補、衝突候補に付随情報として併記し、独立要素とはしない。

### 出力の 4 ラベル構造（soft-contract）

アーキテクチャ助言サブエージェントへの出力を 4 ラベル構造で要求する。ラベル構造は soft-contract とし、厳格なスキーマ検証を導入しない。アーキテクチャ助言サブエージェントは推奨方針、設計リスク、Decision 要否判断、衝突解消方針、根拠ファイル、確信度を助言内容として含め、各助言にラベルを付ける。最終的なラベル分類の権限は親エージェントが保持する。

| ラベル | 意味 | 親エージェントの扱い |
|--------|------|---------------------|
| 確定事項 | 既存文書またはユーザー合意で裏付けられた内容 | ドラフト本文へ反映可能 |
| 推定事項 | 裏付けがなく推定に留まる内容 | 確定事項としてドラフトへ混入させない |
| ユーザー確認事項 | ユーザー合意が必要な内容 | ユーザーへ確認する |
| ブロッカー | 解決不能な未決事項 | ブロッカーとして報告する |

### 親エージェントの分類権限と利用不可時の取り扱い

- 親エージェントはアーキテクチャ助言サブエージェントが付けたラベルを参考にしつつ、最終的な分類を自身で確定する
- 既存文書またはユーザー合意で裏付けられていない内容を要件本文へ確定事項として混入させない
- 未決事項が残る場合、req-define は要件doc生成へ進まず壁打ちへ差し戻す
- 外部助言エージェントが利用できない状態で実行条件に該当する場合、req-define はブロッカーとして報告し、静かにスキップしない

### 非対象

| 非対象 | 責務主体 |
|--------|----------|
| 実装実行 | case-run（`agentdev-case-run-execution-adapter`） |
| 実行計画確認（実装開始前） | 外部実行基盤（利用時） |
| Decision 判断の確定、記録 | req-define 親エージェント（`agentdev-decision-file-manager`） |
| ファイル編集 | 親エージェント、各コマンド |

### 起動方法

アーキテクチャ助言サブエージェントの具体的な起動方法、委譲時最小契約、相談プロトコルの具象、利用不可時の取り扱いの詳細は [references/architecture-review-delegation.md](references/architecture-review-delegation.md) 参照。配布物は起動手段を固定せず、各 harness が AGENTS.md および references/<harness>.md で選定した起動方式に従う。

## reference選択表

通常経路で全 reference を無条件読込しない。
必要な条件に応じて読む reference を選択する。

| 条件 | 読む reference |
|---|---|
| 要件展開の観点、完了条件、境界条件、必達要件記述、要件行の品質観点（要件性チェックリスト、1行1関心、肯定文主文、粒度、配置妥当性）、状態要件/反映作業分離、REQ/Design 境界判定基準、チェックボックス品質基準、Decision 閾値判定ブリッジ、分析フレーム選択、両面分析規定、変更誘発境界リスク分析、構成変更とタスク依存の相互作用確認、検証手段の質基準が必要な場合 | [references/analysis-viewpoints.md](references/analysis-viewpoints.md) |
| 壁打ちメソドロジー詳細（未決分岐の抽出と整理、質問運用ルール、回答分類と反映、Unknown 取扱い、既存メソドロジー再構造化、既存REQ/Decision の定量的照合、サブエージェント調査委譲スコープ絞り込み、APPEND precedent 利用）が必要な場合 | [references/wall-methodology.md](references/wall-methodology.md) |
| req-define 詳細ゲート（分類ゲート、Design候補抽出、文書分類妥当性検証、SPLIT 予兆の意味評価、Decision 禁止ゲート、複数RU処理、Epic規模記録）を実行する場合 | [references/req-define-detailed-gates.md](references/req-define-detailed-gates.md) |
| req-define Step1 セッションコンテキスト検知手順が必要な場合 | [references/session-context-detection.md](references/session-context-detection.md) |
| サブエージェント調査委譲スコープ絞り込みの詳細（キーワード抽出、glob/grep 前処理、priority targets 構築）が必要な場合 | [references/investigation-scope-refinement.md](references/investigation-scope-refinement.md) |
| test strategy の数値閾値記述ガイドが必要な場合 | [references/test-strategy-numeric-threshold-guide.md](references/test-strategy-numeric-threshold-guide.md) |
| pass_criteria 記述ガイドが必要な場合 | [references/pass-criteria-writing-guide.md](references/pass-criteria-writing-guide.md) |
| verification log 記述形式が必要な場合 | [references/verification-log.md](references/verification-log.md) |
| アーキテクチャ助言サブエージェントへの委譲（起動方法、委譲時最小契約、相談プロトコル具象、利用不可時の取り扱い）が必要な場合 | [references/architecture-review-delegation.md](references/architecture-review-delegation.md) |

## 所有 template の入口

要件定義テンプレート: @.opencode/skills/`agentdev-req-file-manager`/templates/doc_requirement.md

テンプレート構成:
- **frontmatter**: `id`, `title`, `created`, `updated`
- **必須セクション**: `目的`, `要件`（テーブル形式）, `適用範囲`（対象/対象外）
- **補助セクション（任意）**: `Design候補`（req-define が分離した Design 相当行と想定配置先 Design を記載。Definition 保存内部責務が REQ ファイル保存時に除去し、Design 保存で消費する）

## STEP model 連携（Capability Skill 横断抽出契約、責務3層分化と1:N分割原則）

本スキルは Capability Skill として、req-define / case-run 等の Workflow Skill が所有する STEP から呼び出される（`<workflows/workflow-skill-model>` Design）。
本スキル自身は STEP を所有しない。

### 呼出元 STEP と Input Resolution

呼出元 STEP は本スキルへの入力（RU、セッションコンテキスト、明示入力ファイル）を Input Resolution（`<foundations/durable-state-and-recovery>` Design）に従って解決する。
優先順位: (1) SSoT 再構成（docs/ 配下の永続文書）、(2) identifier 保持（RU-ID、REQ-ID、Issue番号）、(3) 最小 scalar、(4) runtime artifact（要件doc draft、検出事項等、一時成果物のライフサイクル契約）。

本スキルの出力（要件doc候補、壁打ち出力）は runtime artifact に分類され、呼出元 STEP の result evidence および次 STEP の Input Resolution 入力として扱われる。
STEP reference 8 要素は `<foundations/durable-state-and-recovery>` Design 参照。

## See Also

- **agentdev-req-file-manager**: REQファイルの作成、追記、更新、分割操作とバリデーション
- **agentdev-decision-file-manager**: Decision 判定基準、ライフサイクル定義
- **agentdev-workflow-lifecycle**: agentdev-*ワークフロー統括ハブ（フェーズ定義、SSoT遷移、パターン判定）
