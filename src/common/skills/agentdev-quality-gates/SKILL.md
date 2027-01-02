---
name: agentdev-quality-gates
description: Defines quality gates QG-1 to QG-4 for the ADF main workflow; use when judging QG integrity or acceptance.
---

# Quality Gates スキル

AgentDevFlow 主ワークフローの品質ゲート QG-1〜QG-4 の判定基準と検査観点を提供する参照専用スキルである。ファイル編集・Issue/PR 操作・テスト実行は行わない。

## Quality Gate 一覧

| Gate | 名称 | 主な適用場面 | 判定焦点 |
|---|---|---|---|
| QG-1 | Definition Integrity Gate | 定義作成・更新（`case-define`） | 要件・設計・意思決定の整合性、用語・境界の一貫性 |
| QG-2 | Acceptance Criteria Coverage Gate | 定義確定・実装投入前 | 完了条件の網羅性、検証可能性、欠落・曖昧さなし |
| QG-3 | Implementation Deviation Gate | 実装中・実行完了時（`case-run`） | 定義からの逸脱有無、変更範囲の妥当性、staleness 検出 |
| QG-4 | Final Acceptance Gate | 完了・マージ判定（`case-close`） | 独立証拠に基づく全必須条件の充足、配布境界・全量整合性通過 |

## 全 Gate 共通契約

- **結果状態**: `pass`（全必須基準充足）、`warn`（非阻止の軽微注意）、`partial`（一部未検証・保留）、`fail`（必須基準未達または判定不能）。
- **evidence-first 原則**: 自己申告や工程状態（PR merged 等）だけを充足証拠にしない。コマンド出力・差分・読み戻し結果などの一次証拠で判定する。
- **fail-closed**: 証拠欠落・母集団欠落・取得失敗を「問題なし」「該当なし」へ丸めない。

## 偽陽性拒否原則（特に QG-4）

- 実行担当の自己申告のみによる `pass` を拒否する。
- 正規契約に根拠のない `not applicable`・形式的な ID 一致のみの達成扱いを拒否する。
- 全称条件を変更ファイルのみの確認で達成扱いにしない。
- 必須条件が 1 件でも未達（`fail`）のまま完了・クローズへ遷移しない。
- 試験範囲を縮小する場合は選択根拠を記録し、明示要求された試験範囲の無断縮小を拒否する。
