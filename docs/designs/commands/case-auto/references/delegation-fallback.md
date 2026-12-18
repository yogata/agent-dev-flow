---
title: 委譲起動不能時の扱いと環境制約時のフォールバック
status: accepted
created: "2026-11-19"
updated: "2026-11-19"
---

<!-- 親: docs/designs/commands/case-auto.md から参照される詳細仕様（遅延読み込み）。 -->

# 委譲起動不能時の扱いと環境制約時のフォールバック

### 委譲起動不能時の扱い（REQ-031-029、REQ-034-028/044）

委譲工程（case-open / case-ready / case-revise / case-close）の委譲が起動できなかった場合、case-auto は当該工程を delegation-unavailable として報告する。

case-run インライン実行時の実行担当サブエージェントへの委譲失敗は、case-run result 契約（completed-pr / blocked / failed / delegation-unavailable）に従い処理する。
delegation-unavailable の場合は当該子Issue を pending に戻す（REQ-035-004）。

並列起動不能（REQ-034-028、REQ-034-044、DEC-042）: 当該 stage の起動可能対象集合に対して背景起動が1件も成立しない場合は、直列化で完了を装わず停止理由「並列起動不能」（原因の断定を含まない）と再開可能性を報告して停止する。弁別基準と優先規則は次のとおりとする:

- 個別対象の起動失敗は delegation-unavailable として集約し、並列起動不能と二重分類しない
- 並列起動不能（orchestration レベル）は当該 stage の起動可能対象集合に対する背景起動の成立数が 0 の場合に限り報告し、個別対象の起動失敗の報告に優先する
- 一部の対象の起動が成立している場合は部分継続原則（REQ-034-014、REQ-034-025）に従い、起動失敗対象を delegation-unavailable で確定させ、稼働中の対象と起動可能な残対象の継続を妨げない

再試行計上契約（DEC-042 決定 2〜4）: 当該実行で background 再委譲の起動が成立しなかった対象は、個別対象の起動失敗として delegation-unavailable へ確定させる。この確定は反復の打ち切りではない。停止報告に起動試行履歴（対象ごとの試行回数、起動成立数、最終成功起動時刻）を含め、再開時に再び対象とする。再開の反復に回数上限を設けず、固定上限を要件へ固定しない。

genuine blocker（実装上の問題、スコープ外操作、コンフリクト解消不能等）は停止条件として扱う。

context 管理:
- case-run インライン実行時のコンテキスト管理は harness の責務（REQ-011-018）
- REQ-034-007（親コンテキスト非累積）は case-run インライン実行時の例外として取り扱う

### 環境制約時の親オーケストレータ直接書込みフォールバック（REQ-003-031）

契約水準の正は REQ-003-031 および [workflows/references/result-summary-and-fallback.md](../../../workflows/references/result-summary-and-fallback.md)「環境制約時の親オーケストレータ直接書込みフォールバック（REQ-003-031）」節であり、本節はその case-auto 実現面の明記である。
case-auto は一時障害をフォールバックの発動条件に含めず、既存の再試行・回復経路（子 task 中断回復パス、infra-transient 停止分類、委譲起動不能時の扱い）で扱う。
