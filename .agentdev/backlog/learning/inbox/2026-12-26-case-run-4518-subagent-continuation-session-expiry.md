---
id: 2026-12-26-case-run-4518-subagent-continuation-session-expiry
created_at: 2026-12-26T12:52:00+09:00
source: case-run capture (Epic #4518 / RU-0356 の stage 3 の Wave 3 における再委譲の親の観測から)
status: inbox
---

## 2026-12-26: サブエージェントの継続セッションは短時間で失効する。再委譲は自己完結した prompt で行う

- **問題事象**: Epic #4518 の stage 3 で、実行担当と独立検証のサブエージェントの継続セッション (`ses_...`) を task_id で再利用しようとしたところ、前回の委譲から一定時間 (30 分未満) が経過したものは継続できず、新規タスクとして自己完結した prompt を渡す必要があった。
- **発生局面**: case-run の修正ラウンドの再委譲 (実行担当への差分修正の指示、独立検証への修正後 HEAD の再確認の指示)。
- **検知方法**: task(task_id=...) による継続の失敗。
- **根本原因**: ハーネスの継続セッションの保持期間が短い (正確な期限は未観測)。
- **自律対応内容**: 継続を前提とせず、委譲 prompt を毎回自己完結 (目標、対象 commit、対象ファイル、禁止事項、成果物) にして新規タスクで委譲した。再確認には前回の報告ファイル (差分検証レポート等) を入力として渡した。
- **ユーザー確認有無**: なし
- **REQ・Decision・Design影響**: なし
- **横展開観点**: 並行 Wave など長時間にわたる工程では、継続セッションの再利用を計画に含めない。再委譲に必要な文脈は durable なファイル (レポート、Issue 本文、PR 本文) に残す。
- **再発条件**: 委譲から 30 分以上経過したサブエージェントへ task_id で再指示するとき。
- **予防策候補**: agentdev-workflow-case-run の references の委譲の手順に「継続セッションは短時間で失効するため、再委譲は自己完結した prompt で行う」ことを明記する。
- **想定反映先**: `agentdev-workflow-case-run` skill の references/delegation-and-result.md
- **関連**: なし
- **タグ**: `#case-run` `#delegation` `#subagent`

---
