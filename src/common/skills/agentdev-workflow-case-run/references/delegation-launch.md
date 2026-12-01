# STEP-S4: 実行担当サブエージェント委譲（前半）

> 本 reference は references/delegation-and-result.md「STEP-S4」の詳細実装の前半である。
> 後半は [delegation-procedure-details.md](delegation-procedure-details.md) を参照する。
> 契約の正（返却サマリ契約）は references/harness-delegation.md を参照する。

後半は [delegation-procedure-details.md](delegation-procedure-details.md) を参照する。

## STEP-S4: 実行担当サブエージェント委譲（adapter 委譲内 adversarial-review 含む）

case-auto が先行作業の成果を渡した場合は、正式 case-run の依存充足後に、[先行作業の投入・取り込み](../../agentdev-workflow-case-auto/references/preparation.md) の採用判定を実行する。採用分も正式ブランチ上で個別試験を再実行し、最終 HEAD の品質ゲートに含める。採用できない成果があれば残件を通常経路で実行する。

### Purpose

実装実行を adapter skill を読み込んだ実行担当サブエージェントへ委譲し、委譲の壁時計時間を計測する。

### Input Resolution

1. SSoT 再構成: Issue 本文（実行契約）、REQ/Decision/Design/docs/repository context（委譲先が再取得）
2. identifier 保持: Issue番号、worktree root（相対パス、`.worktrees/{N}-{type}/`）、ブランチ名、PR base（main）
3. 最小 scalar: L2 タイムスタンプ（委譲起動直前・直後、JST）
4. runtime artifact: なし（外部実行ハーネスの plan artifact 等は永続成果物としない）

### Preconditions

- STEP-S3（single）の前置 gate 群が合格していること（worktree 内検証済み）

### Procedure

