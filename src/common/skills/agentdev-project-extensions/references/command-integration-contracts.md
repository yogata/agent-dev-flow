# command 公開契約と project extension 読み込み契約の分離

 > 本ファイルは `agentdev-project-extensions` の詳細契約であり、SKILL.md が要約する公開契約宣言（宣言文と boilerplate 4 行上限）と詳細契約の分離基準、詳細契約の集約内容、boilerplate 重複検出時の許容・違反判定マトリクスを定義する。
 > 分岐の入口は SKILL.md「公開契約宣言と詳細契約の分離」節である。

## 公開契約宣言と詳細契約の分離

agentdev command の公開契約と extension 読み込みの詳細契約の分離は、artifact-responsibilities Design「重複許容基準適用例集」の「適用パターン1: project extensions boilerplate」に準拠する。対応する project extension を Workflow Skill が読み込み、command は internal Workflow Extension を直接読まない。
この宣言は「公開契約宣言」（command 公開契約の宣言部分）と「詳細契約」（extension の context/rules/checks 等の中身）に分離できる。
分離の判断基準は artifact-responsibilities Design「重複許容基準適用例集」の「適用パターン1: project extensions boilerplate」に準拠する。

### 公開契約宣言

対応 extension を Workflow Skill が読み込む旨を宣言する部分。
配布 command 本文に直接記載を許容する。
許容範囲は宣言文（1行）とそれに続く boilerplate 4行（リスト形式）で構成される。

- 宣言文: 対応 extension を Workflow Skill が読み込む旨の1行
- boilerplate 行1: extension の5セクション名（`context` / `rules` / `checks` / `acceptance_gates` / `must_not`）と追加・拡張であること（上書きでないこと）の宣言
- boilerplate 行2: extension が存在しない場合の標準動作継続宣言
- boilerplate 行3: extension が破損している場合のエラー表示・無視・標準動作継続宣言
- boilerplate 行4: 詳細な読み込み契約は本 SKILL 参照との宣言

「4行上限」は boilerplate リスト部分の4行を指す（Design 適用パターン1「上限: 宣言4行まで」）。

### 詳細契約

公開契約宣言の範囲を超える内容は詳細契約とし、本 SKILL 参照へ集約する。
該当する内容は以下のとおり。

- 5セクション読み取りの詳細手順（「責務ごとの手順」セクション）
- 上書きでなく追加・拡張であることの扱いの詳細
- 委譲対象（project-local skill）抽出の契約
- extension 探索、読込時の状態判定（不在・malformed・旧 kind・未知 kind）と停止条件の内部手順

詳細契約を command 本文に再定義した場合は同一契約再定義抑止の原則違反として扱う。

## boilerplate 重複検出時の判定マトリクス

inspect-skills が複数 command 間で同一文言の重複を検出した場合、次の表で許容・違反を判定する。

| 重複内容 | 公開契約宣言の範囲 | 判定 | 根拠 |
|---|---|---|---|
| 対応 extension を Workflow Skill が読み込む旨の宣言 | 範囲内 | 許容 | 重複許容基準 適用パターン1 |
| 5セクション名の列挙と追加・拡張の宣言 | 範囲内 | 許容 | 重複許容基準 適用パターン1 |
| 不在時・破損時の標準動作継続宣言 | 範囲内 | 許容 | 重複許容基準 適用パターン1 |
| 詳細は skill 参照の宣言 | 範囲内 | 許容 | 重複許容基準 適用パターン1 |
| 5セクション読み取りの詳細手順 | 範囲外 | 違反 | 同一契約再定義抑止の原則 |
| 上書きでないことの扱いの詳細 | 範囲外 | 違反 | 同一契約再定義抑止の原則 |
| 委譲対象抽出の契約 | 範囲外 | 違反 | 同一契約再定義抑止の原則 |
| extension schema の定義内容 | 範囲外 | 違反 | 同一契約再定義抑止の原則 |

許容と判定された重複は、各 command が「詳細な読み込み契約は本 SKILL 参照」の行（boilerplate 行4）を持つことを前提とする。
違反と判定された場合は generic 表記または本 SKILL 参照へ是正する。
