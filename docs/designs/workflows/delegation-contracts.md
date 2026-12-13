---
title: サブエージェント委譲契約
status: accepted
created: 2026-09-20
updated: "2026-12-02"
---
<!-- ADF-COVERS(implementation): REQ-002-033, REQ-002-034 -->
<!-- ADF-COVERS(implementation): REQ-003-001, REQ-003-002, REQ-003-003, REQ-003-004, REQ-003-006, REQ-003-011, REQ-003-012, REQ-003-014, REQ-003-020 -->
<!-- ADF-COVERS(implementation): REQ-011-011, REQ-011-012, REQ-011-017 -->
<!-- ADF-COVERS(implementation): REQ-017-020 -->
<!-- ADF-COVERS(implementation): REQ-048-007, REQ-048-014 -->
<!-- ADF-COVERS(design): REQ-003-030, REQ-003-031 -->
<!-- ADF-COVERS(design): REQ-125-001, REQ-125-003, REQ-125-008, REQ-125-009, REQ-125-010 -->
<!-- ADF-COVERS(implementation): REQ-128-002, REQ-128-003, REQ-128-004, REQ-128-005 -->

# サブエージェント委譲契約

## 位置づけ

本 Design は ADF v4 の委譲契約の原本である。v4 ライフサイクル状態機械（[lifecycle-state-machine.md](lifecycle-state-machine.md)）と v4 Runtime 実行モデル（[../foundations/runtime-execution-model.md](../foundations/runtime-execution-model.md)）の下位契約として、委譲時の最小契約と制約を所有する。result 4 状態の正は lifecycle-state-machine へ、authority・副作用・冪等・並行性の正は runtime-execution-model へ、それぞれ参照により接続し二重管理しない。

初期適用対象、manager-orchestrator と軽量委譲の分離表、case-auto 並列委譲モデル拡張、責務分界表に相当する契約は各工程 Design と REQ-034 が所有し、本 Design は搬送しない。

本 Design は v2:ADR-0112 で定義されたサブエージェント委譲の一般概念に基づく共通契約を定義する。個別 command / skill の委譲利用は各 Design を参照のこと。

## 目的

manager-orchestrator 以外のコマンドパターンから保存、更新を親に残す検査、分類委譲を行う際の最小契約と制約を定める。
`lightweight-delegation`（軽量委譲）は主要パターンではなく、主要な実装分類に重ねる委譲の扱いである。

## 参照分離（references/）

委譲契約の詳細は REQ-125-011 の単一トピック分割基準に従い、次の references/ サブファイルが所有する。

- [委譲時最小契約](references/minimal-delegation-contract.md)（output_contract・structured_context の SSoT 抽出制約・検証用一時資材の作成・報告義務を含む）
- [親セッション向け委譲結果サマリ](references/result-summary-and-fallback.md)（環境制約時の親オーケストレータ直接書込みフォールバックを含む）
- [委譲種別と委譲制約](references/delegation-types-and-constraints.md)（delegation_type 8 種・委譲制約（10）を含む）
- [case 実行責務の 4 用語と result 4 状態](references/case-execution-terms.md)
- [adversarial-review との委譲契約接続](references/adversarial-review-delegation.md)

## 委譲時の最小契約

委譲時の最小契約は v2:ADR-0112 §5 に従い、`delegation_type` と `on_result` は必須 envelope ではなく、必要な場合のみ参考ラベルまたは親側の扱いとして記述する。

```yaml
inputs:
  scope:
    - {対象ファイル、Issue、PR、ログ、成果物パスなど}
  constraints:
    - {参照してよい基準、読んでよい範囲、除外対象}
side_effect_boundary:
  allowed:
    - read_files
    - inspect_content
    - classify_candidates
    - return_summary
    - return_evidence
    - return_artifact_body_when_requested
  forbidden:
    - file_write
    - issue_pr_update
    - commit
    - push
    - user_confirmation
output_contract:
  status: pass | warn | fail | partial
  summary: {判定結果の要約}
  evidence:
    - {根拠ファイル、行、ログ、観測事実}
  artifact_body: {成果物本文がある場合のみverbatimで返す}
  parent_decision_required:
    - {親エージェントが判断・保存・確認すべき事項}
  side_effects: none
capture_handoff:
  intake_candidates:
    - {具体的な修正候補。保存は親エージェントが判断する}
  learning_candidates:
    - {再発防止知見候補。保存は親エージェントが判断する}
```

`side_effect_boundary` に `read_only` のような包括値を使用せず、許可する操作を具体名で列挙する。

### 実装委譲の受領側検査情報

case-run から実行担当サブエージェントへの実装委譲では、受領側が契約完了検査（3点ゲート: 4状態 result 必須と状態別必須欄。completed-pr は commit hash・PR URL、blocked・failed・delegation-unavailable は停止理由と再開情報）を実行できる情報を返却に含める。委譲時最小契約の status（pass / warn / fail / partial）と実装委譲の result 4状態は別契約である。委譲時最小契約の骨格（inputs、side_effect_boundary、output_contract、capture_handoff）は変更しない。

### structured_context の SSoT 抽出制約

- 委譲 prompt の作業内容と purpose は、委譲先 Issue 本文の概要または正規 REQ から抽出する。会話コンテキスト由来の推定・波及解釈を注入しない（REQ-017-019）。
- 委譲 prompt 生成時に対象 Issue 番号と対象成果物パスを突合し、不一致の場合は委譲を開始しない。
- 正典から導出した補助情報は正典と機械突合可能な形式で記述し、対象集合を正典から列挙できる形に保つ（REQ-017-020）。
- 突合で不一致を検出した場合、補助情報を除去するか正典に一致する内容へ置換する。実行側も不一致を検出した場合は正典を優先し、補助情報を根拠とした継続をせず親へ報告する（REQ-017-020）。

