# Decision 作成制限と False Negative 防止基準

本ファイルは `agentdev-decision-file-manager` SKILL.md の補助資料であり、Decision を作成できない 10 条件と False Negative 防止基準の詳細を扱う。
作成可否条件（主題適格の最終境界）と適用順序は SKILL.md「Decision要否判定の責務境界」を参照する。
正規原本は本 Capability Skill の Design「Decision の文書種別境界と作成可否条件」節とする。

## Decision を作成できない 10 条件

次に該当する変更は、アーキテクチャ上の重要性などの評価基準に該当しそうであっても Decision として扱わず、REQ、Design、guide の更新として扱う。

1. 仕様変更のみ（技術的決定を含まない仕様の変更、追加、整理）
2. command 動作仕様（コマンドの入力、出力、振る舞いの定義）
3. workflow 定義（ワークフローの状態遷移、フェーズ定義、パイプライン定義）
4. 命名規約、ディレクトリ規約
5. artifact contract 変更（REQ、Decision、Design 等の文書形式、frontmatter 規約の変更）
6. 運用ルール（運用手順、レビュープロセスの変更）
7. template 変更（テンプレート形式、セクション構成の変更）
8. 入出力形式（コマンドの入出力形式の変更）
9. 非技術的合意（技術的決定を伴わない合意事項、方針の記録）
10. 既存文書種別への適合（内容が既存の REQ、Design、guide の適用範囲に収まる場合）

上記に該当する場合は、Decision ではなく REQ、Design、guide の更新として扱う。

## False Negative 防止基準

Decision 要否判定で次の兆候が検出された場合は、10 条件に該当しそうであっても技術判断の有無を再度確認する。

| 兆候 | 確認内容 |
|---|---|
| 文書種別が境界上 | REQ、Design と Decision の境界付近にある場合、技術判断を含むか再確認する |
| 既存 Decision の内容が Design 相当 | 既存 Decision に振る舞い、schema 記述が含まれる場合、Design への移管を検討する |
| 新規 Decision の必要性が微妙 | 10 条件に該当するが、将来の設計、運用、文書システムを制約する決定を含む場合は例外として Decision を認める |

false negative（Decision が必要なのに見逃すこと）を防止する。false positive（不要な Decision の作成）は後で整理できるため、微妙な場合は Decision 側に寄せる。ただし作成可否条件の作成不可条件（作業手段を主題とするもの等）に該当する場合は寄せの対象外とし、`retire` / `supersede` または REQ、Design、guide で処理する。
