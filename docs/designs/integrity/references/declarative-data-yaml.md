---
title: 宣言的データ YAML の schema 原則と運用
status: accepted
created: "2026-12-03"
updated: "2026-12-03"
---

# 宣言的データ YAML の schema 原則と運用

> 本ファイルは ../checker-execution-contracts.md（checker 実行契約と検出基盤規則）から分離した単一トピックの詳細である。契約の位置づけと適用範囲は親 Design を正とする。

## 宣言的データ YAML の schema 原則

検出用の宣言的データ YAML（command-format-rules、delegation-contract-patterns、
distribution-targets、skill-projection-manifest）は、
正となるスキーマを Design が所有する。各 YAML は検出用ビューであり、
正規契約の情報源とはしない。
YAML と正 Design の不一致は検査で検出対象とする。

## data yaml 宣言的データ運用

data yaml の新設は、当該 yaml を読み込む消費者実装（checker スクリプト側の検査処理と契約テスト）を
同一 PR で同時に確定する。
消費者を実装しない data yaml の単独新設、単独拡張を許容しない。

- **新設**: data yaml を追加する変更は、当該 yaml を読み込む checker 実装と契約テストを同一 PR に含める。
  既存 data yaml の拡張（キー追加、検出語彙追加等）も同一契約に従う
- **同期**: data yaml と消費者の不一致は drift 検査で strict fail として検出する。
  「パターンマッチ・網羅検査設計の標準規約」の宣言的データの silent skip 禁止と同一規定であり、
  黙って読み飛ばさない
- **検出ビュー**: data yaml は検出用ビューであり、正規契約の情報源とはしない
  （「宣言的データ YAML の schema 原則」準拠）
- skill-projection-manifest.yaml は、正規情報源（src/common/skills/ のスキル配置）から機械導出された検出ビューとして再定義する（B3-3）。承認対象の独立期待値ではなく再計算できる検出ビューであることを契約に明記し、checker は配置からの導出結果と一覧の差分を厳格検出する。スキルの追加・削除・改名を行う代表的な変更で一覧が自動追随し手動更新を要しないことを確認し、初回の導出結果と現行一覧の差分は説明つきで処理する

実装実例（新設時の消費者実装同時確定の参照例）:

- `data/obsolete-vocabulary-map.yaml`: 削除済み（対応する廃止語彙検査の削除と同一 PR で削除。Epic #4126 Phase 4）。data yaml と消費者実装の同一 PR 同時確定契約の適用例は `data/skill-projection-manifest.yaml` の行を参照
- `data/skill-projection-manifest.yaml`: 消費者は検証エンジン cli.ts（旧 check_integrity.ts は rules レジストリへ分割統合、DEC-065 決定3）の IR-068 skill-projection-manifest
  検査（src 側スキル集合と投影スキル集合の突合）。manifest と src のスキル集合不一致は strict fail で
  検出する。worktree（junction 未伝播）では投影比較を info で skip する

### 宣言的データ読込原則

検査対象の定義データ（検査ルール・配布対象一覧等）は宣言的データファイル（yaml）を原本とし、checker は定義をコード内に複製せず原本を読み込んで検査を実行する。原本欠損時は検査を実行せず fail-closed で停止する。command-format-rules.yaml・distribution-targets.yaml は本原則の適用対象とする（読込統合: ru-batch-20260903）。

