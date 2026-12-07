# 委譲起動環境（launch-environment）

> 本 reference は harness-delegation.md「起動方式（委譲）」「worktree 取り扱い」「並行 Case 委譲の作業隔離」「PR 作成と URL 受領」「timeout、中断」「実行形式（bun ./ prefix・junction projection 挙動・checker skip の test 補完）」の詳細実装である。
> 契約の正（抽象IF・返却サマリ契約）は `agentdev-workflow-case-run` SKILL.md 公開知識節「実行担当委譲契約（外部実行アダプター）」と harness-delegation.md を参照する。

## 起動方式（委譲）

case-run は実行担当サブエージェントを委譲起動する。
具体的な起動コード、API は AGENTS.md で選定された harness の仕様に従う。

- case-run Workflow Skill（`agentdev-workflow-case-run`）: AgentDevFlow 側の case-run スキルを読み込む。委譲契約、result 契約、worktree 隔離等の case-run 固有知識を公開知識節として提供する
- 委譲プロンプト: 実行 command を prompt 内で指定し Issue #N の実装を指示する（command の具体名は AGENTS.md 参照）。実行 command は Issue を success criteria に分解、各 criterion に observable evidence を要求、品質ゲート（code review + QA review + gate review）を実行する
- 委譲プロンプト（worktree 指定）: 実行 command 指定以降に worktree root とブランチ名を含める（後述「委譲プロンプト構築例」参照）

複数の実行担当サブエージェントを並列委譲する場合（Epic Wave 並列委譲、case-auto orchestration stage 3）、起動バーストによる実行基盤・モデル provider への瞬間的なリクエスト集中を抑えるため、委譲起動ごとに runtime-execution-model Design「runtime 制御ループ」節〔起動間隔・並列数制御〕が定める起動間隔を置く。
起動間隔の待機は起動だけの専用往復ターンとして発生させない。前後の他の処理（前件の result 受領と状態管理、空き枠補充候補の収集、次対象の委譲プロンプト構築等）と同一ターン内に組み合わせて待機を消化するか、実行側の最小待機手段（スクリプト側待機）へ統合する。待機単独の往復を削減しても、起動間隔・並列性・共有枠およびスロット型補充の現行規律は維持する。
同一のTool呼び出し一括ブロックで複数の委譲起動を発行しない（1ブロック1委譲起動）。固定バッチの全件完了待ち、同時一括起動、同期逐次フォールバックへの切替は行わない（case-auto Design「工程・投入境界のハンドオフ」節）。

各ツール呼び出しは timeout で保護され、ハングアップは構造的に検知される。timeout 値は実行基盤側（harness 責務）が所有する。

## worktree 取り扱い

case-auto から先行作業を起動する場合も単一の背景委譲とし、`agentdev-workflow-case-auto` の「先行作業の投入・取り込み」の同時枠と起動間隔に従う。先行担当の委譲は指定された別 worktree・別ローカルブランチで個別試験とローカルコミットまでとする。正式担当だけが採用、GitHub 書込み、統合品質ゲートを扱う。

- case-run が委譲の prompt 内で worktree root（`.worktrees/{N}-{type}/`）を相対パスで明示的に指定する。メインリポジトリパスは渡さない
- 実行担当サブエージェントは worktree 内で作業する。ランタイム作業領域（実行監査トレイル等）は worktree 配下に作成され、AgentDevFlow 側は関与しない。worktree 削除時にランタイム作業領域も破棄される（永続状態として扱わない）

## 並行 Case 委譲の作業隔離

並行して複数 Case を委譲実行する場合（case-auto orchestration stage 3 の Wave 並列、Standard Issue 並列等）の作業隔離 protocol。当該規律の正は case-open Design の並行 case-open 作業隔離規律節であり、本節は委譲実行者（実行担当サブエージェント）が従う旨の protocol を定める。遵守違反時の result 処理は `agentdev-workflow-case-run` SKILL.md 公開知識節「実行担当委譲契約（外部実行アダプター）」の「責務境界と worktree 隔離」節に従う。

- **専用 worktree**: 実行担当サブエージェントは引き渡された worktree root 配下でのみ作業する。メインリポジトリ、他 Case の worktree、共有 working tree は使用しない
- **明示パスステージ**: 変更のステージは明示パス指定で行い、スイープ操作（`git add -A` 等）は行わない
- **1-writer 侵害検知時の早期断念**: `git status` により worktree 1-writer 前提の侵害（in-scope 外の書込み混入）を検知した場合は直ちに作業を停止し、`failed` として result を返却する（早期断念）。詳細本文は Issue コメントに SSoT として構造化記録する

