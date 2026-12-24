---
id: 2026-12-25-case-close-4504-cc1-fixed-baseline-measurement-stales-as-base-moves
created_at: 2026-12-25T02:52:03+09:00
source: case-close capture (Issue #4504〔Epic #4500 Wave 2〕の case-close。PR #4507 本文の Findings / Capture候補 の intake から回収)
status: unreviewed
---

# 完了条件の検証方法に固定した時点依存の実測値が base の移動で陳腐化する

- **課題**: Issue #4504 本文の完了条件 1 の検証方法は事前実測値（103 ファイル 224 行、main 23abb0478）を固定で記載するが、base は 79f716c27 へ移っており再実測は 104 ファイル 229 行だった。検証方法に時点依存の実測値を書くと base の移動のたびに本文が陳腐化する（本実行ではオーケストレーターの base 実測と自再実測の両方を記録して処理）。
- **期待する処分**: 完了条件の検証方法に実測値を固定記載しない運用（実測を取り直して分類する手順の記載に統一）の導入候補。req-define / case-ready のチェックボックス品質基準への反映の要否判断。選択は intake pipeline の判断対象であり、本 item は現状の列挙のみを行う。
- **出典**: PR #4507 本文 `## Findings / Capture候補` の intake（実行担当記載）。Issue #4504 完了条件 1、PR #4507 本文完了条件 1 の達成記録。
- **実証根拠**: 事前実測（2026-12-24、main 23abb0478）103 ファイル 224 行に対し、base 79f716c27 での再実測は 104 ファイル 229 行、HEAD 369ce96cf では 235 行 / 107 ファイル（closer が 2026-12-25 に再実行し同一結果）。検証方法の文言は本文に固定のままで、実測値だけが時点で乖離した。
