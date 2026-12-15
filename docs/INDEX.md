<!-- ADF-COVERS(implementation): REQ-010-078, REQ-091-003, REQ-125-011, REQ-129-002 -->
# ドキュメント入口

AgentDevFlow の基本原則と管理方式は [DEC-001](decisions/DEC-001.md) と [憲章](guides/charter.md) を参照。
現行の REQ/Decision は `REQ-NNN`、`DEC-NNN`（3桁ゼロ埋め）のIDを使用する。

## 現在像への導線

第4世代（v4）の現在像を定義する正規文書への導線は次のとおりである。

- 憲章と責務境界: [DEC-001](decisions/DEC-001.md)、[憲章](guides/charter.md)
- 三層責務と標準運用モデル: [REQ-088](requirements/REQ-088.md)、[Operating Model](designs/foundations/operating-model.md)、[DEC-053](decisions/DEC-053.md)
- Project Contract の論理ビューと再構成方法: [REQ-088](requirements/REQ-088.md)、[ADF v4 Operating Model](designs/foundations/operating-model.md)「Project Contract の論理ビュー」節
- 標準入口と標準実行: [クイックスタート](guides/quickstart.md)、[要件定義 → Case実行フロー](guides/req-case-flow.md)。req-define と backlog-auto が要求入口、case-auto が標準実行
- 判断方法と確定権限の分離、人間判断境界: [REQ-096](requirements/REQ-096.md)、[DEC-048](decisions/DEC-048.md)
- REQ / Decision / Design / Knowledge / Report / Guide の文書責務: [REQ-001](requirements/REQ-001.md)、[プロジェクトドキュメントと Design](guides/project-docs-and-specs.md)

採用済み（`status: accepted`）の v5 基盤と v5.1 の正規文書への導線は次のとおりである。

- v5 基盤（工程・成果物モデル、追跡・品質検証、有限実行、移行境界）: [REQ-104](requirements/REQ-104.md)〜[REQ-109](requirements/REQ-109.md)、[DEC-053](decisions/DEC-053.md)〜[DEC-056](decisions/DEC-056.md)
- v5.1（工程駆動コラボレーション、工程遷移・双経路併存）: [REQ-110](requirements/REQ-110.md)、[REQ-111](requirements/REQ-111.md)、[DEC-057](decisions/DEC-057.md)、[DEC-058](decisions/DEC-058.md)

## 要件

各 REQ の詳細は各 REQ ファイル本文を参照。

- [要件インデックス](requirements/INDEX.md)

## Decision

現行 Decision は [Decision インデックス](decisions/INDEX.md) を参照する。

## 設計（Design）

Design は 3 層構造（commands / skills / workflows）と基盤 6 ドメイン（foundations / responsibilities / quality / integrity / local / authoring）を持つ。
詳細は [Design インデックス](designs/INDEX.md) 参照。

### 横断 Design（`designs/workflows/`）

- [Workflow Skill Model](designs/workflows/workflow-skill-model.md)
- [サブエージェント委譲契約（v4）](designs/workflows/delegation-contracts.md)
- [キャプチャ境界](designs/workflows/capture-boundaries.md)
- [Issue タイトル記述規則](designs/workflows/issue-title-policy.md)
- [Case Issue 工程記録モデル](designs/workflows/issue-lifecycle-records.md)
- [ADF v4 標準ライフサイクル](designs/workflows/standard-lifecycle.md)
- [ADF v4 ライフサイクル状態機械（二層状態モデル・階層合成・内部 lifecycle 対応）](designs/workflows/lifecycle-state-machine.md)
- [ADF v4 継続コラボレーションループ](designs/workflows/collaboration-loop.md)
- [ADF 工程駆動コラボレーションモデル](designs/workflows/phase-driven-collaboration-model.md)
- [ADF 工程遷移・独立レビューと双経路併存モデル](designs/workflows/phase-transition-and-coexistence-model.md)
- [検証に伴う一時資材の取扱いと後片付け責任](designs/workflows/verification-resource-lifecycle.md)

### command Design / skill Design

- [command Design 一覧](designs/commands/)：各 `/agentdev/*` コマンド専用 Design（`_template.md` 含む）
- [skill Design 一覧](designs/skills/)：各 `agentdev-*` スキル専用 Design（`_template.md` 含む）

### 基盤 Design（`designs/{foundations,responsibilities,quality,integrity,local,authoring}/`）

基盤 Design は 6 ドメインで構成する。
各ドメイン直下に主要 Design を置き、詳細・実装固有事項は `references/` サブディレクトリへ分離する。
status（draft / accepted）を含む完全一覧は [Design インデックス](designs/INDEX.md) を正とする。

#### foundations/（基盤モデル）

