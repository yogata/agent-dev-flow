---
id: 2026-12-31-case-auto-4628-4629-small-model-429-at-five-concurrent-children
created_at: 2026-12-31T02:15:00+09:00
source: case-auto capture (Root Case #4628〔RU-0367〕と Epic #4629〔RU-0366〕の stage 3 case-run で、同時 5 件の実行担当投入後に 2 件が提供元 429 → fallback 402 で中断し、同時 3 件へ低下して 1 回だけ再投入して完走したことから)
status: inbox
---

## 2026-12-31: small_model の実行担当は同時 5 件で 429 に達し、fallback モデルが 402 の間は 1 件の 429 が即致命になる。同時 3 件・repairReady 付き 1 回再投入で完走した

- **問題事象**: stage 3 第 1 波（00:47〜00:50 JST、maxActive 5）で #4628 #4632 #4633 #4634 #4635 の実行担当（Sisyphus-Junior・`small_model` = `zai-coding-plan/glm-5.3-flash`）を同時投入したところ、#4628（00:51）と #4632（00:58）が 429 を返し、harness の自動切替先 `openai/gpt-6-luna` が 402 `deactivated_workspace` で応答不能となり 31 秒で中断した（編集は worktree に未コミット残存、commit/push/PR なし）。残り 3 件は完走した。
- **発生局面**: 運用（case-auto stage 3 の並行投入。`planSlotAdmissions` の slot 上限 5 件・起動間隔 10 秒）
- **検知方法**: background task の完了通知に 429/402 のエラーが含まれた。監督規則「429/402 は別提供元へ切り替えず、繰り返し再投入もせず、状態を保存して報告」に従い、再投入を保留して checkpoint を書き、監督へ報告した。
- **根本原因**: 提供元の同時要求数上限が slot 上限（5）より小さい。fallback モデルの workspace が deactivated であり、自動切替が機能しない。slot planner は提供元の同時上限を知らない。
- **自律対応内容**: 残り 3 件の完走（同時 3 件が安定）を確認し、maxActive を 5→3 へ低下した slot 入力で第 2 波を投入。中断 2 件は checkpoint から `repairReady: true` を付して 1 回だけ再投入（resume）し、いずれも完走した。第 3 波（#4637）は同時 1 件で完走。再発なし。fallback モデルの 402 は監督へ報告済み（環境側の復旧待ち）。
- **ユーザー確認有無**: あり（監督規則による再投入保留と報告。maxActive 低下は「推奨案が明確な運用の軽微な判断」として採用し理由を記録）。
- **REQ・Decision・Design影響**: なし（REQ-034-027 の slot 上限 5 件・間隔 10 秒は仕様どおり。提供元側の同時上限がこれより小さいことへの運用対応）。
- **横展開観点**: fallback モデルが 402 の間は、429 の自動回復が期待できない。並行投入は (1) 同時数を提供元の実測上限（今回は 3）まで下げる、(2) 429 が起きたら即再投入せず checkpoint を保存して残り件の完走を待つ、(3) 再投入は repairReady 付きで 1 回だけ、という手順で完走できる。slot planner の入力 maxActive は提供元の実測同時上限以下にする。
- **再発条件**: 複数の実行担当を同時に投入するとき。特に slot 上限（5）と提供元の同時上限の大小が不明な初回投入。
- **予防策候補**: case-auto の投入前に小さな投入（1〜2 件）で提供元の同時上限を観測してから maxActive を決める手順、または slot planner へ提供元別の同時上限設定を持たせる案。fallback モデルの 402 は環境側の復旧が必要。
- **想定反映先**: `agentdev-workflow-case-auto`（投入前の提供元同時上限観測）、`planSlotAdmissions` の入力契約（maxActive の根拠記録）
- **関連**: Root Case #4628、Epic #4629、learning `2026-12-30-case-close-4615-provider-quota-interruption-mid-integration-resume-from-durable-state`、Epic #4629 の stage 3 記録コメント
- **タグ**: `#case-auto` `#case-run` `#provider-429` `#parallel-dispatch`
