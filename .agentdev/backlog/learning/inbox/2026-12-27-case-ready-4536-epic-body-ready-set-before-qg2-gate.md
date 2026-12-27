---
id: 2026-12-27-case-ready-4536-epic-body-ready-set-before-qg2-gate
created_at: 2026-12-27T15:33:42+09:00
source: case-ready capture (Root Case #4536〔RU-0358〕の case-ready。STEP-4/5 の Root Case 本文の更新と STEP-6 の ready 遷移の対応)
status: inbox
---

## 2026-12-27: case-ready の STEP-4/5 の Issue 本文更新で 正規状態 を ready に先行させると QG-2 記録の前の状態になる。中間の書込みでは 正規状態 を維持し、ready は QG-2 記録投稿後の最終書込みで確定する

- **問題事象**: Epic #4536 の実行構成への本文更新（STEP-4/5）で、進行状況の `正規状態` を `ready` と書き込んだ。QG-2 の独立検証と判定記録はまだだった。
- **発生局面**: case-ready STEP-4/5（Root Case 本文の更新）。
- **検知方法**: 書込み後の本文確認で、QG-2 記録コメントの投稿前に ready になっていることを検出。
- **根本原因**: STEP-4/5 の本文更新と STEP-6 の ready 遷移を同一の本文編集で行う運用を取り、中間書込みで 正規状態 を維持する旨を意識していなかった。
- **自律対応内容**: `正規状態: open` へ差し戻す issue_update を行い（bodySha256 62471b1b…）、QG-2 記録コメントの投稿後に最終書込みで `ready` へ遷移した（bodySha256 29efc01f…）。最終書込みでは独立検証で検出した Epic 本文の修正（ドラフト文言の引用の修正、REQ-021-034 の宣言を受け持つ sidecar の列挙）を同じ書込みに含めた。
- **ユーザー確認有無**: なし。
- **REQ・Decision・Design影響**: なし。
- **横展開観点**: 実行構成・子 Issue の作成と ready 遷移を別々の書込みで行う Case では、中間書込みで状態列を進めない。Issue の状態は追跡 Issue の正規状態の機械読み取り（fail-closed）の対象であり、ゲート前に進めると後続工程の再開判定が誤る。
- **再発条件**: STEP-4/5 の本文更新で 進行状況 節を含む全文を書き込むとき。
- **予防策候補**: `agentdev-workflow-case-ready` skill の STEP-4/5 に「中間書込みでは 正規状態 を変更しない」旨を明記する。
- **想定反映先**: `agentdev-workflow-case-ready` skill の SKILL.md（STEP-4/5 の Root Case 本文更新）または `references/readiness-and-cleanup.md` の STEP-6 節
- **関連**: なし
- **タグ**: `#case-ready` `#issue-body` `#ready-transition`

---
