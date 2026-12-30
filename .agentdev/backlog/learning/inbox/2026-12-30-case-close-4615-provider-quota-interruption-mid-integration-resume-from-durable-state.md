---
id: 2026-12-30-case-close-4615-provider-quota-interruption-mid-integration-resume-from-durable-state
created_at: 2026-12-30T19:25:00+09:00
source: case-close capture (Root Case #4615〔RU-0365〕の子 6 件の統合・クローズ中に提供元の quota エラーでセッションが停止し、約 3 時間後に durable 状態から再開したことから)
status: inbox
---

## 2026-12-30: 統合工程の提供元エラーによる中断は「PR 状態・Issue 状態・終了判定記録の targetRevision・作業ツリーと branch の有無」の 4 点から冪等に再開できる

- **問題事象**: case-auto stage 3 の統合処理中（#4618 の完了記録コメント投稿と pre-merge 再実行の後、issue_close の直前）に、実行セッションの提供元が quota エラーで停止し、自動切替先のモデルも HTTP 402 で応答不能になった。#4618 は「PR merge 済み・完了コメント投稿済み・Issue は open・作業ツリーと branch と終了判定記録が残存」の中間状態で約 3 時間放置された。
- **発生局面**: 運用（case-auto の統合工程。merge から close までの直列区間）
- **検知方法**: 監督が GitHub と git で子 6 件の状態（main HEAD・Issue 状態・PR 状態・作業ツリー・終了判定記録の有無）を確認し、再開を指示。
- **根本原因**: 統合工程はオーケストレーター自身が実行する直列処理で、merge・親表更新・コメント投稿・issue_close・後片付けが単一セッションの文脈に依存して進む。提供元の停止はコード側からは検知できない外部要因。
- **自律対応内容**: 再開時、セッションの記憶に頼らず durable な状態から再開点を再構成した。終了判定記録 `.agentdev/close-acceptance/issue-4618.json` の targetRevision（2026-12-30T06:50:26Z）と Issue の現在 updated_at が一致することを確認し、既存の pre-merge 報告の isCloseOperationPermitted=true を再確認して issue_close した。残る 4 子は通常手順どおり merge から実行し、終了判定記録 5 件を読み取り回収して不在を確認した。
- **ユーザー確認有無**: あり（監督が状態確認と再開を指示）。
- **REQ・Decision・Design影響**: なし（終了判定記録の targetRevision 検証が再開の安全性を支えた。設計どおりの挙動）。
- **横展開観点**: 統合工程の中断からの再開は「PR の state・Issue の state・close-acceptance 記録の有無と targetRevision・作業ツリーと branch の有無」の 4 点で各子の完了段階を決定的に分類できる。記録の targetRevision が Issue の updated_at と一致すれば再実行せず close でき、不一致なら fresh な revision で pre-merge を再実行してから close する。
- **再発条件**: 提供元の quota・課金・認証エラー等でセッションが統合工程の途中で停止したとき。
- **予防策候補**: case-close の references に「統合工程の中断からの再開手順」（上記 4 点の分類表）を記載。または case-auto の checkpoint へ merge 済み子の close 段階を記録する様式を定義。
- **想定反映先**: `agentdev-workflow-case-close` references（close-acceptance.md または epic-wave-close.md の再開節）、`agentdev-workflow-case-auto` の checkpoint 様式
- **関連**: Root Case #4615、Issue #4618、learning `2026-12-28-case-close-4560-close-permission-pre-merge-phase-only-and-issue-writes-before-fresh-rerun`、learning `2026-12-28-case-close-4588-close-ordering-writes-then-fresh-revision-rerun-then-close`
- **タグ**: `#case-close` `#resume` `#close-acceptance`
