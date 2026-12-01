# STEP-S5: 配布依存境界 最終 gate（後半）

> 本 reference は references/delegation-and-result.md「STEP-S5」の詳細実装の後半である。
> 前半は [result-processing.md](result-processing.md) を参照する。

前半は [result-processing.md](result-processing.md) を参照する。以下、Procedure の続きから。

- **L2 タイムスタンプ受け渡し**: result 状態（completed-pr/blocked/failed）にかかわらず、STEP-S3（worktree 設定）、STEP-S4（実行担当サブエージェント実行）で計測した L2 タイムスタンプを result に含める。case-auto は本 L2 内訳を case-run 委譲の L1 壁時計時間の内訳として読み取る
- **STEP-S5-1: 配布依存境界の最終変更経路 gate（実装後、command 公開順序の STEP-S5 に対応）**: result が `completed-pr` の場合、STEP-S6 に進む前に、実装後の実際の worktree HEAD に対して最終 gate を行う（実装担当サブエージェントが追加した変更も含めて検査する）。本 gate は src 側（原本）と .opencode 側（投影）の双方反映検証を必須とする
  - 実行条件: result が `completed-pr` であり、PR 対象ファイルに `src/common/{commands,skills}/**` 変更を含む場合。当該変更を含まない PR（docs のみ等）ではスキップする
  - 実行コマンド（双方反映検証）:
    - src 側（原本）: `bun run <integrity-skill-root>/trusted-distribution-gate/check_distribution_boundary.ts --profile source --json`（`<integrity-skill-root>` は OpenCode 導入時は `.opencode/skills/<integrity-detector-skill>`、OpenCode 非選択の Codex / Antigravity / Senpi 導入時は `.agents/agentdev/common/skills/<integrity-detector-skill>`、本体リポジトリでは `src/common/skills/<integrity-detector-skill>`）。現在の worktree（実装後 HEAD）の配布物原本ツリーを検査する
    - .opencode 側（投影）: 同スクリプトに `--profile link` を指定して `.opencode/` 投影を検査する。worktree は junction 未伝播（`agentdev-git-worktree` の worktree 構造的制約参照）のため投影が実体化していない場合は、位置引数（repoRoot）で junction 構成が維持された root を指定して読取専用実行し、実行環境と junction 伝播状態を環境ラベルとして gate 判定記録に含める。投影が実体化していないまま worktree で実行して検査対象がゼロとなった場合は gate-not-passed として扱う。link 検査は投影経路の健全性（投影が原本を正しく反映する状態）の検証であり、PR 変更分の内容検証は src 側検査が担う
  - **checker コマンドの実行経路（安定実行経路）**: stdout 証跡（機械可読レポート）を要する checker の実行は、モジュール import 経由（`node --experimental-strip-types`）を標準経路とする。bun run 等の CLI 経由で実行する場合は、Windows + bun 環境で process.exit の終了タイミングにより stdout レポートが失われることがあるため、process.exit 前に stdout の flush を保証する終了手順を例外経路として用いる。契約は checker 実行契約（checker 実行契約と検出基盤規則 Design）「安定実行経路」節を参照する
  - **checker コマンドの stdout 退避形式**: 本 gate の checker コマンドは exit code が意味を持つコマンド（非ゼロ exit = 違反検出）であるため、実行と stdout 取得は 検証コマンドの stdout 証跡退避形式（`spawnSync` による status/ stdout 分離取得 + `fs.writeFileSync` の UTF‑8 明示書き出し）。非ゼロ exit 時も JSON 実行結果（Evidence）を保持する
  - 検出結果の分類: 検査エラー（読込不能、未分類エントリ、adapter 起動失敗）は全て gate-not-passed として扱う。clean として通過させない。source / link いずれかの profile で違反または検査エラーが残存する場合、最終 gate 全体を通過扱いにしない（投影分離原則）
  - **checker 実行記録の欠落検出**: 本 gate の合格判定では、PR 本文の品質メトリクス表「checker 実行記録（配布依存境界）」必須行（`agentdev-workflow-templates` の PR テンプレート）に src 側・.opencode 側の実行結果が記録されていることを確認する。src/common/{commands,skills}/** 変更を含む PR で当該行が空・未記載の場合は記録欠落として扱い、gate 合格の前提を満たさない（記録欠落を検出した場合は gate 合格判定を行わず記録を補完させる）。該当変更を含まない PR では「スキップ（該当変更なし）」の記載を確認する。STEP-S3-5 事前 gate との二重構造（前置 gate と最終 gate の重畳、case-close 側 STEP-3-1 / E4-1 との重畳）は維持する（single.md STEP-S3-5 参照）
  - 違反検出時の停止契約（adapter result `blocked` とは区別）: 違反検出時は PR 本文の `## Findings / Capture候補` セクションに `### distribution-boundary` 小見出しで記録し、STEP-S6 へ進まず case-run を停止する。adapter result は `completed-pr` のまま変更せず、adapter result 契約の `blocked` へ上書きしない。停止理由は「配布依存境界 最終 gate 違反（PR 本文記録済み）」と報告し、SSoT は PR 本文とする。next action は同一 Issue で case-run を再実行し違反を修正する（worktree+ブランチ存活時は STEP-S3 をスキップし STEP-S4 から再開、べき等）。case-close へは進めない

### Result

- result 処理結果（4状態別）、最終 gate 判定（合格 / 違反停止 / スキップ）、L2 受け渡し
- 工程記録反映結果（記録契機判定、記録コメント投稿・本文進行状況・結果セクション更新の実施。検証スクリプトによる事前検査結果を含む）

### Evidence

- result 状態と PR URL または Issue コメント、最終 gate の JSON 実行結果（source / link 各 profile、環境ラベル含む）

### Completion Verification

- 委譲応答の3点ゲート（4状態 result 必須検査・状態別必須欄検査）を通過した result の4状態処理が完了していること。completed-pr + src/common 変更時は双方反映検証（source / link 両 profile）を伴う最終 gate 合格（または違反記録済み停止）であること

### Resume-Idempotency

- 最終 gate は worktree HEAD に対する読取検査であり再実行可能。違反修正後の再実行で合格すれば同一 result（completed-pr）から STEP-S6 へ進む
