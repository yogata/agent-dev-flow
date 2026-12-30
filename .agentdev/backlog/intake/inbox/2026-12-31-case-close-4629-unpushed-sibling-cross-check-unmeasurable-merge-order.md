---
id: 2026-12-31-case-close-4629-unpushed-sibling-cross-check-unmeasurable-merge-order
created_at: 2026-12-31T03:15:00+09:00
source: case-close capture (Epic #4629 子 #4635 の PR #4640 本文 `Findings / Capture候補` intake。case-close で inbox へ追記)
status: unreviewed
---

# push 未了の並行兄弟 branch との差分交差は実測不能（検出不能は交差なしを意味しない）。merge 順序の最終確認は親側で行う運用が要る

- **課題**: 同一 Wave の並行 case-run では、push 済み兄弟との実差分突合は可能だが push 未了兄弟とは取得不能であり、各実行担当の交差確認は部分情報にとどまる。#4635 の PR 本文は「push 未了兄弟 4 Issue との交差は実測不能。merge 順序の最終確認は親側（case-auto）で推奨」と申告した。
- **期待する処分**: 親（case-auto / case-close）が merge 前に全 branch push 済み状態での交差最終確認を手順として持つことの確認、または case-run の申告様式に「取得不能兄弟の列挙」欄を明示する改善の評価。本 Epic では親側が逐次 merge（LOCK 下）で対応し実害なし。
- **出典**: Epic #4629 子 #4635 の PR #4640 本文。
- **実証根拠**: PR #4640 本文 intake 記載（push 済み 2 Issue とは交差なし実測・未了 4 Issue は取得不能）。Epic 本文の競合リスク情報〔6 実行単位の相互素集合・same-Wave 重複前置検出済み〕と突合し実害なしを確認。
