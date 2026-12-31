---
id: 2027-01-01-case-close-4660-tmp-dir-naming-outside-reclamation-rule
created_at: 2027-01-01T07:15:00+09:00
source: supervisor observation (まとまり⑤の監督。子 Issue #4660 の case-close の完了報告の未処理事項 5。Root Case #4656 の case-close の完了報告の「対象外は無操作」の記載と同じ)
status: unreviewed
---

# case-close の一時資料の回収規則が想定する名前パターンと、実際に作られる `.agentdev/tmp/` のディレクトリ名が一致しないため、過去の Case の証跡が回収されずに残る

- **課題**: メイン repo root の `.agentdev/tmp/` に過去の Case の証跡ディレクトリが残り続ける。回収規則は Issue 番号に基づく名前（`N`、`N-`、`case-N`、`case-N-`）だけを削除対象とするため、`case-<工程>-<番号>` 形式（例: `case-close-4218`、`case-run-4660`）は削除対象にならない。2027-01-01 07:12 JST 時点で `.agentdev/tmp/` に 165 エントリあり、この形式のディレクトリは 50 件を数える（close 19、run 12、open 5、ready 5、revise 3、auto 2、run2 1、他 3。子 Issue #4660 の case-close の集計）
- **実証根拠**: 計測日時は 2027-01-01 06:40 JST（#4660 の case-close の完了報告）と 07:12 JST（監督が `ls .agentdev/tmp | wc -l` で 165 を確認）。出典は Issue #4660 の case-close の完了報告（OpenCode セッション ses_d3219f586ffeJp5Zwnr6yynePe の最終報告）。所有が不明のため監督も削除していない
- **検知方法**: case-close の後片付け（STEP-6）で削除対象を列挙したときに、規則の名前パターンに該当しないディレクトリが大量にあることを実行側が報告した
- **根本原因**: 回収規則（agentdev-git-worktree references `worktree-operations.md` の「remove 前退避ファイル掃除」節）の名前パターンと、各工程が `.agentdev/tmp/` へディレクトリを作るときの命名（`case-<工程>-<番号>`）が一致していない
- **自律対応内容**: なし（所有不明のため削除していない。規則も変えていない）
- **ユーザー確認有無**: なし
- **REQ・Decision・Design影響**: あり得る（回収規則の対象範囲を広げる場合は、worktree-operations.md と、各工程が `.agentdev/tmp/` へ付ける名前の規約のどちらを正にするかを決める必要がある）
- **横展開観点**: case-open・case-ready・case-run・case-close・case-auto の各工程が `.agentdev/tmp/` へ付ける名前を一度に調べ、規則と実命名を一致させる
- **再発条件**: 各工程が `case-<工程>-<番号>` 形式で `.agentdev/tmp/` へ資料を作り、case-close が Issue 番号に基づく名前だけを回収する場合
- **予防策候補**: (1) 回収規則の名前パターンへ `case-*-N` 形式を加える。(2) 各工程の命名を `case-N-<工程>` へ統一する。どちらか一方を正とし、他方を従わせる。残存する過去分の扱い（削除の可否）は利用者が決める
- **想定反映先**: agentdev-git-worktree references `worktree-operations.md` の回収規則、および `.agentdev/tmp/` へ資料を作る各工程の手順
- **関連**: 子 Issue #4660、Root Case #4656
- **タグ**: `#case-close` `#reclamation` `#agentdev-tmp` `#naming`
