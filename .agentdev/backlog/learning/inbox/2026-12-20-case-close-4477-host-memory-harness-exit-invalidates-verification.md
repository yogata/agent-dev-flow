---
id: 2026-12-20-case-close-4477-host-memory-harness-exit-invalidates-verification
created_at: 2026-12-20T07:15:35+09:00
source: case-close capture (Root Case #4474 Wave-2 #4477 の case-close、PR #4479 本文「Findings/ Capture候補 / learning」)
status: unreviewed
---

## 2026-12-20: host の memory 不足で harness が終了したら終了前後の検証結果は証拠にできない

- **問題事象**: host の memory 不足で harness が終了し、終了前後の検証結果を証拠として使えなくなった
- **発生局面**: 監査・是正・検証（case-run の段階作業）
- **検知方法**: case-run の段階作業で検出（PR 本文の記録）
- **根本原因**: harness 終了で server の稼働区間が変わり、終了前の検証結果と終了後の状態の連続性が保証されなくなったこと
- **自律対応内容**: server の稼働区間が変わったため、終了前後の検証結果を証拠から外して検証をやり直した
- **ユーザー確認有無**: なし
- **REQ・Decision・Design影響**: なし
- **横展開観点**: 検証結果の証拠性は server の稼働区間に依存する。稼働区間が変わったら検証結果は証拠にならず、検証をやり直す
- **再発条件**: host の memory 不足で harness が終了した場合
- **予防策候補**: server の稼働区間が変わったら検証をやり直し、終了前後の検証結果を証拠に連結しない
- **想定反映先**: 不明（PR 本文の記載のみ）
- **関連**: PR #4479
- **タグ**: `#検証証拠` `#harness終了` `#memory不足`

---
