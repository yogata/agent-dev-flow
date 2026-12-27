# 試験影響範囲判定と実行試験範囲の特定（test-scope-selection）

> 本 reference は case-run 委譲内の実行担当サブエージェントが当該 Case の検証義務から必要な試験・検査の範囲を判定する手順である。

### Purpose

case-run 委譲内の実行担当サブエージェントが、当該 Case の検証義務から必要な試験・検査の範囲を判定する。試験影響範囲の判定は、テスト影響範囲検出 gate と変更誘発境界リスク分析の既存機構の適用拡大として行い、新しい品質ゲート・恒久台帳を追加しない。

### Preconditions

- STEP-S4 委譲内で実装が完了し、test strategy 項目の検証実行（test-fix ループ）または verify-only closure の必要な検証実行に着手する時点であること

### Procedure

1. **検証義務の導出**: 正規契約（execution contract の test strategy、Issue 本文の完了条件の検証方法、REQ/Decision/Design の検証義務）から、当該 Case が満たすべき検証義務を導出する。
2. **影響範囲の判定**: 変更ファイルに直接対応する試験に加え、テスト影響範囲検出 gate と変更誘発境界リスク分析（5観点境界から change-induced risk を導出）の既存機構を適用し、影響を受ける関連機能および共通基盤の試験を評価対象に含める。実装を変更する場合は、当該実装を import または値として固定している契約試験に加え、当該実装が参照する fixture を参照している試験を契約試験の検索対象に含め、同一の変更単位で更新する（固定関係や fixture 参照が残ったまま実装だけを変えて契約試験を旧期待値に固定し残さない）。fixture 参照の検索は、変更後の実装が読み込む fixture のパスを実装差分から列挙し、列挙した各 fixture パスを検索語として試験を検索する。

   ```text
   # fixture 参照の検索手順（プレースホルダ例）
   git diff <base-commit> -- <implementation-path>   # 実装差分から fixture パスを列挙する
   grep -rn "<fixture-path>" <test-directory>/       # 列挙した各 fixture パスで試験を検索する
   ```
3. **範囲の決定**: 判定結果から、リポジトリ全体の試験を実行するか、試験範囲を選択するかを決定する。確定・合意済みの検証方法を、試験範囲選択の判断だけでは縮小しない（検証方法弱化禁止の維持）
4. **記録**: 範囲の決定内容（選択根拠・除外根拠・実行対象・判定に使用した既存機構と判定方法）を PR 本文の検証差分セクション（verify-only closure では SSoT コメント）へ記録する。

### Result

- 決定した実行試験範囲（full-repository または selected）とその根拠、影響範囲判定の記録

### Evidence

- PR 本文検証差分セクションまたは SSoT コメント: 選択根拠・除外根拠・実行対象・影響範囲判定に使用した既存機構と判定方法、フォールバック適用の有無

### Completion Verification

- 実行試験範囲の決定とその根拠が記録されていること。

### Resume-Idempotency

- 影響範囲判定は読取検査であり再実行可能。
