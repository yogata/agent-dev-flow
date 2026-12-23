# テンプレート選定ルール・共通ルール

本ファイルは agentdev-workflow-templates SKILL.md の補助資料であり、テンプレートの選定ルール（case-open / case-close / 完了報告）、共通ルール、必須セクション検証を扱う。テンプレート一覧は SKILL.md 本文を参照する。

## 選定ルール

### Issue作成時のテンプレート選定（case-open）

| 条件 | 本文テンプレート |
|------|-----------------|
| 全 work_type（Root Case） | `templates/case-open/root-case.md` |

Root Case 本文は work_type によらず同一テンプレートを使用する。
work_type は Definition Package の属性として記録し、ラベル付与と設計PRの実変更判定（bugfix 等の実変更なし Case では PR 不作成）に用いる。
work_type 判定基準と固有ルールは `agentdev-workflow-lifecycle` を参照する。

本文テンプレートは Issue 本文の構造のみを規定し、Issue タイトルを規定しない。テンプレート例・変数値にタイトル書式を複製せず、起票時のタイトル書式と付与・更新の場面は `issue-title-policy` Design（Issue タイトル記述規則）を参照する。

### Issueクローズ時のテンプレート選定（case-close）

| 条件 | コメントテンプレート |
|------|---------------------|
| feature | `issue_comment_feature_implementation.md` |
| その他（non-feature (bugfix/maintenance/docs_chore)） | `issue_comment_bug_record.md` |

### 完了報告時のテンプレート選定（case-open）

| 条件 | 完了報告テンプレート |
|------|---------------------|
| Root Case（全 Case） | `templates/case-open/root-case-report.md` |

### 完了報告時のテンプレート選定（case-ready）

| 条件 | 完了報告テンプレート |
|------|---------------------|
| Root Case（全 Case） | `templates/case-ready/root-case-report.md` |

### 共通ルール

- テンプレートは Read tool で読み込み、変数部分を置換して使用する
- 変数置換後の本文は文字列変数での持ち回りによらず、UTF-8（BOM なし）の本文ファイルへ保存し、そのファイルパスを body_file として Custom Tool `agentdev_gh` の操作へ渡す。本文ファイルのパス境界と読み取りは Tool 操作契約が担う
- テンプレートの構造を維持する（セクションの削除、順序変更禁止）。Markdown 行構造（LF、セクション間空行、インデント）の byte 単位保持を含む
- 変数に該当するデータがない場合、そのセクションに「該当なし」と記載する（セクションごと削除しない）
- セクション見出しは日本語で記述する
- `<!-- 【必須】 -->` マーカー付きセクションは省略不可。ただし該当データがない場合は「該当なし」と記載し、セクション自体は残す
- `<!-- 【任意】 -->` マーカー付きセクションはセクション単位で丸ごと省略できる

### 必須セクション検証

本文の必須セクション検証は、`<!-- 【必須】 -->` マーカーに基づいて行う:

- `<!-- 【必須】 -->` が見出し行の直後にある場合、その見出しが必須セクション
- 検証対象は見出し行（`## ...`）の文字列一致

## 完了条件書き方ガイド

関数削除を要求する完了条件の書き方標準は [record-comments-and-criteria.md](record-comments-and-criteria.md)「完了条件書き方ガイド」を参照（遅延読み込み）。
