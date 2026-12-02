# inspect-promote の制御平面（STEP 一覧）と STEP 間の依存と分岐

inspect-promote workflow スキルの制御平面（STEP 一覧）と STEP 間の依存と分岐である。親文書は SKILL.md である。

## 制御平面（STEP 一覧）

inspect-promote workflow は次の8 STEP で構成する。
各 STEP は再開ポイント（resume point）を持つ（STEP resume point と会話記憶非依存、`docs/designs/<foundations/durable-state-and-recovery>.md`）。
会話コンテキストに依存せず、永続状態（`.agentdev/backlog/inspect/inbox/`、`.agentdev/backlog/inspect/promoted/`、`.agentdev/backlog/intake/promoted/`、auto-promote-log）から再開点を再構成する。
**finding disposition（STEP-3〜STEP-7 の分類・採用・保留・却下）は独立した resume point 群を構成する。**

| STEP | 名称 | 開始条件 | 結果 | 詳細 reference |
|---|---|---|---|---|
| STEP-1 | 実行前同期 | command 実行開始 | `git pull --ff-only` 完了 | [references/inbox-scan-and-classification.md](references/inbox-scan-and-classification.md) |
| STEP-2 | inbox スキャン | 同期完了 | 検出事項一覧（空時は「対象なし」で終了） | [references/inbox-scan-and-classification.md](references/inbox-scan-and-classification.md) |
| STEP-3 | 検出事項分類（暫定分類） | 検出事項一覧確定 | 暫定分類結果（promote/defer/reject と根拠） | [references/inbox-scan-and-classification.md](references/inbox-scan-and-classification.md) |
| STEP-4 | 自動 promote（`--auto` fast path） | `--auto` 指定かつ暫定分類確定 | `.agentdev/backlog/intake/promoted/inspect-auto-*.md` 投入、auto-promote-log 記録 | [references/auto-promote-and-review.md](references/auto-promote-and-review.md) |
| STEP-5 | adversarial-review | 挿入境界（暫定分類後・HITL 前）到達、発動条件成立 | review 結果の暫定分類反映、または unresolved 停止、または従来フロー継続 | [references/auto-promote-and-review.md](references/auto-promote-and-review.md) |
| STEP-6 | 確定（自律確定判定と HITL 確定） | review 完了または skip | 確定済み分類結果（自律確定分とユーザー承認分） | [references/hitl-and-disposition.md](references/hitl-and-disposition.md) |
| STEP-7 | 処理実行（promote / reject / defer） | 確定完了（自律確定または HITL 承認） | promoted/ 保存、inbox 削除（promote）、即時削除（reject）、inbox 残置（defer） | [references/hitl-and-disposition.md](references/hitl-and-disposition.md) |
| STEP-8 | 完了報告・永続化 | 処理実行完了 | 完了報告、`.agentdev/` 変更の commit/push | [references/hitl-and-disposition.md](references/hitl-and-disposition.md) |

### STEP 間の依存と分岐

- **通常（手動分類）**: STEP-1 → STEP-2 → STEP-3 → （`--auto` 未指定時は STEP-4 を skip） → STEP-5（skip 条件該当時は省略） → STEP-6 → STEP-7 → STEP-8
- **STEP-6 の内訳**: STEP-6 は自律確定判定と HITL 確定で構成する（後述「自律確定の判定位置とHITLフォールバック」）。全検出事項が自律確定可能な場合は HITL 提示なしで STEP-7 へ進む
- **`--auto` 指定時**: STEP-4 で自動 promote 対象を fast path として投入し、手動分類対象のみ STEP-5 以降へ進む
- **inbox 空**: STEP-2 で「対象なし」と報告して終了
- **unresolved な本質的争点**: STEP-5 でユーザー判断事項として停止（STEP-6 へ進まない）
