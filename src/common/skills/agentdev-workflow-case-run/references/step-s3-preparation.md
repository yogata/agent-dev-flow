# STEP-S3: Worktree 作成・ブランチ準備・前置 gate 群（前半）

> 本 reference は references/single.md「STEP-S3」の詳細実装の前半である。
> 後半は [step-s3-gates.md](step-s3-gates.md) を参照する。

後半（gate 群の適用の続き）は [step-s3-gates.md](step-s3-gates.md) を参照する。

## STEP-S3: Worktree 作成・ブランチ準備・前置 gate 群

### Purpose

実行担当サブエージェント起動前の隔離環境を整え、前置 gate 群を合格させる。

### Input Resolution

1. SSoT 再構成: 対象 Issue 本文（変更対象ファイル等）、Epic Issue 本文（STEP-S3-1 親Epic 実行構成表の子状態更新時）
2. identifier 保持: Issue番号、ブランチ名（自動生成または指定）
3. 最小 scalar: L2 タイムスタンプ（本 Step 開始・終了時刻、JST）
4. runtime artifact: なし

### Preconditions

- STEP-S2 完了（Issue 判定済み）

### Procedure

- **Worktree 作成・ブランチ準備**: `agentdev-git-worktree` に従って実行する。作成元は main を明示的に指定する。べき等チェック: worktree 既存時は作成をスキップする。Epic の後続 Wave での再開時（PR merge 後）は worktree 作成前に `git fetch origin` を実行し main の鮮度を確認する（同期基準・鮮度確認も main を参照。Epic 後続 Wave の作業起点も main を参照する）
- **L2 タイムスタンプ計測**: 本 Step の開始時刻・終了時刻（JST）を記録し、worktree 設定時間を計測する（完了報告の L2 内訳に含める）
- **STEP-S3-1 親Epic 実行構成表の子状態更新**: `agentdev-epic-tracker` 参照
- **STEP-S3-2 worktree precondition gate**: `agentdev-git-worktree` の「worktree 内判定ヘルパー」に従い、当該 Issue の worktree+ブランチが作成済みであり、現在 worktree 内にいることを検証する。検証失敗時（worktree 未作成、メインリポジトリにいる）は実行担当サブエージェントを起動せず停止し、STEP-S3 へ戻るようユーザーに報告する
- **STEP-S3-3 QG-3 前置 staleness check**: `agentdev-quality-gates` の「case-run 前置 staleness check」に従い、ファイルパス現行存在確認、検査結果件数再計測、差異検出時の引き渡し・差異報告を実行する。差異検出時は Issue 本文を単独で書き換えず、差異を報告して blocked とし、Root Case 指定による正規再開経路に従う。本検査は QG-3 本体（委譲先が実施する PR 作成直前ゲート）とは独立した前置検査であり、QG-3 deviation 分類運用、QG-3 本体実施要否には影響しない
- **STEP-S3-4 docs/** 変更時の targeted docs guard: PR 対象ファイルに docs/** 変更を含む場合、委譲前に targeted docs guard を行う。検査 skill は host 側配置を起点として起動し、検査対象 worktree の絶対パスを `--root`（相当の repoRoot 明示指定）で指定する（配置先起点の誤リポジトリ検査は検査見逃しとして扱う。`bun run <integrity-skill-root>/scripts/cli.ts --workflow case-run --root <worktree 絶対パス> --files <変更ファイル一覧> --json`、`<integrity-skill-root>` は OpenCode 導入時は `.opencode/skills/<integrity-detector-skill>`、OpenCode 非選択の Codex / Antigravity / Senpi 導入時は `.agents/agentdev/common/skills/<integrity-detector-skill>`、本体リポジトリでは `src/common/skills/<integrity-detector-skill>`）。モード使い分けの標準は `--base-ref` によるコミット済み差分ベースの検出はコミット後・push 前の実行に限定、コミット前の worktree 上での検証は untracked ファイルを含む `--files` による明示指定（列挙手段: `git status --porcelain` と `git diff` の和集合、または `git ls-files -m -o --exclude-standard` 相当）。本検査は読み取り専用であり worktree 分離原則（POL-worktree-isolation）を壊さない。`files_checked` が空の場合は検査見逃しとして FAILURE に扱い、`files_checked` と検査対象変更ファイルの一致および `unchecked_reasons`（not-found・out-of-profile）の内容を確認してから結果を採用する。検証エンジンの終了コード単独で受入を判定しない。PowerShell で `--files` に複数パスを渡す場合は配列変数経由または個別渡しとし、引用符まとめ渡しは使用しない。docs/** 変更を含まない PR ではスキップする。検出結果（failures の strict severity）は PR 本文の `## Findings / Capture候補` に `### docs-integrity` 小見出しで記録する（実行担当サブエージェント責務）。`docs/knowledge/**`（知識文書の追加・本文変更または `docs/knowledge/README.md`）を変更する Case では、targeted docs guard に加えて、knowledge 構造・README 列挙整合の検査として `bun run <integrity-skill-root>/scripts/check_knowledge_docs.ts --root <worktree 絶対パス> --json` を host（メインリポジトリ root）起点＋`--root` の既定形式で実行する（check_knowledge_docs.ts は `--root` による worktree 指定に対応する）。検出時は修正して再実行し、実行結果を検証記録へ残す
- **STEP-S3-5 配布依存境界の事前委譲 gate**: PR 対象ファイルに `src/common/{commands,skills}/**` 変更を含む場合、委譲前に事前 gate を必須実行する（オプション扱いは廃止）。本 gate と STEP-S5 の最終 gate（実装後）は重畳する検査経路であり、事前 gate を実施しても最終 gate を省略しない。事前 gate は次の2点を検証する
  - 反映経路の確認: 配布物の変更が src 側（原本パス `src/common/{commands,skills}/**`）に位置することを確認する。`.opencode/` 投影パスへの直接変更を検出した場合は違反として扱う（配布物の変更は原本経由のみ許容）
  - ベースライン取得: `bun run <integrity-skill-root>/trusted-distribution-gate/check_distribution_boundary.ts --profile source --json` を委譲前時点（base 状態）の worktree で実行し、base の違反ベースラインを取得する。ベースラインは委譲プロンプトに引き渡し、委譲先が最終 gate の違反を当該変更起因と既存起因に判別する入力とする
  - 違反を検出した場合は委譲プロンプトで実行担当サブエージェントに引き渡す。src/common 変更を含まない PR ではスキップする
  - **checker 実行記録の必須行化**: 本 gate の checker 実行記録は、PR 本文の品質メトリクス表「checker 実行記録（配布依存境界）」必須行（`agentdev-workflow-templates` の PR テンプレート）へ記録する。src/common/{commands,skills}/** 変更を含まない PR では「スキップ（該当変更なし）」を記録する。記録の欠落・空欄は品質メトリクス表の必須行欠落として機械的に確認できる（記録欠落検出手順は STEP-S5-1〔delegation-and-result.md〕を参照）
  - **二重構造の維持（case-run 前置 gate と case-close 最終 gate）**: 本 gate（STEP-S3-5 前置）は、case-close 側の最終 gate（単一 Issue クローズ ルートの STEP-3-1「配布依存境界の最終変更経路 gate」、Epic Wave クローズ ルートの E4-1「各子Issue の配布依存境界 最終 gate」）との二重構造を維持する。前置 gate の実施は case-close 側最終 gate を代替せず、最終 gate の省略を前置 gate の実施で正当化しない（廃止・統合は本手順の対象外）