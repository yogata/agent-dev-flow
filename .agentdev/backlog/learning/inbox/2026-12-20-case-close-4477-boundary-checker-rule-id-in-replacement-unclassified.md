---
id: 2026-12-20-case-close-4477-boundary-checker-rule-id-in-replacement-unclassified
created_at: 2026-12-20T07:15:35+09:00
source: case-close capture (Root Case #4474 Wave-2 #4477 の case-close、PR #4479 本文「Findings/ Capture候補 / learning」)
status: unreviewed
---

## 2026-12-20: replacement 文言に規則名 ID を含めると配布依存境界 checker が fail-closed する

- **問題事象**: 監査・処分段階の replacement 文言に英字の規則名 ID（IR-xxx 等）を含めると、配布依存境界 checker が unclassified-entry として fail-closed した。許可接頭辞は ADR・REQ・DEC と STEP・QG のみ
- **発生局面**: 監査・是正・検証（case-run の段階作業）
- **検知方法**: case-run の段階作業で検出（PR 本文の記録）
- **根本原因**: replacement 文言に checker の許可接頭辞（ADR・REQ・DEC・STEP・QG）外の英字の規則名 ID を含めたこと
- **自律対応内容**: replacement 文言を統合段で checker に通しておき、是正段での revert と再処分を防いだ
- **ユーザー確認有無**: なし
- **REQ・Decision・Design影響**: なし
- **横展開観点**: checker の許可接頭辞の制約を満たす文言を生成段階で用意しておくと、後段の是正での revert と再処分を防げる
- **再発条件**: 監査・処分段階の replacement 文言に許可接頭辞外の英字の規則名 ID（IR-xxx 等）を含める場合
- **予防策候補**: replacement は統合段で配布依存境界 checker に通しておく
- **想定反映先**: 配布依存境界 checker
- **関連**: PR #4479
- **タグ**: `#監査` `#置換文言` `#配布依存境界`

---
