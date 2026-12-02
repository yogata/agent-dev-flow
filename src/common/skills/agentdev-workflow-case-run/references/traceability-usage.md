# トレーサビリティ能力の利用（traceability-usage）

> 本 reference は `agentdev-workflow-case-run` SKILL.md「トレーサビリティ能力の利用」の詳細実装である。

## トレーサビリティ能力の利用

委譲内で `agentdev-traceability` の coverage を利用し、実現成果物と恒常的な検証手段へ対応を付ける。変更された事実だけで対応付けず、再開時は保存済み宣言を再利用する。consumer distribution closure に含まれる成果物はリポジトリ直下の `traceability/` の component / package 単位 sidecar、producer 側の正規成果物は inline `ADF-COVERS` 宣言または sidecar を用いる。新規配布物ではこの規約を委譲 prompt へ渡し、前置・最終 gate も維持する。

PR 前に対象要件に限定した `check --req` を実施し、対応欠落・宣言不正・検証ポリシー不正・不整合な重複を検査する。Decision 対応の欠落は検出対象に含めない。承認範囲なら修正して再検証し、変更判断が必要なら `blocked` とする。機能の不在・失敗・空結果・候補過多では独立探索に切り替える。対応関係を依存構成や Wave 設計に転用せず、今回の検証結果は Issue・PR・QG に記録する。
