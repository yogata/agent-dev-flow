---
name: agentdev-workflow-case-run
description: "case-run workflow 本体。単一 Issue 実行の実行担当サブエージェント委譲と result 4状態処理を制御する。USE FOR: 実行担当委譲契約と状態機械の公開知識節の参照。DO NOT USE FOR: 単独起動（対応する /agentdev/* コマンド経由で利用すること）。"
---

# case-run workflow スキル

単一 Issue の番号または URL とブランチ名を受け取り、実行担当サブエージェント1件へ委譲する。Wave は case-auto stage 3 が所有し、case-run 経由で case-auto の管理外の実行枠（独立実行枠）を生成できない。実装・検証・PR 作成は委譲先が実行する。

**case-run の成功成果は PR 作成である**。例外の verify-only closure は検証証跡を Issue コメントに保存して終了する。ファイル編集は対象 worktree 内に限定し、worktree 作成元・PR base・同期基準は main とする。

## 制御平面（STEP 一覧）

| STEP | 実行・出口条件 | 手順 |
|---|---|---|
| STEP-S1 | 単一 Issue を確認し、再開点と引き継ぎ停止を判定 | [single](references/single.md) |
| STEP-S2 | 要件・受け入れ基準・関連 Decision・work_type を照合し、採用根拠照合（依拠する正規成果物の採用根拠を既存の採用基準へ照合）と実行境界を適用 | [single](references/single.md) |
| STEP-S3 | worktree とブランチを準備し、precondition・staleness・targeted docs・配布依存境界の前置 gate と AUTOGEN 索引再生成を適用 | [single](references/single.md) |
| STEP-S4 | 前置 gate 合格後に adapter 経由で1件を委譲。並列兄弟 branch の実差分交差確認は委譲内の commit・push 直前に実施 | [delegation-and-result](references/delegation-and-result.md)、交差確認は [single](references/single.md) |
| STEP-S5 | 3点ゲートと result 4状態の処理。`completed-pr` は配布依存境界の最終 gate へ | [delegation-and-result](references/delegation-and-result.md) |
| STEP-S6 | 最終 gate 合格後、未コミット変更と当該実行の `.agentdev/tmp/` 残存を確認し報告。停止結果では報告のみ | [single](references/single.md) |

worktree・ブランチの作成はべき等。Epic の子 Issue では STEP-S3 で `agentdev-epic-tracker` を利用し、Epic 本文は case-close のみが書き込む。`agentdev_handoff: true` の停止判定は `agentdev-workflow-lifecycle` に従う。worktree precondition が不合格なら起動前に停止する。最終 gate 違反は PR 本文の `### distribution-boundary` に記録して停止し、adapter result を上書きしない。

### case-run internal lifecycle フェーズと STEP 識別子の対応

case-run は orchestration stage（case-auto が管理する command 間進行、Case 実行オーケストレーション要件 / case-auto 所有）と区別し、単一 Issue の case-run internal lifecycle（Case 実行オーケストレーション要件 / case-run 所有）として次のフェーズを管理する。本節のフェーズは case-run internal lifecycle に属し、orchestration stage とは混同しない（delegation-contracts Design case-execution-terms.md「case 実行責務の 4 用語と委譲」参照）。

| STEP 識別子 | 対応フェーズ | 再開条件（precondition） |
|---|---|---|
| `prepare` | 準備フェーズ（Steps 1-4） | worktree+ブランチが存在しない |
| `execute` | 実装フェーズ（Steps 5-6） | work plan が未完了 または チェックボックス未完了 |
| `submit` | 提出フェーズ（Steps 7-11） | PR が未作成 |

STEP 識別子は workflow 内安定識別子であり、command 固定番号（STEP-1, STEP-2 等）とは区別する。STEP reference 8 要素（Purpose / Input Resolution / Preconditions / Procedure / Result / Evidence / Completion Verification / Resume-Idempotency）と、STEP 識別子と永続状態から current STEP を復元する契約は `<foundations/durable-state-and-recovery>` Design に従う。

