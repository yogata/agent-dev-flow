---
name: agentdev-workflow-lifecycle
description: Owns workflow phases, SSoT transitions, work_type classification, command mappings, and review rejection routing; use when determining phases or post-review routing.
---

# AgentDevFlow ライフサイクルスキル

agentdev系コマンドのフェーズ定義、SSoT遷移、work_type 判定基準、コマンド関連を提供する。

## 対象コマンド

全 agentdev コマンドの一覧、入出力リファレンスは command README（`commands/agentdev/README.md`）を参照。
本 skill は全 agentdev コマンドからフェーズ定義、work_type 判定基準の参照元として使用される。

## STEP model 連携（workflow STEP 契約・STEP resume point と会話記憶非依存）

本スキルは Workflow Skill として宣言的定義（ライフサイクル判定、work_type 判定、scale 判定、SSoT 遷移、上位への引き継ぎ判定）を提供する。
本スキル自身は workflow STEP を所有せず、各 command の Workflow Skill が所有する STEP から参照される（`<workflows/workflow-skill-model>` Design）。

### 宣言的定義と Input Resolution

本スキルが提供する宣言的定義は、各 STEP の Input Resolution において永続状態の優先順位の最上位（SSoT 再構成）に位置する。
優先順位の詳細は `<foundations/durable-state-and-recovery>` Design 参照。

| 宣言的定義 | SSoT 配置 | 利用 STEP |
|---|---|---|
| work_type 判定基準 | 本スキル + `<workflows/standard-lifecycle>` Design「work_type / scale / Epic / Wave の意味モデル」節 | case-open / case-run `prepare` STEP |
| scale 判定基準 | 本スキル | req-define / case-open `prepare` STEP |
| SSoT 遷移定義 | 本スキル | 全 workflow の STEP transition |
| 上位への引き継ぎ判定 | 本スキル（`references/upstream-handoff.md`） | 全 workflow の `prepare` STEP |
| 工程間構造化文脈引き継ぎ | 本スキル（`references/structured-stage-handoff.md`） | 全 workflow の STEP transition、完了報告 |
| 参照先解決ポリシー（source / projection 目的判別） | 本スキル（`references/reference-resolution.md`） | 全 workflow の canonical_references 生成・消費、配布物参照の読み取り先解決 |

STEP reference 8 要素、STEP 識別子、永続状態復元契約は `<foundations/durable-state-and-recovery>` Design に従う。
compaction 後の current STEP 復元、ToDo 使用、compaction 検出の実処理は harness 固有（AGENTS.md、harness reference）。

## work_type とコマンド経路

work_type は工程分岐の参照軸である。
全 work_type が GitHub Issue と PR を経由する標準経路をとる。
Issue/PR をスキップする直接完了経路は存在しない。

workflow_route（direct_case 等）は work_type 固定分類ではなく、Definition 構成（artifact_actions の有無等）から導出される値である。
`direct_case` は Definition 保存工程を別入口で実行しないことを指し、Issue/PR を経由しないことを指さない。
導出表の正は `<foundations/design-principles>` Design「実行経路の導出（Definition 構成一次）」節であり、`<workflows/standard-lifecycle>` Design「work_type / scale / Epic / Wave の意味モデル」節に整合する。

経路一覧、docs_chore 経路の要素、inspect 系診断の選択（routing）の詳細は [references/route-tables.md](references/route-tables.md) を参照する。

## スケール判定基準

scale（standard/ large）判定基準である。scale は全 work_type にわたって standard、large を設定できる。大規模 bugfix 等も scale/Epic 構成の対象になり得る（standard-lifecycle Design）。
req-define Step 8 が参照する。

### standard

- 要件の複雑さが単一REQ、少数要件行に収まる
- 実装スコープシグナル（下記）の閾値を超えない

### large

以下のいずれかに該当する場合は large に昇格する:

1. **要件の複雑さ**: 複数REQにまたがる、または単一REQでも多数の要件行追加、修正を伴う
2. **実装スコープシグナル**: ドラフト内に以下のシグナルが存在する場合、要件の複雑さに関わらず large に昇格する:
 - 影響ファイル数が10ファイル超
 - 個別変更件数が30件超
 - シグナル対象: 修正候補リスト、検出事項カタログ、影響ファイル一覧等の実装詳細セクション

## 共通報告・Decision・自律確定規約（反復規則の単一原本）

本節は、工程駆動系の操作（テーマ形成・テーマ更新・成果物反映・独立レビュー・工程遷移・テーマ原本管理）と promote 系コマンド（intake-promote・learning-promote・inspect-promote）、inspect 系コマンド（inspect-docs・inspect-skills）に反復していた共通規則の本文の原本である。
各 command 定義・Workflow Skill・Capability Skill は対象範囲と呼出条件を保持し、本節への名レベル参照により規則本文を消費する。規則本文を各ファイルへ複製しない。本節の配置変更は公開契約の変更として扱う。

### 完了報告の必須要素

工程駆動系の操作の完了報告は、次を必須要素として含める。操作の性質に応じて値が変わり、保存を行わない操作では保存しない旨を、機械検証を実行していない場合はその旨を、完了報告に含める:

- 保存した成果物・記録の保存先の一覧
- 実行した機械検証とその結果
- 操作の返却時点で裏で継続している処理の有無

