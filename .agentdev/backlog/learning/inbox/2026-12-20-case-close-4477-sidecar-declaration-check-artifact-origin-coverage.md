---
id: 2026-12-20-case-close-4477-sidecar-declaration-check-artifact-origin-coverage
created_at: 2026-12-20T07:15:35+09:00
source: case-close capture (Root Case #4474 Wave-2 #4477 の case-close、PR #4479 本文「Findings/ Capture候補 / learning」)
status: unreviewed
---

## 2026-12-20: sidecar の宣言有無は path 部分一致で判定せず artifact 起点で判定する

- **問題事象**: sidecar の宣言有無を path 文字列の部分一致で判定すると、links 節（upstream の source パス）も hit し、covers 宣言があるのに誤計上した（本件では 6 file と 13 file の差）
- **発生局面**: 監査・是正・検証（case-run の段階作業）
- **検知方法**: case-run の段階作業で検出（PR 本文の記録）
- **根本原因**: 宣言有無の判定を path 文字列の部分一致で行い、links 節の source パスと covers 宣言を区別していなかったこと
- **自律対応内容**: coverage.ts --artifact <path> の artifact 起点で判定する方法へ切り替えた
- **ユーザー確認有無**: なし
- **REQ・Decision・Design影響**: なし
- **横展開観点**: sidecar の宣言有無の判定は path 文字列の部分一致ではなく、artifact 起点の専用 interface で行う
- **再発条件**: sidecar の宣言有無を path 文字列の部分一致で判定する場合
- **予防策候補**: sidecar の宣言有無の判定には coverage.ts --artifact <path> を使う
- **想定反映先**: coverage.ts（--artifact <path> の artifact 起点判定）
- **関連**: PR #4479
- **タグ**: `#sidecar` `#宣言判定` `#誤計上`

---
