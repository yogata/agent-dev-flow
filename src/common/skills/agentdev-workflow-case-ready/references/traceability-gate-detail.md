# トレーサビリティ能力の利用

## トレーサビリティ能力の利用


トレーサビリティ完全性ゲートで、対象要件行の Design 対応 1 件以上の存在とトレーサビリティポリシーの有効性を ready 遷移の必要条件として確認する。

- check で確認し、missing-design 残存行または verification policy 不正時は ready へ遷移させない
- required 行の verification 対応欠落（missing-verification）は本ゲートの ready 拒否条件に含めない（作成・更新は case-run、最終検査は case-close の QG-4）
- STEP-2 でも機械実行し、不正時は case-open へ差し戻す（0 件・不正残存時は ready へ遷移させず、停止理由と該当行一覧を報告）
- 問い合わせ結果は候補提供であり最終判断としない。機能不在・失敗・空結果時は README 索引等の代替探索で継続（fail-open）
