---
title: OpenCode server 再起動時の background task 参照消失と検証連続性の原則
created: 2026-12-22
updated: 2026-12-22
---

# OpenCode server 再起動時の background task 参照消失と検証連続性の原則

## 知識内容

OpenCode の background task と検証継続は server の稼働区間に依存する。次の原則で扱う。

1. **background task 参照の 404 化**: OpenCode server 再起動で in-memory の background task 参照が 404 になり完了通知が来ない。回復は途中 commit と停滞判定により行う。
2. **継続参照の喪失と同期待ちの継続可否**: server 再起動を挟むと既存子セッションの background task 参照が失われ継続不能となる。一方、同一 server 稼働区間内で待ち合わせる場合は継続可能である。
3. **検証結果の連結禁止**: ホストのメモリ不足等でハーネスが終了し server 稼働区間が断絶した場合、終了前後の検証結果を証拠として連結せず再検証する。

## 適用条件

- 長時間委譲・background task 実行を伴う作業で OpenCode server の再起動が発生した場合。
- ハーネスの終了（メモリ不足等）により server 稼働区間が断絶した場合。
- background task の完了通知が来ない・参照が 404 になる場合。

## 適用対象

- 長時間委譲の再開手順と停滞判定。
- 検証証跡の連続性判定（稼働区間断絶時の再検証判断）。
- 本知識は server 再起動・ハーネス断絶由来の継続性に限定する。OpenCode CLI 単独の挙動は関連知識を参照する。

## 根拠

- learning entry `2026-12-02-opencode-restart-background-task-loss`: OpenCode server 再起動で in-memory の background task 参照が 404 になり完了通知が来ない観測と、途中 commit・停滞判定による回復知見。
- learning entry `2026-12-20-case-close-4477-server-restart-background-continuation-not-found`（Case #4477）: server 再起動を挟むと既存子セッションの background task 参照が失われる一方、同期待ちでは継続可能という観測。
- learning entry `2026-12-20-case-close-4477-host-memory-harness-exit-invalidates-verification`（Case #4477）: ハーネス終了で server 稼働区間が断絶した場合、終了前後の検証結果を連結せず再検証する原則の観測。

## 関連知識

- [長時間機械工程の背景起動実行形態（timeout 切断耐性と証跡の stdout/stderr 分離退避）](long-running-mechanical-step-background-execution.md)（background 実行形態の隣接知見）。
- [OpenCode CLI の project 解決と agentdev_gh 長文読み取り応答の挙動](opencode-cli-and-tool-behavior.md)（OpenCode CLI 単独の挙動）。
