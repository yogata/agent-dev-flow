# キャプチャ境界（Intake/ Learning 境界定義）

AgentDevFlow コマンド群における Intake/ Learning キャプチャの責務境界を定義する一次参照。

## キャプチャ候補の定義

- **Intake 候補**: 積み残し作業、バグ、設定不備、ドキュメント矛盾など、具体的な修正対象が特定できる作業候補。
- **Learning 候補**: 再発防止に向けた知見、判断基準、運用ルール（予防策、判断ミスの分析、手順漏レの気づきなど）。

## 分割ルール（観測の分割）

単一の観測から Intake 内容と Learning 内容の両方が得られる場合、別々の成果物に分離する。

| 内容の性質 | 向け先 | 理由 |
|---|---|---|
| 具体的な修正対象 | Intake 候補 | 具体的作業は Intake ワークフローが管理 |
| 再発防止知見 | Learning 候補 | 知見の蓄積、昇華は Learning パイプラインが管理 |
| 両方含まれる | 両方に分割 | 1観測 = 最大 1 Learning 項目 + 1 Intake 項目 |

**禁止事項**: Intake/ Learning を混ぜた単一成果物を作成してはならない。

分類に迷った場合の判断質問: (1) 具体的な修正対象が特定できるか → Intake 候補。

キャプチャ非対象: Issue 完了条件内の作業、既に REQ として扱われている内容、ユーザーの新規要望（req-define で扱う）、推測のみで実観測のない内容。

## PR 本文 = 唯一のキャプチャ引き継ぎ

`case-run` から `case-close` へのキャプチャ情報の引き継ぎは、**PR 本文のみ**を経由する。

- PR 本文セクションは `## Findings / Capture候補`（`### intake` と `### learning` 小見出しを含む）
- case-run の責務は本筋外の検出事項を PR 本文に記録すること（`.agentdev/` の直接変更は禁止）。
- **禁止事項**: case-run が一時会話コンテキスト、ローカル変数、中間ファイル経由でキャプチャ情報を case-close に渡すこと

## コマンド責務境界

| コマンド | キャプチャ関与 | 詳細 |
|----------|-------------|------|
| case-run | **記録のみ** | 本筋外の検出事項を PR 本文に記録。backlog の inbox 直接変更は禁止 |
| case-close | **回収、保存** | PR 本文から Intake/ Learning を分離回収。自身の実観測も分割ルールに基づいて保存。ユーザーに「学びがあるか」質問禁止 |
| Definition 保存内部責務（case-ready / case-revise） | **原則非関与** | 通常はキャプチャを行わない。例外: REQ 再構成 Intake（`.agentdev/backlog/intake/inbox/req-restructure/**`）のみ生成可能 |
| case-open | **非関与** | Intake/ Learning キャプチャを行わない |
| case-auto | **委譲** | 構成コマンド（case-run/ case-close）の責務境界に従う。case-auto 固有のキャプチャ振る舞いは持たない |

## Subagent 委譲プロトコルの MUST NOT DO 記載要件

subagent 委譲を実施する agentdev command（case-auto、case-open、case-run、case-revise、case-close）は、委譲 prompt に MUST NOT DO セクションを必須で記載する。

- `.agentdev/backlog/intake/`、`.agentdev/backlog/learning/` の直接変更の禁止（case-run/ case-close 責務外の command も含む）
- 当該 command 責務外のファイル作成、 REQ/ Design/ src の直接修正の禁止
- capture 情報を一時会話コンテキスト、ローカル変数、中間ファイル経由で引き継ぐことの禁止（PR 本文経由のみ許可）

委譲プロトコルと category 設計の詳細は [harness-delegation](harness-delegation.md)「委譲プロトコルと category 設計」節参照。

## 委譲可否 probe と Inability 記録

case-run は委譲起動前にハーネス能力を probe し、委譲可否を判断する。

- Inability は委譲不可と判定した時点で、実装作業の冒頭（worktree 作成後、実装開始前）に明示する。
- キャプチャ分類は既存の分割ルールに従う: ハーネス制約そのものは Learning 候補、特定 Issue での影響は Intake 候補

## See Also

- **agentdev-workflow-learning-promote**: learning capture 公開知識節（Learning 抽出の 13 項目形式、実観測ベース原則）
- **agentdev-workflow-lifecycle**: 分割ルールの上位概念（Intake/ Learning 境界）
- **agentdev-workflow-templates**: PR 本文テンプレート（`pr_desc.md`）
