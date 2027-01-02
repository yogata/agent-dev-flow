---
name: agentdev-workflow-learning-promote
description: "learning-promote workflow 本体。learning pipeline 共通知識を持ち、学びエントリの分類・評価と成果物生成・prune を制御する。USE FOR: 会話経由の learning capture 入口と公開知識節の参照。DO NOT USE FOR: learning-promote workflow 本体の単独起動（対応する /agentdev/* コマンド経由で利用すること）。"
---

# learning-promote workflow スキル

`.agentdev/backlog/learning/inbox/` の学びエントリを読み込み、分類・評価・廃棄判定・HITL 確認を経て採用済み成果物を生成し、不要エントリを prune する内部 workflow である。

## 必須禁止事項（最重要）

- **学びや失敗対応をスキル Markdown へ追記しない。**
- すべての再発防止は **決定論的チェッカー・テスト・コード修正** へ反映する（反映経路: `/agentdev/case-fast` または `/agentdev/case-define`）。
- 毎工程の強制 capture は行わない。

## 処理ステップ

1. **読込・正規化**: `.agentdev/backlog/learning/inbox/` の各エントリから発生事象・根拠・対象領域を抽出する。
2. **分類・評価**: 既対策済み・環境一時事象・重複は廃棄候補とし、コードやチェッカーで物理強制可能な再発防止策のみ採用候補とする。
3. **確定・HITL**: 既存契約から一意に導けるものは自律確定し、方針判断やトレードオフを伴うもののみユーザー確認を行う。
4. **出力・prune**: 採用項目は実行経路（`/agentdev/case-fast` / `/agentdev/case-define`）へ引き渡し、処理済み・廃棄確定エントリを inbox から削除する。
