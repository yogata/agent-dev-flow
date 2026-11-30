---
id: 2026-11-30-supervisor-decision-waiting-rule
created_at: 2026-11-30T09:01:00+09:00
source: case-close capture (Epic #4244 Wave-2 #4251/#4252/#4257 の case-close、PR #4283/#4282/#4281/#4284。launch-log.txt 06:33:02 の記録「Waiting rule corrected」)
status: unreviewed
---

# 監督判断 (利用者判断境界) を待つときは turn を終えて要求し、turn 内待機は子のみに限定する

- **問題事象**: 監督判断 (利用者の判断が必要な停止) を待つ間に turn 内で待機し続けると応答が止まり、判断要求が利用者に届かない。
- **発生局面**: case-close (監督判断待ち)
- **検知方法**: 監督判断待ちの運用中に待機ルールの修正を行った (launch-log 06:33:02「for supervisor decisions, end turn with the request; in-turn waiting only for children」)
- **根本原因**: 子の完了待ち (turn 内待機が正しい) と監督判断待ち (turn を終えて要求する) の待機形態の混同
- **自律対応内容**: 監督判断は turn を終えて要求し、turn 内待機は子の完了待ちのみに限定する運用へ修正した
- **ユーザー確認有無**: なし
- **Decision/REQ/spec影響**: なし
- **横展開観点**: 利用者判断を要する停止は turn 終了で伝える
- **再発条件**: 利用者判断を要求しながら turn 内で待機を続けた場合
- **予防策候補**: case-auto の停止理由分類に「利用者判断待ちは turn 終了で応答を返す」を明文化する
- **想定反映先**: case-auto workflow (停止伝播・停止理由分類)
- **関連**: 2026-11-30-subagent-timeout-recover-via-session-read.md (子の完了待ちの学び)
- **タグ**: `#監督判断` `#待機` `#case-auto`
