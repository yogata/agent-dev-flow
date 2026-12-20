# docs 横断診断の判断基準（カテゴリ・ルーティング・finding 出力契約）

`agentdev-workflow-inspect-docs` の SKILL.md 公開知識節「docs 横断診断の判断基準」の詳細基準である。
カテゴリ定義、各カテゴリの横断スキャン観点、専門診断へのルーティング、共通 finding 出力契約を所有する。
専門診断の判定ロジックを本ファイルで再定義しない（どのカテゴリを横断的にスキャンするか、どの専門診断へルーティングするかを定義する）。

## 目次

- [カテゴリ一覧](#カテゴリ一覧)
- [横断契約矛盾](#横断契約矛盾)
- [文意品質候補](#文意品質候補)
- [安定契約例外の総合判定](#安定契約例外の総合判定)
- [REQ 関連カテゴリの詳細](#req-関連カテゴリの詳細)
- [Design 状態乖離 DRIFT](#design-状態乖離-drift)
- [Decision 状態乖離 DRIFT](#decision-状態乖離-drift)
- [配布物統合性](#配布物統合性)
- [finding 出力契約](#finding-出力契約)
- [文書種別別診断へのルーティング](#文書種別別診断へのルーティング)

## カテゴリ一覧

| カテゴリ | 横断スキャン観点 | ルーティング先 |
|----------|------------------|----------------|
| 廃止 REQ・Design 由来記述残置 | 廃止済み REQ・Design ID をソースとした記述が活性文書に残置していないか | REQ 構造診断（公開知識節。REQ 体系境界、配布物 ID 汚染） |
| REQ・Design 境界違反 | 設計詳細（HOW）が現行 REQ 要件行に残留しているか | REQ 構造診断（公開知識節。MOVE 観点） |
| REQ 粒度過小 | 1 REQ に複数関心、成果物種別、command family、lifecycle 段階が混在しているか | REQ 構造診断（公開知識節。SPLIT 観点） |
| 横断契約矛盾 | REQ・Decision・Design・guides 間で source-of-truth priority に基づく矛盾があるか | REQ 構造診断（公開知識節。DRIFT 等）。表現揺れに起因する意味矛盾は docs 横断診断の直接判定対象 |
| 文意品質候補 | LLM っぽい表現、空虚語、英語混じり表現、実行主体分類の誤認が残存しているか | 文章表層は各リポジトリの textlint 運用。実行主体分類の誤認は文書ルートの記述が docs 横断診断の意味診断、配布物は skill 構造診断（診断単位） |
| Design 状態乖離 DRIFT | draft 状態の Design のうち、その対応宣言がカバーする REQ の実装・検証 Case が完了済みであるにもかかわらず状態評価されないままのものがないか | docs 横断診断直接判定（本ファイル「Design 状態乖離 DRIFT」節） |
| Decision 状態乖離 DRIFT | 受理評価前の Decision のうち、関連 REQ の実装 Case が進行しているにもかかわらず受理評価されないままのものがないか | docs 横断診断直接判定（本ファイル「Decision 状態乖離 DRIFT」節） |
| 配布物統合性 | 配布物の構文健全性、文意保持、責務整合 | REQ 構造診断（公開知識節）+ 本ファイル「配布物統合性」節 |

各カテゴリの検出シグナル、シグナルの意味評価、判定ルールの詳細はルーティング先の専門診断が所有する。

## 横断契約矛盾

REQ・Decision・Design・guides 間で、source-of-truth priority に基づく矛盾の有無を検出する。
source-of-truth priority の優先順位は本ファイル「source-of-truth priority」節に従う。

### 横断スキャン観点

| シグナル | 内容 |
|----------|------|
| 下位文書の上位文書への矛盾 | guides の記述が現行 REQ/承認済み Decision と矛盾する |
| Design と REQ の責務説明矛盾 | Design の責務記述が現行 REQ の要件と矛盾する |
| 旧名称、旧概念の残存 | 改名、廃止済みの概念が活性文書に残存している（DRIFT 的観点の横断適用） |

### 判定ルール

- 矛盾判定は source-of-truth priority に従う。上位文書を正とし、下位文書の矛盾を検出事項とする
- 旧名称、旧概念の残存は DRIFT 観点として REQ 構造診断（公開知識節）へルーティングする
- 文意品質に起因する矛盾（表現揺れ、曖昧語）は docs 横断診断の意味診断で直接判定する（文章表層の検出は各リポジトリの textlint 運用が担う）
- 履歴説明目的の言及は対象外とする（文脈で判定）

## 文意品質候補

LLM っぽい表現、空虚な形容/動詞、英語混じり表現、実行主体分類の誤認（command を skill と呼ぶ等）が活性文書に残存していないかを横断的にスキャンする。

- 対象は適用プロジェクトの文書ルートの現行文書群、配布物（commands/、skills/）の自然言語記述
- 横断的に出現パターンを走査し、文意品質問題の候補を抽出する

ルーティング:

文章表層品質（LLM 表現、空虚語、英語混じり表現）の検出と判定規則は各リポジトリの textlint 運用（標準規則とプロジェクト用語辞書）が所有し、docs 横断診断は判定辞書を保持しない。
実行主体分類の誤認は、適用プロジェクト文書の記述を docs 横断診断の意味診断で、配布物（Command/Skill 記述）を skill 構造診断（`agentdev-workflow-inspect-docs` の診断単位）の診断観点で扱う。判定基準は [skill-structure-criteria.md](skill-structure-criteria.md) の「実行主体分類誤認の判定基準」。
docs 横断診断は横断スキャンで候補を抽出し、振り分ける。

## 安定契約例外の総合判定

複数カテゴリにまたがる安定契約例外候補は、個別カテゴリで確信度を調整した上で横断的に再評価する。
例外確定の場合は検出事項から外し、例外でない場合は該当カテゴリの severity で出力する。

安定契約（外部公開を要するため REQ に要約として残してよい要素）の候補:

- 公開 command 名（`/agentdev/*`）
- 公開入口、ドメイン状態の位置づけ（`.agentdev/` 配下の構造要素）
- 外部接続契約（委譲、入出力、ライフサイクル境界）
- 安全境界、停止条件の大枠
- 後続工程が依存する安定した外部契約

本診断は例外候補の抽出と確信度調整のみを行い、安定契約の例外判定の正規基準はプロデューサ側の文書分類規約が所有する（概念名による参照。例外候補の抽出だけでも診断は実行できる）。

## REQ 関連カテゴリの詳細

廃止 REQ・Design 由来記述残置、REQ・Design 境界違反、REQ 粒度過小の 3 カテゴリの横断スキャン詳細である。

### 廃止 REQ・Design 由来記述残置

活性文書（現行文書群、配布物）に廃止済み REQ・Design ID をソースとした記述が残置していないかを横断的にスキャンする。
現行の REQ・Design への言及は対象外とする。

| 横断スキャン対象 | 理由 |
|------|------|
| 要件領域（`agentdev-req-file-manager` が宣言する REQ ファイルの保存先ディレクトリ）の REQ ファイル（廃止要件の退避先を除く） | 現行要件の参照整合性保持 |
| Decision 領域（`agentdev-decision-file-manager` が配置を宣言する保存先）の Decision ファイル | 現行 Decision の参照整合性保持 |
| Design 領域の Design ファイル群（`agentdev-design-file-manager` が配置を宣言する保存先） | 現行 Design の参照整合性保持 |
| ガイドファイル群 | ガイドの参照整合性保持 |
| agentdev command 群 | 配布物の ID 汚染検出（利用者向け） |
| agentdev skill 群 | 配布物の ID 汚染検出（利用者向け） |

廃止要件の退避先、履歴保持のための対応表は対象外とする。

横断スキャン観点:

- 廃止 REQ・Design ID の一覧を要件領域・Design 領域の廃止退避先から収集する
- 収集した ID をキーに活性文書を横断検索する
- 「現行判断の根拠」として使われている言及を high severity 候補としてルーティングする
- 履歴参照、移行履歴説明目的の言及は対象外とする（文脈で判定）

検出パターン、配布物 ID 汚染の判定ルール、配布物統合性検査の詳細は REQ 構造診断の判断基準（[req-structure-criteria.md](req-structure-criteria.md)）が所有する。docs 横断診断の横断スキャンはルーティング対象の特定のみを行う。

### REQ・Design 境界違反

現行 REQ の要件行に設計詳細（HOW、内部パラメータ）が残留していないかを横断的にスキャンする（REQ 構造診断の判断基準「設計詳細の残留検出」準拠）。

横断スキャン観点:

- 現行 REQ の要件テーブル行を優先して確認する
- 要件行が設計詳細（rule catalog、command reference、skill reference、test docs に置くべき内容）を主たる文意としているかを判定する
- 具体名・パス・値の存在だけを根拠に違反と判定しない。公開入口、対応対象、安全境界、安定外部契約に該当する具体名を含む要約は REQ に残すことを認める
- 安定契約例外候補に該当する可能性がある場合は確信度を下げる（「安定契約例外の総合判定」節）

ルーティング先:

検出シグナルの詳細カタログ、判定ルール、出力 schema は REQ 構造診断の判断基準（[req-structure-criteria.md](req-structure-criteria.md)）の MOVE 観点が所有する。docs 横断診断の横断スキャンはシグナル候補を抽出し、ルーティングする。

### REQ 粒度過小

1 つの現行 REQ に複数の独立した関心が混在し、分割が適切かを横断的に診断する（SPLIT 観点の横断適用）。

横断スキャン観点:

- 複数 REQ を横断比較し、関心の重複、境界の曖昧さを検出する
- 1 REQ に複数の関心対象、複数成果物種別、複数 command family、複数 lifecycle 段階が混在していないかを走査する
- 要件行数、関心分類数、成果物種別数の定量化は補助情報として計上し、SPLIT 要否の判断は REQ 構造診断の判断基準が正規所有する意味評価で行う

ルーティング先: SPLIT 観点の判定ロジック、シグナルの意味評価、出力 schema（7フィールド）は REQ 構造診断の判断基準（[req-structure-criteria.md](req-structure-criteria.md)）が所有する。docs 横断診断の横断比較はシグナル候補抽出とルーティングのみを行う。

## Design 状態乖離 DRIFT

draft 状態の Design のうち、実装・検証との整合を評価できる段階に達したにもかかわらず状態評価されないままのものを検出する。
単なる draft 状態の Design の存在は異常とみなさない。
本観点は正規の診断観点レジストリに登録済みである（観点ID: design-status-drift）。

### 判定基準

| 項目 | 内容 |
|------|------|
| 対象 | Design ファイル群のうち frontmatter `status: draft` の Design |
| 対象要件 | 当該 Design の対応宣言（要件カバレッジ宣言）がカバーする REQ。Case 特定の粒度は REQ ファイル単位の近似を含み、行レベルの正規記録先が確定した場合は行レベル判定へ昇格する。REQ ファイル単位近似は同一 REQ ファイルの別行実装完了による誤報告性格を含むため、finding に近似判定である旨を明示する |
| 評価可能段階の到達 | 対象 REQ を実装・検証した Case が完了済み（Issue クローズ済みまたは PR マージ済み）であること。Case 完了状態の取得源は、ローカル版ではローカル Issue 共通スキーマに基づく永続ファイル（role: case、終端 status: closed）、GitHub 版では Custom Tool 操作契約経由の読み取りとする。診断は読み取りと報告のみ |
| 乖離条件 | 評価可能段階に達しているにもかかわらず frontmatter `status` が draft ままであること。対応記録コメント等に見送り記録（見送り理由・再評価契機）が存在する場合は乖離と判定せず、該当記録の文脈（再評価契機を含む）を finding へ添付する。この文脈提示が再評価契機の消費者契約となる |
| 判定分離 | 単なる draft の存在は指摘しない。経過時間（frontmatter `updated` からの日数）を判定根拠に使わない。時間ベースの draft 放置検出と判定基準を分離し、同一判定を重複保持しない |
| baseline | 適用起点は本診断の実装以降に完了した Case とし、実装前の歴史的完了 Case に遡って適用しない |
| 対象外 | Decision の状態乖離（本ファイル「Decision 状態乖離 DRIFT」節）。frontmatter `status: accepted`、status なしの Design |

### 横断スキャン観点

- 各 Design ファイル群から frontmatter `status: draft` の Design を収集する（`accepted`、status なしは対象外）
- 各 draft 状態の Design の対応宣言から対象 REQ を抽出する
- 対象 REQ を実装・検証した Case の完了状態を Case 完了状態の取得源から確認する（時間は参照しない）
- 対応記録コメント等の見送り記録（見送り理由・再評価契機）の有無を確認する
- frontmatter `updated` からの経過日数は判定に使用しない（時間ベース放置検出との判定分離を保持する）

### ルーティング先

本カテゴリは docs 横断診断の意味診断として直接判定する。
検出は DRIFT カテゴリの finding として報告し、推奨アクションは case-close の Design 状態評価（棚卸し制）への差し戻しを提示する。
finding には REQ ファイル単位近似である旨を明示し、見送り記録存在時は該当記録の文脈を添付する。
診断は読み取りと報告のみとし、Design の status・frontmatter を直接変更しない。

## Decision 状態乖離 DRIFT

受理評価前の Decision のうち、関連 REQ の実装 Case が進行しているにもかかわらず受理評価されないままのものを検出する。
単なる proposed Decision の存在は異常とみなさない。
本観点は正規の診断観点レジストリに登録済みである（観点ID: decision-status-drift）。

### 判定基準

| 項目 | 内容 |
|------|------|
| 対象 | Decision ファイル群のうち frontmatter `status: proposed` の Decision |
| 関連 REQ | 当該 Decision の frontmatter `related_reqs` 宣言（Decision 成果物のローカルメタデータ）が示す REQ。Case 特定の粒度は REQ ファイル単位の近似であり、finding に近似判定である旨を明示する。トレーサビリティの covers 対応関係、`agentdev-traceability` の API は使用しない |
| Case 進行の取得源 | 関連 REQ の実装 Case が進行していること（完了 Case が存在する、またはオープンな実装 Case が存在する）の判定は、ローカル版ではローカル Issue 共通スキーマに基づく永続ファイル（role: case、完了 Case は終端 status: closed）、GitHub 版では Custom Tool 操作契約経由の読み取りとする。診断は読み取りと報告のみ |
| 乖離条件 | 関連 REQ の実装 Case が進行しているにもかかわらず、受理評価されないまま frontmatter `status` が proposed ままであること |
| 判定分離 | 単なる proposed の存在は指摘しない（新規作成直後で Case 未着手の Decision は指摘対象外）。経過時間を判定根拠に使わない。Design 状態乖離 DRIFT とは観点として分離し、判定基準（対象成果物種別、対象 status、Case 状態条件）を混用しない |
| baseline | 適用起点は本診断の実装以降に進行した Case とし、実装前の Case（移行期間中に開かれた Case を含む）に遡って適用しない |
| 対象外 | frontmatter `status: accepted` の Decision、related_reqs に実装 Case 進行と紐づく REQ がない proposed Decision |

### 横断スキャン観点

- Decision ファイル群から frontmatter `status: proposed` の Decision を収集する（`accepted` 等、proposed 以外は対象外）
- 各 proposed Decision の frontmatter `related_reqs` 宣言から関連 REQ を抽出する（トレーサビリティの covers 対応関係は使用しない）
- 関連 REQ の実装 Case の進行状態を Case 進行の取得源から確認する（時間は参照しない）
- 完了 Case またはオープンな実装 Case が存在する proposed Decision を DRIFT 候補として検出する

### ルーティング先

本カテゴリは docs 横断診断の意味診断として直接判定する。
検出は DRIFT カテゴリの finding として報告し、推奨アクションは case-open の Decision 状態評価への差し戻しを提示する。
finding には REQ ファイル単位近似である旨を明示する。
診断は読み取りと報告のみとし、Decision の status・frontmatter を直接変更しない。

## 配布物統合性

配布物（commands/、skills/）について、構文健全性、文意保持、責務整合を診断する。
検出パターンを本節が定義し、判定ロジック、検出手順、問題候補出力スキーマは REQ 構造診断の判断基準（[req-structure-criteria.md](req-structure-criteria.md)）の「配布物 ID 汚染検出と配布物統合性検出」が所有する。
docs 横断診断の横断スキャンは対象範囲の特定とルーティングを行う。

### 構文健全性検査パターン

次の5パターンを配布物整合性診断を提供する各診断（inspect-docs、skill 構造診断）に共通で適用する。

| パターン | 横断スキャン観点 | 検出対象外 |
|----------|------------------|------------|
| frontmatter 重複 | 配布物 Markdown frontmatter の重複、破損 | 許容される重複（テンプレート等） |
| 見出し重複 | 同一文書内の H1/H2 等の主要見出しの意図せぬ重複 | 許容される重複（手順番号等） |
| Markdown 構文破損 | 正規表現破損、未対応フェンス、不正インラインコード等 | （該当なし） |
| 存在しない command 参照 | README listing と command 本文の相互参照で存在しない command を指す参照 | 実在する command 参照 |
| エンコーディング不整合 | UTF‑8 BOM 付きファイル、単一ファイル内の CRLF/LF 混在 | BOM なし UTF‑8 かつ単一改行コードで構成されたファイル |

存在しない command 参照の検出は README listing（agentdev command README の command 一覧）と command 本文（各 `*.md`）の相互参照について `/agentdev/*` 参照を抽出し、実在する command 一覧と照合する。実在する command 参照は検出対象外とする。

エンコーディング不整合の検出は配布物 Markdown の先頭3バイトから UTF‑8 BOM（`EF BB BF`）の有無を判定し、当該ファイル内の改行コード出現集合（CRLF、LF のいずれか、または両方）から混在を判定する。BOM なし UTF‑8 かつ単一の改行コードで構成されたファイルは検出対象外とする。

### ルーティング先

- `agentdev-workflow-inspect-docs` の診断工程: references `diagnostic-workflow.md`「STEP-3: 配布物整合性検査・route 判定」
- skill 構造診断（`agentdev-workflow-inspect-docs` の診断単位）: references `skill-structure-criteria.md`「診断観点」。診断観点の詳細は [skill-structure-criteria.md](skill-structure-criteria.md)

## finding 出力契約

docs 横断診断が出力する検出事項（finding）に共通する証拠構造、severity、信頼度、出力ファイル契約である。
専門診断からルーティングされてきた検出事項も本契約へ適合させる（共通証拠構造の統一）。
専門診断が内部で保持する出力形式（例: REQ 構造診断の問題候補出力スキーマ7フィールド）は各専門診断の内部スキーマであり、本契約へ正規化して統合する。専門診断の内部スキーマを再定義せず、変換契約のみを本節で定義する。

### 専門診断内部スキーマとの関係

| 専門診断 | 内部スキーマ | 本契約への正規化 |
|------------|--------------|------------------|
| REQ 構造診断（公開知識節） | 問題候補出力スキーマ7フィールド（観点、対象、根拠、シグナル数、確信度、推奨アクション、req-define入力案） | 観点→category、対象→target、根拠→evidence、シグナル数→notes、確信度→confidence、推奨アクション→recommended_route、req-define入力案→notes へマッピング。severity、source_of_truth、ng_classification は docs 横断診断の横断処理で付与 |

### finding schema（共通証拠構造）

各検出事項は以下のフィールドを持つ。

| フィールド | 内容 | 必須 |
|-----------|------|------|
| id | 検出事項の一意識別子（セッション内連番または `{category}-{n}` 形式） | 必須 |
| category | 横断診断カテゴリ（本ファイル「カテゴリ一覧」）またはルーティング元の専門診断観点 | 必須 |
| target | 対象ファイルパス、REQ ID、Decision ID、Design の識別子等 | 必須 |
| evidence | 根拠となる参照、本文要約、検出シグナルの具体的内容 | 必須 |
| severity | 重要度（後述 severity 分類） | 必須 |
| confidence | 確信度（後述 信頼度） | 必須 |
| source_of_truth | source-of-truth priority に基づく判定結果（どの文書を正としたか） | 必須 |
| recommended_route | 推奨される委譲先または後続処理（本ファイル「文書種別別診断へのルーティング」） | 必須 |
| ng_classification | NG 分類（false positive / pre-existing / 今回修正対象、後述） | 必須 |
| notes | 補足、安定契約例外候補、要ヒューマンレビュー等の付随情報 | 任意 |

### severity 分類

| severity | 意味 | 即時対応目安 |
|----------|------|--------------|
| high | 現行判断に直接影響する矛盾、ID 不整合、配布物汚染 | 次リリース前に対応推奨 |
| medium | 文書品質、参照整合性の局所的破綻 | 計画的対応 |
| low | 観察メモ、改善提案、安定契約例外候補 | 機会ある時に対応 |

severity 決定ルール:

- 廃止 REQ・Design 由来記述が「現行判断の根拠」として使われている場合は high
- REQ・Design 境界違反（設計詳細の分離基準違反シグナル）は high-specificity signal につき、1シグナルでも原則 high（安定契約例外候補の場合は medium に下げる）
- 横断契約矛盾で上位文書（REQ、承認済み Decision）を正として下位文書が矛盾する場合は high
- 配布物の存在しない command 参照は README listing と command 本文の相互参照で実在確認に基づき機械的に判定可能、配布物汚染に近い影響を持つため high
- 配布物のエンコーディング不整合（UTF‑8 BOM 付き、CRLF/LF 混在）は機械的に一意に判定可能であり、配布物の文字化けや表示崩れを生じ得るため medium 以上
- 文意品質、「旧名称残存」等の局所的問題は medium または low

### 信頼度（confidence）

| confidence | 意味 |
|------------|------|
| high | 機械的シグナル、明確なパターンマッチで確定判定可能 |
| medium | 文脈確認で確定判定可能、安定契約例外候補を含む |
| low | ヒューマンレビューが必要、複数解釈が可能 |

confidence 決定ルール:

- 機械的に一意に判定できるパターン（例: 廃止 ID の直接参照）は high
- 配布物の存在しない command 参照は README listing と command 本文から `/agentdev/` 参照を抽出し、実在 command 一覧と照合する機械的判定のため high
- 配布物のエンコーディング不整合（UTF‑8 BOM の有無、CRLF/LF 混在）は先頭バイト列と改行コードの出現集合から機械的に一意に判定できるため high
- 文脈依存の判定（例: 履歴参照 vs 現行判断の区別）は medium 以下
- 安定契約例外候補、複数解釈が可能な場合は low または medium

### 出力ファイル契約

出力先: `.agentdev/backlog/inspect/inbox/inspect-docs-finding-{timestamp}.md`。
ファイル名の `{timestamp}` は ISO 8601 形式（`YYYYMMDDTHHMMSSZ` 等のタイムゾーン付き）。

出力構成:

```
# inspect-docs finding {timestamp}

## サマリ
- スキャン対象の件数
- 各カテゴリの検出件数
- high severity の件数

## 検出事項リスト
（finding schema に従う各検出事項）

## 推奨アクション
- 各検出事項に対する推奨対応（route 先、req-define 再壁打ち候補 等）

## 対象外（Out of Scope）
- 本スキャンで明示的に対象外とした事項
```

inspect lifecycle との協調:

- 検出事項ファイルは `.agentdev/backlog/inspect/inbox/` に配置し、処分工程（inspect-promote）への入力となる
- reject された検出事項の取扱いは SKILL.md「処分工程の共通制約（必須ゲート）」の即時削除規範に従う
- promote された検出事項は `.agentdev/backlog/inspect/promoted/` へ保存し、backlog-review の入力となる
- 検出事項の source_type は `inspect`

### NG 分類

検出事項には以下の NG 分類を付ける（REQ 構造診断の判断基準「配布物 ID 汚染検出と配布物統合性検出」と共通）。

| 分類 | 定義 | 後続対象 |
|------|------|----------|
| false positive | 検査ルールの誤検知 | 検査ルールの修正 |
| pre-existing | 今回の変更以前から存在する既知の問題 | 別途要件化 |
| 今回修正対象 | 今回の変更で導入、残存した問題 | 今回の Issue で修正 |

NG 分類は recommended_route とは別軸で付ける。
検出事項が属する分類が不明な場合は「要ヒューマンレビュー」と明記する。

### source-of-truth priority

矛盾判定時の優先順位は SKILL.md「共通制約」の source-of-truth priority に従う。finding の source_of_truth フィールド判定では、各領域を次のように特定する: 現行 REQ は要件領域〔`agentdev-req-file-manager` が宣言する REQ ファイルの保存先ディレクトリ〕の現行ファイル（廃止退避先を除く）、承認済み Decision は `status: accepted` の Decision、Design は Design 領域の現行 Design、guides は補助文書である。

下位文書が上位文書と矛盾する場合、下位文書の記述を検出事項とする。

### 許可される副作用

docs 横断診断が関与する診断結果の副作用は以下のみを許可する（inspect lifecycle 準拠）。

| 副作用 | 許可 |
|--------|------|
| `.agentdev/backlog/inspect/inbox/inspect-docs-finding-*.md` の生成 | 許可 |
| `.agentdev/backlog/inspect/` 配下の git 永続化（commit/push） | 許可（commit message: `chore(agentdev): capture inspect-docs finding`） |
| 検査対象（適用プロジェクトの文書ルートの現行文書群、配布物ルート）のファイル編集 | 禁止 |
| Issue/PR 作成、worktree 作成、branch 操作 | 禁止 |
| intake/learning/RU の処理 | 禁止 |

## 文書種別別診断へのルーティング

docs 横断診断のうち、専門診断を要する事項を適切な専門診断単位へルーティングするための規則である。
docs 横断診断（公開知識節）は横断編成と結果統合のみを所有し、専門診断の判定ロジックを再定義しない。

### ルーティング対象と委譲先

| 診断観点 | 専門診断と参照先 | docs 横断診断の役割 | 委譲しない情形 |
|----------|--------------|----------------|----------------|
| REQ 固有 SPLIT/MERGE/MOVE/DUPLICATE/RETIRE/DRIFT | REQ 構造診断（公開知識節。[req-structure-criteria.md](req-structure-criteria.md)） | 横断的に複数 REQ を比較し、シグナルを抽出してルーティング | 該当なし（常に委譲） |
| REQ 参照 ID 整合性、第一参照導線、現行/廃止/世代境界 | REQ 構造診断（公開知識節。[req-structure-criteria.md](req-structure-criteria.md)） | 横断スキャンで対象を特定し、ルーティング | 該当なし（常に委譲） |
| REQ・Design 境界違反（設計詳細の残留） | REQ 構造診断（公開知識節。[req-structure-criteria.md](req-structure-criteria.md)。MOVE 観点） | 要件行のシグナル抽出（本ファイル「カテゴリ一覧」）、安定契約例外判定の補助 | 該当なし（常に委譲） |
| 配布物 ID 汚染（配布物の内部 ID 残留） | REQ 構造診断（公開知識節。[req-structure-criteria.md](req-structure-criteria.md)） | 横断スキャンで検出、ルーティング | 該当なし（常に委譲） |
| 配布物統合性（構文健全性、文意保持、責務整合） | REQ 構造診断（公開知識節。[req-structure-criteria.md](req-structure-criteria.md)） | 対象範囲の特定、ルーティング | 該当なし（常に委譲） |
| Design 三層構造違反 | REQ 構造診断（公開知識節。[req-structure-criteria.md](req-structure-criteria.md)） | 横断的に Design を比較、シグナル抽出、ルーティング | 該当なし（常に委譲） |
| 文章表層品質（LLM っぽい表現、空虚な形容/動詞、英語混じり表現） | 各リポジトリの textlint 運用 | docs 横断診断は検査しない（textlint 運用が検査） | 該当なし（docs 横断診断の対象外） |
| 実行主体分類の誤認（command を skill と呼ぶ等） | 適用プロジェクト文書は docs 横断診断の意味診断、配布物（Command/Skill 記述）は skill 構造診断（診断単位） | 文書ルートの横断意味診断で検出。配布物は独立実行を促す | docs 横断診断から配布物側はルーティングせず、独立実行を促す |
| Command/Skill 参照妥当性、Skill 構造 | skill 構造診断（`agentdev-workflow-inspect-docs` の診断単位） | ルーティングしない（会話経由と docs-check からの route の対象） | docs 横断診断からはルーティングせず、独立実行を促す |

### 委譲規則

1. **横断編成は docs 横断診断が所有**: 複数文書種別にまたがる診断カテゴリ（廃止 REQ・Design 由来記述残置、REQ・Design 境界違反、REQ 粒度過小、横断契約矛盾）は docs 横断診断が横断的にスキャンし、シグナルを抽出する。個別 REQ・Decision・Design の内部診断は専門診断単位へルーティングする
2. **専門診断の再定義禁止**: docs 横断診断の判定基準には専門診断の判定ロジック（SPLIT シグナルの意味評価、REQ 参照 ID 整合性の具体的検出手順、文章表層規則（textlint 規則構成）等）を再定義しない。必要な情報はルーティング先の判定基準（REQ 構造診断は [req-structure-criteria.md](req-structure-criteria.md)、skill 構造診断は [skill-structure-criteria.md](skill-structure-criteria.md)）を参照するか、委譲時に必要な入力（対象ファイル、シグナル概要）を引き渡す
3. **委譲時の入力引き渡し**: 対象範囲（ファイルパス、REQ ID、セクション等）、抽出シグナル（横断スキャンで検出したシグナルの概要）、横断文脈（他文書との関係、source-of-truth 判定結果）、期待される専門診断（SPLIT/MOVE 等の観点）を引き渡す
4. **ルーティング結果の統合**: 専門診断単位から返却された検出事項は本ファイル「finding 出力契約」へ適合させて統合する。severity、confidence、NG 分類は共通契約へ正規化する
5. **プロジェクト知識領域の変更検証のルーティング**: プロジェクト知識領域（配置と保存契約の正は backlog-auto の公開知識節「バックログレビュー統合知識（公開知識節）」）配下は targeted docs guard（検証エンジンの workflow モード）の検査対象外であり、知識 README 列挙整合と知識文書構造の検査は知識文書構造 checker（決定的検査）が正規担当である。プロジェクト知識領域の変更を含む Case の検証は targeted docs guard を担当とせず、知識文書構造 checker の実行を docs 検証手順へ含める。本規則は担当分担のルーティングのみを定め、checker の検査内容・判定基準は再定義しない（「専門診断の再定義禁止」と同一の境界）

### 責務重複なしの保証

docs 横断診断と他の検査能力との責務重複がないことを、以下の境界で保証する。

| 検査能力 | 専門領域 | docs 横断診断との境界 |
|-------|----------|------------------|
| REQ 構造診断（公開知識節） | REQ 固有 SPLIT/MERGE/MOVE/DUPLICATE/RETIRE/DRIFT 診断、REQ 参照 ID 整合性、配布物統合性、Design 三層構造 | docs 横断診断は横断スキャン、シグナル抽出、ルーティングのみ。判定ロジック、シグナルの意味評価、出力 schema（7フィールド）は再定義しない |
| 各リポジトリの textlint 運用 | 文章表層品質の検査（標準規則とプロジェクト用語辞書） | docs 横断診断は文章表層検査を保持しない。docs 横断の意味診断に限定する |

境界違反を検出した場合（docs 横断診断が専門診断を再定義している、専門診断単位が横断編成を所有している等）は stop-and-fix で即時修正する。