## PR 作成と URL 受領

### PR 作成

実行担当サブエージェントは実装完了後、`agentdev_gh` の pr_create 操作で PR を作成する。
要求には対象識別（対象 Case Issue の番号を number で指定）を含める。対象識別を欠く要求は Tool が受理しない（GitHub 実装は対象を head branch で特定するため number は作成対象解決には使用しないが、要求への含めは公開契約の同一性のために必須）。
PR 本文には Issue 番号（`Refs: #N`）と実行識別情報セクション（対象 Case、実行単位、委譲単位識別子。`agentdev-workflow-templates` の実行識別情報セクション規約参照）を含める。
併せて検証差分セクション（実行工程、検証種別、検証結果、finding 差分の5分類: 新規、修正済み、既出、撤回、無効。`agentdev-workflow-templates` の検証差分セクション規約参照）を含める。
実行担当サブエージェントは実施した各検証（test strategy 項目検証、bun test フル suite、配布依存境界 gate、targeted docs guard、トレーサビリティ check、品質ゲート等）ごとに検証差分セクションへ実行工程 case-run の行として記録する。
各検証行には、実施した検証の観測証跡（標準出力・標準エラーの退避先、終了コード、版、検査範囲、実行環境のうち検証種別ごとに適用される必須要素）を含める。証跡の必須要素と再実行条件の正は `agentdev-quality-gates` スキル Design「QG-4 検証証拠の再利用と再実行条件」節が所有し、本 reference は記録経路（PR 本文検証差分セクション、verify-only closure では SSoT コメント）のみを扱う。非ゼロ終了・timeout 打ち切り・切断した検証結果は、表示用のパイプや後続処理の終了コードによって成功へ変換せず、検証コマンド自体の終了コードを記録する。
委譲 prompt の委譲識別情報ブロック（`<delegation-ident>`）の委譲単位識別子を `adf_delegation` へ転記する。
委譲 prompt 内 実行 command の品質ゲート（code review + QA review + gate review）を通過した PR のみが作成される。

### URL 受領

実行担当サブエージェントは PR URL を委譲 result として返却する。
case-run は result から PR URL（PR番号）を取り出す。
実行担当サブエージェントが直接 PR 作成を行うため、PR URL は確実に result に含まれる。

## timeout、中断

- 実行担当サブエージェントの各ツール呼び出しには timeout が適用される
- ツール呼び出し timeout が発生した場合は、実行担当サブエージェント内部でリトライまたは blocker 評価が行われ、最終的に result 契約（4状態）のいずれかとして case-run に返却される
- 委譲起動失敗、異常終了時の事後処理は本ファイル後述「委譲起動失敗、異常終了時事後処理」参照
- 中断時の worktree クリーンアップは case-run 側の責務（実行担当サブエージェント側にクリーンアップを期待しない）

## 実行形式（bun ./ prefix・junction projection 挙動・checker skip の test 補完）

委譲内および worktree 上での bun スクリプト・テスト実行の実行形式。Module not found、0 件実行、skip による見かけ上の合格等の実失敗に基づく規律である。

- **bun ./ prefix 形式のみ動作**: bun による checker・テスト実行は `./` prefix 付き相対パス（例: `bun ./.opencode/skills/<integrity-detector-skill>/scripts/check_*.ts`）で起動する。`./` なし指定（`bun .opencode/...` 形式）は Module not found（checker 単独実行）または no test files matched（0 件実行）となる。bun コマンド自体は起動するため、起動の成否を合格判定と混同しない
- **junction projection 挙動**: worktree の `.opencode/skills/` 配下ジャンクションは未伝播である。checker 本体は projection 側解決（main root 実体）で動作するため host（メインリポジトリ root）起点で起動し、bun test は worktree の実ファイルを読む。起動パス（host / projection）とテストが読むツリー（worktree 実ファイル）の対応は環境ラベルへ記録する
- **check_templates 単独 skip と test 補完**: templates 系 checker（`check_templates.ts`）の worktree 単独実行はジャンクション未伝播により skip され、失敗 0 件の見かけ上の合格となる。単独実行を合格扱いにせず、対応する test（bun test）実行で補完する。skip の有無と test による補完結果を検証記録へ残す
- **probe test 事前確認**: bun test 実行の前に、テストが読むツリー（worktree 実ファイルまたは projection）を probe test（最小のテスト 1 件の事前実行）で確認する。読むツリーを確認せずに検証結果を解釈しない
