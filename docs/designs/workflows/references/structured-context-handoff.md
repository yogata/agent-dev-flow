---
title: 構造化文脈引き継ぎと実現状態突合
status: accepted
created: "2026-12-03"
updated: "2026-12-03"
---

# 構造化文脈引き継ぎ（委譲時）の直列化契約

> 本ファイルは ../delegation-contracts.md（サブエージェント委譲契約）へ構造分割された単一トピックの契約節である。移動は verbatim であり、節タイトルと契約文言は変更していない。契約の位置づけと適用範囲は親 Design を正とする。


委譲時最小契約（inputs、side_effect_boundary、output_contract、capture_handoff）の骨格を変更せず
（REQ-003-006 準拠）、inputs 内に構造化文脈を直列化する。構造化文脈は次の意味を扱う。

- 目的（purpose）
- 現在の ADF 工程（workflow_phase）
- 現在の実行単位（execution_unit）
- 前工程で確定した事項（resolved_context）
- 未確定事項（open_items）
- 正規参照先（canonical_references）
- 停止条件（stop_conditions）
- 期待する実行結果（expected_output）
- 後続工程へ渡すべき成果（handoff_artifacts）
- 計画変更を識別するための情報（plan_change）

直列化に全文履歴や巨大な計画本文の複製を含めない。

この意味集合および具体化する field 集合は現行ベースラインであり、REQ-048-014 のとおり REQ-048 の成立条件と
して固定しない。field 集合の変更は REQ-048-012 の実験契約（単一の主要構造変更、Guardrail 付き）に従い、
工程間の直列化（agentdev-workflow-lifecycle Design「工程間構造化文脈引き継ぎ契約」）と意味対応を維持するため
同時変更を要する。

ADF は委譲単位識別子を発行し、親子実行関係の識別の正規手段とする。委譲 prompt には対象 Case、Issue、PR、
ADF 工程、実行単位、委譲目的の識別情報を構造化して含める。OpenCode 等の harness 側セッション識別子は、
取得可能な場合に付加情報として記録し、必須契約としない（REQ-011-018、REQ-048-003 準拠）。

構造化文脈は新しい正規情報源ではない。引き継ぎ内容は永続的な正規成果物（Issue 本文、PR 本文、RU、OU 等）から
再構成可能であること（DEC-011 準拠）。


## 委譲コンテキストの実現状態突合

case-run 委譲時に上位工程（case-auto orchestration・委譲 prompt 生成側）が structured_context の
「実装状態」要約を Issue 本文 SSoT・git log 実測と突合してから委譲することを規約とする。
会話記憶のみから実施状態要約を生成しない。verify-only closure 前提の誤発火（PR なしクローズによる
未実装完了扱い）を防止する（Case #3252 実績に基づく）。