永続状態（case-run workflow）: compaction や中断再開後に current STEP と必要入力を復元するための永続状態。優先順位は `<foundations/durable-state-and-recovery>` Design に従う。

1. **SSoT 再構成**: Issue 本文、要件doc、REQ/Decision/Design から再取得・再検証
2. **identifier 保持**: Issue 番号、PR 番号、worktree ブランチ名、STEP 識別子
3. **最小 scalar**: なし（case-run は scalar 状態を保持しない）
4. **runtime artifact**: 要件doc draft、検出事項（一時成果物のライフサイクル契約に従う）

Input Resolution（case-run workflow）: 各 STEP の開始時に入力を解決する。自然言語の前 STEP result のみに依存せず、永続状態の優先順位に従って入力を再構成する。compaction 後も STEP 識別子と永続状態から current STEP を決定し、必要入力を復元できる。AgentDevFlow 配布契約は「STEP 識別子と永続状態から current STEP を復元できる契約」のみを所有する。ToDo 使用、compaction 検出、current STEP 選択の実処理は harness 固有（AGENTS.md、harness reference）であり、本スキルでは規定しない。

並列 child task 復元（case-auto orchestration stage 3）: case-run は常に単一 Issue を処理するため、case-run workflow 内に並列 child task は存在しない。Epic・Wave 実行時の child identity（子 Issue 番号）と status（`completed-pr` / `blocked` / `failed` / `delegation-unavailable`）の Harness からの復元、完了済み child 状態の durable domain state との再構成、fan-in 判定は case-auto の orchestration stage 3 が所有する。並列実行を伴う他 workflow（case-auto、backlog-auto 等）の child identity / status 復元と fan-in 判定は各 workflow が support する。

- **並列兄弟 branch 実差分交差確認**: STEP-S4 委譲内で行い、前置 gate 群（STEP-S3）では実施しない。references/single.md「並列兄弟 branch 実差分交差確認（commit・push 前置）」を参照する。

### 再開プロトコル（resume protocol）

安定した STEP ID と永続状態で再開点を復元する。worktree・ブランチ未準備なら準備へ、PR 未作成かつ result 未確定なら委譲へ、`completed-pr` 後は cleanup へ進む。verify-only closure は検証証跡の SSoT コメントを確認して再開する。会話記憶や外部ハーネスの中間成果物を根拠にしない。

**未決依存の保留と実行継続の区別**: 前置 gate と委譲では未決判断に依存する部分を保留し、未決事項の存在だけを理由に依存しない作業を停止しない。明示的に許可した試作は正式採用・正規成果物の確定・本番適用と区別する。試作の実施、成果物の存在、試験の成功を当該候補の正式採用や未決事項の解決として扱わない。未決の設計候補について試作として実施するには利用者の明示的な指示または許可を要し、明示的な指示・許可がない試作を開始しない。明示的な指示・許可がない限り、当該部分は未決判断に依存する実装として保留する。

## 単独工程からの実装・検証接続（v5 有限実行モード）

確定済み設計、有限な実装対象、既存の検証条件を入力に、実装・検証だけを同じ委譲契約で実行する。実行境界が要求・設計の正規情報を再所有せず、要件確定・設計確定の再形成を一律に要求しない。採用規約の解決結果と正規状態で実行基準を確認し、未採用の参照工程を基準に含めない。検証証拠を確認し、実行した事実だけを完了の根拠にしない。再開時は採用済み・未決・試作・成立済み作業の4区分を正規情報から再構成し、成立済み作業を不当に重複実行しない。

## 委譲結果と停止

