---
id: 2027-01-01-case-ready-4656-pr-diff-file-count-must-use-distinct-files-not-ra-sum
created_at: 2027-01-01T02:30:00+09:00
source: case-ready capture (Root Case #4656〔RU-0369・RU-0370・RU-0377〕の case-ready STEP-6。QG-2 独立検証の観点3 の指摘から回収)
status: inbox
---

## 2027-01-01: 子 Issue の PR 差分条件に書くファイル数は、担当する RA 傘の重複を除いた実ファイル集合の数で数える

- **問題事象**: 子 Issue #4660 の完了条件「実装 PR の差分が『主な変更対象』のファイルに限定されていること」で、RA-005（3 ファイル）と RA-006（2 ファイル）のファイル数をそのまま足して「src/common 5 ファイル、src/opencode 2 ファイル」の 7 ファイルと記載した。RA-005 と RA-006 が異なる節で共通に編集する `src/common/skills/agentdev-workflow-case-run/references/delegation-and-result.md` が二重計上で、実ファイルは 6 件（src/common 4、src/opencode 2）だった
- **発生局面**: case-ready STEP-5 の子 Issue 本文作成（実現面編集 RA の対象ファイルから PR 差分条件への投影）
- **検知方法**: QG-2 判定に先立つ読取専用サブエージェントの独立検証（観点3: 完了条件の到達可能性・前提矛盾）が「7 ファイル vs 6 unique」として検出した
- **根本原因**: RA 単位で数えたファイル数を Issue の差分条件へそのまま写した。1 子 Issue が同一ファイルを編集する複数 RA を持つ場合に、ファイル集合の和（distinct）を取らなかった
- **自律対応内容**: #4660 の差分条件を「src/common 4 ファイル、src/opencode 2 ファイル」の 6 ファイルへ修正し、読戻しで送信内容との一致を確認した
- **ユーザー確認有無**: なし
- **REQ・Decision・Design影響**: なし
- **横展開観点**: 複数 RA を担当する子 Issue の差分条件にファイル数を書く場合は、RA 傘の重複を除いた実ファイル集合の数で書く。数を書かず「『主な変更対象』に列挙したファイルのみ」と範囲で書いてもよい。数と列挙が一致しない条件は case-close の照合で不一致として浮上する
- **再発条件**: 1 子 Issue が同一ファイルを編集する複数 RA を持つとき、RA 単位のファイル数を合計して差分条件へ記載する場合
- **予防策候補**: case-ready の子 Issue 本文作成手順に「差分条件のファイル数は『主な変更対象』に列挙した distinct なファイル数と一致させる」ことを明記する。本文作成後に列挙からファイル数を機械的に数えて突合する
- **想定反映先**: `agentdev-workflow-case-ready` references（実行構造確定・子 Issue 本文作成の手順）
- **関連**: Root Case #4656、子 Issue #4660、既存 learning `2026-12-31-explicit-unit-for-count-thresholds`
- **タグ**: `#case-ready` `#completion-condition` `#QG-2` `#independent-verification`
