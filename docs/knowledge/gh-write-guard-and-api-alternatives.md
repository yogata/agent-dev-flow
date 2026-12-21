---
title: gh api 読み取り呼び出しの write-guard ブロックと代替経路
created: 2026-12-22
updated: 2026-12-22
---

# gh api 読み取り呼び出しの write-guard ブロックと代替経路

## 知識内容

agentdev-gh-write-guard は method 未指定の gh api 呼び出しを、読み取り用途であってもブロックする。これは実行環境の仕様である。読み取りは次の代替経路を使う。

1. `gh issue view --json` 等の読み取り専用サブコマンドによる取得。
2. Custom Tool による取得。

## 適用条件

- 読み取り用途で gh api を呼び出そうとして write-guard にブロックされた場合。
- GitHub の Issue・PR 情報を agentdev_gh 以外の経路で取得する場合。

## 適用対象

- GitHub 読み取り操作の経路選択。
- agentdev-gh-write-guard の挙動理解と回避手順。
- 本知識は gh api 呼び出しと読み取り代替経路に限定する。

## 根拠

- learning entry `2026-12-21-case-close-4483-gh-api-blocked-by-write-guard`（Case #4483）: 読み取り用途でも method 未指定の gh api が agentdev-gh-write-guard にブロックされる仕様と、gh issue view --json・Custom Tool の代替手段の観測。

## 関連知識

- [OpenCode CLI の project 解決と agentdev_gh 長文読み取り応答の挙動](opencode-cli-and-tool-behavior.md)（agentdev_gh 読み取り応答の回収手順。gh 読み取り代替経路と対になる知見）。