- result は `completed-pr`、`blocked`、`failed`、`delegation-unavailable`。前者には commit hash と PR URL、停止結果には理由と再開情報（SSoT 記録先）を求める。不足は再委譲または継続指示で解消し、要約を証拠に代用しない。起動不能は `pending` に戻す。
- **委譲応答の返却サマリ上限**: 委譲応答（実行担当から case-run への最終返却本文）は、ステータス（報告用 `completed` / `blocked` / `failed`）、副作用有無を含む判定要約、変更ファイルパス一覧、コミット SHA、Issue/PR 番号、テスト結果の pass/fail 件数、未達事項/ブロッカー、詳細成果物パスの八項目からなる構造化サマリとし、本文の上限目安を 1,500 文字以内とする。上限を超過する場合も八項目と詳細参照先を欠落させず超過を明示する。長大な詳細は詳細参照先（Case に紐づく一時ファイル、Case 外の既存作業専用一時領域、PR 本文・Issue コメント等）に置き、返却本文にはその参照のみを含める。case-run はサマリと詳細参照先の証拠を参照して進行判定を行い、報告用ステータスから PR 完了やゲート合格を導出しない（詳細は本スキル公開知識節「実行担当委譲契約（外部実行アダプター）」参照）。
- completed の SSoT は PR 本文、`blocked` / `failed` は Issue コメント。verify-only closure では PR・carrier commit を要求せず、必要な検証を省略しない。3検査と検証結果、実行・非実行の範囲と根拠、再実行可能なコマンドを Issue コメントに保存する。
- **blocked 正規再開経路**: 既存 Issue scope 内で処理可能な内部実装上の影響は自律処理する。Issue scope、完了条件、REQ/Decision/Design、必須品質統制の追加変更が必要な場合は blocked とし、Root Case 指定による正規再開経路（経路解決は Root Case の正規状態、Epic 実行構成、既存成果物、実行の生存状況の照合で行う。人間に留保された判断の新規確定が必要な場合は req-define、再合意済みの場合は case-revise）に従う。staleness check で差異を検出した場合も Issue 本文を単独で書き換えず、差異を報告して blocked とし同一の正規再開経路に従う。
- STEP-S4 で一時資材の作成・利用・回収義務を渡し、STEP-S5 で片付け結果・根拠・残件を確認する。権限外の副作用は停止する。Findings と Design 確定候補は PR 本文の別節に記録する。
詳細は [result-contract-details.md](references/result-contract-details.md) を参照。

## トレーサビリティ能力の利用

詳細は [traceability-usage.md](references/traceability-usage.md) を参照。

## 工程記録の取りまとめ反映（記録契機）

記録契機は停止・判断変更・検証証拠。着手・引き渡し・再開ではコメントを生成しない。実着手報告で進行状況の開始日時を一度だけ設定する。停止・判断変更の途中報告は result 確定を待たず反映する。`scripts/record-comments.ts` 合格後に `agentdev_gh` の `comment_create` と `issue_update` を用いる。Epic 反映待ちでも子 Issue の最新記録を維持する。完了判定・結果確定・完了条件チェックボックス更新は case-close の責務とする。

## 重要変更の通知と結果説明

委譲契約に重要変更の識別と報告を含める。委譲起動（委譲 prompt 構築）では、委譲先に重要変更の識別と報告を指示する項目を含める。並列・委譲実行下でも、委譲先で判明した重要変更の通知が親側の実行・結果報告によって失われず、正規反映の前に利用者へ表示される経路を維持する。委譲先ごとに実質的に同じ内容の通知を繰り返さず、親側は同一の意味を持つ変更単位で通知を集約する。未反映の重要変更は正規反映の前に利用者へ提示する。反映済みなら区別し、事後説明を事前通知として扱わない。裁量の範囲内は追加承認なしで継続し、通知のみを理由とする新たな一律停止を設けない。利用者判断が必要なら `blocked` に従う。照合・影響評価・更新・再検証を通知で代替しない。

STEP-S6 の報告には実際に変更した重要事項、事前の見込みと実績の違い、残る影響、未完了事項を含める。事前通知したが実施しなかった変更を実施済みと報告せず、一部成功・一部失敗・未確認・中断を実際の成立状況に応じて区別して報告する。worktree 準備・委譲実行・cleanup の L2 計測（JST）も報告する。

