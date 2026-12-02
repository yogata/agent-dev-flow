# 実行担当サブエージェントの責務

## 実行担当サブエージェントの責務


1. **Issue 読込と context 再確認**: Issue 本文・受け入れ基準を読み込み（実行 command が success criteria に分解）、Decision/ REQ/ Design/ docs/ repository context を再確認して矛盾を排除（詳細は references/execution-procedure-details.md 参照）
2. **実装、検証、PR 作成**: 実行 command に従い evidence-backed に実装し、品質ゲートを通して `agentdev_gh` の pr_create で PR を作成する
   - 対応宣言（実装・検証対応を sidecar または inline で明示、変更ファイル理由の自動対応付け禁止）等の詳細は references/execution-procedure-details.md 参照
   - PR 本文に実行識別情報セクションと検証差分セクション（5分類: 新規、修正済み、既出、撤回、無効）を記録する。形式は `agentdev-workflow-templates` の実行識別情報セクション規約・検証差分セクション規約に従い、各検証ごとに実行工程 case-run の行として記録する
   - PR 作成前に `agentdev-traceability` の check で対象要件を9検出項目（findings 種別）で検査する: `malformed-declarations`、`unknown-roles`、`unknown-req-refs`、`invalid-artifact-paths`、`missing-design`、`missing-implementation`、`missing-verification`、`policy-invalid`、`duplicate-inconsistencies`。Decision 対応の欠落は検出対象に含めない。対象範囲内なら修正して再検証し、それ以外が必要なら blocked で報告する
   - plan artifact 等の中間成果物は解釈せず PR URL で受領する。tsconfig 系（tsconfig*.json）変更検出時は意図した変更とコンパイラによるメタデータ書き戻しの区別を確認する警告として扱う（自動破棄しない）
   - 実装完了後、テスト戦略セクションの各項目（verification / pass_criteria / on_failure）を全項目処理まで反復: `verification` で検証し `pass_criteria` を確認、不合格時は `on_failure` に従い **fix-and-reverify**（合格まで反復）または **record-in-findings**（対応困難なら不合格理由とともに PR 本文の `## Findings / Capture候補` へ記録）
3. **blocker 処理と result 返却**: 回答可能な blocker は実行 command 内で再評価でき、result 契約に従い case-run へ返却する
