# docs 横断診断カテゴリ

inspect-docs command が実行する docs 横断診断のカテゴリ定義と、各専門 skill へのルーティング対象を定義する。
本スキルは「横断的に複数文書をスキャンして専門診断の対象を特定する」役割のみを持ち、各カテゴリの判定シグナル、閾値、出力 schema の詳細は専門 skill が所有する（`diagnostic-routing.md` 参照）。
専門診断の判定ロジックを本カテゴリで再定義しない。

## カテゴリ一覧

| カテゴリ | 横断スキャン観点 | ルーティング先 |
|----------|------------------|----------------|
| 廃止 REQ/Design 由来記述残置 | retired REQ/Design ID をソースとした記述が活性文書に残置していないか | `agentdev-req-structure-diagnostics`（REQ 体系境界、配布物 ID 汚染） |
| REQ/Design 境界違反 | HOW 詳細が現行 REQ 要件行に残留しているか（document-model Design Separation Criteria 準拠） | `agentdev-req-structure-diagnostics`（MOVE 観点） |
| REQ 粒度過小 | 1 REQ に複数関心、成果物種別、command family、lifecycle 段階が混在しているか | `agentdev-req-structure-diagnostics`（SPLIT 観点） |
| 横断契約矛盾 | REQ/Decision/Design/guides 間で source-of-truth priority に基づく矛盾があるか | `agentdev-req-structure-diagnostics`（DRIFT 等）。表現揺れに起因する意味矛盾は本スキルの直接判定対象 |
| 文意品質候補 | LLM っぽい表現、空虚語、英語混じり表現、実行主体分類の誤認が残存しているか | 文章表層は共通 textlint 基盤。実行主体分類の誤認は docs 配下が本スキルの意味診断、配布物は `agentdev-inspect-skills` |
| Design 状態乖離 DRIFT | draft Design のうち、その `ADF-COVERS` の implementation 宣言がカバーする REQ の実装・検証 Case が完了済みであるにもかかわらず状態評価されないままのものがないか | 本スキル直接判定（判定基準の原本は `agentdev-doc-diagnostics` Design「Design 状態乖離 DRIFT 診断観点」節。時間ベースの draft 放置検出と判定基準を分離） |
| Decision 状態乖離 DRIFT | frontmatter status が proposed の Decision のうち、`related_reqs` 宣言が示す関連 REQ の実装 Case が進行しているにもかかわらず受理評価されないままのものがないか | 本スキル直接判定（判定基準の原本は `agentdev-doc-diagnostics` Design「Decision 状態乖離 DRIFT 診断観点」節。Design 状態乖離 DRIFT とは観点として分離） |

各カテゴリの検出シグナル、シグナルの意味評価、判定ルールの詳細はルーティング先の専門 skill が所有する。
本スキルは「どのカテゴリを横断的にスキャンするか」「どの専門 skill へルーティングするか」のみを定義する。

## 分岐表（カテゴリ詳細の参照先）

| カテゴリ詳細 | 参照先 |
|---|---|
| 廃止 REQ/Design 由来記述残置、REQ/Design 境界違反、REQ 粒度過小 | [req-related-categories.md](req-related-categories.md) |
| Design 状態乖離 DRIFT、Decision 状態乖離 DRIFT | [drift-categories.md](drift-categories.md) |
| 配布物統合性 | [distribution-integrity-category.md](distribution-integrity-category.md) |
| 横断契約矛盾、文意品質候補、安定契約例外の総合判定 | 本ファイル |

## 横断契約矛盾

REQ/Decision/Design/guides 間で、source-of-truth priority に基づく矛盾の有無を検出する。
source-of-truth priority: 現行 REQ > 承認済み Decision > Design > guides。

### 横断スキャン観点

| シグナル | 内容 |
|----------|------|
| 下位文書の上位文書への矛盾 | guides の記述が現行 REQ/承認済み Decision と矛盾する |
| Design と REQ の責務説明矛盾 | Design の責務記述が現行 REQ の要件と矛盾する |
| 旧名称、旧概念の残存 | 改名、廃止済みの概念が活性文書に残存している（DRIFT 的観点の横断適用） |

### 判定ルール

- 矛盾判定は source-of-truth priority に従う。上位文書を正とし、下位文書の矛盾を検出事項とする
- 旧名称、旧概念の残存は DRIFT 観点として `agentdev-req-structure-diagnostics` へルーティングする
- 文意品質に起因する矛盾（表現揺れ、曖昧語）は本スキルの docs 横断意味診断で直接判定する（文章表層の検出は共通 textlint 基盤が担う）
- 履歴説明目的の言及は対象外とする（文脈で判定）

## 文意品質候補

LLM っぽい表現、空虚な形容/動詞、英語混じり表現、実行主体分類の誤認（command を skill と呼ぶ等）が活性文書に残存していないかを横断的にスキャンする。

### 横断スキャン観点

- 対象は `docs/**`、配布物（commands/、skills/）の自然言語記述
- 横断的に出現パターンを走査し、文意品質問題の候補を抽出する

### ルーティング先

文章表層品質（LLM 表現、空虚語、英語混じり表現）の検出と判定規則は共通 textlint 基盤（標準規則とプロジェクト用語 prh 辞書）が所有し、本スキルは判定辞書を保持しない。
実行主体分類の誤認は、docs 配下の記述を本スキルの docs 横断意味診断（基準の原本は document-type-responsibilities Design「実行主体分類の査読基準」）で、配布物（Command/Skill 記述）を `agentdev-inspect-skills` の診断観点で扱う。
本スキルは横断スキャンで候補を抽出し、振り分ける。

## 安定契約例外の総合判定

複数カテゴリにまたがる安定契約例外候補は、個別カテゴリで確信度を調整した上で横断的に再評価する。
例外確定の場合は検出事項から外し、例外でない場合は該当カテゴリの severity で出力する。

例外判定の SSoT は document-model Design（extension 経由で参照）。
本 reference では例外候補の抽出と確信度調整のみを行う。
