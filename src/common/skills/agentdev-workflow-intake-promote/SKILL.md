---
name: agentdev-workflow-intake-promote
description: "intake-promote workflow 本体。intake item の review・確定・永続化を STEP 単位で制御する。USE FOR: 会話経由の intake capture 入口と公開知識節の参照。DO NOT USE FOR: intake-promote workflow 本体の単独起動（対応する /agentdev/* コマンド経由で利用すること）。"
---

# intake-promote workflow スキル

`.agentdev/backlog/intake/inbox/` の取り込み候補（intake item）を読み込み、分類・レビュー・HITL 確認・永続化・廃棄処理を行う内部 workflow である。

## 処理段階（各段階を再開点として扱う）

1. **classification**: 内容・根拠・対象領域から種別（要件候補 / 不具合 / 改善 / 対象外）へ分類し、重複・既対応を確認する。
2. **review**: 現行の要件・設計・実装と照合し、妥当性と変更規模（`/agentdev/case-fast` 向きか `/agentdev/case-define` 向きか）を評価する。
3. **HITL**: 設計判断・スコープ外拡張・トレードオフがある項目のみユーザー承認を求める。
4. **persistence**: 採用確定項目を `promoted/` または実行経路へ渡し、状態を永続化する。
5. **destructive handling**: 処理済み・廃棄確定の inbox エントリを回収・削除する。

## 安全境界

- 根拠のない推測項目を確定要求へ自動昇格させない。
- 配布領域へ開発側識別子や文書パスを混入させない。