- [採番管理](designs/foundations/numbering-policy.md)
- [システム仕様](designs/foundations/system.md)
- [文書モデル](designs/foundations/document-model.md)
- [Decision Lifecycle](designs/foundations/decision-lifecycle.md)
- [文書フォーマット規約](designs/foundations/patterns.md)
- [設計原則](designs/foundations/design-principles.md)
- [Project Extensions](designs/foundations/project-extensions.md)
- [harness 分離モデル](designs/foundations/harness-separation-model.md)
- [ADF Operating Model](designs/foundations/operating-model.md)
- [ADF 実装責務境界](designs/foundations/responsibility-boundaries.md)
- [ADF Traceability モデル](designs/foundations/traceability-model.md)
- [マルチホスト原本モデル（共通原本とホスト別接続の分離）](designs/foundations/multi-host-canonical-model.md)
- [ADF durable state と再構成・恢復（配置表・権威移行・部分失敗調整）](designs/foundations/durable-state-and-recovery.md)
- [ADF Runtime 実行モデル（authority 格子・直列化単位・冪等経路・runtime 制御ループ）](designs/foundations/runtime-execution-model.md)
- [ADF 採用規約機構（採用済み工程・成果物規約の宣言・保存・解決）](designs/foundations/adopted-conventions.md)

#### responsibilities/（文書種別、成果物責務）

- [文書種別責務・配置基準](designs/responsibilities/document-type-responsibilities.md)
- [成果物責任表](designs/responsibilities/artifact-responsibilities.md)
- [アーティファクト契約](designs/responsibilities/artifact-contracts.md)
- [REQ 影響マップ](designs/responsibilities/req-impact-map.md)
- [Artifact Quality Control Routing](designs/responsibilities/artifact-quality-control-routing.md)
- [Custom Tool 操作契約](designs/responsibilities/custom-tool-contracts.md)

#### quality/（品質）

- [品質仕様](designs/quality/quality-specs.md)
- [ADF v4 Quality / Verification / Evidence / Gate モデル](designs/quality/quality-gate-model.md)

#### integrity/（整合性契約、ルール）

- [整合性契約](designs/integrity/integrity-contracts.md)
- [整合性ルールカタログ](designs/integrity/integrity-rule-catalog.md)
- [整合性ルール詳細（IR-NNN）](designs/integrity/rules/)
- [ルール所有権マトリックス](designs/integrity/rule-ownership.md)
- [配布物整合性検査ルール](designs/integrity/docs-spec-rebuild-integrity.md)
- [配布依存境界](designs/integrity/distribution-boundary.md)
- [validator 分割基準](designs/integrity/validator-split-criteria.md)
- [Targeted Docs Guard 実装詳細](designs/integrity/targeted-docs-guard-implementation.md)
- [テスト影響範囲検出 gate](designs/integrity/test-impact-detection-gate.md)
- [checker 実行契約と検出基盤規則](designs/integrity/checker-execution-contracts.md)
- [検証エンジン プラグインアーキテクチャ](designs/integrity/integrity-engine-plugin-architecture.md)
- [ローカル検証ゲート（draft）](designs/integrity/local-verification-gates.md)

#### local/（ローカル版 Design）

- [実行時パッケージ境界](designs/local/runtime-package-boundary.md)
- [ローカルIssue共通スキーマ](designs/local/local-case-file.md)
- [導入スクリプトの使いやすさ詳細](designs/local/install-script-usability.md)

#### authoring/（執筆規約）

共通の文章品質基準は [品質仕様](designs/quality/quality-specs.md) が所有する。Skill と Command に固有の執筆規約は [配布成果物の執筆 Design](designs/skills/agentdev-authoring.md) が所有する。

## 知識（Knowledge）

プロジェクト知識（プロジェクト固有の再利用可能な判断材料）は [knowledge/](knowledge/) 配下へ 1知識1 Markdown ファイル（kebab-case slug、固定 ID 採番なし）で配置する。
所有と workflow 利用の契約は [REQ-056](requirements/REQ-056.md) を参照する。

## Report

監査・評価・観測記録は Report として `docs/reports/` へ分離している。
Report は Design インデックスの管理対象外である（`designs/INDEX.md`「Report の分離」参照）。

## ガイド

- [ガイド入口](guides/INDEX.md)
- [憲章](guides/charter.md)
- [クイックスタート](guides/quickstart.md)
- [コマンド選択](guides/command-selection.md)
- [要件定義 → Case実行フロー](guides/req-case-flow.md)
- [Intake / Learning / Backlog フロー](guides/intake-learning-backlog-flow.md)
- [診断・メンテナンス](guides/diagnostics-and-maintenance.md)
- [成果物・状態モデル](guides/artifacts-and-state.md)
- [プロジェクトドキュメントと Design](guides/project-docs-and-specs.md)
- [Consumer Project 導入](guides/consumer-project-setup.md)
- [マルチホスト運用](guides/multi-host-operations.md)
- [トラブルシューティング](guides/troubleshooting.md)
- [Supervisor 環境向け opencode credential 供給ブリッジ導入](guides/supervisor-credential-bridge.md)
- [用語集](guides/glossary.md)
