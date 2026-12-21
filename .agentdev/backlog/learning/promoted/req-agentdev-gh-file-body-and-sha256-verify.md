# agentdev_gh 長文本文のファイルパス渡し対応と sha256 機械照合

## 背景

60KB 級の Root Case Issue や長文本文を `agentdev_gh` へ渡す際、LLM の引数再生成による CJK 文字汚染・誤字・読み取り切り詰めが複数回再発している。

## 問題

`agentdev_gh` が本文全文を文字列引数でのみ受け取る構造のため、長文転写時の破損を構造的に防げない。

## 望ましい変更

書き込み系操作（`issue_create`/`issue_update`/`pr_create`/`pr_update`/`comment_create`/`comment_update`）でファイルパス入力経路（または原本 sha256 返却＋読み戻し機械比較）をサポートする。

## 対象範囲

### 対象

- `src/common/tools/agentdev-gh/`、`agentdev-issue-management`

### 対象外

- 今回確定した対象領域以外の後方互換維持や不要な抽象化レイヤーの追加

## 反映先候補

learning-promote は実現先を確定しない。以下は req-define の変更影響分析・実現方法決定に参照される情報候補であり、req-define が最終的に選択、修正できる。

| 種別 | パス | 変更内容 |
|---|---|---|
| REQ | `docs/requirements/`（`agentdev_gh` 入出力契約） | ファイルパス指定による本文入力と sha256 機械照合を要件化 |

## 既存対策確認

- **確認結果**: 既存対策あり（または新規恒久契約候補）
- **該当ファイル**: `src/common/tools/agentdev-gh/`、`agentdev-issue-management`
- **ギャップ分類**: guardrail insufficiency / fix gap
- **ギャップ詳細**: `agentdev_gh` が本文全文を文字列引数でのみ受け取る構造のため、長文転写時の破損を構造的に防げない。

## 制約

- 配布領域（`src/` 配下）へ REQ-ID や `docs/` 相対パスを混入させない（配布物ゼロ汚染）。
- 既存恒久契約（REQ/Decision/Design）との整合性を保ち、HITL 確定方針に沿って反映する。

## 受け入れ条件

- [ ] 統合された 3件の知見・契約課題が該当成果物へ反映されていること
- [ ] 整合性検査および関連テストが通過すること

## 元learning item / 根拠

- **要約**: agentdev_gh 長文本文のファイルパス渡し対応と sha256 機械照合（統合件数: 3件、HITL 対話確定）
- **根拠**:
- `2026-12-02-long-issue-body-hand-transfer-byte-exact.md`: 長文本文の転記誤りを機械的に防ぐため、issue_update応答へのsha256返却と送信側期待値との全文機械比較を要件化する候補である。
- `2026-12-05-case-ready-issue-body-reemission-cjk-corruption.md`: agentdev_gh が body 全文を引数で受け取るため LLM 再生成時に文字汚染が起きる構造的欠陥があり、ファイルパス渡し経路の検討や読み戻し全差異比較 script が必要なため REQ候補とした。
- `2026-12-06-long-issue-body-reemission-chunked-read-single-emission.md`: agentdev_gh の body をファイルパス渡しに対応させてモデル再生成・読み取り切り詰めを構造的に防ぐ改善候補であるため。
- **再発条件**: 対象ワークフロー・検証ゲート・配布境界検査の実行時
- **横展開可能性**: AgentDevFlow 開発全般

## 推奨Issue分類

- **分類**: feature
- **推奨ラベル**: enhancement, tooling
- **関連Issue**: なし
