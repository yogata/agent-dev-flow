---
title: OpenCode CLI の project 解決と agentdev_gh 長文読み取り応答の挙動
created: 2026-12-22
updated: 2026-12-22
---

# OpenCode CLI の project 解決と agentdev_gh 長文読み取り応答の挙動

## 知識内容

1. **opencode run の --dir 必須性**: opencode run はプロセス cwd ではなく `--dir` の明示指定で project を解決する。cwd に依存した起動では意図した project と異なる解決となるため、`--dir` を明示指定する。
2. **agentdev_gh 長文応答の折り返し回避**: Windows 環境で agentdev_gh の issue_read 等の長文応答が折り返される現象がある。読み取り専用の gh issue view による取得と UTF-8 ファイル退避で回収する。

## 適用条件

- opencode run で project を指定して起動する場合。
- Windows 環境で agentdev_gh の長文読み取り応答が折り返される場合。

## 適用対象

- opencode CLI の起動手順（project 解決の明示指定）。
- agentdev_gh の Issue 読み取り結果の回収手順。
- 本知識は CLI 起動と読み取り応答の挙動に限定する。server 再起動・background task の継続性は関連知識を参照する。

## 根拠

- learning entry `2026-11-30-opencode-run-cwd-project-resolution`: opencode run がプロセス cwd ではなく --dir 明示指定で project を解決する観測。
- learning entry `2026-12-04-agentdev-gh-issue-read-wrapped-body-fallback`: Windows 環境での agentdev_gh 長文応答の折り返し現象と、読み取り専用 gh issue view による UTF-8 ファイル退避回収法の観測。

## 関連知識

- [OpenCode server 再起動時の background task 参照消失と検証連続性の原則](opencode-server-restart-and-task-recovery.md)（server 再起動由来の継続性。CLI 起動挙動と対になる運用知見）。
- [gh api 読み取り呼び出しの write-guard ブロックと代替経路](gh-write-guard-and-api-alternatives.md)（gh 読み取り代替経路の隣接知見）。
- [Windows PowerShell の一括読み書きによる UTF-8 ファイル破壊リスク](windows-powershell-bulk-io-corruption.md)（UTF-8 ファイル退避の手段選択規律）。
