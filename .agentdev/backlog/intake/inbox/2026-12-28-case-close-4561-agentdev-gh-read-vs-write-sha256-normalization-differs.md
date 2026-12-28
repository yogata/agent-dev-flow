---
id: 2026-12-28-case-close-4561-agentdev-gh-read-vs-write-sha256-normalization-differs
created_at: 2026-12-28T15:06:00+09:00
source: case-close capture (Root Case #4558〔RU-0360〕Wave 1 の子 Issue #4561 の case-close で観測。取りまとめが #4558 の本文読取 sha で追試し確認)
status: unreviewed
---

# agentdev_gh の読取（issue_read の bodySha256）と書込み VERIFY の正規化規則が異なる（読取は LF 正規化のみ・末尾改行保持、書込みは LF 正規化＋末尾改行除去）

- **課題**: `issue_read` の `bodySha256` は LF 正規化のみ（末尾改行を保持）で計算され、`issue_update` / `comment_create` の読み戻し検証の sha256 は LF 正規化＋末尾改行除去で計算される。呼出側が読取 sha と手元ファイルの正規化 sha を突合する場合、読取と書込みで規則を使い分ける必要がある（agentdev-issue-management の「read-back 確認」規則は書込み側の規則のみを記載）。
- **期待する処置**: 次のいずれかに決める。(a) 読取と書込みの正規化を同一規則へ揃える。(b) Tool 契約ドキュメントと agentdev-issue-management の read-back 確認規則へ読取側の規則（末尾改行保持）を明記する。
- **出典**: `agentdev_gh` の操作契約（issue_read / issue_update / comment_create）、`.agents/skills/agentdev-issue-management/SKILL.md`「Tool 呼出の 3 規則」
- **実証根拠**: Issue #4558 の本文（2026-12-28T05:59:48Z 取得、body_out_file へ LF 正規化で保存）で、LF 正規化のみの sha256 が返却された bodySha256（4f777593…）と一致し、末尾改行除去の sha256（f446d159…）は不一致。同一セッションの書込み（issue_update #4558）では末尾改行除去の sha256 が返却値と一致。

追加観測 (Root Case #4575〔RU-0362〕Epic の case-run 統括および最終 case-close、2026-12-29):
- 同一の基底差が Epic #4575 の本文でも再現した。case-run 統括による Epic 本文への実行構成表反映（2026-12-28T23:05:08Z）では、issue_read の bodySha256（raw）が 31965143ad8b8d9e…、issue_update が返した sha256（末尾改行正規化後）が a6ed80bf1485933c…で、同一本文に対して 2 つの値が並んだ（統括は final-state.json に両者を別々に記録して区別した）。最終 case-close では issue_read の body_out_file の raw sha256（node crypto で再計算）が返却された bodySha256 31965143ad8b8d9e…と一致することを確認してから編集した。読取側（raw）と書込み側（末尾改行除去）の 2 基底を使い分けるまで本文が変わったと誤読しやすい点は #4561 と同一であり、処置は本 item に集約する。
