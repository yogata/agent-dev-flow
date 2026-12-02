---
name: agentdev-workflow-templates
description: Manages Issue/PR description and comment templates, selection rules, and section conventions for the agentdev command pipeline. USE FOR: determining which template to use for a given situation, reading template files, understanding template section structure. DO NOT USE FOR: workflow phase definitions, requirement analysis, architecture decisions.
---


# Issue テンプレート管理スキル

本スキルは骨格（制御フロー）と references/ 詳細仕様の2層構成である。本文はテンプレート一覧・選定ルール・共通ルールを保持し、セクション形式の詳細仕様は references/ 配下へ分離している。通常経路で全 reference を無条件読込せず、必要な条件に応じて遅延読み込みする。
agentdev系コマンドで使用するIssue/PR本文、コメントテンプレートの管理、選定ルール、セクション規約を提供する。
テンプレートは Read tool で読み込み、変数部分を置換して使用する。

## テンプレート一覧

### Issue本文テンプレート

Issue 本文テンプレートは本文基本構造（目的、対象範囲・対象外、実現方針（条件付き）、完了条件、進行状況、結果（条件付き））を規定する。Epic Root は実行構成（`| Wave | Issue | 前提 | 状態 |` の一表）を加える。子 Issue 本文の冒頭行は `親Epic: #N` とする。様式の正は `workflows/issue-lifecycle-records` Design（Case Issue 工程記録モデル）であり、本スキルはテンプレート投影のセクション形式を提供する。本文テンプレートは Issue タイトルを規定せず、タイトル書式は `workflows/issue-title-policy` Design を参照する。

実行契約に未決判断に依存する部分（保留）や利用者が明示的に許可した試作の区別を記録する場合も、専用セクションを新設せず既存欄で表現する（保留の対象と理由は「対象範囲・対象外」の対象外記述、保留の合格条件と試作を正式採用と区別する条件は「完了条件」の検証方法・合格条件記述）。専用記録欄の非新設は既存の対象外事項（新たな判断工程・台帳の設置をしない方針）と整合する。

| テンプレート | 用途 | 対象コマンド |
|---|---|---|
| `issue_desc_feature.md` | Standard Case 本文（機能追加・変更） | case-open |
| `issue_desc_bug.md` | Standard Case 本文（バグ修正） | case-open |
| `issue_desc_epic.md` | Epic Root 本文（実行構成一表を含む） | case-ready |
| `issue_desc_child.md` | 子 Issue 本文（冒頭 `親Epic: #N`） | case-ready |

### コメントテンプレート

| テンプレート | 用途 | 対象コマンド | タイミング |
|---|---|---|---|
| `issue_comment_bug_analysis.md` | バグ分析結果 | case-open | Issue作成後コメント (バグ修正、軽微変更/リファクタリング、保守作業/ドキュメント、雑務) |
| `issue_comment_feature_technical.md` | 技術検討結果 | case-open | Issue作成後コメント (機能追加) |
| `issue_comment_review_ng.md` | レビューNG記録 | - | レビューNG時コメント |
| `issue_comment_feature_implementation.md` | 実装記録 | case-close | PRマージ後コメント (機能追加) |
| `issue_comment_bug_record.md` | 対応記録 | case-close | PRマージ後コメント (バグ修正、軽微変更/リファクタリング、保守作業/ドキュメント、雑務) |
| `issue_comment_record_hold.md` | 工程記録（停止） | case-run | 確定した停止を報告された時点（途中報告を含む） |
| `issue_comment_record_decision_change.md` | 工程記録（判断変更） | case-run | 確定した判断変更・判断待ちを報告された時点 |
| `issue_comment_record_completion.md` | 工程記録（検証証拠） | case-run / case-close | 検証のみで完了する Issue の証拠を記録する時 |

着手・引き渡し・再開を契機とするコメントは生成せず、対応するテンプレート実体は廃止した。記録対象の正は `workflows/issue-lifecycle-records` Design「コメント種別と実装語彙」節である。

コメントテンプレートの本文は Read tool で読み込んで変数置換し、Custom Tool `agentdev_gh` の comment_create 操作で投稿する。テンプレートファイル名 `issue_comment_*.md` は用途識別子であり、Tool 操作名を指さない。

### 工程記録コメントテンプレート（Case Issue 記録契機）

Case Issue の工程記録（記録様式の正は workflows/issue-lifecycle-records Design）を投稿する際の記録種別別テンプレート。取りまとめ（実行担当の報告を受けた進行側工程）が投稿する。

#### 記録契機とテンプレートの対応

| 記録契機 | テンプレート | 投稿主体 | 種別別必須項目 |
|---|---|---|---|
| 停止 | `issue_comment_record_hold.md` | case-run | 再開条件 |
| 判断変更 | `issue_comment_record_decision_change.md` | case-run | 撤回対象 |
| 検証証拠 | `issue_comment_record_completion.md` | case-run / case-close | 判定根拠 |

着手・引き渡し・再開は記録契機ではない。これらの契機でコメントを生成せず、進行状況の開始日時（初回実着手）と本文・PR で工程移行を表現する。

記録コメントの基本項目・選定ルール・セクション仕様の詳細は [references/record-comments-and-criteria.md](references/record-comments-and-criteria.md) を参照（遅延読み込み）。