## 検証結果の表示（生ログ抑止）

表示の縮約で終了コード・失敗・出力欠落・検査範囲を成功に変換しない。
詳細は [report-display.md](references/report-display.md) を参照。

## 公開知識節：実行担当委譲契約（外部実行アダプター）

本節は公開知識節（workflow STEP を持たない）であり、担当 workflow は case-run である。case-run が1 Issue 単位の実装作業を実行担当サブエージェントへ接続する際のアダプタープロトコルの宣言的定義と判断基準を提供し、他の Workflow Skill と Capability Skill から名レベルで参照される。実装・検証・PR 作成は委譲先が実行し、Epic/Wave orchestration、worktree 管理、完了条件チェックボックス評価は対象外。詳細手順は references/ 配下に分離してあり、各節から遅延読み込みする。

### 入力/出力/副作用と実行モデル

**入力**: case-run から引き渡される worktree root（相対パス）、ブランチ名、対象 Issue 番号、実行 command 指定。**出力**: result 契約の4状態いずれか（`completed-pr` は PR番号/ PR URL を伴う）。**副作用**: worktree root 配下でのみファイル編集。PR 作成・Issue コメント追加は実行担当が Custom Tool `agentdev_gh` 経由で実施。

case-run 本体は単一 Issue で実行担当サブエージェントを委譲起動し（委譲1件、Epic・Wave の実行制御は case-auto orchestration stage 3 が単一所有）、result を処理する。実装実行は行わない。実行担当サブエージェント（外部実行基盤〔AGENTS.md で選定〕のエージェント型、1 Issue あたり1起動、再解釈・再設計しないアダプター）は委譲 prompt 内で実行 command（harness 提供。success criteria へ分解・observable evidence 要求・品質ゲート実行）を起動する。外部実行基盤は I/O 境界 Design 正規所有で、中間成果物に依存せず PR URL で受領する（透明）。起動手段・用語境界・正規所有者は references/harness-delegation.md・references/execution-boundary-terms.md 参照（用語 SSoT: delegation-contracts Design case-execution-terms.md「case 実行責務の 4 用語と委譲」）。

### 実行担当サブエージェントの責務

1. **Issue 読込と context 再確認**: Issue 本文・受け入れ基準を読み込み（実行 command が success criteria に分解）、Decision/ REQ/ Design/ docs/ repository context を再確認して矛盾を排除（詳細は references/execution-procedure-details.md 参照）
詳細は [executor-responsibilities.md](references/executor-responsibilities.md) を参照。

### 報告契約（記録契機向け）と background 委譲の回復

取りまとめ（case-run）の記録反映用の報告で、記録反映自体は実行担当の責務外。報告要素は事実・結果、停止（再開条件を含む）、判断変更の影響対象。重要変更は判明時点で内容と影響とともに報告し、利用者に留保された判断が必要なら `blocked` で報告する。result 確定を待たない途中報告ができ、result の確定値は代替せず確定時に必ず返却する。本報告契約は result 4状態を追加・変更しない。background 委譲の起動消失時は durable state（worktree の git status・commit、PR の存在、Issue コメント）で帰属確認して回復する。詳細（委譲起動と実着手の区別、一時資材の回収・引継ぎ、docs-chore 委譲の参照追随）は references/recovery-and-step-model.md・references/execution-procedure-details.md 参照。

### Result 契約と3点ゲート

実行担当は `completed-pr`（実装完了、PR作成済み。**PR番号**を伴う。case-run の成功成果は PR 作成）、`blocked`（回答可能な blocker。詳細本文は **Issue コメント** に SSoT 記録）、`failed`（repository context で回答不能な blocker。詳細本文は **Issue コメント** に構造化記録）、`delegation-unavailable`（委譲起動不能。実行未試行のため `pending` に戻し case-run を停止）のいずれか1状態を返す。SSoT: 成功は **PR 本文**、blocked/ failed は **Issue コメント**。一時コンテキスト、ローカル変数、中間ファイルは SSoT としない。

