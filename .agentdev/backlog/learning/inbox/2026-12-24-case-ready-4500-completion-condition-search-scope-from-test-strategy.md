---
id: 2026-12-24-case-ready-4500-completion-condition-search-scope-from-test-strategy
created_at: 2026-12-24T20:47:00+09:00
source: case-ready capture (Root Case #4500〔RU-0354〕の case-ready。QG-2 独立検証が子 Issue の完了条件の検証範囲の狭小化を検出)
status: inbox
---

## 2026-12-24: 子 Issue の完了条件の検索範囲は変更対象からではなく test_strategy の verification から起こす

- **問題事象**: Root Case #4500（Epic）を子 Issue 3 件（#4502、#4503、#4504）へ分割した case-ready で、完了条件の条件文は「配布物に…0 件」と範囲を保つ一方、検証方法の検索範囲と読取先がその子 Issue の主な変更対象に限定された。#4504 の完了条件 1 は agentdev-workflow-templates と agentdev-issue-management だけを検索し、test_strategy（TS-006）が列挙対象とする配布物全体のうち、SSoT コメントの手順がある agentdev-workflow-case-run、agentdev-workflow-case-close、agentdev-quality-gates を含まなかった。#4502 の完了条件 4 も TS-004 が読み取る agentdev-git-worktree の worktree 操作の参照文書を含まなかった。Epic の完了条件 2 の型検査対象も子の主な変更対象から起こしたために adapter 配下の package が漏れた。漏れた範囲に手順が残っても完了条件では検出できない状態だった。
- **発生局面**: case-ready の子 Issue 本文の作成（完了条件の検証方法の記述）。
- **検知方法**: 読取専用サブエージェントによる QG-2 独立検証（V1 の major 1 件、V1 と V3 の minor 各 1 件）。親エージェント自身の観点 6 の事前実測では検出できなかった。
- **根本原因**: 完了条件の検証方法を、その子 Issue の主な変更対象（realization_actions の ownership_hints 由来のパス）から起こした。検証義務の範囲は test_strategy の verification が定め、変更対象の範囲は realization_actions が定める。両者を同じ集合として記述したため、検証範囲が変更対象に引きずられて狭くなった。
- **自律対応内容**: #4504 の完了条件 1 の検索範囲を配布物全体（src/common/skills、src/common/commands、agentdev-gh の 2 つの README）へ広げ、事前実測（87 ファイル 159 行、うち上記 2 skill で 21 行）を本文へ記載した。主な変更対象に「手順が上記以外の配布物に残る場合の当該箇所」を条件付き対象として加え、Epic 本文の競合リスク情報へ Wave 2 が Wave 1 の後に実行する旨を補った。#4502 の完了条件 4 の検索範囲に agentdev-git-worktree/references と case-run の SKILL.md を加えた（事前実測は 7 行のまま）。Epic の完了条件 2 の型検査対象を「変更した .ts を持つ package のうち変更したものすべて」とした。修正後の 4 本文を読み戻し、sha256 が一致することを確認した。修正差分に対する独立検証の再実行はしていない。
- **ユーザー確認有無**: なし
- **REQ・Decision・Design影響**: なし（正規成果物は変更していない。影響は Issue 本文の記載に限る）
- **横展開観点**: 0 件を要求する完了条件を検索で検証するすべての子 Issue。Epic 本文の横断検査の検証方法も同じ形で狭まる。backlog-auto の set-state.json の対応表に同種の構造がないかは確認していない。
- **再発条件**: 子 Issue の完了条件の検証方法を、その Issue の主な変更対象の一覧から転記して起こすとき。
- **予防策候補**: case-ready の子 Issue 本文の作成で、検証方法の検索範囲を test_strategy の verification から起こし、変更対象を realization_actions の ownership_hints から起こすことを分けて記す。検索範囲が変更対象より広い場合は、範囲外で検出された箇所の担当を実行単位へ明記する。
- **想定反映先**: `agentdev-workflow-case-ready` の子 Issue 本文の作成手順。実現先の選定は learning-promote の判断に委ねる
- **関連**: Issue #4500（Epic）、#4502、#4503、#4504
- **タグ**: `#case-ready` `#完了条件` `#検証範囲`

---