### case-open テンプレート（Root Case 用）

| テンプレート | 用途 | 対象コマンド | 適用対象 |
|---|---|---|---|
| `templates/case-open/root-case.md` | Root Case Issue 本文 | case-open | 全 Case |
| `templates/case-open/root-case-report.md` | Root Case 完了報告 | case-open | 全 Case |

### case-ready テンプレート（Root Case 用）

| テンプレート | 用途 | 対象コマンド | 適用対象 |
|---|---|---|---|
| `templates/case-ready/root-case.md` | Root Case Issue 本文（実現方針と完了条件を case-ready が確定して更新する構造） | case-ready | 全 Case |
| `templates/case-ready/root-case-report.md` | Root Case 完了報告 | case-ready | 全 Case |

### case-revise テンプレート

| テンプレート | 用途 | 対象コマンド | 適用対象 |
|---|---|---|---|
| `templates/case-revise/amendment-pr.md` | 設計修正PR本文（実変更がある場合のみ作成） | case-revise | 実変更がある Case |
| `templates/case-revise/root-case-report.md` | Root Case 完了報告 | case-revise | 全 Case |

### PR本文テンプレート

| テンプレート | 用途 | 対象コマンド |
|---|---|---|
| `pr_desc.md` | PR本文 | case-run |

### PR本文必須セクション（pr_desc.md）

pr_desc.md の必須セクション一覧（概要、実行識別情報、実装内容、完了条件、テスト結果、品質メトリクス、検証差分、Findings/ Intake候補、Design確定候補〔任意〕）、記述ルール、該当なし時の扱いの詳細は [references/pr-desc-sections.md](references/pr-desc-sections.md) を参照（遅延読み込み）。

### 実行識別情報セクション（PR テンプレート形式）

PR 本文テンプレートへの「実行識別情報」セクションの定義、対象テンプレートと配置位置、key 一覧とセクション仕様の詳細は [references/execution-identity-section.md](references/execution-identity-section.md) を参照（遅延読み込み）。

### 検証差分セクション（PR テンプレート形式）

PR 本文テンプレートへの「検証差分」セクションの定義、対象テンプレートと配置位置、検証証跡の必須要素、列構成と finding 差分の5分類の詳細は [references/verification-diff-section.md](references/verification-diff-section.md) を参照（遅延読み込み）。

### Case Issue 工程記録テンプレート（進行状況・結果セクション）

Case Issue 本文テンプレートに、工程記録の「進行状況」「結果」セクションを定義する。「進行状況」は正規状態と開始日時・終了日時を key-value 行で保持する常設必須セクションであり、「結果」は完了・中止確定時にのみ作成する非常設セクションである。case-open / case-ready は draft-data の `review_dispositions` を Issue 本文へ全件転記しない。
対象テンプレート別の常設・条件付きセクション表、セクション仕様、review_dispositions の消費規則の詳細は [references/issue-progress-sections.md](references/issue-progress-sections.md) を参照（遅延読み込み）。

### reference 選択表

通常経路で全 reference を無条件読込しない。必要な条件に応じて読む reference を選択する。

| 条件 | 読む reference |
|---|---|
| PR 本文の実行識別情報セクションの key 一覧・セクション仕様・配置規則が必要な場合 | [references/execution-identity-section.md](references/execution-identity-section.md) |
| PR 本文の検証差分セクションの列構成・5分類・工程間比較規則が必要な場合 | [references/verification-diff-section.md](references/verification-diff-section.md) |
| Case Issue 本文の進行状況・結果セクション様式や review_dispositions の消費規則が必要な場合 | [references/issue-progress-sections.md](references/issue-progress-sections.md) |
| 工程記録コメントの基本項目・セクション仕様や完了条件書き方ガイドが必要な場合 | [references/record-comments-and-criteria.md](references/record-comments-and-criteria.md) |
| pr_desc.md の必須セクション一覧・記述ルール・該当なし時の扱いが必要な場合 | [references/pr-desc-sections.md](references/pr-desc-sections.md) |
| テンプレートの選定ルール・共通ルール・必須セクション検証が必要な場合 | [references/selection-rules.md](references/selection-rules.md) |

### テンプレートパス

テンプレートファイルは以下のパスに配置される:

```
.agents/skills/agentdev-workflow-templates/templates/
```

## 選定ルール

テンプレートの選定ルール（case-open 起票時、case-close クローズ時、case-open / case-ready 完了報告時）、共通ルール（Read tool 読込、変数置換、構造維持、「該当なし」記載、必須・任意マーカーの扱い）、必須セクション検証の詳細は [references/selection-rules.md](references/selection-rules.md) を参照（遅延読み込み）。

## 完了条件書き方ガイド

関数削除を要求する完了条件の書き方標準は [references/record-comments-and-criteria.md](references/record-comments-and-criteria.md)「完了条件書き方ガイド」を参照（遅延読み込み）。

## See Also

- [agentdev-req-file-manager](../agentdev-req-file-manager/SKILL.md)（REQファイル管理。doc_requirement.md テンプレート）
- [agentdev-decision-file-manager](../agentdev-decision-file-manager/SKILL.md)（Decisionファイル管理。doc_decision.md テンプレート）
