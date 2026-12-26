---
id: 2026-12-26-case-ready-4528-measurement-evidence-meta-lacks-run-time-head
created_at: 2026-12-26T22:05:00+09:00
source: case-ready capture (Root Case #4528〔RU-0357〕の case-ready。QG-2 独立検証 (読取専用サブエージェント) の 3 回目の差分再検証の capture_handoff から)
status: inbox
---

## 2026-12-26: 測定証跡の meta に実行時点の HEAD を記録する。Issue 本文が引用する commit と実測の対応を証拠から確認できるようにする

- **問題事象**: case-ready の測定証跡 (stdout / stderr / meta.json) の meta.json はコマンド、引数、cwd、終了コード、開始・終了時刻のみを記録し、実行時点の HEAD を記録していなかった。Issue 本文が「2026-12-26 の main (15e09f61c) では … 0 件であった」と実測値と commit を並べて書いたとき、独立検証は証拠ファイルからその対応を確認できず、「commit の表記は未確認」とした (完了条件の成立には依存しない)。同じ本文の子 Issue の完了条件は、作業ツリーでの実測の記録に HEAD を含めるよう求めている。
- **発生局面**: case-ready の STEP-6 (Epic 本文の申し送りへの実測値の記載) と、QG-2 独立検証の証拠突合。
- **検知方法**: 読取専用サブエージェントによる QG-2 独立検証 (差分再検証) の capture_handoff。
- **根本原因**: 作業用の証跡採取スクリプトが終了コードと出力の保存だけを目的としており、測定の対象となった木の版 (HEAD) を証拠の一部として扱っていなかった。親は同じ命令呼出しの中で HEAD をコンソールへ出力していたが、証跡ファイルには残らなかった。
- **自律対応内容**: 作業用の証跡採取スクリプトへ実行時点の HEAD と現在 branch の記録を加えた (当該 Case の一時スクリプト。配布物ではない)。以後の測定の meta.json に記録される。採取済みの証跡は採り直さず、記録コメントへ親の確認内容 (実測時の HEAD と、走査エンジンの列挙関数で `.agentdev/integrity/` 配下が走査対象に含まれること) を補足した。
- **ユーザー確認有無**: なし (軽微な運用判断。証跡の記録項目の追加のみ)。
- **REQ・Decision・Design影響**: なし (作業用の一時スクリプトと証跡の記録方法。配布の run-gate.ts の meta は targetRevision を記録する別の契約)。
- **横展開観点**: Issue 本文や記録コメントへ実測値と commit を並べて書くときは、測定の証跡に実行時点の HEAD が含まれることを確認してから書く。読取専用の独立検証は git の状態を読めない前提で証拠ファイルだけで突合するため、証拠ファイルだけで対応が確認できる構成にする。
- **再発条件**: 証跡採取を stdout / stderr / 終了コードの保存だけにして、HEAD を証跡の外 (コンソール出力のみ) で確認するとき。Issue 本文が実測値と commit を並べて書かれ、独立検証が証拠ファイルだけで突合するとき。
- **予防策候補**: 証跡採取時に HEAD と branch を meta へ記録する。case-ready の SKILL.md の実測値の記載規律へ「実測値には実行時点の HEAD を含め、証跡にも同じ値を残す」を加える。
- **想定反映先**: `agentdev-workflow-case-ready` の SKILL.md (実行時の申し送りへの実測値の記載) と references/readiness-and-cleanup.md (検証証拠の残し方)。実現先の選定は learning-promote の判断に委ねる
- **関連**: Root Case #4528、子 Issue #4530、子 Issue #4531
- **タグ**: `#case-ready` `#検証証拠` `#独立検証` `#HEAD`

---
