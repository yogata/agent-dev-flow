# 委譲プロンプト構築（delegation-prompt-construction）

> 本 reference は `agentdev-workflow-case-run` SKILL.md 公開知識節「実行担当委譲契約（外部実行アダプター）」および harness-delegation.md から参照される委譲プロンプト構築の詳細実装である。返却サマリ上限の正は SKILL.md「最終返却本文のサマリ上限」節である。

## 委譲プロンプト構築例

case-run が実行担当サブエージェントを起動する際の委譲プロンプト構築例。

```
<execution-command> Implement Issue #N:

<delegation-ident>
- adf_delegation_id: DEL-{N}-1
</delegation-ident>

<structured_context>
purpose: Issue #N の実行契約（完了条件、test strategy、必須品質統制）を満たす実装と PR 作成
workflow_phase: case-run（実装実行）
execution_unit: Issue #N（単一 Issue 実行。委譲単位識別子: DEL-{N}-1）
resolved_context:
  - 要件定義・Design 保存済み（正規情報源: 対象 REQ・Design）
open_items:
  - なし（発生時は停止条件に従い blocked として報告）
canonical_references:
  - Issue 本文（実行契約。正規原本）
  - docs/ 配下の対象 REQ、Decision、Design（正規原本）
stop_conditions:
  - 実行契約の不足・曖昧さ・矛盾・実現不能の検出（自律補完禁止）
  - 既確定文書（REQ、Decision、Design）の変更・追加・撤回が必要と判明した場合
expected_output: 実装済みブランチ + PR（PR 本文に検証証跡・Findings / Capture候補）
handoff_artifacts:
  - PR 本文（検証結果・Findings / Capture候補・Design確定候補）
plan_change: なし（発生時は result に理由を付して報告）
</structured_context>

<worktree>
- worktree root: .worktrees/{N}-{type}/
- branch: feature/issue-{N}
</worktree>

<Issue body>
（`agentdev_gh` の issue_read 操作〔body_out_file 指定〕で取得した本文ファイルの内容を埋め込み）
</Issue body>
```

- `<execution-command>`: 実行 command の起動指示。
- `<delegation-ident>` / `<structured_context>`: 後述の各節のとおり。
- `<worktree>`: worktree root とブランチ名の明示。
- `<Issue body>`: 対象 Issue の本文。

## 委譲識別情報ブロック

委譲 prompt には `<delegation-ident>` ブロックとして委譲識別情報を記録する。

| key | 意味 |
|---|---|
| `adf_delegation_id` | 委譲単位識別子。`DEL-{N}-{seq}` 形式（N = Issue 番号、seq = 同一 Issue への委譲連番）。 |

- 親子実行関係は委譲単位識別子と構造化文脈から導出し、重複記録しない。
- 実行担当サブエージェントは PR 作成時、PR 本文の実行識別情報セクションの `adf_delegation` へ委譲単位識別子を転記する
- 委譲識別情報の一部が取得不能・発行不能でも委譲を停止しない。

## 構造化文脈の直列化（委譲時）

委譲 prompt は、委譲時最小契約（inputs、side_effect_boundary、output_contract、capture_handoff）の骨格を変更せず、inputs 内に構造化文脈を直列化する。

構造化文脈は次の10意味を扱う。

