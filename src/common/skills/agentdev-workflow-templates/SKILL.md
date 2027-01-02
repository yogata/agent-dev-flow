---
name: agentdev-workflow-templates
description: Manages Issue/PR and comment templates with selection rules; use when determining which template to use.
---

# Issue / PR・コメント テンプレート管理スキル

`templates/` 配下のテンプレートを読み込み、変数部分を置換して使用する。

## テンプレート一覧

### Issue 本文テンプレート

| テンプレート | 用途 |
|---|---|
| `templates/issue_desc_feature.md` | Standard Case 本文（機能追加・変更） |
| `templates/issue_desc_bug.md` | Standard Case 本文（バグ修正） |
| `templates/issue_desc_epic.md` | Epic Root 本文（実行構成一表を含む） |
| `templates/issue_desc_child.md` | Child Issue 本文（冒頭行 `親Epic: #N`） |

### PR 本文テンプレート

| テンプレート | 用途 |
|---|---|
| `templates/pr_desc.md` | 実装・変更 PR 本文 |

### コメントテンプレート

| テンプレート | 記録種別 / 用途 |
|---|---|
| `templates/issue_comment_record_hold.md` | 停止（必須: 再開条件） |
| `templates/issue_comment_record_decision_change.md` | 判断変更（必須: 撤回対象） |
| `templates/issue_comment_record_completion.md` | 検証証拠（必須: 判定根拠） |
| `templates/issue_comment_review_ng.md` | レビュー NG 指摘 |
| `templates/issue_comment_bug_analysis.md` | バグ原因分析 |
| `templates/issue_comment_bug_record.md` | バグ修正記録 |
| `templates/issue_comment_feature_implementation.md` | 機能実装記録 |
| `templates/issue_comment_feature_technical.md` | 技術補足記録 |

## 選定・共通規約

- 小規模変更（`/agentdev/case-fast`）は簡潔な 1 Issue / 1 PR で運用してよい。
- Issue 本文の基本構造は「目的・対象範囲/対象外・完了条件（チェックボックス）・進行状況」とし、結果・実現方針は該当確定時のみ追加する。
- Child Issue の進行状況には正規状態行を持たせず、開始・終了日時のみを記載する。
- Epic 実行構成表は `| Wave | Issue | 前提 | 状態 |` の一表のみとする。
- 試験実行: `bun test tests/`
