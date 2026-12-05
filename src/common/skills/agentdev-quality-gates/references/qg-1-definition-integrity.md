# QG-1: Definition Integrity Gate

要件定義フェーズ（req-define/ case-ready/ case-revise）で生成される成果物の構造的完全性を検証する Gate。
本ファイルは QG-1 の判定基準、検査観点を定義する。
共通契約は [common-gate-contract.md](common-gate-contract.md) を参照。

## v4 Quality モデルへの接続

本 Gate は ADF v4 Quality モデル（quality-gate-model Design）の lifecycle 級 semantic Gate 群として再導出された QG-1（Definition Integrity）である。
本ファイルの 3 層は同 Design「再導出結果（lifecycle 級 semantic Gate 群）」表の QG-1 行と次のように対応する。

| 層 | 対応内容 |
|---|---|
| Verification Obligation | Definition（要件doc・Definition Package）が構造完全性・frontmatter 妥当性・未確定内容抑止を満たす |
| Verifier | semantic（機械的検査を部分的に内包） |
| Evidence | 検査ログ・draft 検証記録（機械的証拠・推論証拠） |

- 対象遷移（v4 lifecycle deterministic gate predicate 接続点）: Definition 保存完了時（draft 保存・設計PR化前）
- 判定値と Gate predicate の写像: `pass`/ `warn` で継続可、`fail` は遷移不可。写像の正規定義は quality-gate-model Design「判定値と遷移接続」節と [common-gate-contract.md](common-gate-contract.md)「5 概念への写像」を参照する
- 証拠分類の直交: 上表 Evidence の証拠分類（機械的/ 推論）は Evidence の属性であり、Verifier 分類（deterministic/ semantic）とは直交する。正規定義は quality-gate-model Design「証拠種別と Verifier 分類の直交」節を参照する
- v3 からの処遇: 保持（配置点を v4 遷移へ再錨定。同 Design「QG-1〜QG-4 個別処遇対応表」の QG-1 行）
- 責務分界: Gate の意味契約の正は quality-gate-model Design が所有し、本ファイルは判定観点・検査手順の実行詳細を所有する（二重管理を行わない）

## 配置

| コマンド | 配置ステップ | 対象成果物 |
|---------|-------------|-----------|
| req-define | STEP-3（既存REQ照合、SPLIT予兆の意味評価）〜STEP-10（要件doc確認、ドラフトSPLIT予兆の意味評価） | 要件doc draft（`.agentdev/drafts/req-draft-*.md`） |
| case-ready / case-revise | Definition 保存・確定 | REQ ファイル（`docs/requirements/<REQ-*>.md`）、Decision ファイル（`docs/decisions/<DEC-*>.md`） |

## 検査観点

### 1. REQ/ Design 分類

各要件行候補が「変更後仕様（REQ/Design 相当）」か「反映作業（コマンド実行、ファイル移動等）」か正しく分類されているか。
詳細な分類基準は `agentdev-workflow-req-define` の公開知識節「要件分析の公開知識節」を参照。

- **fail**: REQ にすべき内容が反映作業として扱われている、またはその逆。
- **warn**: 分類は妥当だが境界が曖昧な候補がある。

### 2. Decision ゲート

Decision 候補が REQ/Design 相当でないか（Decision禁止ゲート）。
作業手段 ADR（削除、廃止、移行、統合そのものを主題とするもの）が除外されているか。

- **fail**: REQ/Design 相当の内容が Decision 候補として提示されている。作業手段 Decision が Decision 候補に含まれている。
- **pass**: Decision 候補が技術判断（アーキテクチャ上の決定）を含む。既存 Decision との重複確認済み。

### 3. チェックボックス測可能性

要件doc のチェックボックスが測定可能（measurable）かつ一意（unambiguous）か。
基準は `agentdev-workflow-req-define` の公開知識節「要件分析の公開知識節」の品質基準に従う。

- **fail**: チェックボックスが測定不能（例: 「適切に処理する」等の主観表現のみ）。
- **warn**: 測定可能だが粒度が粗い、または複数の意味を含む。
- **pass**: 各チェックボックスが客観的な達成基準を持つ。

### 4. ドキュメント分類妥当性

各要件の対象ドキュメント種別が document-model Design の Document Classification Policy に適合しているか。

- **fail**: Design にすべき内容が guides に、REQ にすべき内容が Design に、等の分類不適合。
- **warn**: 分類は妥当だが根拠が薄弱。

### 5. 必須セクション完全性

要件doc/ REQ ファイルがテンプレート（`doc_requirement.md`）の【必須】セクションを全て含むか。
Design候補セクション（`## Design候補`）は補助（任意）セクションであり、必須セクションの完全性判定対象外である。

- **fail**: 必須セクション（目的/ 要件/ 適用範囲 等）の欠落。


検査観点 6〜12（REQ/Design 配置判定、Design 候補分離の妥当性、SPLIT 予兆の記録、auto_gate完全性、test_strategy 3要素完全性、受け入れ条件存在、リスク→test strategy 投影完全性）の判定基準は references/qg-1-viewpoints-6-12.md を参照する。

## pass/ warn/ fail 基準

- **pass**: 上記 1〜12 の全てを満たす。
- **warn**: 構造は保たれているが改善推奨事項がある（主に観点 3 の粒度、観点 6 の境界曖昧候補、観点 7 の安定契約例外適用境界、観点 8 の推奨アクション未確認、観点 9 のユーザー承認未確認、観点 12 の対応づけ曖昧）。進行可能。
- **fail**: 構造的欠陥がある（観点 1, 2, 5, 6, 7, 8, 9, 10, 11, 12 の fail）。req-define へ差し戻し。

## 委譲接続点

QG-1 の検査をサブエージェントに委譲する場合:

- サブエージェントは分類候補、測可能性判定候補、根拠のみを返す。
- 親エージェントが pass/warn/fail を確定し、ドラフト反映判断を行う。
- 具体的な委譲接続点は req-define/ case-ready / case-revise の各 Step（分類ゲート、Definition 保存ゲート等）を参照。

## 責務境界

- QG-1 は**判定のみ**行う。ドラフト編集、Definition 保存は req-define/ case-ready / case-revise コマンドの責務。
- QG-1 fail 時は正規所有工程（req-define 等の上流工程）への差し戻しを推奨アクションとして報告する（ADF 判断契約の失敗原因分類と品質ゲート所有境界条項）。Gate は差し戻しの実行を所有せず、ドラフト修正自体は req-define の正規工程（人間判断を含む壁打ち対話）で行う（自動修正禁止）。

## See Also

- [common-gate-contract.md](common-gate-contract.md)
- **agentdev-workflow-req-define**: チェックボックス品質基準、REQ/Design 分類基準
- **agentdev-decision-file-manager**: Decision 判定基準
