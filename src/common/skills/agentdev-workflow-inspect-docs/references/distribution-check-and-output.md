# STEP-3 / STEP-4: 配布物整合性検査・検出事項出力・永続化（distribution-check-and-output）

> 本 reference は `agentdev-workflow-inspect-docs` SKILL.md の診断工程節の制御平面（STEP 一覧）STEP-3、STEP-4 詳細である。
> 診断工程のため resume point を持たない（STEP ラベルは順序ラベルであり、中断時は先頭から再実行する）。

## 開始条件

- STEP-3: STEP-2 の文書種別別意味診断の完了（診断担当からの結果回収と親の fan-in を含む）
- STEP-4: STEP-1〜3 の診断結果の確定

## 結果

- 配布物整合性診断結果、docs-check route 候補、未処理 artifact 確認結果
- 検出事項ファイル（`.agentdev/backlog/inspect/inbox/inspect-docs-finding-{timestamp}.md`）
- `.agentdev/backlog/inspect/` 配下の commit/push、完了報告

## 手順

### STEP-3-1: 配布物整合性検査

配布物（`.opencode/commands/agentdev/`、`.agents/skills/agentdev-*/`）について、docs-spec-rebuild-integrity Design（extension 経由）が定義する検査パターンに従い、構文健全性（frontmatter 重複、見出し重複、Markdown 構文破損、存在しない command 参照、エンコーディング不整合）、文意保持（壊れた括弧、壊れた参照表現、主語/目的語欠落文）、責務整合（command 本体と Design 間の責務説明照合、case-open/run/close/auto の責務境界一致）を診断する。
REQ 構造診断（公開知識節、references/req-structure-review.md）参照。

配布物整合性検査は STEP-2 意味診断の並列委譲の対象外であり、親が従来どおり逐次で実行する（並列化による本工程の結果品質への影響を生まない）。

存在しない command 参照の検出は、README listing と command 本文の相互参照について存在しない command を指す参照を検出事項とし、実在する command 参照は検出対象外とする（docs-spec-rebuild-integrity Design 構文健全性検査準拠）。

エンコーディング不整合の検出は、配布物 Markdown の UTF-8 BOM 付きファイルと単一ファイル内の CRLF/LF 混在を検出事項とし、BOM なし UTF-8 かつ単一改行コードで構成されたファイルは検出対象外とする（同上）。

### STEP-3-2: docs-check route 判定

意味的疑いのうち機械的検査に落とせるものを docs-check ルール／検査データ候補として提示する。

### STEP-3-3: 未処理 artifact 確認

REQ 構造診断（公開知識節、references/req-structure-review.md）参照。

### STEP-4-1: 検出事項出力

検出事項を `.agentdev/backlog/inspect/inbox/inspect-docs-finding-{timestamp}.md` へ出力する。
検出事項ファイルの生成と `.agentdev/backlog/inspect/` 配下の git 永続化は親の単一 writer が実施する（STEP-2 の診断担当は書き込まない。診断担当の戻り値は中間成果として親が統合した結果のみを出力する）。
source-of-truth priority: 現行 REQ > 承認済み Decision > Design > guides。
NG 分類（false positive/ pre-existing/ 今回修正対象）は docs-spec-rebuild-integrity Design（extension 経由）の NG 分類表に従い、各検出事項に分類、理由、後続対象を付ける。

### STEP-4-2: 実行前同期（git pull --ff-only）

- `git pull --ff-only` を実行する
- **失敗時**: 共通 template（`.opencode/commands/agentdev/templates/common/git-error-messages.md`）の該当形式で表示して停止する（自動解消しない）

### STEP-4-3: .agentdev/backlog/inspect/ 変更の commit と push

`agentdev-git-worktree` の「ドメイン状態永続化プロシージャ」（並列実行安全ステージングプロシージャ含む）に従い、`.agentdev/backlog/inspect/` 配下の変更を commit/ push する。
commit message は `chore(agentdev): capture inspect-docs finding`（Conventional Commits 形式）。
変更なし時は commit/push せず完了報告で「変更なし」と報告する。
push 失敗時は同プロシージャの構造化エラー形式で停止する（完了扱いにしない）。

### STEP-4-4: 完了報告

完了報告 template（`.opencode/commands/agentdev/templates/inspect-docs/standard.md`）に従って出力する。
完了報告には、待ち行列（inspect inbox の未処理検出事項）の滞留期間を付帯情報として含める: 最古エントリの検出事項ファイル名の timestamp（タイムゾーン付き ISO 8601）をパースし、完了報告生成時点までの実時間から切り捨ての整数日差を報告する。inbox が空の場合は「滞留なし」を報告する。滞留期間は診断出力の列挙には追加しない報告付帯情報であり、基準時計と丸めは最小限の算出契約として扱う（承認済みの仕様として扱わない）。

## エラー処理

| エラー | 対処 |
|--------|------|
| ファイル読込失敗 | 該当ファイルをスキップし、警告を出力 |
| `git pull --ff-only` 失敗 | git-error-messages 共通 template の該当形式で表示して停止 |
| push 失敗 | ドメイン状態永続化プロシージャの構造化エラー形式で停止（完了扱いにしない） |

## 関連 STEP

- 前: STEP-2（scan-and-doc-diagnostics）
- 次: なし（workflow 終了）

## 関連する判定基準（公開知識節）と Capability Skill

- REQ 構造診断（`agentdev-workflow-inspect-docs` の公開知識節、references/req-structure-review.md）: 配布物整合性検査、未処理 artifact 確認の判定ロジック
- docs 横断診断（`agentdev-workflow-inspect-docs` の公開知識節、references/finding-output-contract.md）: finding 出力契約、NG 分類
- `agentdev-git-worktree`: ドメイン状態永続化プロシージャ
- `agentdev-workflow-lifecycle`: commit message 規約
- `agentdev-project-extensions`: docs-spec-rebuild-integrity Design の extension 経由解決

## 関連ガードレール（command 側で宣言、本 reference は詳細実装）

- ガードレール（`.agentdev/backlog/inspect/inbox/inspect-docs-finding-*.md` の生成のみ例外許可、他のファイル変更禁止）
- ガードレール（GitHub Issue/PR を作成、更新しない）
- ガードレール（worktree/ブランチを作成しない）
- ガードレール（intake/learning/RU の処理を行わない）
