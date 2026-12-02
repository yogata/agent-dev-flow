# Scripts（決定的処理）

## Scripts（決定的処理）


Decision 番号採番は決定的スクリプトで実行する（artifact-contracts Design「Script 所有権と委譲契約」、OU-{NNN} 移行）。

| スクリプト | 役割 | 入力 | 出力 JSON |
|-----------|------|------|-----------|
| `alloc-decision-number.ts` | Decision番号採番（現行ファイル群＋Git履歴の既発行最大+1、欠番埋め禁止。履歴不足時は停止） | argv[2]=Decision dir | `{ ok, allocated: "DEC-NNN", max: "<10進文字列>" }` |

実行方法:

```bash
bun .agents/skills/agentdev-decision-file-manager/scripts/src/alloc-decision-number.ts docs/decisions
```

本スクリプトは self-contained であり、兄弟 skill の lib を直接参照しない（artifact-contracts Design「Script 所有権と委譲契約」準拠）。
