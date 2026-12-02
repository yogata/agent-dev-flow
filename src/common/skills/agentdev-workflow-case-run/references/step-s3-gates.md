# STEP-S3: 前置 gate 群の適用（後半）

> 本 reference は references/single.md「STEP-S3」の詳細実装の後半である。
> 前半は [step-s3-preparation.md](step-s3-preparation.md) を参照する。

前半は [step-s3-preparation.md](step-s3-preparation.md) を参照する。以下、Procedure の続きから。

- **STEP-S3-6 AUTOGEN 索引再生成 前置 gate**: PR 対象ファイルに AUTOGEN 生成元文書（REQ 実ファイル、Decision 実ファイル、Design 実ファイル群。件数・一覧・status 別ビュー・行数計測の AUTOGEN ブロック生成元。生成元の具体的なパス構成は対象リポジトリの integrity 検査 skill の定義に従う）の変更を含む場合、AUTOGEN 索引の再生成を委譲に先行して強制する
  - 検出: worktree の git diff（main との比較）で AUTOGEN 生成元文書の変更（本文行数変更、rename、status 変更を含む）の有無を判定する。worktree 作成直後で diff が空の場合は Issue 本文の対象範囲・変更対象成果物の計画対象で判定する
  - 強制内容: 検出時は委譲プロンプトに「実装完了前に AUTOGEN 索引再生成を実行し、再生成結果を PR 対象に含める」ことを必須指示として引き渡す（任意手順として扱わない）。再生成コマンドは `bun run <integrity-skill-root>/scripts/generate_indexes.ts`（worktree 内で実行）
  - 目的: SPEC 行数変更に伴う索引陳腐化を実装後の整合性検査で検出して停止する事態（PR #2253 の E5b 停止）の再発防止であり、索引再生成を前段の必須手順に位置付ける
  - AUTOGEN 生成元文書を含まない PR ではスキップする
- **STEP-S3-7 配布物 references 編集前の期待値結合テスト事前確認（前置）**: PR 対象ファイルに配布物 references（`src/common/skills/**`、`src/common/commands/**`、templates 等）の本文編集を含む場合、配布物 references の編集前に変更対象行の文言を grep し、期待値結合テスト（pin 型: 文言・節見出しの完全一致を期待値に持つテスト、anchor 型: 正規表現等で文言の一部を検証するテスト）の有無を事前確認する。検出されたテストは同一 PR で期待値を追随更新する。観点の正（期待値更新観点・bun test と typecheck の併用観点）は docs/knowledge/structure-migration-followup-checklist.md であり、本手順は工程側の前置のみを扱う。事前確認の実施記録（検出 0 件確認または検出テスト一覧と追随更新の別）を PR 本文の検証記録へ残す。編集済み・実装済み後の後追い確認ではなく、最初の編集に先行する前置として実施する

**case-run が使用する検査ツール**（integrity 契約 Design「Workflow × 使用ツールマトリックス」参照）: cli.ts --workflow case-run（targeted docs guard。docs/** 変更を含む場合に委譲前に実行。検証エンジンの明示対象経路で files_checked・unchecked_reasons・更新要否フラグを報告する）、check_knowledge_docs.ts（--root <worktree 絶対パス>、`docs/knowledge/**` 変更を含む場合に委譲前に実行。知識文書の構造・README 列挙整合の正規担当）、cli.ts --rule extensions-integrity（`src/common/commands/agentdev/**/*.md`、`src/common/skills/agentdev-*/SKILL.md`、`src/common/skills/agentdev-*/references/**/*.md`、`.agentdev/extensions/**` のいずれかを変更した場合に実行）、check_distribution_boundary.ts（--profile source / --profile link、STEP-S3-5 で base ベースライン取得、STEP-S5 で実装後の src 側原本面と .opencode 投影面を検査）、generate_indexes.ts（AUTOGEN 索引再生成、STEP-S3-6 の必須指示に基づき委譲内で実行）、test_strategy（Issue 完了条件検証）

**checker コマンドの実行経路（安定実行経路）**: stdout 証跡（機械可読レポート）を要する checker の実行は、モジュール import 経由（`node --experimental-strip-types`）を標準経路とする。bun run 等の CLI 経由で実行する場合は、Windows + bun 環境で process.exit の終了タイミングにより stdout レポートが失われることがあるため、process.exit 前に stdout の flush を保証する終了手順を例外経路として用いる。契約は checker 実行契約（checker 実行契約と検出基盤規則 Design）「安定実行経路」節を参照する。

**checker コマンドの stdout 退避形式**: 上記 checker コマンドは exit code が意味を持つコマンド（非ゼロ exit = 違反検出等の観測対象）であるため、実行と stdout 取得は 検証コマンドの stdout 証跡退避形式（`spawnSync` による status/ stdout 分離取得 + `fs.writeFileSync` の UTF‑8 明示書き出し）。
非ゼロ exit 時も JSON レポート（stdout）を Evidence として保持し、`>` リダイレクトや PowerShell 変数格納で退避しない。

### Result

- worktree+ブランチ作成済み（べき等）、前置 gate 群の判定結果、L2 タイムスタンプ記録済み

### Evidence

- worktree・ブランチの存在確認結果、各 gate の実行結果（JSON 等）、L2 タイムスタンプ

### Completion Verification

- STEP-S3-2 precondition gate が合格していること（不合格の場合は次 STEP へ進まない）

### Resume-Idempotency

- worktree・ブランチ既存時は作成をスキップする。gate 群は再実行可能であり、同一 worktree 状態に対して同一判定を返す
