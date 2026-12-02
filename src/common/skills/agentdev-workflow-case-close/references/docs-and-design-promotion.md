# STEP-3: docs 検証・Design 確定（docs-and-spec-promotion）


> 本 reference は `agentdev-workflow-case-close` SKILL.md の制御平面（STEP 一覧）STEP-3 詳細である。
> docs/ 検証、targeted docs guard、extensions 整合性検査、Design 確定フロー（draft → accepted 昇格）を提供する。

## Purpose

PR マージ前の docs 検証、拡張検査、配布依存境界 最終 gate を実施し、Design 確定フロー（draft → accepted 昇格）を処理する。

## Input Resolution

1. SSoT 再構成: PR 変更ファイル一覧、PR 本文（`## Design確定候補`、補助入力）、対象 REQ（Issue 本文の REQ 参照から導出）、正規 Design 文書の ADF-COVERS 宣言（implementation 役割）と frontmatter `status`
2. identifier 保持: PR番号、Issue番号、Design パス
3. 最小 scalar: なし
4. runtime artifact: なし

## Preconditions

- 単一 Issue クローズ ルート
- STEP-2 で QG-4 合格

## Result

- docs/ 検証合格（targeted docs guard、配布依存境界 最終 gate）
- Design 状態評価（棚卸し制）の全件評価完了（統合後の全候補が 昇格 / Design 保存提案 / 見送り のいずれかの評価結果を持つ。0 件の場合は 0 件確認を記録）

## Procedure

### docs/ 検証

機能追加固有の検証（REQ作成、インデックス記載、spec更新、Decision作成）および全 work_type 共通の関連ドキュメント整合性確認、README 索引整合性確認。不足時は原因を分類して警告表示し（8原因区別と原因別処理の ADF 判断アーキテクチャ規定）、証拠不足は証拠再取得、docs 不備は docs 修正、人間判断への引き上げ条件（`<foundations/responsibility-boundaries>` Design「人間判断への引き上げ条件」節が所有）に該当する場合のみユーザー判断へ。Design 状態評価（棚卸し制、STEP-3-2）を実行し、PR 本文の `## Design確定候補` セクションは補助入力とする。

**完了条件証拠の追跡可能性保持**: STEP-2 の完了条件単位最終評価の証拠と判定は、完了条件から根拠正規契約、検証義務、評価範囲、検証手段、取得証拠と対象成果物の状態、除外根拠、判定までの主要関係を、既存の証拠チャネル（Issue 本文、PR 本文検証差分セクション、QG 結果コメント、SSoT コメント等）から追跡可能に保持する（証拠台帳・専用メタデータ・追加管理ファイルは導入せず、記録位置で主要関係を辿れることを本検証で確認する）。追跡できない証拠や追跡不能な「独立検証済み」記録だけを達成・受理の根拠にせず、追跡不能検出時は証拠の記録位置を補完してから閉じる（証拠不足は証拠再取得、記録不備は本工程の対象範囲内で修正）。

**文書分類ポリシー適合確認**: document-model Design（extension 経由）の Document Classification Policy に基づき、最終ドキュメント状態が分類ポリシーに適合していることを確認する。

### STEP-3-1: close 時 Design/ commands/ skills 更新漏れの局所確認

実装完了、PR マージ前に、Design 本文と実装の最終矛盾確認、command 定義の更新漏れ、skill 責務境界の変更漏れを確認。
更新漏れ検出時は警告表示し、本工程の対象範囲内の修正を実行してから再確認する。対象範囲外の不備は正規所有工程への差し戻しを報告し、人間判断への引き上げ条件に該当する場合のみユーザー判断へ。
局所予防の範囲で inspect-docs workflow（backlog-auto stage 1 駆動）の全体意味レビューの代替ではない。

#### extensions 整合性検査

当該 PR が配布物パターン（commands/skills のソース面と投影先）または `.agentdev/extensions/**` を変更した場合、検証エンジン（`cli.ts`）の extensions 整合性検査を実行する。違反時はマージを停止して違反内容と原因分類を報告する（修正は正規所有工程へ、引き上げ条件該当時のみユーザー判断へ）。実行コマンドと解決先の詳細は [docs-gate-checks.md](docs-gate-checks.md) を参照する。

#### targeted docs guard

変更ファイルと連動ファイルに対し targeted docs guard を実行（case-close はマージ後 main 環境のため `--files` を使用）。`failures` に strict severity を含む場合はマージを停止し修正して再実行する。`files_checked` 空時は検査見逃しリスクとして扱い、空の理由が正当であることを確認してから続行する。Design status 変更時は `spec_readme_update_required` を STEP-3-2 Design 確定フローに反映する。実行コマンドと判定の詳細は [docs-gate-checks.md](docs-gate-checks.md) を参照する。

#### knowledge 文書・README 列挙整合検査（check_knowledge_docs.ts）

`docs/knowledge/**` を変更する Case では、targeted docs guard に加えて knowledge 構造・README 列挙整合 checker（`check_knowledge_docs.ts`）を実行する（知識文書の構造検査の正規担当）。違反検出時は修正して再実行し、実行結果を Evidence へ記録する。実行コマンドとパス引数の絶対パス構成前置規律の詳細は [docs-gate-checks.md](docs-gate-checks.md) を参照する。

#### AUTOGEN 鮮度 gate（境界 close 時の再検査）

squash merge を伴う境界 close では、AUTOGEN 計測日の drift 発生を前提として鮮度検出 gate を実行する。drift 検出時は `generate_indexes.ts` で再生成してから green 判定する（放置したまま green 扱いにしない）。green または再生成後 green を Evidence に記録する。実行コマンド、drift 発生機構、再生成不能局面の処置の詳細は [docs-gate-checks.md](docs-gate-checks.md) を参照する。