- 実装実行を adapter skill（`agentdev-case-run-execution-adapter`）を読み込んだ実行担当サブエージェントへ委譲する（委譲 prompt 内で実行 command を指定）。起動手段は AGENTS.md および references/<harness>.md 参照。adapter protocol は同 skill 参照
- **委譲識別情報の発行と記録**: 委譲 prompt に委譲識別情報ブロック（委譲単位識別子 `DEL-{N}-{seq}`）を含める。case-run が委譲単位識別子を発行し、委譲単位識別子の形式（N = 対象 Issue 番号）と委譲 prompt の構造化文脈（workflow_phase、execution_unit）から親子実行関係を導出する（harness 側識別子は付加情報に限定）。記録先割当は durable-state-and-recovery Design「ADF 実行識別情報の記録契約」節に従う。実行担当サブエージェントが当該ブロックの委譲単位識別子を PR 本文の実行識別情報セクションへ転記する。詳細なブロック形式は `agentdev-case-run-execution-adapter` references 参照
- **検証差分の記録指示**: 委譲 prompt で、実施する各検証（test strategy 項目検証、bun test フル suite、配布依存境界 gate、targeted docs guard、トレーサビリティ check、品質ゲート等）について検証種別、検証結果、finding 差分（新規、修正済み、既出、撤回、無効の5分類）を PR 本文の検証差分セクションへ実行工程 case-run の行として記録するよう実行担当サブエージェントへ指示する。形式は `agentdev-workflow-templates` の検証差分セクション規約に従う。前段階の同種検証が存在しない初回検証では全 finding を新規として記録し、後続工程（case-close）が対応記録コメントへ同一形式の case-close 行を記録する前提で工程間比較可能にする
- **配布物 references 編集前の事前 grep 前置の引き渡し**: 委譲 prompt で、配布物 references（`src/common/skills/**`、`src/common/commands/**`、templates 等）の本文編集を含む委譲には、編集前に変更対象行の文言を grep して期待値結合テスト（pin 型・anchor 型）の有無を事前確認し、検出されたテストは同一 PR で期待値を追随更新することを予防観点として引き渡す。STEP-S3-7（single.md）の事前確認結果（検出 0 件確認または検出テスト一覧）が委譲プロンプトに含まれる場合はそれを引き継ぎ、委譲内で新たに参照を編集する場合は同じ前置を実施させる。事前確認の実施記録を PR 本文の検証記録へ残すことを指示する（観点の正は docs/knowledge/structure-migration-followup-checklist.md）
- **docs 変更委譲の check_integrity 単独実行必須指示**: 委譲 prompt で、docs の内容変更を伴う委譲の場合に限り、check_integrity 相当の全体整合検査の単独実行（bun run 形式。`bun run <integrity-skill-root>/scripts/cli.ts`。`<integrity-skill-root>` は OpenCode 導入時は `.opencode/skills/<integrity-detector-skill>`、OpenCode 非選択の Codex / Antigravity / Senpi 導入時は `.agents/agentdev/common/skills/<integrity-detector-skill>`、本体リポジトリでは `src/common/skills/<integrity-detector-skill>` に解決する。検証エンジン移行により旧 check_integrity.ts は検証エンジン cli.ts 全量実行へ統合済み）を委譲 context の必須指示として含める。docs の内容変更を伴わない委譲（コードのみ・Issue 操作のみ等）では当該必須指示を含めない（無条件適用しない）。docs 変更の完了報告の前に当該検査の実行結果を報告することを実行担当サブエージェントへ指示する
- **検証義務と検証手段の分離渡し**: 委譲 prompt で、完了条件ごとの検証義務（何を証明する必要があるか、どの範囲で成立する必要があるか、いかなる反例が存在すれば不合格か）を、検証手段（証明に用いる具体的なテスト、検索、実行等）と分離して実行担当へ渡す。STEP-S2（single.md）で区別読取した検証義務と検証手段の対応を委譲 prompt に転記し、区別を崩さない。テストまたは checker の成功だけでは、当該検査が検証義務を十分に観測していることの立証なしに達成証拠としない（被覆確認なしの pass 拒否）ことを委譲契約として実行担当へ明示する
- **検査基準の実装由来生成禁止**: 委譲 prompt で、実行担当が検査対象、期待結果、除外条件を実装結果だけから生成することを委譲契約上禁止する。一意に導出可能な対象集合等は決定的処理で導出し、意味判断が必要な部分は既存 ADF 判断アーキテクチャ（決定的処理、閉じた意味評価、開いた推論）に従う。実装と同時に作成したテストが実装と同じ範囲を検査対象から漏らしたまま green となる状態を達成証拠としない
- **検証方法の弱化禁止**: 委譲 prompt で、合意済み条件が要求する観測能力を、実装担当、委譲プロンプト生成側、Verifier のいずれも自律的に弱化しないことを委譲契約として明示する。検証手段を変更する場合は元の検証義務に対して同等以上の観測能力と未証明範囲の不増を確認する。runtime・実ホスト・実経路での成立を要求する条件を、同等性未確認の静的構造検査、単体テスト、スタブ結果のみで達成扱いにしない
- **反例申告義務**: 委譲 prompt で、実行担当は現在の完了条件を否定する反例を検出した場合に申告すること、反例を intake、learning、後続 Issue、Findings 等へ分類しただけでは元条件の達成扱いとならないことを委譲契約として実行担当へ明示する
- **合意変更時の旧実行契約消費防止**: 委譲起動（dispatch）の前に、実行契約を生成した合意の変更が発生し影響する場合は、当該実行契約への反映と読み戻し確認が成立するまで旧実行契約に基づく dispatch を行わない。読み戻し確認は Issue 本文の再取得（`agentdev_gh` issue_read）で行う。result 受領側の最終受け入れにも同じ禁止を適用する（STEP-S5「委譲応答の3点ゲート（最終ゲート）」参照）
- **トレーサビリティ check の実行前提の引き渡し**: 委譲 prompt でトレーサビリティ check を指示する際は、`agentdev-traceability` SKILL.md「実行方法」節の実行前提（`--req` は要件行IDの個別カンマ指定のみ受理し `..` 形式の範囲構文は非対応、`--root` は検証対象リポジトリのルート明示、宣言の走査対象は拡張子・除外ディレクトリの前提どおり）を実行担当サブエージェントへ引き渡す
- **重複解消方針の参照と検出不能報告**: 委譲 prompt で、対象 Issue に関連する重複解消方針（変更対象分割・重複許容時の衝突解消の担当とマージ順序。Epic Issue 本文・Wave 記録に記録された競合リスク情報）を参照して実行することを実行担当サブエージェントへ指示する。同一 Wave 内の変更対象ファイル重複の実行時検出は case-auto の stage 3 実行制御が所有するため、case-run 委譲内では重複の新規検出・解消方針の新規決定を行わず、事前記録された方針に従う。変更対象集合が取得不能な場合は比較を省略せず検出不能として報告する
- **ADF-COVERS 宣言付与の正の義務**: 委譲 prompt で、対象 work_type で対応宣言を要求する実装成果物（実装対応を伴う成果物）に、実装対応役割の対応宣言を付与することを実行担当サブエージェントの正の義務として指示する。case-run は宣言の欠落を委譲先側の受動的修正対象ではなく、委譲時から要求される能動的な付与義務として委譲指針上で義務付ける。宣言が付与されていることの確認は、case-ready の Definition 品質検査が行う同一の確認（対象 work_type で対応宣言を要求する実装成果物への宣言付与確認）と同一対象・同一基準の要求であり、両要求は無矛盾である。宣言欠落が case-ready 品質検査で検出される前に委譲先が宣言を付与していない状態で PR を作成することを防止する。対応宣言の付与対象と宣言形式の正規所有はトレーサビリティ標準配布スキル（agentdev-traceability）とその参照先 Design が所有する