case-run は4状態 result と状態別必須欄を検査する（`completed-pr`: commit hash、PR URL。停止: 理由と再開情報〔SSoT 記録先含む〕）。停止に PR URL・commit hash は不要。必須欄欠落の応答を `completed-pr` として扱わない。実装・検証の要約は3点検査の通過を代替しない。不足時は再開して欠落情報を求める。PR も carrier commit もない verify-only closure は SSoT コメントで判定し、不足扱いにしない。起動手段とインライン代替は references/harness-delegation.md、異常終了時は references/recovery-and-step-model.md を参照。

#### 最終返却本文のサマリ上限（八項目・1,500 文字目安・詳細参照）

case-run への最終返却本文（result の報告本文）は、ステータス（報告用 `completed` / `blocked` / `failed`）、副作用有無を含む判定要約、変更ファイルパス一覧、コミット SHA、Issue/PR 番号、テスト結果の pass/fail 件数、未達事項/ブロッカー、詳細成果物パスの八項目で構成し、本文の上限目安を 1,500 文字以内とする。該当のない項目はその旨を記し、未確認の結果を成功に置換しない。上限を超過する場合も八項目と詳細参照先を欠落させず、超過している旨を明示する。長大な詳細は Case に紐づく一時ファイル、Case 外の既存作業専用一時領域または Issue・PR 等の既存権限で参照できる場所に置き、返却本文にはその参照のみを含める。報告用ステータスは4状態を変更せず、サマリの `completed` から PR 完了やゲート合格を導出しない。`delegation-unavailable` は実行未試行のため実行担当のサマリ返却対象外。雛形と詳細は references/harness-delegation.md「返却サマリ雛形」を参照。

### 責務境界と worktree 隔離

workflow state 管理は case-run、Epic orchestration は case-auto/ case-run、チェックボックスの評価・更新と最終完了判定は case-close、req-define のアーキテクチャ確認は `agentdev-workflow-req-define` の責務。実行担当サブエージェント、外部実行基盤はチェックボックスを更新しない（case-close が別コンテキストで評価する）。実行担当サブエージェントは引き渡された worktree root（`.worktrees/{N}-{type}/` 相対パス）配下でのみ作業しメインリポジトリ等では編集しない。作業検知時は直ちに停止し `failed` を返却、詳細は Issue コメントに SSoT 記録。実装開始前に `agentdev-git-worktree` の worktree 内判定ヘルパーで自己検証し、メインリポジトリと判定された場合は開始せず `failed` を返却する。

### 配置契約と STEP model 連携、委譲抽象IF

- Findings/ Capture 候補は PR 本文の `## Findings / Capture候補` に記述する（capture 境界は references/capture-boundaries.md 参照）。`.agentdev/backlog/intake/`、`.agentdev/backlog/learning/` を直接変更しない
- Design レベルの詳細（schema、enum、判定表等）は PR 本文の `## Design確定候補` に記録する（`## Findings / Capture候補` とは別セクション）。case-close STEP-3 の入力
- 実行担当サブエージェントは case-run workflow の `execute` STEP から委譲起動され、委譲契約で接合する（実行担当側に STEP を所有しない。詳細は references/recovery-and-step-model.md 参照）。**委譲抽象IF**: 起動手段、実行制御パラメータ、具体実装と委譲起動失敗・異常終了時事後処理は AGENTS.md および references/harness-delegation.md 参照。実行計画方向性は参考情報。内蔵ツール規律は references/execution-procedure-details.md 参照

### adversarial-review 統合（case-run: adapter 委譲内）

