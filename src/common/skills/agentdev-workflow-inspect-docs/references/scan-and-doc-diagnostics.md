# STEP-1 / STEP-2: スキャン対象収集・候補整理・REQ 体系・文書種別別意味診断（scan-and-doc-diagnostics）

> 本 reference は `agentdev-workflow-inspect-docs` SKILL.md の診断工程節の制御平面（STEP 一覧）STEP-1、STEP-2 詳細である。
> 診断工程のため resume point を持たない（STEP ラベルは順序ラベルであり、中断時は先頭から再実行する）。

## 目次

- [開始条件](#開始条件)
- [結果](#結果)
- [手順](#手順)
- [エラー処理](#エラー処理)
- [関連 STEP](#関連-step)
- [関連 Capability Skill](#関連-capability-skill)
- [関連ガードレール](#関連ガードレール)

## 開始条件

- STEP-1: inspect-docs command の実行開始
- STEP-2: スキャン対象一覧の確定

## 結果

- REQ/Decision/Design/guides/README の意味診断結果（検出事項候補、根拠、source-of-truth 判定、推奨 route）
- STEP-2 の意味診断は範囲が重複しない診断担当への並列委譲で実行し、親が fan-in した統合結果を本 STEP の結果とする

## 手順

### STEP-1-1: スキャン対象の収集

docs 配下の requirements / decisions / designs / guides 文書群、README.md、`.opencode/` を収集する。

### STEP-2-0: 候補整理の前置

並列委譲に先立ち、既存の機械的手段で診断候補を収集し、診断担当ごとに対象範囲と根拠箇所へ整理する。
機械的検査の既存 owner を再利用し、本スキル内で機械的検査を再実装しない。

| 収集手段 | 取り扱い |
|---|---|
| docs-check（機械的検査の既存 owner） | 利用可能な環境では実行結果を機械的候補として取り込む。利用できない環境では残りの手段で候補収集を継続する |
| README 索引 | README 索引の記載を実ファイル一覧と突き合わせ、導線範囲の超過候補と索引対象の実在候補を収集する |
| `rg` | 未解決参照、superseded 成果物への現行参照、廃止済み識別子、参照先が取得できない記述、正規所有者のいない成果物、構造的重複候補の文字列シグナルを探索する |
| 正規成果物の直接読取 | REQ/Decision/Design/guides/README の frontmatter、見出し、ADF-COVERS 宣言（repository top-level `traceability/` 配下 sidecar 含む）を直接読み、文書種別、状態、関連宣言の候補を収集する |

- 収集結果は診断担当ごとに次の要素へ整理する: 対象範囲（ファイル一覧）、根拠箇所（file:line 形式）、機械的シグナルの種別
- agentdev-traceability の coverage、impact、check を候補探索に使用しない
- 候補は未検証 evidence であり、決定的判定を行わず意味診断の入力として診断担当へ引き渡す


### STEP-2-1: 診断担当への分割と委譲

委譲方式の選択、測定内容の対称性確認（並列化比較測定）、同期委譲の実効判定（observed-time 原則）、fan-in 手順、失敗診断担当の識別と再実行は references/diagnostic-delegation.md を参照する。

### STEP-2-2: REQ 参照ID整合性確認（REQ 体系担当）

REQ 構造診断（公開知識節、references/req-structure-review.md）参照。

### STEP-2-3: 第一参照導線確認（REQ 体系担当）

REQ 構造診断（公開知識節、references/req-structure-review.md）参照。

### STEP-2-4: 現行/廃止/世代境界確認（REQ 体系担当）

REQ 構造診断（公開知識節、references/req-structure-review.md）参照。

### STEP-2-5: Design 意味診断（Design 担当）

Design が REQ/Decision/guides の代替、将来計画の混入、実行時依存先としての不適切扱いを確認する。

### STEP-2-6: Decision 意味診断（Decision/guides/README 担当）

承認済み Decision のみを現行判断の根拠として扱っているか確認する。

### STEP-2-7: guides 意味診断（Decision/guides/README 担当）

guides が navigation layer の範囲を超えていないか確認する。
履歴混入を検出した場合 route を追加する。

### STEP-2-8: README 索引診断（Decision/guides/README 担当）

README 索引が導線の範囲を超えていないか確認する。
内容過多を検出した場合分割を誘導する。

### STEP-2-9: REQ structure review（6観点）（REQ 体系担当）

SPLIT/MERGE/MOVE/DUPLICATE/RETIRE/DRIFT。
REQ 構造診断（公開知識節、references/req-structure-review.md）参照。

### STEP-2-10: 文書分類一貫性検査（REQ 体系担当）

document-model Design（extension 経由）の classification policy への適合確認。
REQ 要件行に schema field、enum 値一覧、route/category/status 判定表、file pattern、テンプレート種別、report format、内部アルゴリズム、作業履歴、実装パラメータ等の Design分離基準違反が残留していないかを REQ 構造診断（公開知識節、references/req-structure-review.md）に従って自動検出する。

- STEP-2-2〜2-10 の工程番号は診断担当内部での実行順序の整理ラベルであり、担当間の実行順序を規定しない（診断担当は並列に実行される）
- 診断担当は対象を変更せず、候補、file:line 形式の根拠、正規情報源、不確実性を親へ返す

## エラー処理

| エラー | 対処 |
|--------|------|
| スキャン対象ディレクトリが存在しない | 該当カテゴリを空として扱い、警告を出力 |
| ファイル読込失敗 | 該当ファイルをスキップし、警告を出力 |
| 診断担当の委譲失敗、未完了 | 失敗または未完了の担当のみを同一対象範囲・同一根拠一覧で再委譲する（「失敗診断担当の識別と再実行」参照。全系統の全面再診断、全体逐次化はしない） |
| docs-check が利用できない環境 | docs-check を候補収集から外し、README 索引、`rg`、正規成果物の直接読取で候補収集を継続 |

## 関連 STEP

- 前: なし（workflow 先頭）
- 次: STEP-3（distribution-check-and-output）

## 関連する判定基準（公開知識節）と Capability Skill

- REQ 構造診断（`agentdev-workflow-inspect-docs` の公開知識節、references/req-structure-review.md）: STEP-2-2〜2-4、2-9、2-10 の判定ロジック
- docs 横断診断（`agentdev-workflow-inspect-docs` の公開知識節、references/diagnostic-categories.md、references/diagnostic-routing.md）: 診断カテゴリ、証拠構造、文書種別別ルーティング
- `agentdev-project-extensions`: document-model Design の extension 経由解決

## 関連ガードレール（command 側で宣言、本 reference は詳細実装）

- ガードレール（ファイルを変更、作成、削除しない。ただし `.agentdev/backlog/inspect/inbox/inspect-docs-finding-*.md` の生成は例外として許可）
- 不変条件（source-of-truth priority（現行 REQ > 承認済み Decision > Design > guides）に従って矛盾を判定）