採用内容の範囲が未決事項と重なる場合はその旨を、検討方向の差し替えを受領する場合は旧方向が持っていた前提の行き先（継承または破棄）を、完了報告に含める。
機械検査の合格は意味品質の保証ではなく、必要条件であって十分条件ではない。
完了報告への必須要素は、既存の部分反映・失敗時報告・再投入の規律、受領・採用根拠の既存規律、および各操作の本来の責務を変更しない。

### decision 成果物の役割と原本の優先度への参照

decision 成果物は、工程をまたぐ意思決定・未解決課題の管理・方式選択を記録する成果物である。
受領・テーマ・未決を扱う工程系コマンドおよびワークフロースキルは、decision の操作を行うとき、次の参照経路を辿って decision の役割と原本の優先度を確認する:

- 原本の優先度（source-of-truth priority）は `inspect-docs` コマンド定義「不変条件」節を参照する
- decision の記録内容の規定は document-model Design「責務マトリックス」節を参照する

参照先の定義本文を、参照を追記する各所へ複製しない。「Decision を直接更新しない」規律と Decision の既存状態規則を変更せず、source-of-truth priority の順序自体を変更しない。

### promote 系操作の自律確定と HITL 境界

promote 系コマンド（intake-promote・learning-promote・inspect-promote）の判断が正規契約からの導出または委譲された裁量の範囲で確定できる対象はユーザー承認なしで確定する（自律確定）。人間に留保された判断が必要な対象のみを HITL 対象とする。
同一実行内に自律確定可能な対象と人間に留保された判断が必要な対象が混在する場合、未決項目に依存しない対象を先行確定する（部分自律確定）。
自律確定はユーザー承認の擬制ではなく、保留・未処理の対象を自動削除しない安全境界は維持する。
自律確定可否の詳細判定（確定権限3分類〔正規契約からの導出・委譲された裁量・人間に留保された判断〕の判定表、人間判断への引き上げ条件）は responsibility-boundaries Design（extension 経由で解決）「ADF判断アーキテクチャ詳細基準」節が集約所有し、本節と各 command 定義・Workflow Skill は判定表を複製しない。

文章品質・書込み規約（反復規則の単一原本。書込み guard の拒否対象・許可対象と拒否後の回復、障害対応知識の条件付き参照を含む）は [references/write-guard-norms.md](references/write-guard-norms.md) を参照する。

## コミットメッセージ規約

コミットを発行する Workflow Skill と command が共通して従うコミットメッセージ規約の本文の原本である。各 command 定義・Workflow Skill は規約本文を複製せず、コミットメッセージを組み立てる Step で本節への名レベル参照を保持する。

- コミットメッセージは日本語で記述する
- フッター参照形式: `Refs: #N`（参照）、`Closes: #N`（クローズ）を使い分ける
- auto-close 回避: GitHub の auto-close キーワード（`close` / `closes` / `fix` / `fixes` / `resolve` / `resolves` 等およびこれらを含む複合語〔`case-close` 等のコマンド名を含む〕）と `#N`（Issue 番号参照）を近接させない。コマンド名と Issue 番号は分離し、`#` 記号による近接参照を避ける（例: `case-close for Issue N`。`(case-close #N)` のような括弧内併記をしない）
- 意図的なクローズ表記（`fixes #123` 等）の運用は維持する。本節が対象とするのは auto-close キーワードを含む複合語と `#N` の近接併存のみである

## レビュー後ルーティング（レビューNG時の次コマンド推論）

レビューNG時の対応フロー、次コマンド推論ルール、拒否タイプ分類を提供する（レビュー後ルーティングの知識を本スキルが併せて提供する）。
本スキル自身は workflow STEP を所有せず、case-run / case-revise の各 Workflow Skill が所有する STEP から参照される。

### 対象コマンド

| コマンド | 使用目的 |
|----------|----------|
| case-run | レビューNG対応フロー参照 |
| case-revise | レビューNG後の再合意済み Definition 変更反映フロー参照 |

### ルーティング結果と Input Resolution

レビュー NG 時の次コマンド推論結果は、呼出元 STEP から次 STEP への遷移入力として扱われる。
Input Resolution は永続状態の優先順位（`<foundations/durable-state-and-recovery>` Design）に従い、ルーティング結果は自然言語の引き継ぎのみに依存せず、Issue ラベル、PR 番号等の identifier と組み合わせて復元される。
STEP reference 8 要素、STEP 識別子、永続状態復元契約は `<foundations/durable-state-and-recovery>` Design に従う。

レビューNG理由の定義、対応フロー、レビューNGコメント投稿の詳細は [references/review-ng.md](references/review-ng.md) を、次コマンド推論ルールと Epic関連推論ルールの詳細は [references/next-command-rules.md](references/next-command-rules.md) を参照する。

## See Also

- **agentdev-issue-management**: Issue作成、更新、リンク、確認の安全手順（操作用Skill）
- **agentdev-workflow-intake-promote**: intake抽出、promote review/分類/整形/振り分け基準（公開知識節）
- **agentdev-workflow-backlog-auto**: backlog-review統合、分割判定、矛盾検出、RU生成（内部工程）
- **agentdev-workflow-inspect-docs**: REQ構造診断基準（公開知識節）
- **agentdev-workflow-case-run**: case-run状態機械、自律修正ループ、委譲契約
