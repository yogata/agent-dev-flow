---
id: 2026-11-30-design-finalize-candidates-pr-4290
created_at: 2026-11-30T23:35:00+09:00
source: case-close capture (Epic #4244 Wave-4 #4258/#4260/#4261/#4265 の case-close、PR #4290/#4289/#4291/#4288。PR #4290 本文 Design確定候補節、Issue #4258 完了記録コメント 7280072136 の Design 棚卸し)
status: unreviewed
---

# PR #4290 本文の Design 確定候補 5 件 (採否は req-define と phase-artifacts-update の正規経路)

- **課題**: PR #4290 (採用規約解決の統一と fail-closed 3 事例、Issue #4258) の本文が Design 確定候補 5 件を持ち帰った。(1) 判定器出力契約の新しい形: FinalizationAssessment から finalized を削除 (構造的成立フィールド群と requirementSatisfaction は維持)。DesignBasisAssessment は basis (解決語彙の投影) + 機械事実 (両フラグ) + 宣言一覧 (独立/代替/未解決) + missingReason + designValidity。confirmed、basisKind、adoptionSource を削除。(2) 解決結果に基づく機械事実の導出規則: adopted は必須成果物の宣言が基準の投影 (docs/designs/ 型の必須成果物があれば独立設計書必須、それ以外は代替許可)。transition-default は現に実効している運用の反映として両フラグ true。独立設計書型の宣言は採用の有無にかかわらず根拠に数える。(3) 解決消費の接続方式: design-basis lib が採用規約機構 resolver の lib (resolveBasis) を同一プロセスで消費。design-basis CLI の unresolvable は終了コード 0 で JSON を返す。(4) fail-closed 3 事例の検査配置: schema 検証内 (解決の実行前)。循環は requires + restructuredFrom の有向閉路、日付は ISO 8601 (実在日・うるう年対応・timezone 非依存、string のみ対象)、パス脱出は正規化後のパスで判定。(5) --adopted オプションの廃止: design-basis の解決は対象 root の正規配置先から行う
- **期待する処分**: 5 件の採否判断は req-define と phase-artifacts-update の正規経路で行う (採用規約機構 Design は機械的解決器の実装面を対象外とするため Design 本文への反映は行わない)
- **出典**: PR #4290 本文 Design確定候補節、Issue #4258 完了記録コメント 7280072136 (Design 棚卸し。draft Design 1 件は昇格済みで候補は実装面)
- **実証根拠**: 5 件は実装と試験 (両スキル試験 114 pass / 0 fail、resolve.test.ts 新規 6 件) で立証済みの機構の持ち帰り。計測 baseline: 2026-11-30、HEAD 85ce11785、最終 main 3ee1d8043
- **関連**: 2026-11-30-design-finalize-candidates-pr-4287.md、2026-11-30-design-finalize-candidates-pr-4285.md (Wave-3 由来の同種 intake)、2026-11-30-design-finalize-candidates-pr-4289.md、2026-11-30-design-finalize-candidates-pr-4291.md、2026-11-30-design-finalize-candidates-pr-4288.md (Wave-4 の同種 intake)、intake: 2026-11-30-capability-skill-cross-lib-import-design-gap.md
