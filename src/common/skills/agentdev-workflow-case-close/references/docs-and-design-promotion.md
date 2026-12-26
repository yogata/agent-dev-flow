# STEP-3: docs 検証・Design 確定（docs-and-design-promotion）

> 本 reference は `agentdev-workflow-case-close` SKILL.md の制御平面 STEP-3 詳細である。

## 入力と出口

前提: STEP-2 で QG-4 合格。入力は PR 変更ファイル一覧、PR 本文（`## Design確定候補` は補助入力）、対象 REQ、正規 Design の ADF-COVERS 宣言（implementation 役割）と frontmatter `status`。出口は docs/ 検証合格と Design 状態評価（棚卸し制）の全件評価完了（昇格 / 提案 / 見送り。0 件なら 0 件確認）。

## docs/ 検証

機能追加固有の検証（REQ作成、インデックス記載、spec更新、Decision作成）と全 work_type 共通のドキュメント整合性・README 索引整合性を確認する。不足時は原因を分類して警告表示し、証拠不足は証拠再取得、docs 不備は docs 修正、引き上げ条件該当時のみユーザー判断へ。

**完了条件証拠の追跡可能性保持**: STEP-2 の完了条件単位最終評価の証拠と判定は、既存の証拠チャネル（Issue 本文、PR 本文検証差分セクション、QG 結果コメント、SSoT コメント等）から主要関係を追跡可能に保持する（証拠台帳、専用のメタデータ形式、追加の管理ファイルを新たに導入せず）。追跡できない証拠や追跡不能な「独立検証済み」記録だけを達成・受理の根拠にせず、検出時は記録位置を補完してから閉じる。

**文書分類ポリシー適合確認**: Document Classification Policy（extension 経由で解決）に基づき最終ドキュメント状態の適合を確認する。

### STEP-3-1: close 時 Design/ commands/ skills 更新漏れの局所確認と docs gate 群

PR マージ前に Design 本文と実装の最終矛盾、command 定義の更新漏れ、skill 責務境界の変更漏れを確認する。更新漏れ検出時は警告表示し対象範囲内の修正後に再確認する。対象範囲外の不備は正規所有工程へ差し戻しを報告する。

docs gate 群は変更面に応じて実行し、違反時はマージを停止して違反内容と原因分類を報告する（修正は正規所有工程へ任せる）。

| gate | 実行条件と要点 |
|---|---|
| extensions 整合性検査（`cli.ts`） | 配布物パターン（commands/skills のソース面と投影先）または `.agentdev/extensions/**` 変更時。違反 0 を確認 |
| targeted docs guard | `cli.ts --workflow case-close --files <PR 変更ファイル一覧> --json`（マージ後 main 環境のため `--files` を使用）。`failures` に strict severity を含む場合は停止して修正し再実行。`files_checked` 空時は検査見逃しリスクとして扱い、空の理由が正当であることを確認してから続行（終了コード単独で合格判定しない）。Design status 変更時は `spec_readme_update_required` を STEP-3-2 へ反映 |
| knowledge 列挙整合（`check_knowledge_docs.ts`） | knowledge 文書領域の変更時。`--root <検査対象 root> --json` で実行し、違反時は修正して再実行 |
| 配布依存境界の最終変更経路 gate | PR 変更ファイルが `--profile source` の配布 command/skill ソース面に含まれる場合。checker `check_distribution_boundary.ts --root <worktree root> --profile source --json` を PR HEAD の worktree で実行する。配布対象外と判定する場合は、配布依存境界 Design「配布テキスト成果物の対象モデル」節の領域表で、変更対象のファイルが属する原本の領域と導入形態別の配置先を確認する（変更対象が領域表の検査対象の領域に属するとき配布対象。対象外と記載された領域と領域表に現れない領域のファイルは配布対象外）。adapter bypass 時も最終 gate で停止し、読込不能・未分類エントリ・adapter 起動失敗は gate-not-passed として clean として通過させない。adapter-failure（検査対象 0 件を含む）は環境の条件であって Case の違反ではないとして記録し、clean 扱いにしない。root と配置を確認して再実行する。検出事項は PR 本文 `## Findings / Capture候補` に `### distribution-boundary` 小見出しで記録（case-run 記録済みは追記のみ） |
| link profile と junction 伝播確認 | worktree の root では link profile を検証できない（ジャンクションが作業ツリーへ伝播しないため）。worktree で実行した結果は無効実行として記録し、合格判定に使わない。Case の merge 後に main の root を `--root` に指定して実行した結果だけを証拠として採り、記録には root、実行時点の main の commit、実行時刻を含める。ジャンクション投影の再作成は行わない。checker 実行前に配置の実在構成を実測し、検査対象 0 件に解決された実行を clean 扱いにしない |

**パス引数の絶対パス構成前置規律**: checker・機械工程 script のパス引数の解決基点は起動時 cwd であり、入力パスは絶対パスで構成する標準とする。checker 実行記録には解決先（実測絶対パス）を明記する。

**checker の stdout 退避形式**: exit code が意味を持つ checker はモジュール import 経由（`node --experimental-strip-types`）を標準経路とし、`spawnSync` による status / stdout 分離取得 + `fs.writeFileSync` の UTF-8 明示書き出しで退避する（`>` リダイレクトや PowerShell 変数格納で退避しない）。非ゼロ exit 時も JSON レポートを証跡として保持する。

### 最終検証の実行（検証義務に基づく試験範囲選択）

当該 Case の検証義務から必要な試験・検査の範囲を決定して実行する。試験範囲を安全に限定する根拠が不足する場合、および利用者または正規契約がリポジトリ全体の試験を明示要求する場合は、それを正規の方法で実行する。その要求対象では full integrity suite（`bun test ./src/`）を省略せず、確定済み合意の検証方法を選択判断だけで縮小しない。実行は merge 直前の origin/main 取り込み済み branch HEAD で行い、timeout は明示指定し、解析は保存済み証跡の読み戻しで行う。N/M 件数突合（「Ran N tests across M files」を stderr 退避を根拠に突合し直前実績と比較）と stdout / stderr の分離退避を常時付与し、実行 cwd と起動コマンド形式を PR 本文の証拠へ明記する。試験範囲を選択した case では実行対象・結果・除外根拠の記録を揃え、根拠のない除外・関連試験の欠落・0 件実行の成功扱いを残さない。

### STEP-3-2: Design 状態評価フロー（棚卸し制）

対象 REQ を ADF-COVERS 宣言（implementation 役割）でカバーする draft Design を棚卸し列挙し（PR 本文 `## Design確定候補` 申告は補助入力として統合。申告不在を理由に棚卸しを省略しない）、整合する draft のみ `accepted` へ昇格する（昇格操作は `agentdev-design-file-manager`）。昇格 / 提案 / 見送りの全件評価を完了し、統合後 0 件なら 0 件確認を記録、未評価候補残存時は当該 Case を完了扱いにしない。Design status 昇格は case-close の責務であり、`## Design確定候補` と `## Findings / Capture候補` は区別する。再実行時は frontmatter `status` で判定し、`accepted` 済みの再昇格と重複する見送り記録の生成を行わない。

## 関連 Capability Skill

- `agentdev-design-file-manager`: Design status 昇格
- integrity checker skill（self-hosting リポジトリ限定）: targeted docs guard、extensions 整合性検査
- `agentdev-project-extensions`: Document Classification Policy
