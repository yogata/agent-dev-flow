# 構造化文脈の直列化（structured-context-serialization）

> 本 reference は references/harness-delegation.md「構造化文脈の直列化（委譲時）」の詳細実装である。
> 契約の正は references/harness-delegation.md と委譲契約 Design を参照する。

## 構造化文脈の直列化（委譲時）

委譲 prompt は、委譲時最小契約（入力（inputs）、副作用境界（side_effect_boundary）、出力契約（output_contract）、capture 引継ぎ（capture_handoff））の骨格を変更せず、入力（inputs）内に構造化文脈を直列化する。
原本仕様は `<workflows/delegation-contracts>` Design「構造化文脈引き継ぎ（委譲時）の直列化契約」であり、本節は配布物への適用形を定める。

構造化文脈は次の意味を扱う。

| 意味 | キー | 内容 |
|---|---|---|
| 目的 | `purpose` | 委譲の目的（実行契約の要約。委譲先 Issue 本文の概要または正規 REQ から抽出） |
| 現在の ADF 工程 | `workflow_phase` | 委譲を起動する工程（case-run 等） |
| 現在の実行単位 | `execution_unit` | 実行単位の識別子（Issue 番号、Wave、OU 等）と委譲単位識別子 |
| 前工程で確定した事項 | `resolved_context` | 確定済み事項の要約と正規情報源の参照先。仕様判断に依拠する確定事項は採用根拠の識別情報（利用者の明示判断または有効な正規決定の別とその参照先）を伴う。作業の継続指示、エージェントによる提案や具体化の存在、形式的に受理された採用指定を採用根拠の識別情報として記載しない |
| 未確定事項 | `open_items` | 未解決事項。判断主体、判断条件が必要な場合に付ける |
| 正規参照先 | `canonical_references` | 当該作業で使用すべき解決済み参照先（正規原本、実行時投影、双方確認の別を含む。判別は `agentdev-workflow-lifecycle` スキルの参照先解決ポリシー参照） |
| 停止条件 | `stop_conditions` | 委譲先が停止して報告すべき条件 |
| 期待する実行結果 | `expected_output` | 成果物と受理基準の要約 |
| 後続工程へ渡すべき成果 | `handoff_artifacts` | 後続工程が利用する成果（PR 本文、Issue コメント等） |
| 計画変更を識別するための情報 | `plan_change` | 前提の変化、決定事項の追加・撤回、スコープ変更。変化なしの場合は「なし」を明示 |

入力（inputs）内への直列化テンプレートは次のとおり。

```yaml
inputs:
  structured_context:
    purpose: {委譲の目的}
    workflow_phase: {現在の ADF 工程}
    execution_unit: {現在の実行単位（Issue 番号、Wave、OU 等の識別子と委譲単位識別子）}
    resolved_context:
      - {前工程で確定した事項の要約。正規情報源の参照先を付ける。仕様判断に依拠する事項は採用根拠の識別情報（利用者の明示判断または有効な正規決定の別とその参照先）を伴う}
    open_items:
      - {未確定事項。判断主体・判断条件が必要な場合に付ける}
    canonical_references:
      - {当該作業で使用すべき解決済み参照先。正規原本（source）、実行時投影（projection）、双方確認の別を含む。判別は agentdev-workflow-lifecycle スキルの参照先解決ポリシー参照}
    stop_conditions:
      - {停止条件。実行契約上の停止条件、既確定文書への変更要件等}
    expected_output: {期待する実行結果（成果物と受理基準の要約）}
    handoff_artifacts:
      - {後続工程へ渡すべき成果（PR 本文、Issue コメント、保存済み正規成果物等）}
    plan_change: {計画変更を識別するための情報（前提の変化、決定事項の追加・撤回、スコープ変更）。変化なしの場合は「なし」を明示}
  （委譲時最小契約の入力の既存内容。スコープ、制約等）
```

### 制約