| 意味 | キー | 内容 |
|---|---|---|
| 目的 | `purpose` | 委譲の目的（実行契約の要約。委譲先 Issue 本文の概要または正規 REQ から抽出） |
| 現在の ADF 工程 | `workflow_phase` | 委譲を起動する工程（case-run 等） |
| 現在の実行単位 | `execution_unit` | 実行単位の識別子（Issue 番号、Wave、OU 等）と委譲単位識別子 |
| 前工程で確定した事項 | `resolved_context` | 確定済み事項の要約と正規情報源の参照先。継続指示・提案・形式的に受理された採用指定は採用根拠の識別情報に記載しない |
| 未確定事項 | `open_items` | 未解決事項。判断待ちの状態として後工程へ引き継ぐ。 |
| 正規参照先 | `canonical_references` | 使用すべき解決済み参照先（正規原本、実行時投影、双方確認の別を含む。判別は `agentdev-workflow-lifecycle` スキルの参照先解決ポリシー参照） |
| 停止条件 | `stop_conditions` | 委譲先が停止して報告すべき条件 |
| 期待する実行結果 | `expected_output` | 成果物と受理基準の要約 |
| 後続工程へ渡すべき成果 | `handoff_artifacts` | 後続工程が利用する成果（PR 本文、Issue コメント等） |
| 計画変更を識別するための情報 | `plan_change` | 前提の変化、決定事項の追加・撤回、スコープ変更。 |

直列化テンプレート: 上記「委譲プロンプト構築例」の `<structured_context>` ブロックのとおり、`inputs.structured_context` 配下に10意味のキーを直列化する。

制約:

- 全文履歴や巨大な計画本文の複製を含めない。
- 保留と実行可能の区別、試作の許可状態は `open_items` と `resolved_context` へ反映する。
- 構造化文脈は新しい正規情報源ではない。
- 採用根拠の識別情報が伴わない仕様判断を受領側で正式採用済みと扱わない。
- 適用範囲は subagent 委譲する全場面（case-auto、case-open、case-run、case-revise、case-close）で共通する

### structured_context の SSoT 抽出と突合検査

SSoT 抽出と突合検査の制約は次のとおりである。

- purpose は Issue 本文の概要または正規 REQ から抽出し、会話コンテキスト由来の推定を注入しない
- 委譲 prompt 生成時に、委譲先 Issue 番号と対象成果物パス（Execution Contract が示す変更対象成果物）の一致を検査し、不一致なら委譲を開始しない
- 正典から導出可能な補助情報は正典と機械突合可能な形式で記述し、不一致なら除去または置換してから委譲する。
- 「実装状態」要約は Issue 本文 SSoT・git log 実測と突合してから委譲する。

## 委譲指示規律

委譲 prompt の構築者と実行担当サブエージェントが、配布物本文・委譲 prompt・PR 本文・Issue コメントへ ID を書き込む際に従う指示規律。

- **canonical 参照は節名のみ**: REQ 行 ID、Decision ID、CR 番号等の concrete ID を本文に直書きしない。
- **docs 配下パスの literal 参照禁止**: docs 配下パスを literal に書かず抽象化参照へ統一する（heuristic 検査対象。concrete ID 直書き禁止〔checker 対象〕は別規律であり混同しない）
- **対応関係は traceability sidecar への記録**: concrete ID を伴う対応関係は `traceability/` 配下 sidecar へ記録する。
- **適用範囲**: 新規配布物の作成を含まない委譲にも同一規律を適用する。作成時予防と checker による事後検知は両立し、いずれか一方を他方の代替にしない

### 委譲粒度（1 課題・1 小モジュール単位）

委譲粒度の横断制約の正は委譲契約 Design「委譲種別と委譲制約」reference であり本節は再定義しない。Subagent への委譲単位は 1 課題または 1 小モジュールに分割し、1 委譲で複数課題・複数モジュールを扱わせない。委譲先が上限・停止で完了しなかった場合は残務を分割して回収側が再委譲する。

## 委譲プロンプト雛形（委譲契約必須テンプレート）

委譲プロンプトには以下の「## Findings / Capture候補」テンプレートを必須として含めること。

```markdown
## Findings / Capture候補

### intake
（intake 候補をここに記述。本筋外発見・intake inbox 該当項目等）

### learning
（learning 候補をここに記述。再発防止知見・学び等）
```

case-run は本テンプレート構造を維持し、result に含まれる回収項目を PR 本文に転記する。

