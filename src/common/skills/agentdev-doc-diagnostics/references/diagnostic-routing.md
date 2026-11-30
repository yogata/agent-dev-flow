# 文書種別別診断へのルーティング

inspect-docs command が実行する docs 横断診断のうち、専門診断を要する事項を適切な専門 skill へルーティングするための規則を定義する。
本スキル（`agentdev-doc-diagnostics`）は横断編成と結果統合のみを所有し、専門診断の判定ロジックを再定義しない。

## ルーティング対象と委譲先

| 診断観点 | 委譲先 skill | 本スキルの役割 | 委譲しない情形 |
|----------|--------------|----------------|----------------|
| REQ 固有 SPLIT/MERGE/MOVE/DUPLICATE/RETIRE/DRIFT | `agentdev-req-structure-diagnostics` | 横断的に複数 REQ を比較し、シグナルを抽出してルーティング | 該当なし（常に委譲） |
| REQ 参照 ID 整合性、第一参照導線、現行/廃止/世代境界 | `agentdev-req-structure-diagnostics` | 横断スキャンで対象を特定し、ルーティング | 該当なし（常に委譲） |
| Design 分離基準違反（HOW 詳細残留） | `agentdev-req-structure-diagnostics`（MOVE 観点） | 要件行のシグナル抽出（`diagnostic-categories.md` 参照）、安定契約例外判定の補助 | 該当なし（常に委譲） |
| 配布物 ID 汚染（`配布物ルート` の内部 ID 残留） | `agentdev-req-structure-diagnostics` | 横断スキャンで検出、ルーティング | 該当なし（常に委譲） |
| 配布物統合性（構文健全性、文意保持、責務整合） | `agentdev-req-structure-diagnostics` | 対象範囲の特定、ルーティング | 該当なし（常に委譲） |

配布物統合性の構文健全性には docs-spec-rebuild-integrity Design が定義する5パターン（frontmatter 重複、見出し重複、Markdown 構文破損、存在しない command 参照、エンコーディング不整合）が含まれる。
存在しない command 参照は README listing と command 本文の相互参照について存在しない command を指す参照を検出し、エンコーディング不整合は UTF‑8 BOM 付きファイルと単一ファイル内の CRLF/LF 混在を検出する。
実在する command 参照、BOM なし UTF‑8 かつ単一改行コードで構成されたファイルは検出対象外である。
判定基準の詳細、検出手順、報告例は docs-spec-rebuild-integrity Design（extension 経由）と `agentdev-req-structure-diagnostics` が所有する。
本スキルは横断スキャンで対象範囲を特定し、ルーティングする。
| Design 三層構造違反（commands/skills/workflows 層分離） | `agentdev-req-structure-diagnostics` | 横断的に Design を比較、シグナル抽出、ルーティング | 該当なし（常に委譲） |
| 文章表層品質（LLM っぽい表現、空虚な形容/動詞、英語混じり表現） | 共通 textlint 基盤（`agentdev-textlint-guard`） | 本スキルは検査しない（共通基盤が検査） | 該当なし（本スキルの対象外） |
| 実行主体分類の誤認（command を skill と呼ぶ等） | docs 配下は本スキルの意味診断、配布物（Command/Skill 記述）は `agentdev-inspect-skills` | docs 配下の横断意味診断で検出。配布物は独立実行を促す | inspect-docs から配布物側はルーティングせず、独立実行を促す |
| Command/Skill 参照妥当性、Skill 構造 | `agentdev-inspect-skills`（独立 inspect-* 対象） | ルーティングしない（独立コマンド `inspect-skills` の対象） | inspect-docs からはルーティングせず、独立実行を促す |

## 委譲規則

### 1. 横断編成は本スキルが所有

複数文書種別にまたがる診断カテゴリ（廃止 REQ/Design 由来記述残置、REQ/Design 境界違反、REQ 粒度過小、横断契約矛盾）は本スキルが横断的にスキャンし、シグナルを抽出する（`diagnostic-categories.md` 参照）。
個別 REQ/Decision/Design の内部診断は専門 skill へルーティングする。

### 2. 専門診断の再定義禁止

本スキルの references には専門診断の判定ロジック（SPLIT シグナルの意味評価、REQ 参照 ID 整合性の具体的検出手順、文章表層規則（textlint 規則構成）等）を再定義しない。
必要な情報は委譲先 skill の reference を参照するか、委譲時に必要な入力（対象ファイル、シグナル概要）を引き渡す。

### 3. 委譲時の入力引き渡し

専門 skill へルーティングする際、以下を引き渡す。

| 項目 | 内容 |
|------|------|
| 対象範囲 | ファイルパス、REQ ID、セクション 等 |
| 抽出シグナル | 横断スキャンで検出したシグナルの概要 |
| 横断文脈 | 他文書との関係、source-of-truth 判定結果 |
| 期待される専門診断 | SPLIT/MOVE 等、委譲先が担当する観点 |