- 直列化に全文履歴や巨大な計画本文の複製を含めない。各フィールドは要約と正規参照先で構成する。
- 実装対象のうち未決判断に依存する部分（保留）と依存しない部分（実行可能）の区別、および利用者が明示的に許可した試作の許可状態は、`open_items` と `resolved_context` へ反映する。委譲先は保留部分を保留し、依存しない部分を継続する（未決事項の存在だけを理由に依存しない作業を停止しない）。試作は許可された範囲でのみ実施し、正式採用・正規成果物の確定・本番適用へ昇格させない（試作の実施、成果物の存在、試験の成功を当該候補の正式採用や未決事項の解決として扱わない）。
- canonical_references の目的判別（正規原本確認、実行時投影確認、双方整合確認）は、工程間と共通の参照先解決ポリシー（`agentdev-workflow-lifecycle` スキルの `references/reference-resolution.md`）に従う。本節は判別の内容を重複して定義しない。
- 構造化文脈は新しい正規情報源ではない。引き継ぎ内容は永続的な正規成果物（Issue 本文、PR 本文、RU、OU 等）から再構成可能であること。会話記憶に依存する再開を許可しない。
- `resolved_context` に採用根拠の識別情報が伴わない仕様判断の記述は、受領側で正式採用済みと扱う根拠にならない。受領側は正規成果物の実読取で採用根拠を照合してから消費する。
- 委譲 prompt には対象 Case、Issue、PR（既知の場合）、ADF 工程、実行単位、委譲目的の識別情報を構造化して含める。委譲単位識別子は ADF が発行する識別情報の記録契約に従う。OpenCode 等の harness 側セッション識別子は、取得可能な場合の付加情報とし、必須契約としない。
- 受領側（実行担当サブエージェント）は前工程で確定した事項（`resolved_context`）を初期文脈として利用し、同じ情報をゼロから探索、再構築することを原則としない。独立検証、鮮度確認、矛盾検出、正規成果物との整合確認を目的とする再確認は維持する。
- 本テンプレートの適用範囲は case-run からの実行担当サブエージェント委譲に限らず、subagent 委譲する全場面（case-auto、case-open、case-run、case-revise、case-close）で共通する（後述「委譲プロトコルと category 設計」と同一の適用範囲）。
- 工程間（委譲を介さない工程の引き継ぎ）の構造化文脈は、同一の意味集合を `agentdev-workflow-lifecycle` スキルの工程間構造化文脈引き継ぎの形式（`structured_context` をトップレベルに持つ構造化ブロック）で扱う。本節の形式と意味対応を保つ。

### structured_context の SSoT 抽出と突合検査

structured_context の生成（委譲 prompt 構築）は、次の抽出制約と突合検査に従う。
原本仕様は `<workflows/delegation-contracts>` Design「structured_context の SSoT 抽出制約」である。

- structured_context の作業内容・purpose は、委譲先 Issue 本文の概要または正規 REQ から抽出する。親セッションの会話コンテキスト由来の推定・波及解釈を注入しない。
- 委譲 prompt 生成時に、委譲先 Issue 番号と structured_context に含める対象成果物パス（Issue 本文の Execution Contract が示す変更対象成果物）の一致を検査する。不一致の場合は委譲を開始しない。
- 正典から導出可能な補助情報（対象一覧・操作サマリ等）を委譲 prompt へ含める場合、当該補助情報は正典と機械突合可能な形式（対象ファイル、対象 REQ、対象成果物パス等を正典から機械的に列挙できる形）で記述する。委譲 prompt 生成時に正典と突合し、不一致を検出した場合は当該補助情報を委譲 prompt から除去するか、正典に一致する内容へ置換してから委譲を開始する（抽出制約の正典導出補助情報への拡張）。
- 委譲を受けた実行側（実行担当サブエージェント）は、補助情報と正典の不一致を検出した場合、正典を優先し、補助情報を根拠とした対象判断・本文更新・実行継続を行わない。不一致の検出自体を親（case-run）へ報告する。
- 委譲指示と Issue 本文の作業内容が乖離した過去事例（Issue #2566、Issue #2562）と同種の乖離は、上記の抽出制約と突合検査により契約上禁止となる。
- 委譲 prompt 生成時、structured_context の「実装状態」要約（resolved_context の前工程で確定した事項・実装結果を含む実現状態の記述）は、Issue 本文 SSoT・git log 実測と突合してから委譲する。会話記憶のみから実施状態要約を生成しない。verify-only closure 前提の誤発火（PR なしクローズによる未実装完了扱い）を防止する。原本規約は `<workflows/delegation-contracts>` Design「委譲コンテキストの実現状態突合」節である。
