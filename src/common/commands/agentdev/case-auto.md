---
description: 要件docまたはRoot Caseを入力として内部lifecycle（case-open→case-ready→case-run→case-close、例外経路case-revise→case-ready）を自走駆動する標準実行コマンド
---

# 最大自走モード

要件doc または Root Case Issue を入力として内部 lifecycle を自走実行し、repo 内の変更に限りマージまで進める標準実行コマンドである。

## workflow

本コマンドは workflow 実装本体を `agentdev-workflow-case-auto` スキルへ委譲する（責務3層分化と1:N分割原則）。
利用者から受け取った入力（要件doc、Issue 番号・URL、実行モード指定）を同スキルへ引き渡し、引数の受渡し以外の処理は委譲しない。
入出力契約、利用者から見える重大な副作用・確認境界、不変条件、ガードレールを含む業務契約は同スキルが正規所有する。コマンド単体では契約の全文を確認できない。
コマンドの一覧、入出力の要約、次アクションは正規参照表である `src/common/commands/agentdev/README.md` を参照する。

## 標準実行単位

標準の実行単位は 1工程1セッション Handoff である。case-open、case-ready、case-run、case-close（例外経路の case-revise を含む）の各工程の終了時に正規の永続状態（Issue・Epic・PR・`.agentdev/`）へ進行を確定してセッションを終了し、次工程は新しいセッションで再開する（再開入口は Root Case の指定）。Subagent への委譲単位は 1 課題または 1 小モジュールに分割する。1工程1セッション Handoff 契約と Subagent 粒度制限の全文は、workflow 実装本体の `agentdev-workflow-case-auto` スキルが正規所有する。
