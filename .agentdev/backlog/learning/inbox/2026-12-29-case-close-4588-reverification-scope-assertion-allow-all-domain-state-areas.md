---
id: 2026-12-29-case-close-4588-reverification-scope-assertion-allow-all-domain-state-areas
created_at: 2026-12-29T21:20:00+09:00
source: case-close capture (Epic #4588〔RU-0363〕の最終 case-close。子 #4598 の case-close で独立再検証 script の差分範囲 assertion について case-run の統括が記録した観察を監督指示により登録)
status: inbox
---

## 2026-12-29: 独立した再検証 script の差分範囲の assertion は、domain state のすべての領域（`.agentdev/backlog/`、`.agentdev/drafts/` など）を許容して書く。一部の領域だけを許容すると、検証対象の欠陥ではなく script 側の誤りで不合格になる

- **問題事象**: 子 #4598 の case-close で、設計PR の差分（例: 81c456ac6..2a93d234d）が Design のみに限定されていることを確認する再検証 script を書いた際、差分に含まれ得る domain state（`.agentdev/backlog/` 配下の intake・learning の登録ファイル）の許容を一部の領域だけにしたため、検証対象（main の Design 変更）には欠陥がないのに script が FAIL となった。
- **発生局面**: case-close（子 #4598 の QG-4 検証。差分範囲の限定確認）
- **検知方法**: 再検証 script の FAIL と、差分のファイル一覧（`git diff --name-only`）との突合。
- **根本原因**: 差分範囲の assertion が「Design の変更のみ」という期待を、domain state の領域の一部だけを許容する正規表現で書かれていた。main の先頭には Design の merge 後に intake・learning の登録ファイル（`.agentdev/backlog/` 配下）だけを含む commit があり得る（本 Epic では先頭 2 commit が `.agentdev/backlog/` のみで Design に差分なし）。
- **自律対応内容**: 許容する領域を domain state のすべて（`.agentdev/backlog/`、`.agentdev/drafts/` など）に広げて再実行し、Design の差分範囲が申告どおりであることを確認した。
- **ユーザー確認有無**: なし
- **REQ・Decision・Design影響**: なし
- **横展開観点**: 差分範囲の assertion は「検証対象の領域（例: `docs/designs/`）に限定されていること」を正面から確認し、domain state の領域は正規 commit の対象としてすべて許容する。一部の領域だけを許容する白リスト式の正規表現は書かない。
- **再発条件**: main の先頭 commit 群に domain state の変更が含まれる状態で、差分範囲を確認する script を自作する場合。
- **予防策候補**: case-close の references の再検証 script の記載例へ「domain state の領域はすべて許容し、検証対象の領域の限定を正面から確認する」ことを明記する。
- **想定反映先**: `agentdev-workflow-case-close` references（独立受入評価の機械確認）
- **関連**: Epic #4588、子 #4598（case-close 評価記録コメント 8183813620）、子 #4596 の検証証拠コメント 8182836387（main 先頭 2 commit が `.agentdev/backlog/` のみとの記載）
- **タグ**: `#verification-script` `#diff-scope` `#domain-state` `#case-close`
