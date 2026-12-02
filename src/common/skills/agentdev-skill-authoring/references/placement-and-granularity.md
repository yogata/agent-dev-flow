# 配置判断フローとスキル粒度

本ファイルは `agentdev-skill-authoring` SKILL.md の補助資料であり、design-principles.md から分割された配置判断フローとスキル粒度・参照妥当性の詳細を扱う。
description・トリガー・開示の詳細は `references/triggers-and-disclosure.md`、設計原則と参照記述ルールは `references/design-principles.md` を参照する。
## 配置判断フロー

新規コンテンツをどこに配置するかの判断フロー:

```
Q1: 実行時配布物で個別プロジェクトで実行されるか？
  → Yes: Q2 へ / No: Q5 へ（authoring-only）

Q2: 宣言的ルール・判断基準・ドメイン知識 か？
  → Yes: Skill / No: Q3 へ

Q3: 決定的でテスト可能な処理ロジックか？
  → Yes: Script（scripts/） / No: Q4 へ

Q4: 出力構造・プレースホルダーか？
  → Yes: Template（templates/） / No: 再評価

Q5: 現在設計の記述か？
  → Yes: Design（docs/designs/） / No: Q6 へ

Q6: 将来の設計・運用・文書システムを制約する決定の記録か？
  → Yes: Decision（docs/decisions/） / No: Q7 へ

Q7: 人間向けナビゲーション・案内か？
  → Yes: Guide（docs/guides/） / No: 適切な分類先を再検討
```

各分岐の判定基準:

| 分岐 | 判定基準 | 例 |
|---|---|---|
| 実行時配布物 | 個別プロジェクトで command/skill 実行時に必要 | 判断基準、テンプレート、検査スクリプト |
| Skill | 再利用可能、宣言的、複数 command から参照可能 | フェーズ体系、命名規則、状態遷移 |
| Script | 入力が同じなら出力も同じ。テスト可能 | 採番、validation、INDEX 生成 |
| Template | 変数置換で使用。ロジックなし | Issue/PR 本文、コメント |
| Design | 現在の構造、契約、ルールの記述 | system.md、patterns.md |
| Decision | 「なぜその決定をしたか」の記録 | 技術選定、方針変更 |
| Guide | 人間向けの案内、説明 | ワークフロー概要、クイックスタート |

**注意**: skill `references/` は実行時配布物のみを含める（現在は Design system.md で規定）。
authoring-only 資料は `references/` に含めない。

配置判断の補強:
- Command 固有の実行手順（Issue 作成、保存、削除、完了報告）は Skill 化せず Command に置く
- 出力本文や固定文言は Template、決定的でテスト可能な検査は Script に置く
- 操作安全手順は、複数 Command から再利用される場合のみ操作用 Skill として切り出す

## スキル粒度と参照妥当性

Skill は、同一関心、同一責任境界、同一判断モデルを共有し、矛盾しない `USE FOR`/ `DO NOT USE FOR` で説明できる単位とする。

### 粒度判断

同一 Skill にまとめる条件:
- 複数の `USE FOR` が同じ判断モデルに属する
- 入力、出力、責任境界が同じ利用文脈で説明できる
- `DO NOT USE FOR` が各用途で矛盾せず、隣接 Skill との境界を一貫して示せる

Skill 分割候補:
- 同じ関心に見えても、`USE FOR`/ `DO NOT USE FOR` が用途ごとに分岐する
- 入力、出力、判断モデル、責任境界のいずれかが用途ごとに異なる
- 片方の用途で必要な禁止条件が、別用途では正当な実行条件になる

### references/* 分割基準

`references/*` は同一 Skill 内の段階的開示であり、小さい Skill ではない。
詳細手順、判定表、例、長いチェックリストを遅延読み込みするために使う。

`references/*` に切り出してよい条件:
- SKILL.md の判断モデルは単一のまま、詳細だけが長い
- 参照ファイルを読まなくても Skill の適用可否を判断できる
- 参照ファイルが SKILL.md の `USE FOR`/ `DO NOT USE FOR` を変更しない

Skill 分割を検討する条件:
- `references/*` ごとに独自の `USE FOR`/ `DO NOT USE FOR` が必要になる
- 参照ファイルごとに入力、出力、責任境界、判断モデルが異なる
- 参照ファイルを選ぶこと自体が別 Skill の選択判断になっている

配置判断は配置判断フロー（前節）を優先し、Skill 粒度の最終確認として本節を使う。
