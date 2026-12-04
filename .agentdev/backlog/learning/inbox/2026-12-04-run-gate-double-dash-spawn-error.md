---
id: 2026-12-04-run-gate-double-dash-spawn-error
created_at: 2026-12-04T09:10:00+09:00
source: case-close capture (PR #4361・#4363 の Findings/learning。Epic #4351 stage 4)
status: unreviewed
---

# run-gate.ts への検証コマンド引き渡しの `--` は 1 つのみ（二重 `--` は spawn error になる）

- **問題事象**: `run --label X -- -- <cmd>` 形式（手順書表記の二重 `--`）で起動すると、コマンド配列の先頭に余分な `--` が渡り Bun.spawn が失敗する（Executable not found in $PATH: "--"・exit 2）
- **発生局面**: case-run 委譲内の検証実行（run-gate.ts 経由の QG 検証コマンド起動）
- **検知方法**: spawn error の stderr と exit 2 を追跡
- **根本原因**: run-gate.ts の parseFlagArgs は最初の `--` でフラグ解析を終端し、以降すべてをコマンド配列とする。手順書表記 `run --label <ラベル> -- -- <検証コマンド...>` の第 1 `--` は run-gate argv に到達しないため、実際の引き渡しでは `--` は 1 つでよい
- **自律対応内容**: 単一 `--` 形式（`run --label <ラベル> -- <検証コマンド...>`・usage 出力どおり）へ修正して実行し通過
- **ユーザー確認有無**: なし
- **Decision/REQ/spec影響**: なし
- **横展開観点**: 委譲 prompt のコマンド例の書式と scripts 実装のずれは、委譲側での実装契約確認（parseFlagArgs・usageError の usage 出力）で予防できる。手順書・プロンプトの `--` 表記を見かけで二重にしない
- **再発条件**: run-gate.ts 経由で検証コマンドを起動するすべての委譲・手順
- **予防策候補**: run-gate 関連の手順書・プロンプト表記の `--` 数を実装契約と突合する文面修正
- **想定反映先**: agentdev-workflow-orchestration・case-run 系 references の検証コマンド表記、run-gate.ts の usage 出力
- **関連**: 2026-12-04-complex-inline-node-e-scripts-break-in-powershell-quoting.md（同じく検証コマンド起動のクラス）
- **タグ**: `#run-gate` `#spawn-error` `#argv` `#検証実行`