### 4. ルーティング結果の統合

専門 skill から返却された検出事項（finding）は、本スキルが定める共通 finding 出力契約（`finding-output-contract.md`）へ適合させて統合する。
severity、confidence、NG 分類は本スキルの共通契約へ正規化する。

### 5. knowledge 変更の検証ルーティング

targeted docs guard（検証エンジン cli.ts --workflow モード）は docs/knowledge/** を検査対象外とする。knowledge README（docs/knowledge/README.md）の知識文書列挙と実ファイルの過不足（README 列挙整合）の検証は、knowledge README 列挙整合 checker（`check_knowledge_docs.ts`）が正規担当である。

docs/knowledge/** を変更する Case の検証ルーティングは次の分担とする:

| 検査対象 | 正規担当 | 対象外となる検査 |
|----------|----------|------------------|
| docs/knowledge/README.md の列挙整合（知識文書一覧と実ファイルの過不足） | `check_knowledge_docs.ts` | targeted docs guard（docs/knowledge/** を対象外とする） |
| docs/knowledge/** 配下の知識文書構造（frontmatter、必須見出し、配置、命名） | `check_knowledge_docs.ts` | targeted docs guard（同上） |

knowledge README 変更を含む Case では、targeted docs guard を docs/knowledge/** の検証担当とせず、`check_knowledge_docs.ts` の実行を docs 検証手順へ含める（実行タイミングと起動形式の記載先は case-run・case-close の docs 検証手順）。本節は担当分担のルーティング規則のみを定め、checker の検査内容・判定基準は再定義しない（「2. 専門診断の再定義禁止」と同一の境界）。

## ルーティング表と inspect-docs workflow 工程の対応

inspect-docs Workflow Skill（`agentdev-workflow-inspect-docs`）の各工程は、次のように本スキルと専門 skill を組み合わせる。
工程名は同 Skill の SKILL.md 制御平面（STEP 一覧）に、診断観点は各工程 reference の手順節名に対応する。

### 「REQ 体系・文書種別別意味診断」工程（`agentdev-workflow-inspect-docs/references/scan-and-doc-diagnostics.md`）

| 診断観点（手順節名） | 本スキルの役割 | ルーティング先 |
|----------------------|----------------|----------------|
| REQ 参照ID整合性確認 | 横断スキャンで対象特定 | `agentdev-req-structure-diagnostics` |
| 第一参照導線確認 | 横断スキャンで対象特定 | `agentdev-req-structure-diagnostics` |
| 現行/廃止/世代境界確認 | 横断スキャンで対象特定 | `agentdev-req-structure-diagnostics` |
| Design 意味診断 | 横断契約矛盾の抽出（本スキル直接判定） | `agentdev-req-structure-diagnostics`（詳細は委譲） |
| Decision 意味診断 | 横断契約矛盾の抽出（本スキル直接判定） | `agentdev-req-structure-diagnostics`（詳細は委譲） |
| guides 意味診断 | 横断契約矛盾の抽出（本スキル直接判定） | 該当なし（本スキル直接判定） |
| README 索引診断 | 索引の範囲超過の抽出（本スキル直接判定） | 該当なし（本スキル直接判定） |
| REQ structure review（6観点） | 横断比較でシグナル抽出 | `agentdev-req-structure-diagnostics` |
| 文書分類一貫性検査 | 横断スキャンで Design 分離基準違反シグナル抽出 | `agentdev-req-structure-diagnostics`（MOVE 観点） |

### 「配布物整合性検査・route 判定」工程（`agentdev-workflow-inspect-docs/references/distribution-check-and-output.md`）

| 診断観点（手順節名） | 本スキルの役割 | ルーティング先 |
|----------------------|----------------|----------------|
| 配布物整合性検査 | 対象範囲特定、ルーティング | `agentdev-req-structure-diagnostics` |
| 未処理 artifact 確認 | 横断スキャン（本スキル直接判定） | 該当なし |

## 責務重複なしの保証

本スキルと他の検査能力との責務重複がないことを、以下の境界で保証する。

| 検査能力 | 専門領域 | 本スキルとの境界 |
|-------|----------|------------------|
| `agentdev-req-structure-diagnostics` | REQ 固有 SPLIT/MERGE/MOVE/DUPLICATE/RETIRE/DRIFT 診断、REQ 参照 ID 整合性、配布物統合性、Design 三層構造 | 本スキルは横断スキャン、シグナル抽出、ルーティングのみ。判定ロジック、シグナルの意味評価、出力 schema（7フィールド）は再定義しない |
| 共通 textlint 基盤（`agentdev-textlint-guard`） | 文章表層品質の検査（標準規則とプロジェクト用語 prh 辞書） | 本スキルは文章表層検査を保持しない。docs 横断の意味診断に限定する |

境界違反を検出した場合（本スキルが専門診断を再定義している、専門 skill が横断編成を所有している等）は stop-and-fix で即時修正する。