委譲プロンプトには、次の委譲実行上の必須指示を 1 項目 1 行で埋め込む（正は case-run 実行 adapter Design「委譲プロンプト雛形への必須契約要約の埋め込み」節の「委譲実行上の必須指示」）:

- 委譲で指定するテストコマンドと対象パスの実在確認を検証実行の前に指示し、実行件数が 0 件の検証を不合格として扱う
- 委譲単位の予算（ターン数の目安を明示する。実行制御の上限の値は共通本文に置かず、ホスト接続領域の reference またはホストの設定で確認する）と、途中成果を確定させる中間 commit の指示を含める
- 成果物を worktree 内のファイルへ書き出させ、親はそのファイルを直接読む（子の最終応答を受領経路にしない）
- 並列実行時には、委譲時に記載した HEAD が参考値である旨と、commit の直前での再確認と path 限定 commit を指示する

## 委譲契約必須要約（雛形埋め込み）

委譲プロンプトには次の必須契約要約を埋め込む。

```markdown
<delegation-contract-summary>
- result 契約（4状態）: completed-pr（commit hash・PR URL を伴う）/ blocked（回答可能な blocker）/ failed（回答不能な blocker）/ delegation-unavailable（実行未試行のため pending に戻す）。
- 3点ゲート: 4状態のいずれか1状態と状態別必須欄（completed-pr は commit hash・PR URL、停止は理由と再開情報〔SSoT 記録先含む〕。開始前・途中の停止に PR URL・commit hash は要求しない）を含める。要約で完結した completed-pr は 3点の代替にならない。正: `agentdev-workflow-case-run` SKILL.md「Result 契約と3点ゲート」節
- worktree 隔離: 引き渡された worktree root 配下でのみ作業（メインリポジトリ・他 worktree は編集禁止。検知時は停止し failed、Issue コメントに構造化記録）。
- PR 本文の必須セクション: Refs（Issue 番号）、実行識別情報（adf_delegation へ委譲単位識別子を転記）、検証差分（実行工程 case-run の行ごとに観測証跡）、Findings / Capture候補、Design確定候補。
- SSoT チャネル: 成功は PR 本文、blocked / failed は Issue コメント。
- 返却サマリ上限: 最終返却本文は構造化サマリとし、超過する場合も明示する。正: `agentdev-workflow-case-run` SKILL.md「最終返却本文のサマリ上限」節
- 禁止事項の要点: チェックボックス更新（case-close 専任）、Issue 進行状況更新（取りまとめ専任）、raw gh CLI による GitHub 書込み（Custom Tool 経由）、配布物本文への concrete ID 直書き（対応関係は traceability/ sidecar へ）、`.agentdev/backlog/intake/` `.agentdev/backlog/learning/` の直接変更、生 gh WRITE 迂回、スイープ stage（`git add -A` 等）。
- 検証用一時資材と後片付け: 検証用remote、clone、退避ログ、補助スクリプト、専用server 等は許可範囲で作成・利用し、安全条件成立範囲で回収する。許可範囲超過の必要副作用は既存の停止・判断経路を利用。
- 委譲実行上の必須指示: テストコマンドと対象パスの実在確認を検証実行の前に指示し、実行件数が 0 件の検証を不合格として扱う。成果物を worktree 内のファイルへ書き出し、親はそのファイルを直接読む（子の最終応答を受領経路にしない）。並列実行時には委譲時記載の HEAD が参考値であり、commit の直前で再確認し path 限定 commit とする。予算（ターン数の目安。実行制御の上限の値はホスト接続領域の reference またはホストの設定で確認する）の明示と中間 commit を指示する。正: case-run 実行 adapter Design「委譲プロンプト雛形への必須契約要約の埋め込み」節
</delegation-contract-summary>
```

構築者は本ブロックを雛形に含め、実行 command・MUST NOT DO セクションと併記する。要約の省略（雛形構造からの除外）は委譲契約の必須テンプレート違反であり、MUST NOT DO 必須化と同一の必須水準で扱う。
