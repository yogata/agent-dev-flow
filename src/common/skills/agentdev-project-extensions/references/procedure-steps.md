# 2. 読込時の状態判定

### 2. 読込時の状態判定


対応 extension ファイルを次の順序で判定する。

1. ファイルが存在しない場合は missing として扱う。
空 extension として標準動作で続行する。
extension 不在はエラーではなく、配布 skill 単体で動作する通常状態である
2. YAML 構文エラー、必須 field（`version` / `kind` / `id` / 5セクション）の欠落・型違反、kind 判定以前の破損の場合は malformed として扱う。
エラーメッセージを表示し（対象 extension ファイルパスと破損理由を含む）、当該 extension を無視し、空 extension として標準動作で続行する（fail-open）。
破損 extension により処理全体を停止しない
3. `kind` が旧 kind（`command-extension` / `skill-extension`）の場合は migration-required として処理を停止する。silent ignore しない
4. `kind` が公式3値以外の有効な値（未知 kind）の場合は schema violation として処理を停止する。fail-open しない
5. 有効な新 kind の場合は通常処理（5セクション読み取り）へ進む

### 6. 委譲対象の抽出


rules/checks の entry に `skill:` フィールドで具体的な project-local skill 名が記述されている場合、それを委譲対象として抽出する。

extension entry の形式:

```yaml
rules:
  - id: <rule-id>
    when: <条件>
    skill: <project-local-skill-name>

checks:
  - id: <check-id>
    when: <条件>
    skill: <project-local-skill-name>
```

初期契約では `action`, `required`, `fail_on` は採用しない。
呼び出された skill は extension entry の `id`, `when`, `skill` および周辺文脈をもとに判断する。

AgentDevFlow 標準は `skill:` 構文を定義するが、委譲先 skill の中身には関与しない。
各適用プロジェクトが project-local skill を用意し、rules/checks の中身を定義する。