#### 配布依存境界の最終変更経路 gate

PR 変更ファイルが `--profile source` の配布 command/skill ソース面に含まれる場合、PR マージ前に checker `check_distribution_boundary.ts` による配布依存境界の最終 gate を実行する。adapter が bypass されても最終 gate で停止し、読込不能・未分類エントリ・adapter 起動失敗は gate-not-passed として clean として通過させない。違反時はマージを停止して報告し、検出事項は PR 本文の `## Findings / Capture候補` セクションに `### distribution-boundary` 小見出しで記録する (証拠の記録は既存の証拠チャネルで行い、証拠台帳、専用のメタデータ形式、追加の管理ファイルを新たに導入せず)。実行コマンドと trigger 条件の詳細は [docs-gate-checks.md](docs-gate-checks.md) を参照する。

#### link profile と worktree 実行時の junction 伝播状態確認

link profile は worktree 実行では構造的に検証不能である（`.agents/skills/agentdev-*` junction 未伝播で scan 対象 0 件）。worktree 実行結果は無効分類として記録し、main root 実行時点で再実行した結果を採用する。worktree 環境では各 checker 実行前に junction 伝播状態を確認する。実行条件の正は `<integrity/checker-execution-contracts>` Design「link profile 実効実行要件」節、詳細手順は [docs-gate-checks.md](docs-gate-checks.md) を参照する。

#### 最終検証の実行（検証義務に基づく試験範囲選択）

STEP-3 の最終検証は、当該 Case の検証義務から必要な試験・検査の範囲を決定して実行する。試験範囲を安全に限定する根拠が不足する場合、および利用者または正規契約がリポジトリ全体の試験を明示要求する場合は、リポジトリ全体の試験を正規の方法で実行する。検証義務がリポジトリ全体の試験を要求する対象では full integrity suite（bun test 全件）実行を省略せず、部分実行で代替しない。実行要件（`bun test ./src/`、timeout 300〜600 秒標準、N/M 件数突合、stdout・stderr 分離退避、実行 cwd と起動コマンド形式の証拠記録）を満たし、実行結果の解析は保存済み証跡の読み戻しで行い、merge 直前の origin/main 取り込み済み branch HEAD で実行する。checker 実行はモジュール import 経由を標準経路とし、stdout 取得は `spawnSync` 分離取得 + UTF-8 明示書き出しで退避する（`>` リダイレクトや PowerShell 変数格納で退避しない）。

検証義務ベースの試験範囲選択の詳細、選択根拠の記録、bun test 実行形態契約（3 cwd 分割実行）、件数突合の根拠、QG-4 checker 実測の実施時点、再実行の正当理由、case-close が使用する検査ツール一覧、安定実行経路と stdout 退避形式の詳細は [final-verification.md](final-verification.md) を参照する。

## Evidence

- targeted docs guard、extensions 整合性検査、check_distribution_boundary.ts、check_autogen_freshness.ts の各 JSON 結果（check_autogen_freshness は green または再生成後 green）、Design 状態評価（棚卸し制）の列挙結果・統合結果・全件評価結果（処理パターン a/b/c、0 件確認の有無）
- full integrity suite 実行時: 「Ran N tests across M files」の N/M 件数突合結果、実行 cwd と起動コマンド形式
- 試験範囲を選択した case: 選択した検証範囲の実行対象・結果・除外根拠の記録（変更対象と関連試験の対応づけを含む）と試験影響範囲判定の記録（既存機構の適用拡大と判定方法、フォールバック適用の有無）

## Completion Verification

- targeted docs guard の `failures` に strict severity を含まないこと。extensions 整合性検査の違反がないこと。配布依存境界 最終 gate が合格（または違反時はマージ停止）であること
- squash merge を伴う境界 close 時、AUTOGEN 鮮度 gate が green（または drift 検出時の再生成後 green）であること
- full integrity suite 実行時: N/M 件数突合にて直前実績と比較して件数の急減がないことを確認済みであること
- 検証義務がリポジトリ全体の試験を要求する対象では full integrity suite の起動・機械受理が成立していること。試験範囲を選択した case では選択範囲の実行義務が省略されておらず、実行対象・結果・除外根拠の記録が揃い、根拠のない除外・関連試験の欠落・0 件実行の成功扱いがないこと

## Resume-Idempotency

- 各検査は読取であり再実行可能。Design 昇格は frontmatter `status`（durable state）で判定し、`accepted` 済みの場合は再昇格しない。同一 Case 再実行では対応記録コメントに保存された既存の見送り記録を評価結果として認定し、重複する見送り記録を生成しない

## resume point

- docs/ 検証結果（targeted docs guard、extensions 整合性検査）
- Design 状態評価（棚卸し制）処理結果（列挙候補一覧、統合結果、全候補の評価結果（昇格 a / 提案 b / 見送り c）、0 件確認の有無）
- `spec_readme_update_required` 状態

## 関連 STEP

- 前: STEP-2（issue-resolution-and-qg4）
- 次: STEP-4（pr-merge-and-conflict）

## 関連 Capability Skill

- `agentdev-design-file-manager`: Design status 昇格、design-lifecycle-application
- integrity checker skill（self-hosting リポジトリ限定）: cli.ts --workflow による targeted docs guard、extensions 整合性検査
- `agentdev-project-extensions`: document-model Design extension 経由（Document Classification Policy）

## 関連ガードレール（command 側で宣言、本 reference は詳細実装）

- 不変条件（機能追加で docs/ 更新がない場合の警告表示と停止確認）
- ガードレール・不変条件（Design status 昇格は case-close の責務、Design 状態評価は棚卸し列挙を正とし PR 本文の `## Design確定候補` 申告を補助入力として統合し、`## Findings / Capture候補` とは区別）
