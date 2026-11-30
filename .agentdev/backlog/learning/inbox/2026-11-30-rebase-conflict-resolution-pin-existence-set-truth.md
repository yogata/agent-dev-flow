---
id: 2026-11-30-rebase-conflict-resolution-pin-existence-set-truth
created_at: 2026-11-30T09:01:00+09:00
source: case-close capture (Epic #4244 Wave-2 #4251/#4252/#4257 の case-close、PR #4283/#4282/#4281/#4284。PR #4282 本文 Findings/learning、.agentdev/tmp/case-close-4252/rebase-verify/REBASE-VERIFY-REPORT.md)
status: unreviewed
---

# rebase 競合解消の解釈は「不在 pin の所在」でなく「pin が検査する存在集合の正」で決める

- **問題事象**: rebase 競合解消で、競合行の所在 (どちら側の pin か) を手がかりに解消すると、統合後の不在集合が正しくならないことがある。
- **発生局面**: case-close (統合・競合解消)
- **検知方法**: #4252 の 4 ファイル競合の 3 方向読み (base/ours/theirs/final の 4 版対照)
- **根本原因**: pin の意味 (検査する集合) ではなく、行の所在を手がかりにした解消
- **自律対応内容**: canon 参照リストや正本参照リストのループ対象は統合後の不在集合 (両側で除去したファイルの和集合) に合わせ、検証レイアウト pin は両側の不在 pin をそのまま残す、という区別で解消した。V8 が不在 pin 両立・試験数非減少・range-diff の変化が競合 commit に限局することで支持
- **ユーザー確認有無**: なし
- **Decision/REQ/spec影響**: なし
- **横展開観点**: 競合解消は pin の意味 (検査する存在集合の統合後の正) 単位で決める
- **再発条件**: 兄弟 branch が同じ廃止領域へ別々の追随 (試験削除・不在 pin 追加) をした状態で rebase 競合する場合
- **予防策候補**: 競合解消の手順に「pin の意味の一覧 (不在集合・参照リスト・存在 pin)」の作成を前置する
- **想定反映先**: case-close の conflict 対応手順 (Level 2)
- **関連**: 2026-11-30-merge-tree-conflict-detection-before-rebase.md (競合検出と委譲の学び)、PR #4282 本文「### integration」競合解消節
- **タ格**: `#rebase` `#競合解消` `#pin`
