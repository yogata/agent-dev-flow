---
name: agentdev-workflow-inspect-docs
description: "inspect-docs workflow 本体。docs と配布物の意味整合性診断と検出事項の処分を制御する。USE FOR: docs 横断診断と REQ 構造診断の公開知識節の参照、skill 構造診断（診断単位）の会話経由での利用。DO NOT USE FOR: 診断工程・処分工程の単独起動（対応する /agentdev/* コマンド経由で利用すること）。"
---

# inspect-docs workflow スキル

適用プロジェクトの文書群（要件・Decision・Design・ガイド・README）と配布物の意味整合性診断を行い、検出事項を `.agentdev/backlog/inspect/inbox/` へ保存して処分工程（`inspect-promote`）へ接続する内部 workflow である。

## 診断工程の原則

- **対象範囲**: 現行の要件文書・Decision・Design・ガイド・README・配布コマンド／スキル。過去の経緯や完了済みレポートは診断根拠に混ぜない。
- **診断観点**: 文書間の意味矛盾、用語・責務境界の不整合、未解決リンク、配布物への開発側識別子や文書パスの混入、REQ 構造の不備（重複・実装詳細の混入・検証不能な記述）。
- **出力契約**: 検出事項ごとに「対象ファイル・不整合内容・根拠箇所・推奨処分」を 1 エントリとして `.agentdev/backlog/inspect/inbox/` へ永続化する。根拠不明の推測検出は出力しない。
- **境界**: 診断工程では文書を直接修正しない。修正は処分・承認後の正規変更経路（`/agentdev/case-fast` または `/agentdev/case-define`）で行う。

## 処分工程（inspect-promote）

1. `.agentdev/backlog/inspect/inbox/` の検出事項を読み込み、実ファイルの現行状態を再確認する。
2. 既解消・誤検出は理由を記録して廃棄し、対応が必要なものは優先度・変更規模に応じて `/agentdev/case-fast` または `/agentdev/case-define` へ昇格させる。
3. 確定不能な設計トレードオフや既存方針との衝突のみユーザーへ質問する。
