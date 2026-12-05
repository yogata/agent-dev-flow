# キャプチャ境界（Intake/ Learning 境界定義）

AgentDevFlow コマンド群における Intake/ Learning キャプチャの責務境界を定義する一次参照。
各コマンドのキャプチャ関連振る舞いは本ファイルに基づく。

## キャプチャ候補の定義

### Intake 候補

具体的な修正対象が特定できる作業候補。

- **性質**: 積み残し作業、バグ、設定不備、ドキュメント矛盾など、具体的なアクションアイテム
- **保存先**: `.agentdev/backlog/intake/inbox/`（Intake ワークフロー経由のみ）
- **後続ルート**: intake-promote workflow → backlog-review workflow → RU（backlog-auto が駆動）

### Learning 候補

再発防止に向けた知見、判断基準、運用ルール。

- **性質**: 予防策、判断ミスの分析、手順漏レの気づきなど、汎用的な知見
- **保存先**: `.agentdev/backlog/learning/inbox/`（learning capture 入口（`agentdev-workflow-learning-promote` 公開知識節）経由のみ）
- **後続ルート**: learning-promote workflow → backlog-review workflow → RU（backlog-auto が駆動）

## 分割ルール（観測の分割）

単一の観測から Intake 内容と Learning 内容の両方が得られる場合、別々の成果物に分離する。

| 内容の性質 | 向け先 | 理由 |
|---|---|---|
| 具体的な修正対象 | Intake 候補 | 具体的作業は Intake ワークフローが管理 |
| 再発防止知見 | Learning 候補 | 知見の蓄積、昇華は Learning パイプラインが管理 |
| 両方含まれる | 両方に分割 | 1観測 = 最大 1 Learning 項目 + 1 Intake 項目 |

**禁止事項**: Intake/ Learning を混ぜた単一成果物を作成してはならない。

## 判断質問

観測内容の分類に迷った場合、以下の質問で判定する:

1. **具体的な修正対象（ファイル、設定、コード）が特定できるか？**
 - YES → Intake 候補の可能性が高い
2. **将来同じ問題を防ぐための知見か？**
 - YES → Learning 候補の可能性が高い
3. **両方の性質を持つか？**
 - YES → 分割ルールに従い両方に分割

## 代表例、非対象例

### Intake 候補の代表例

- 実装中に発見した既存バグ（Issue 完了条件外）
- ドキュメントの矛盾（Design と実装の不一致）
- 設定不備による動作差異
- 今回は対応しないが後で直すべき箇所

### Learning 候補の代表例

- CI 失敗の根本原因と回避策
- テンプレート逸脱の検知方法
- gh/git 操作でのワークアラウンド
- エラー対応時の判断基準

### キャプチャ非対象

- Issue 完了条件内の作業（本筋の実装）
- 既に REQ として扱われている内容
- ユーザーの新規要望（req-define で扱う）
- 推測のみで実観測のない内容

## PR 本文 = 唯一のキャプチャ引き継ぎ

`case-run` から `case-close` へのキャプチャ情報の引き継ぎは、**PR 本文のみ**を経由する。

- **PR 本文セクション**: `## Findings / Capture候補`（`### intake` と `### learning` 小見出しを含む）
- **case-run の責務**: 本筋外の検出事項を PR 本文に記録する。`.agentdev/` の直接変更は禁止
- **case-close の責務**: PR 本文から Intake/ Learning を分離回収し、それぞれのドメイン状態に保存する
- **禁止事項**: case-run が一時会話コンテキスト、ローカル変数、中間ファイル経由でキャプチャ情報を case-close に渡すこと

## コマンド責務境界

| コマンド | キャプチャ関与 | 詳細 |
|----------|-------------|------|
| case-run | **記録のみ** | 本筋外の検出事項を PR 本文に記録。`.agentdev/backlog/intake/inbox/` と `.agentdev/backlog/learning/inbox/` の直接変更は禁止 |
| case-close | **回収、保存** | PR 本文から Intake/ Learning を分離回収。自身の実観測も分割ルールに基づいて保存。ユーザーに「学びがあるか」質問禁止 |
| Definition 保存内部責務（case-ready / case-revise） | **原則非関与** | 通常はキャプチャを行わない。例外: REQ 再構成 Intake（`.agentdev/backlog/intake/inbox/req-restructure/**`）のみ生成可能 |
| case-open | **非関与** | Intake/ Learning キャプチャを行わない |
| case-auto | **委譲** | 構成コマンド（case-run/ case-close）の責務境界に従う。case-auto 固有のキャプチャ振る舞いは持たない |

## Subagent 委譲プロトコルの MUST NOT DO 記載要件

subagent 委譲を実施する agentdev command（case-auto、case-open、case-run、case-revise、case-close）は、委譲 prompt に MUST NOT DO セクションを必須で記載する。
キャプチャ境界（`.agentdev/` 直接変更禁止、PR 本文経由の capture 引き継ぎ）も MUST NOT DO に含まれる。

- **対象**: subagent 委譲する全場面。特定 command に限定しない
- **必須記載項目**（キャプチャ境界に関わるもの）:
  - `.agentdev/backlog/intake/`、`.agentdev/backlog/learning/` の直接変更の禁止（case-run/ case-close 責務外の command も含む）
  - 当該 command 責務外のファイル作成、 REQ/ Design/ src の直接修正の禁止
  - capture 情報を一時会話コンテキスト、ローカル変数、中間ファイル経由で引き継ぐことの禁止（PR 本文経由のみ許可）
- **由来**: Issue #1538 で case-open を `category=writing` で委譲した際、MUST NOT DO が未明示で subagent が `.agentdev/drafts/` 配下へ draft を作成した事象
- **関連**: `case-auto.md` の「Subagent 委譲プロトコル」節、harness-delegation.md「委譲プロトコルと category 設計」節参照

## 委譲可否 probe と Inability 記録

case-run は委譲起動前にハーネス能力を probe し、委譲可否を判断する。
probe 手順、委譲可否判定の詳細は launch-environment.md「実行形式（bun ./ prefix・junction projection 挙動・checker skip の test 補完）」と launch-failure-recovery.md「委譲起動不能時の事前判定経路」参照。
本節は委譲不可時の Inability 記録境界のみを定める。

### Inability 明示タイミング

委譲不可と判定した時点で、case-run は実装作業の冒頭で Inability を明示する。
タイミングは worktree 作成後、実装開始前である。

Inability の記録先は result 状態に応じて決まる（既存の SSoT 契約に準拠）:

| result | Inability 記録先 |
|--------|-----------------|
| `completed-pr` | PR 本文 `## Findings / Capture候補` |
| `blocked` / `failed` | Issue コメント |

### Inability のキャプチャ分類

Inability の内容は既存の分割ルール（「分割ルール（観測の分割）」参照）に従い Intake 候補と Learning 候補に分離する:

- ハーネス制約そのもの（`call_omo_agent` schema の制約など）は Learning 候補（再発防止知見）
- 特定 Issue での影響（並列委譲不可による逐次実行等）は Intake 候補（個別作業）

## See Also

- **agentdev-workflow-learning-promote**: learning capture 公開知識節（Learning 抽出の 13 項目形式、実観測ベース原則）
- **agentdev-workflow-lifecycle**: 分割ルールの上位概念（Intake/ Learning 境界）
- **agentdev-workflow-templates**: PR 本文テンプレート（`pr_desc.md`）