実装方針形成、review 呼出、結果反映、blocked 遷移の実行時参照。正規原本は `agentdev-case-run-execution-adapter` Design「adversarial-review 統合（実装方針→review→結果反映）」節、実行手続の原本は [adversarial-review-integration.md](references/adversarial-review-integration.md)（本節は重複定義しない）。要点（正は Design と reference）: 最初の実装変更前に実施し、既確定文書を実現する内部選択として実装方針を形成（case-run 本体は形成しない、発動条件判定〔ユーザー明示指定〕と review 呼出は分離）。既確定文書の変更・追加・撤回が必要な場合、要件・仕様問題検出時、unresolved な争点が残る場合は blocked へ遷移（勝手に仕様変更しない）。非該当時・呼出失敗時は silent skip せず従来フローを維持し、accepted finding の反映は実行担当の責務（再発動は意味内容変更時のみ、同一 finding 再起票禁止）。副作用境界は `semantic_review`（書き込み禁止型）、新規 artifact 非生成。

### See Also

- **Design `delegation-contracts.md`**: 委譲契約横断 Design

## 公開知識節：case-run オーケストレーション知識

本節は公開知識節（workflow STEP を持たない）であり、担当 workflow は case-run である。実行担当サブエージェントへ公開する worktree 環境の既知の制約（Windows + ジャンクション環境の projection 未伝播）、driver サブエージェント引き継ぎプロンプトの制約と関連参照先を提供し、再開ポイント判定や障害伝播の判断時に参照される。状態機械と STEP 識別子の対応は「制御平面（STEP 一覧）」節に置く。

### 準備フェーズの既知の制約（Windows + ジャンクション環境）

メインリポジトリで `self-sync.ps1`/ `install.ps1` が作成する `.opencode/` 配下のジャンクションリンクは git worktree（`.worktrees/{N}`）へ伝播しないため、worktree 作成後に個別に再作成が必要になる場合がある。worktree 内でジャンクション依存の整合性検査（`source-projection-sync` 等）を実行すると、projection 側が存在せず失敗することがある。提出フェーズのローカル検証に整合性検査を含める場合は、projection 未伝播による検査失敗の可能性を踏まえて実行する。ジャンクション再作成は既存手順に準拠し、本節で新規手順は定義しない。詳細と復旧手順は `references/self-healing-and-errors.md` の該当セクションを参照。

### driver サブエージェント引き継ぎプロンプト制約

Windows + ジャンクション環境の worktree では `.agents/skills/agentdev-*`、`.opencode/commands/agentdev/` が空になる（ジャンクション未伝播）。実行担当サブエージェントへ引き継ぐプロンプトには、次を必須項目として明記する。

- 構造化文脈（10意味）を構造化して含めること。意味の一覧と直列化形式は references/delegation-prompt-construction.md「構造化文脈の直列化（委譲時）」を参照
- worktree 内 `.opencode/` は空（ジャンクション未伝播）であること
- source（`src/` 配下）と projection（`.opencode/`）の編集は手動両辺編集を行うこと
- 同期スクリプト（`self-sync.ps1` 等）には依存しないこと
- 起動プロンプトテンプレートは references/subagent-protocol.md の「driver 起動プロンプトテンプレート（Windows + ジャンクション環境）」を参照

### 参照先

| トピック | 参照先 |
|----------|--------|
| キャプチャ境界定義 | `references/capture-boundaries.md`（Intake/Learning 境界、分割ルール、コマンド責務境界） |
| 自律修正ループ、CI 対応ループ、エラー | `references/self-healing-and-errors.md`（自律修正ループ、CI対応、エラー回復マップ） |
| case-auto 中断回復・stage 復帰 | `references/case-auto-recovery.md`（中断回復プロトコル）、`references/stage-return-and-parallel-recovery.md`（stage モデルへの復帰・並列委譲の bg task 破棄回復） |
| サブエージェント編集安全手順 | `references/subagent-protocol.md`（oldString最小化、Read検証、大規模ファイル分割、AST-grep推奨、driver 起動プロンプトテンプレート（Windows + ジャンクション環境）） |

### See Also

- **agentdev-workflow-lifecycle**: work_type 判定基準、フェーズ定義
- **agentdev-epic-tracker**: Epic 実行構成表の子状態更新プロトコル
