# pr_desc.md の必須セクション（PR本文テンプレート形式）

本ファイルは agentdev-workflow-templates SKILL.md の補助資料であり、PR本文テンプレート pr_desc.md の必須セクション一覧、記述ルール、該当なし時の扱いを扱う。
検証差分セクションの詳細は [verification-diff-section.md](verification-diff-section.md)、実行識別情報セクションの詳細は [execution-identity-section.md](execution-identity-section.md) を参照する。

### PR本文必須セクション（pr_desc.md）

| セクション | マーカー | 記述ルール | 該当なし時 |
|---|---|---|---|
| 概要 | 【必須】 | Issueの要約 | - |
| 実行識別情報 | 【必須】 | 構造化識別情報セクション形式（後述「実行識別情報セクション」参照） | - |
| 実装内容 | 【必須】 | 実装内容の概要 | - |
| 完了条件 | 【必須】 | チェックボックス形式 | - |
| テスト結果 | 【必須】 | テスト結果の概要に加え、テスト実行形態として実行 cwd と起動コマンド形式（./ prefix・パス指定を含む）を記録する | 「該当なし」 |
| 品質メトリクス | 【必須】 | テーブル形式（メトリクス/結果/基準/判定） | - |
| 検証差分 | 【必須】 | 検証差分セクション形式（後述「検証差分セクション」参照）。実行工程、検証種別、検証結果、finding 差分の5分類を1行1検証のテーブルで記録する | 「該当なし」 |
| Findings/ Intake候補 | 【必須】 | case-run で発見した本筋外 Finding（intake候補、learning候補）を記録。各項目に発見元、内容、分類（intake/learning）を含める | 「該当なし」 |
| Design確定候補 | 【任意】 | case-run/ driver が実装時に発見した Design レベルの詳細（schema、enum、判定表、内部アルゴリズム等）。`Findings / Capture候補` とは別セクション。case-close STEP-3 の Design 状態評価（棚卸し制）への補助入力となる（棚卸し列挙が正、申告の不在で棚卸しは省略されない） | セクションごと省略 |
