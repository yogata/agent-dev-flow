# harness 委譲実装ノート

AgentDevFlow 側（case-run）から実行担当サブエージェントを委譲起動するための実装ノート。
読者は AgentDevFlow の case-run 実装者。
抽象IF（ハーネス非依存）は `agentdev-workflow-case-run` SKILL.md 公開知識節「実行担当委譲契約（外部実行アダプター）」参照。
本ファイルは harness 固有の委譲起動仕様を扱う。
具体的な harness の選定は AGENTS.md 参照。

case-run は AGENTS.md で選定された外部実行基盤のエージェント型（実行担当サブエージェント）へ、case-run Workflow Skill（`agentdev-workflow-case-run`）の公開知識節「実行担当委譲契約（外部実行アダプター）」に従い委譲を起動する（委譲 prompt 内で実行 command を指定）。
起動手段、実行制御パラメータの詳細は本ファイルおよび AGENTS.md 参照。

## 目次

- [result 受領](#result-受領)
- [evidence 確認](#evidence-確認)
- [返却サマリ雛形（委譲契約必須テンプレート）](#返却サマリ雛形委譲契約必須テンプレート)
- [委譲結果サマリ](#委譲結果サマリ)
- [検証結果の表示（実行担当側）](#検証結果の表示実行担当側)
- 分離先 reference
  - [launch-environment.md](launch-environment.md): 起動方式（委譲）、worktree 取り扱い、並行 Case 委譲の作業隔離、PR 作成と URL 受領、timeout・中断、実行形式
  - [structured-context-serialization.md](structured-context-serialization.md): 構造化文脈の直列化（委譲時）
  - [delegation-prompt-construction.md](delegation-prompt-construction.md): 委譲プロンプト構築例、委譲識別情報ブロック、委譲プロンプト雛形、Findings / Capture候補、委譲契約必須要約
  - [delegation-instruction-discipline.md](delegation-instruction-discipline.md): 委譲指示規律
  - [category-design.md](category-design.md): 委譲プロトコルと category 設計
  - [launch-failure-recovery.md](launch-failure-recovery.md): 委譲起動不能時の事前判定経路、委譲起動失敗・異常終了時事後処理

## 起動方式（委譲）

詳細は [launch-environment.md](launch-environment.md) を参照（起動方式、worktree 取り扱い、並行 Case 委譲の作業隔離、PR 作成と URL 受領）。

## result 受領

実行担当サブエージェントの委譲 result は以下の4状態いずれかである（`agentdev-workflow-case-run` 公開知識節「実行担当委譲契約（外部実行アダプター）」の result 契約）:

- **`completed-pr`**: PR番号/ PR URL を含む。case-run は PR URL を受け取りクリーンアップフェーズへ
- **`blocked`**: 回答可能な blocker の内容。実行担当サブエージェントが Issue コメントに SSoT として詳細本文を記録済み。case-run はエラー処理に従い停止、ユーザー報告
- **`failed`**: repository context で回答不能な blocker の内容。実行担当サブエージェントが Issue コメントに構造化記録済み。case-run はエラー処理に従い停止、ユーザー報告
- **`delegation-unavailable`**: 実行インフラが委譲を起動できなかった状態。実行未試行のため `pending` に戻す

### 返却本文のサマリ上限（八項目・1,500 文字目安・詳細参照）

実行担当サブエージェントから case-run への最終返却本文は、ステータス（報告用 `completed` / `blocked` / `failed`）、副作用有無を含む判定要約、変更ファイルパス一覧、コミット SHA、Issue/PR 番号、テスト結果の pass/fail 件数、未達事項/ブロッカー、詳細成果物パスの八項目で構成し、本文の上限目安を 1,500 文字以内とする。該当のない項目はその旨を記し、未確認の結果を成功に置換しない。

- 上限を超過する場合も八項目と詳細参照先を欠落させず、超過している旨を明示する。長大な詳細は返却本文に含めず、Case に紐づく一時ファイル、Case 外の既存作業専用一時領域または PR 本文・Issue コメント等の既存権限で参照できる場所に置き、返却本文にはその参照のみを含める
- 報告用ステータスは result 4状態を変更しない。case-run は返却本文のサマリと3点ゲートの必須欄（commit hash・PR URL または停止理由と再開情報）を突合して進行を判定し、サマリの `completed` から PR 完了やゲート合格を導出しない
- 契約の正は委譲契約 Design「親セッション向け委譲結果サマリ」節、配布物側の正は `agentdev-workflow-case-run` SKILL.md 公開知識節「実行担当委譲契約（外部実行アダプター）」内の「最終返却本文のサマリ上限（八項目・1,500 文字目安・詳細参照）」節。受領・返却の雛形は後述「返却サマリ雛形（委譲契約必須テンプレート）」参照

### 終了コード、異常終了の活用

- 委譲 result が空、エラー含み、異常終了時は、即 `failed` とせず「実装完了、検証未完了」として扱う。詳細は本ファイル後述「委譲起動失敗、異常終了時事後処理」参照
- result が構造化4状態のいずれかの場合は、result を優先する

## evidence 確認

実行 command は Issue を success criteria に分解し、各 criterion に observable evidence を要求する。
ランタイム作業領域（実行監査トレイル等）は worktree 配下に配置される。

- case-run はランタイム作業領域の**内部構造に依存した処理、検証を行わない**。最終結果は PR URL で受領する
- ランタイム作業領域は worktree 削除時に破棄される（永続状態として扱わない）
- 実行担当サブエージェント内部で evidence 不足が検知された場合は実行 command の品質ゲートが機能し、`blocked` または `failed` として result に反映される

### 観測証跡の永続チャネル受領経路の同時準備

検証契約で観測証跡（実行記録、test strategy 項目の検証結果、品質ゲートの実行結果等）を要求する委譲では、委譲契約の確定時に、証跡の永続チャネル受領経路を検証契約と同時に用意する。

- 一時 session 通信（background_output 等の子 task 応答）を受領経路としない。証跡の引き継ぎが一時 session 通信のみに依存すると、子 task 完了後の応答喪失で後工程での引用・監査が不能になる
- 永続チャネルの候補は次のいずれかとし、委譲 prompt で受領経路を実行担当サブエージェントへ明示する:
  - PR 本文の指定セクション（検証差分セクション、`## Findings/ Capture候補` セクション等。record-in-findings 形式の明示的な記録）
  - Issue コメント（blocked / failed 時の SSoT コメント）
  - durable state ファイル（`.agentdev/` 配下、git 永続化対象）
- 委譲側（case-run）は受領経路を委譲時に把握し、子 task 完了後の証跡読み戻しは一時 session 応答からではなく永続チャネルから行う
- 本手順は委譲時の運用手順の明示であり、record-in-findings 契約自体、一時 session 通信機構、委譲契約の最小水準（手段非依存）は変更しない。`delegation-contracts.md` Design への追記は行わない（証跡の永続チャネル受領経路の具体は adapter の運用手順として本 reference に属する）

## timeout、中断

詳細は [launch-environment.md](launch-environment.md) を参照。

## 委譲プロンプト構築例

詳細は [delegation-prompt-construction.md](delegation-prompt-construction.md) を参照（委譲プロンプト構築例、委譲識別情報ブロック）。

## 構造化文脈の直列化（委譲時）

詳細は [structured-context-serialization.md](structured-context-serialization.md) を参照。

## 委譲プロンプト雛形（委譲契約必須テンプレート）

詳細は [delegation-prompt-construction.md](delegation-prompt-construction.md) を参照（委譲プロンプト雛形、Findings / Capture候補）。

## 返却サマリ雛形（委譲契約必須テンプレート）

実行担当サブエージェントが case-run へ返す最終返却本文は次の雛形に従う。上限目安は本文で 1,500 文字以内である。該当のない項目は「該当なし」と記す。上限を超過する場合も八項目と詳細参照先を欠落させず超過を明示する。長大な詳細（実装過程、検証ログ全体、調査過程等）は Case に紐づく一時ファイル、Case 外の既存作業専用一時領域または PR 本文・Issue コメント等の既存権限で参照できる場所のパス/URL 参照へ置き換え、雛形本文に展開しない。

```markdown
## 委譲結果サマリ

- ステータス: {completed / blocked / failed（報告用。result 4状態契約は変更しない）}
- 判定要約（副作用有無を含む）: {1〜3行}
- 変更ファイルパス一覧: {パス一覧、または詳細参照先}
- コミット SHA: {SHA}
- Issue/PR 番号: {番号と URL}
- テスト結果 pass/fail 件数: {件数、または詳細参照先}
- 未達事項/ブロッカー: {該当なし または 要約}
- 詳細成果物パス: {PR URL、Issue コメント、詳細参照先のパス/URL 参照}
```

報告用ステータスの `completed` は result `completed-pr` に対応するが、PR 完了やゲート合格の導出は3点ゲート（commit hash・PR URL の必須欄検査）で行う。`delegation-unavailable` は実行未試行のため本雛形の対象外である。

## 委譲契約必須要約（雛形埋め込み）

詳細は [delegation-prompt-construction.md](delegation-prompt-construction.md) を参照。

## 委譲指示規律（canonical 参照は節名のみ・traceability sidecar への記録）

詳細は [delegation-instruction-discipline.md](delegation-instruction-discipline.md) を参照。

## 実行形式（bun ./ prefix・junction projection 挙動・checker skip の test 補完）

詳細は [launch-environment.md](launch-environment.md) を参照。

## 委譲プロトコルと category 設計

詳細は [category-design.md](category-design.md) を参照。

## 委譲起動不能時の事前判定経路

詳細は [launch-failure-recovery.md](launch-failure-recovery.md) を参照。

## 検証結果の表示（実行担当側）

実装後検証など検証コマンドの実行は case-run scripts の `run-gate.ts` 経由で行う。子プロセスの標準出力・標準エラーは scratch のファイルへ退避し、コンソールへは一行サマリのみを出力する。生ログをそのまま返却本文へ展開しない。

```
bun run <case-run scripts>/run-gate.ts run --label <ラベル> [--case <Case番号>] [--revision <HEAD SHA>] [--timeout-sec <秒>] -- <検証コマンド...>
```

- 一行サマリ `[run-gate] label=… exit=<n> result=pass|fail stdout=<n>B stderr=<n>B meta=<path>` の値を、返却サマリのテスト結果欄と詳細成果物パスに用いる
- 子プロセスの終了コードはそのまま透過する（シグナル終了は 1、起動失敗・用法エラーは 2）。fail 時は meta JSON の `stderrPath` を入口に必要範囲のみ確認する
- 中断・切断でサマリを取り損ねた run は `reclaim --meta <path>` で結果行を復元できる
