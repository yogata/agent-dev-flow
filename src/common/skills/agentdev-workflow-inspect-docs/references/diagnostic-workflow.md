# 診断工程の詳細手順（STEP-1〜STEP-4）

> 本 reference は `agentdev-workflow-inspect-docs` の SKILL.md の診断工程節の制御平面（STEP 一覧）の詳細である。
> 診断工程のため resume point を持たない（STEP ラベルは順序ラベルであり、中断時は先頭から再実行する）。

## 目次

- [開始条件と結果](#開始条件と結果)
- [STEP-1-1: スキャン対象の収集](#step-1-1-スキャン対象の収集)
- [STEP-2-0: 候補整理の前置](#step-2-0-候補整理の前置)
- [STEP-2-1: 診断担当への分割と委譲](#step-2-1-診断担当への分割と委譲)
- [STEP-2-2〜STEP-2-10: 意味診断の実行](#step-2-2step-2-10-意味診断の実行)
- [STEP-3: 配布物整合性検査・route 判定](#step-3-配布物整合性検査route-判定)
- [STEP-4: 検出事項出力・永続化・完了報告](#step-4-検出事項出力永続化完了報告)
- [エラー処理](#エラー処理)
- [関連ガードレール](#関連ガードレール)

## 開始条件と結果

- STEP-1: 診断工程の実行開始（backlog-auto stage 1 からの駆動）
- STEP-2: スキャン対象一覧の確定
- STEP-3: STEP-2 の文書種別別意味診断の完了（診断担当からの結果回収と親の fan-in を含む）
- STEP-4: STEP-1〜3 の診断結果の確定

結果:

- 要件・Decision・Design・ガイド・README の意味診断結果（検出事項候補、根拠、source-of-truth 判定、推奨 route）
- 配布物整合性診断結果、docs-check route 候補、未処理 artifact 確認結果
- 検出事項ファイル（`.agentdev/backlog/inspect/inbox/inspect-docs-finding-{timestamp}.md`）
- `.agentdev/backlog/inspect/` 配下の commit/push、完了報告

## STEP-1-1: スキャン対象の収集

適用プロジェクトの文書ルートの現行文書群（要件・Decision・Design・ガイド・README）と `.opencode/` を収集する。

文書ルートは、`agentdev-req-file-manager` が公開契約で宣言する要件領域（REQ ファイルの保存先ディレクトリ）の親ディレクトリとする。ルートの判定に実ファイル探索を使わず、宣言された既定位置を使う。

スキャン対象ディレクトリが存在しない場合は該当カテゴリを空として扱い、警告を出力する。

## STEP-2-0: 候補整理の前置

並列委譲に先立ち、既存の機械的手段で診断候補を収集し、診断担当ごとに対象範囲と根拠箇所へ整理する。
機械的検査の既存 owner を再利用し、本スキル内で機械的検査を再実装しない。

| 収集手段 | 取り扱い |
|---|---|
| docs-check（機械的検査の既存 owner） | 利用可能な環境では実行結果を機械的候補として取り込む。利用できない環境では残りの手段で候補収集を継続する |
| README 索引 | README 索引の記載を実ファイル一覧と突き合わせ、導線範囲の超過候補と索引対象の実在候補を収集する |
| 文字列検索ツール | 未解決参照、superseded 成果物への現行参照、廃止済み識別子、参照先が取得できない記述、正規所有者のいない成果物、構造的重複候補の文字列シグナルを探索する |
| 正規成果物の直接読取 | 要件・Decision・Design・ガイド・README の frontmatter、見出し、対応宣言（トレーサビリティ sidecar を含む）を直接読み、文書種別、状態、関連宣言の候補を収集する |

- 収集結果は診断担当ごとに次の要素へ整理する: 対象範囲（ファイル一覧）、根拠箇所（file:line 形式）、機械的シグナルの種別
- 決定的検査（参照実在、委譲先 skill 実在、YAML 構文、必須 field）は docs-check と整合性ルール群が所有する。本工程は探索で得た候補を未検証 evidence として意味診断の入力に利用し、構造診断と意味診断を区別する
- SPLIT、MERGE、MOVE、DUPLICATE、RETIRE、DRIFT 等の意味判断を候補の構造情報だけから確定しない
- 候補は未検証 evidence であり、決定的判定を行わず意味診断の入力として診断担当へ引き渡す

## STEP-2-1: 診断担当への分割と委譲

STEP-2 の意味診断（STEP-2-2〜2-10）を、範囲が重複しない診断担当へ分割して並列委譲する。
委譲は書込み禁止型のサブエージェント委譲とし、診断担当は検査対象ファイルを変更しない。

### 担当分割表

| 診断担当 | 対象工程 | 対象範囲 |
|---|---|---|
| REQ 体系担当 | STEP-2-2、2-3、2-4、2-9、2-10 | 要件領域（`agentdev-req-file-manager` が宣言する REQ ファイルの保存先ディレクトリ。REQ 参照 ID 整合性、第一参照導線、現行/廃止/世代境界、6観点 structure review、文書分類一貫性） |
| Design 担当 | STEP-2-5 | Design 領域の文書群（`agentdev-design-file-manager` が配置を宣言する Design の保存先。Design 意味診断） |
| Decision/guides/README 担当 | STEP-2-6、2-7、2-8 | Decision 領域の文書群（`agentdev-decision-file-manager` が配置を宣言する Decision の保存先）、ガイド文書群、文書ルートの README（Decision 意味診断、guides 意味診断、README 索引診断） |

- 担当間で同一の対象工程、同一の診断観点を重複して割り当てない
- 担当の対象範囲が大きく完了できない見込みの場合は、完了できる単位（判定対象のファイル群、観点の部分集合）へ切り分ける。切り分けは担当の内部分割であり、担当間の範囲重複を生まない。6観点の網羅確認は親の fan-in 手順で行うため、担当の切り分けは網羅性を損なわない
- 委譲 prompt には次を含める: 対象範囲、STEP-2-0 で収集した候補と根拠箇所（file:line 形式）、判定基準（正規情報源と source-of-truth priority）、戻り値契約
- 戻り値契約: 検出事項候補、根拠（file:line 形式）、根拠とした正規情報源、不確実性（判断に迷った箇所とその理由）
- 診断担当の戻り値は中間成果であり、親の最終判断で採用、修正、却下する

### 委譲方式の選択

| 条件 | 方式 |
|---|---|
| 同期委譲で完了できる単位 | 同期方式。親が子の完了を待ち、結果を受け取って次へ進む |
| 同期委譲では完了が見込めない単位 | 非同期委譲。背景起動し、子の完了まで親の実行コンテキストを維持する |

- 非同期委譲では、親は子の完了待ちを明示的に行い、子の完了前に後続工程へ進まない（子の完了前に親の実行コンテキストが終了すると、実行基盤が背景子を中断させ得るため）
- 背景子の中断（Abort）を検出した場合は、中断された担当のみを再委譲する。中断を検知できない経路では、完了通知が得られなかった担当を未完了として扱い、同一手順で再委譲する
- 起動手段、待機、並列実行制御の具体は harness 責務であり、harness の選定設定に従う

### 測定内容の対称性確認（並列化比較測定）

並列化の変更前後で比較測定を実施する場合、測定設計時に両系統（変更前・変更後）の測定内容が対称であることを確認する。
測定対象は、同一 Git revision の診断対象 corpus と既知 finding を比較基準とし、壁時計時間、意味診断工程の時間、各診断担当の開始・完了・待機、委譲の失敗と再実行、モデル呼出とツール呼出である。

| 対称性の要素 | 確認内容 |
|---|---|
| 候補検証の有無 | 両系統で収集した候補の検証（採否判定・正当理由の付与）を同等の手順で行っていること。片系統のみ検証を省略しない |
| 候補入力の同一性 | 両系統に与える診断対象 corpus（対象ファイル一覧・revision）を同一に揃えていること。片系統のみ異なる入力を与えない |
| 読み取り内容の同一性 | 両系統が読み取る正規成果物・参照情報の範囲を同一に揃えていること。片系統のみ追加の読み取りをしない |

- 対称でない測定（片系統のみ候補検証を省略した subset 測定等）は、短縮効果の成功証拠として扱わない（subset 測定自体は禁止しない。その場合も検出漏れ・過剰検出の確認は対称条件で別途行う）
- 測定記録には、上記3要素の対称性確認の結果と手動検証した対照例の確認を残す。finding 差分には全件に正当理由を付す

### 同期委譲の実効判定（observed-time 原則）

「同期委譲で完了できる単位」かどうかの実効判定は、固定の数値閾値を設けず、環境 timeout の実観測（当該環境・当該単位での実際の所要時間と timeout 発生の有無）に基づいて行う（observed-time 原則）。

- 判定の根拠は、実環境での観測値（前回の同等単位の所要時間、当該単位の試行結果等）とする。本 reference に固定の秒数・件数の閾値を定義せず、閾値を暗黙に固定運用しない
- 同期委譲で timeout または失敗が観測された単位は、非同期委譲への切替経路（上表の非同期方式と子の完了待ち手順）が機能することを確認した上で、該当単位を非同期委譲へ切替する
- observed-time の観測結果は検証記録の環境ラベル（実行環境、所要時間、timeout 発生の有無）へ記録し、判定の再現可能性を保つ

### fan-in 手順

全診断担当の結果回収後、親が次の順で統合する。

1. 回収確認: 委譲した担当すべてについて、担当識別子ごとに完了、失敗、未完了を記録する
2. 6観点の網羅確認: SPLIT/MERGE/MOVE/DUPLICATE/RETIRE/DRIFT の各観点が担当の結果のいずれかで扱われていることを確認し、欠けている観点があれば該当担当の再委譲で補う
3. 横断矛盾判定: 担当間の結果が矛盾しないかを source-of-truth priority（現行 REQ ＞ 承認済み Decision ＞ Design ＞ guides）で判定する
4. 重複排除: 複数担当から同一対象、同一根拠の候補が返った場合は 1 件へ統合する
5. 既知 defer/false positive 照合: すでに保留、除外と判断済みの候補を照合し、差分へ反映する
6. 統合結果を STEP-2 の結果とし、STEP-3 以降へ引き渡す

### 失敗診断担当の識別と再実行

- 委譲ごとに担当識別子（担当名と対象範囲）を付与し、完了、失敗、未完了を判別する
- 失敗または未完了の担当だけを、同一担当識別子、同一対象範囲、同一根拠一覧で再委譲する。再実行は担当単位であり、親による全系統の全面再診断を行わない
- 失敗回避のために並列実行を全体逐次化しない。同期方式への切替は、当該単位が同期委譲で完了できると判断した場合の選択としてのみ行う
- 再実行でも失敗が繰り返される場合は、当該担当の対象範囲を完了できる単位へ切り分けて再委譲する

## STEP-2-2〜STEP-2-10: 意味診断の実行

STEP ラベルは診断担当内部での実行順序の整理ラベルであり、担当間の実行順序を規定しない（診断担当は並列に実行される）。

| 対象工程 | 診断内容 | 判定基準 |
|---|---|---|
| STEP-2-2 | REQ 参照ID整合性確認（REQ 体系担当） | REQ 構造診断の判断基準（[req-structure-criteria.md](req-structure-criteria.md)） |
| STEP-2-3 | 第一参照導線確認（REQ 体系担当） | 同上 |
| STEP-2-4 | 現行/廃止/世代境界確認（REQ 体系担当） | 同上 |
| STEP-2-5 | Design 意味診断（Design 担当）: Design が REQ/Decision/guides の代替、将来計画の混入、実行時依存先としての不適切扱いをしていないか | docs 横断診断の判断基準「横断契約矛盾」（[cross-diagnostic-criteria.md](cross-diagnostic-criteria.md)） |
| STEP-2-6 | Decision 意味診断（Decision/guides/README 担当）: 承認済み Decision のみを現行判断の根拠として扱っているか | 同上 |
| STEP-2-7 | guides 意味診断（Decision/guides/README 担当）: guides が navigation layer の範囲を超えていないか。履歴混入を検出した場合 route を追加する | 同上 |
| STEP-2-8 | README 索引診断（Decision/guides/README 担当）: 索引が導線の範囲を超えていないか。内容過多を検出した場合分割を誘導する | 同上 |
| STEP-2-9 | REQ structure review（6観点）（REQ 体系担当）: SPLIT/MERGE/MOVE/DUPLICATE/RETIRE/DRIFT | REQ 構造診断の判断基準（[req-structure-criteria.md](req-structure-criteria.md)） |
| STEP-2-10 | 文書分類一貫性検査（REQ 体系担当）: 文書分類ポリシーへの適合確認。REQ 要件行に schema field、enum 値一覧、route/category/status 判定表、file pattern、テンプレート種別、report format、内部アルゴリズム、作業履歴、実装パラメータ等の設計詳細（HOW）が残留していないかを REQ 構造診断の判断基準に従って検出する | REQ 構造診断の判断基準「設計詳細の残留検出」（[req-structure-criteria.md](req-structure-criteria.md)） |

- 診断担当は対象を変更せず、候補、file:line 形式の根拠、正規情報源、不確実性を親へ返す
- 配布物整合性検査（STEP-3）は並列化の対象外であり、STEP-2 の fan-in 完了後に親が従来どおり逐次で実行する

## STEP-3: 配布物整合性検査・route 判定

### STEP-3-1: 配布物整合性検査

配布物（`.opencode/commands/agentdev/`、`.agents/skills/agentdev-*/`）について、docs 横断診断の判断基準「配布物統合性」の検査パターン（[cross-diagnostic-criteria.md](cross-diagnostic-criteria.md)、判定ロジックは [req-structure-criteria.md](req-structure-criteria.md)）に従い、構文健全性、文意保持、責務整合を診断する。

存在しない command 参照の検出は、README listing と command 本文の相互参照について存在しない command を指す参照を検出事項とし、実在する command 参照は検出対象外とする。
エンコーディング不整合の検出は、配布物 Markdown の UTF-8 BOM 付きファイルと単一ファイル内の CRLF/LF 混在を検出事項とし、BOM なし UTF-8 かつ単一改行コードで構成されたファイルは検出対象外とする。

### STEP-3-2: docs-check route 判定

意味的疑いのうち機械的検査に落とせるものを docs-check ルール／検査データ候補として提示する。docs-check ルール／検査データ追加候補は独立 route とせず、採用済み成果物の要件化方向または受け入れ条件に含める。

### STEP-3-3: 未処理 artifact 確認

REQ 構造診断の判断基準「未処理成果物の確認」（[req-structure-criteria.md](req-structure-criteria.md)）に従い、未処理の intake/learning/RU の存在と影響のみを確認して報告する。

## STEP-4: 検出事項出力・永続化・完了報告

### STEP-4-1: 検出事項出力

検出事項を `.agentdev/backlog/inspect/inbox/inspect-docs-finding-{timestamp}.md` へ出力する。
検出事項ファイルの生成と `.agentdev/backlog/inspect/` 配下の git 永続化は親の単一 writer が実施する（STEP-2 の診断担当は書き込まない。診断担当の戻り値は中間成果として親が統合した結果のみを出力する）。
source-of-truth priority: 現行 REQ ＞ 承認済み Decision ＞ Design ＞ guides。
NG 分類（false positive / pre-existing / 今回修正対象）は docs 横断診断の判断基準「NG 分類」に従い、各検出事項に分類、理由、後続対象を付ける。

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
| スキャン対象ディレクトリが存在しない | 該当カテゴリを空として扱い、警告を出力 |
| ファイル読込失敗 | 該当ファイルをスキップし、警告を出力 |
| 診断担当の委譲失敗、未完了 | 失敗または未完了の担当のみを同一対象範囲・同一根拠一覧で再委譲する（「失敗診断担当の識別と再実行」。全系統の全面再診断、全体逐次化はしない） |
| docs-check が利用できない環境 | docs-check を候補収集から外し、README 索引、文字列検索、正規成果物の直接読取で候補収集を継続 |
| `git pull --ff-only` 失敗 | git-error-messages 共通 template の該当形式で表示して停止 |
| push 失敗 | ドメイン状態永続化プロシージャの構造化エラー形式で停止（完了扱いにしない） |

## 関連ガードレール（SKILL.md で宣言、本 reference は詳細実装）

- ガードレール（ファイルを変更、作成、削除しない。ただし `.agentdev/backlog/inspect/inbox/inspect-docs-finding-*.md` の生成は例外として許可）
- ガードレール（GitHub Issue/PR を作成、更新しない）
- ガードレール（worktree/ブランチを作成しない）
- ガードレール（intake/learning/RU の処理を行わない）
- 不変条件（source-of-truth priority（現行 REQ ＞ 承認済み Decision ＞ Design ＞ guides）に従って矛盾を判定）

## 関連する判定基準（公開知識節）と Capability Skill

- docs 横断診断（SKILL.md 公開知識節、[cross-diagnostic-criteria.md](cross-diagnostic-criteria.md)）: 診断カテゴリ、証拠構造、finding 出力契約、文書種別別ルーティング
- REQ 構造診断（SKILL.md 公開知識節、[req-structure-criteria.md](req-structure-criteria.md)）: STEP-2-2〜2-4、2-9、2-10、配布物整合性検査、未処理 artifact 確認の判定ロジック
- `agentdev-git-worktree`: ドメイン状態永続化プロシージャ
- `agentdev-workflow-lifecycle`: commit message 規約
- `agentdev-project-extensions`: project extension 読込（5セクション、fail-open）
