---
description: backlog整理サイクル（inspect-docs→昇格3系統→backlog-review）に加え、承認確定 RU 一式の要件定義・実行・検証・統合・一式全体の完了判定・パッチリリース作成までを1回の起動で接続実行する（要求入口。backlog-driven の要求蓄積入口と一気通貫実行）
---

# backlog 一括整理（一気通貫実行）

backlog 整理サイクルと、承認確定した RU 一式の一気通貫実行（要件定義・実行・検証・統合・完了判定・パッチリリース作成）を1回の起動で接続実行する、要求蓄積入口である。

## workflow

本コマンドは workflow 実装本体を `agentdev-workflow-backlog-auto` スキルへ委譲する（責務3層分化と1:N分割原則）。
引数なしの起動を同スキルへ引き渡し、引数の受渡し以外の処理は委譲しない。子ワークフロー（inspect-docs、learning-promote、intake-promote、inspect-promote、backlog-review、req-define、case-auto）の駆動の権威情報源と読込主体の割当ても同スキルの制御平面が所有する。整理サイクルの5処理のうち backlog-review は同スキルの内部工程（backlog-review 工程を名レベルで委譲）、inspect-promote は `agentdev-workflow-inspect-docs` の処分工程（stage 2 の inspect 系統として再開委譲）であり、learning-promote、intake-promote は各 Workflow Skill が駆動する。
入出力契約、利用者から見える重大な副作用・確認境界、不変条件、ガードレールを含む業務契約は同スキルが正規所有する。コマンド単体では契約の全文を確認できない。
コマンドの一覧、入出力の要約、次アクションは正規参照表である `src/common/commands/agentdev/README.md` を参照する。
