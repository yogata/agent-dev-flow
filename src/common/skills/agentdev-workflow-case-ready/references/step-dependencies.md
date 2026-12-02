# STEP 間の依存と分岐

### STEP 間の依存と分岐


- **差し戻し分岐（STEP-2）**: traceability check で missing-design または policy 不正を検出した場合は case-open へ差し戻し、ready へ遷移せず停止（完全性ゲートの所有は STEP-6 のまま）
- **実変更なし分岐（STEP-1）**: 設計PR不在時は現行 main を canonical Definition とし、空の設計PRを作成しない
- **HITL 分岐（STEP-1）**: 人間に留保された判断の新規確定または安全境界の操作承認を要する場合は停止し、既存 PR を保持してユーザー判断を求める（詳細は references/definition-acceptance.md）
- **CI 失敗分岐（STEP-1）**: CI / 品質検査失敗時は ready へ遷移せず、既存 PR を保持して停止（修復後に再実行）
- **Draft 状態分岐（STEP-1）**: merge 前に pr_read の isDraft を確認し、true は pr_merge を実行せず blocked 停止（復旧操作は存在しない）
- **Epic 分岐（STEP-5）**: Standard 確定時は Child Issue を作成しない
- **冪等分岐（全体）**: 再実行時、merge 済み Definition、既存 Child Issue、既存 Wave / 依存構造、Decision 受理記録を再利用し、不足分だけを処理する
