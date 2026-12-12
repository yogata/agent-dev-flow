---
title: 1工程1セッション Handoff 契約（工程とセッションの対応）
status: accepted
created: "2026-12-03"
updated: "2026-12-03"
---

<!-- 親: docs/designs/commands/case-auto.md「1工程1セッション Handoff と Subagent 粒度制限（REQ-125-012）」節から参照される詳細仕様（遅延読み込み）。 -->

# 1工程1セッション Handoff 契約（工程とセッションの対応）

> 規範の根拠は DEC-072 決定3 と REQ-125-012 である。本ファイルは case-auto Design 当該節の詳細仕様として、orchestration stage とセッションの対応、工程別の永続状態確定、次工程起動、停止との区別、Wave 境界、呼出し元との整合を単一トピックで所有する。

## 契約の骨格

- case-auto の標準実行単位は 1工程1セッション Handoff である。orchestration stage（stage 1 case-open、例外経路時は case-revise、stage 2 case-ready、stage 3 case-run、stage 4 case-close）の各工程では、工程の終了時に正規の永続状態（Issue・Epic・PR・`.agentdev/`）へ進行を確定して case-auto の自走セッションを終了する。同一セッションで次工程へ連続して進行しない。
- 契約が終了させるのは case-auto の自走実行である。工程内の子タスクと委譲の実行形態（各工程 Workflow Skill の委譲契約、case-run のインライン読込主体）はこの契約によって変更しない。
- stage cursor を新設しない。次工程の再開は Root Case を指定した case-auto の再開入口から、正規の永続状態の再構成によって行う。

## 工程別の永続状態確定チェックリスト

セッションを終了できるのは、当該工程の成立結果が次の正規状態へ確定した後である。工程内部の手続の正は各工程の Design と Workflow Skill が所有し、本表は境界で確定すべき対象だけを所有する。

| 工程 | 境界で確定すべき正規状態 |
|---|---|
| stage 1（case-open / case-revise） | Root Case Issue 本文、Definition Package の設計 PR（case-revise 例外経路では再合意済み Definition 変更の Amendment PR と Case 関連 Issue 本文更新） |
| stage 2（case-ready） | canonical な REQ・Decision・Design、execution contract、Standard / Epic・Child Issue 構成、draft・RU の削除完了 |
| stage 3（case-run） | 各実行単位の実装 PR と Issue 進捗、Epic 実行構成表の状態更新 |
| stage 4（case-close） | PR merge、docs・Design の確定、Epic Wave クローズ、Case・Issue クローズ、Capture 回収の記録 |

確定の証跡は「結果状態の4次元集約（REQ-034-031）」節と「工程別タイムスタンプ計測と対象別・stage 別観測証跡（L1: case-auto）」節に従う。実行中や未確認の状態を確定と扱わない。

## 引き継ぎ報告と再構成

引き継ぎ要素と再構成規則の正は「工程・投入境界のハンドオフ」節である。工程境界の引き継ぎ報告は同節の要素に加え、確定済みの結果（結果状態の4次元集約と工程別タイムスタンプ計測（L1）に従う証跡）と、報告時点での次工程名を含める。次工程名は報告時点の見込みであり、正規状態から最早の未収束 stage を再構成する規則の判定を置換しない。

## 次工程の起動

- 次工程は新しいセッションで起動する。どの主体が新規セッションを起動するか（利用者、呼出し元 workflow、harness）は起動手段であり harness と呼出し元の責務である。case-auto は次工程の起動手段を新設しない。
- 新規セッションは再開入口として Root Case を受け取り、正規の永続状態から最早の未収束 stage を再構成する。完了済み対象を再実行せず、稼働中のタスクを二重起動しない。起動前の既存派遣の確認は正規状態（Issue・PR・worktree の対応）の照合で行い、既存派遣の再利用規則は stage 3 の orchestration 契約に従う。
- case-ready 後の再開は削除された draft / RU に依存しない（Issue と Epic だけで再開成立）。

## 停止との区別

- 停止（blocked・failed・delegation-unavailable・HITL 待ち）で工程の自走実行が終了する場合は停止報告の契約に従い、停止理由の分類と再開条件を含める。停止時も次工程の自走実行は新しいセッションで再開する。
- 工程境界の引き継ぎを停止として扱わず、停止を引き継ぎに置換せず、引き継ぎを完了報告に置換しない。HITL 待ちの応答後の継続形態は harness と利用者の責務である。

## Wave 境界

- Epic execution_unit の Wave 間および最終 Wave の case-close(#epic) は Wave 反復を進行・完遂させる stage 3 の内部処理であり（REQ-034-025）、セッション境界としない。stage 3 の Wave 反復は同一セッションで完遂させる。
- stage 3 の完遂から stage 4（case-close）への進行が工程境界であり、その境界でセッションを終了する。Epic 実行構成表の単一書き手（case-close）は維持する。

## 呼出し元との整合

- case-auto を呼び出す側（一気通貫経路の呼出し元を含む）は、工程ごとに新しいセッションで case-auto を起動し直す。単一の委譲で全工程を連続実行しない。
- backlog-auto の一気通貫実行（実行接続）も工程ごとの起動に従う。対象一式と case-auto 実行の写像（1 要件doc = 1 Case 群）は呼出し元側の接続契約が所有し、工程単位の再起動はこれに矛盾しない。接続手続側の修正は当該 workflow の変更として行う。

## Subagent 粒度制限の適用

委譲粒度の横断制約（委譲単位 = 1 課題または 1 小モジュール、30〜50 ターン規模を目安、1 委譲で複数課題・複数モジュールを扱わせない）の正は委譲契約 Design の「委譲種別と委譲制約」reference であり、本節は再定義しない。case-auto 実行面では、委譲先が上限・停止で完了しなかった場合に残務を分割して回収側が再委譲する。返却は「親セッション向け委譲結果サマリ」に従い、子セッションの生ログを読み戻さない。

## See Also

- [case-auto Design](../../case-auto.md)
- [委譲種別と委譲制約](../../../workflows/references/delegation-types-and-constraints.md)
- [親セッション向け委譲結果サマリ](../../../workflows/references/result-summary-and-fallback.md)
