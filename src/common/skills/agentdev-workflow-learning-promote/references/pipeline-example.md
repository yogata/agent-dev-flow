# pipeline 全体像の実例（capture → promote）

本ファイルは learning capture 入口（`agentdev-workflow-learning-promote` SKILL.md 公開知識節）の補助資料 example.md の分担資料であり、3層フロー全体（capture → promote）の実例を扱う。
シナリオ別の具体例、学び抽出から通知までの手順実例、ヒントは example.md を参照する。

## 全パイプライン実例（3層フロー全体）

### Layer 1: Capture フェーズ（学びの記録）

エージェントが13フィールド形式で `.agentdev/backlog/learning/inbox/` に直接追記する（保存対象は構造的欠陥または再現性のある事象に限定）：

```markdown
## CI lint失敗: コミットメッセージのConventional Commits規約違反

- **問題事象**: ...
- **発生局面**: CI
（全13フィールド）

## Windows環境でのgit worktree削除時のPermission deniedリトライ

- **問題事象**: ...
- **発生局面**: 実装
（全13フィールド）

## 実装中の仕様矛盾発見によるREQ更新の必要

- **問題事象**: ...
- **発生局面**: 実装
（全13フィールド）
```

### Layer 2: Analysis フェーズ（意味的分類と整理）

```
/agentdev/backlog-auto
```

→ 実行内容（内部分析フェーズ）:
 - inbox.md + deferred.md のエントリを問題クラス分類（根本原因+再発条件+予防策が同じ単位）
 - 8軸評価スコアを算出し evaluation-report.md を生成
 - （任意）deferred.md の古い単発レアケースを prune
 - ユーザー承認後、inbox.md の全エントリを deferred.md（生きている learning プール）に移動
 - inbox.md をクリア

### Layer 3: Promotion フェーズ（昇華判定とスタブ生成）

→ 実行内容（昇華判定フェーズ、引き続き learning-promote 内）:
  - evaluation-report.md の問題クラスを主入力として分析
  - 各クラスタを7処分区分 + duplicate で判定
  - 既存の恒久契約、知識、配布物に同種対策が存在するか照合
  - ユーザー承認後、staging領域にスタブファイルを生成（7つの必須フィールド）
  - staged/rejected/duplicate エントリを deferred.md から promote 時 prune
