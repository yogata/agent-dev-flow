---
title: Bun.YAML による構造保持編集と日付スカラー自動変換の落とし穴
created: 2026-12-22
updated: 2026-12-22
---

# Bun.YAML による構造保持編集と日付スカラー自動変換の落とし穴

## 知識内容

多階層の YAML 構造（traceability sidecar 等）を編集する場合、正規表現置換による行編集ではキー喪失を招くため、Bun.YAML による構造保持編集（parse → 構造編集 → 出力）で行う。

また、Bun.YAML.parse は unquoted な日付様スカラーを Date オブジェクトへ自動変換する。YAML 解析結果に対するスキーマ検証や文字列照合では、日付様スカラーが文字列ではなく Date として読み込まれる落とし穴を前提に扱う。

## 適用条件

- traceability sidecar 等の多階層 YAML 構造を編集する場合。
- Bun.YAML.parse で YAML を読み込み、値の型や文字列照合を扱う場合。

## 適用対象

- traceability sidecar の構造編集と検証処理。
- Bun.YAML を用いた YAML 解析・スキーマ検証処理。
- 本知識は Bun.YAML の構造編集と parse 挙動に限定する。

## 根拠

- learning entry `2026-11-21-sidecar-structural-edit-bun-yaml`: traceability sidecar の多階層 YAML 構造編集では正規表現置換でキー喪失を招くため、Bun.YAML による構造保持編集を固有知識として残す観測。
- learning entry `2026-11-30-bun-yaml-parse-date-literal`: Bun.YAML.parse が unquoted な日付様スカラーを Date オブジェクトへ変換する挙動の観測。

## 関連知識

- [Windows PowerShell の一括読み書きによる UTF-8 ファイル破壊リスク](windows-powershell-bulk-io-corruption.md)（既存ファイル編集の手段選択。YAML 編集時の破壊系統の隣接知見）。