### 検証用一時資材の作成・報告

実行委譲は、許可範囲内の一時資材を作成・利用し、安全条件が成立する範囲で回収する。継続利用する資材は引継ぎ事項として報告する。検証結果に加えて後片付けの実施結果、確認根拠、未処理事項を既存の報告経路で委譲元へ返す。必要な副作用が許可範囲を超える場合は既存の停止・判断経路を利用し、許可範囲を拡張しない。安全条件と配置規則の正は [verification-resource-lifecycle.md](verification-resource-lifecycle.md) が所有する。

## case 実行責務と委譲

[case 実行責務の4用語と委譲契約](references/case-execution-terms.md)

## 実行主体分類と有限実行

case-auto の MUST NOT DO は Design / REQ / Decision の実質的な内容編集を禁止し、lifecycle 状態遷移と区別する（REQ-003-004）。

| 操作分類 | case-auto での可否 |
|---|---|
| Design / REQ / Decision 本文の編集、追記、削除、リライト | 禁止（内容編集） |
| 新規 Design frontmatter `status: draft` 付与 | 許可（lifecycle 状態遷移） |
| 既存 Design frontmatter `status: accepted` 昇格 | 禁止（case-close の責務） |
| 既存 Design frontmatter `updated` 日付更新 | 許可（lifecycle メタデータ） |
| `.agentdev/drafts/**` の status 更新 | 許可（ハンドオフ状態管理） |

req-define の委譲契約は実行主体分類表を含む（REQ-003-007）。本分類軸は v2:ADR-0107 の成果物種別と直交する。本表の正規所有者は本節であり、類似表を他 Design へ重複新設しない。

| 分類 | 意味 | 例 |
|---|---|---|
| adapter skill | 委譲契約、プロンプト構成、起動仕様をカプセル化した skill | `agentdev-workflow-case-run` |
| command | 公開コマンド自体を起動主体として扱う場合 | case-open / case-ready / case-revise |
| subagent | 委譲で起動されるエージェント型 | 実行担当サブエージェント |
| harness | case-run 実行ハーネス（外部実行基盤） | 外部実行基盤 |

委譲時最小契約（inputs、side_effect_boundary、output_contract、capture_handoff）は有限実行（REQ-108-001）の実行範囲・入力・権限・検証条件を確認する経路である。実行境界は要求・設計の正規情報を再所有せず、inputs と正規成果物から再構成した SSoT に基づく（REQ-108-004）。契約骨格と実行主体分類の所有は本節が維持する（REQ-108-012）。

### case-open push タイミング（REQ-003-003）

case-open は draft / RU 削除 commit の直後に push する。case-run 引き継ぎ時の `git pull` 失敗を防ぐため、削除 commit と Issue 作成の間で作業ツリー状態を確定させる。`.agentdev/drafts/` と `.agentdev/backlog/req-units/` の削除はいずれも即時 push 対象とする。

## 構造化文脈引き継ぎ

委譲時最小契約（inputs、side_effect_boundary、output_contract、capture_handoff）の骨格を変更せず（REQ-003-006 準拠）、inputs 内に構造化文脈を直列化する。構造化文脈は次の意味を扱う。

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

直列化に全文履歴や巨大な計画本文の複製を含めない。この意味集合と field 集合は現行ベースラインであり、REQ-048-014 により REQ-048 の成立条件として固定しない。field 集合の変更は REQ-048-012 の実験契約に従い、工程間の直列化（agentdev-workflow-lifecycle Design「工程間構造化文脈引き継ぎ契約」）との意味対応を維持する。

ADF は委譲単位識別子を発行し、親子実行関係の識別の正規手段とする。委譲 prompt には対象 Case、Issue、PR、ADF 工程、実行単位、委譲目的を構造化して含める。harness 側セッション識別子は取得可能な場合に付加情報として記録し、必須契約としない（REQ-011-018、REQ-048-003）。

構造化文脈は新しい正規情報源ではない。引き継ぎ内容は永続的な正規成果物（Issue 本文、PR 本文、RU、OU 等）から再構成可能である（DEC-011）。

### 委譲コンテキストの実現状態突合

case-run 委譲時に上位工程は structured_context の実装状態要約を Issue 本文 SSoT と git log の実測に突合する。会話記憶のみから実施状態要約を生成しない。verify-only closure 前提の誤発火（PR なしクローズによる未実装完了扱い）を防止する。

## See Also

- [lifecycle-state-machine.md](lifecycle-state-machine.md)（result 4 状態・resume point の正）
- [../foundations/runtime-execution-model.md](../foundations/runtime-execution-model.md)（authority 格子・直列化単位・冪等経路の正）
- [../foundations/harness-separation-model.md](../foundations/harness-separation-model.md)（harness execution mechanism の ADF 規範所有対象外）
- [../commands/case-run.md](../commands/case-run.md)（単一 Issue の実行委譲と result の処理）
- v2:ADR-0112（サブエージェント委譲の一般概念）
- v2:ADR-0127（case-auto の工程委譲）
- v2:ADR-0128（case-run 外部実行委譲）
- `agentdev-workflow-case-run` skill（case-run 外部実行 adapter）
- `agentdev-authoring` skill（委譲定義記述標準）
