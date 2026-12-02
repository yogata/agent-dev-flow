# 配布物統合性カテゴリの詳細

> **文脈**: 本ファイルは `agentdev-doc-diagnostics` の docs 横断診断カテゴリのうち、配布物統合性カテゴリの検査パターンとルーティング詳細を定義する。
> カテゴリ一覧とルーティングの入口は [diagnostic-categories.md](diagnostic-categories.md) である。

## 配布物統合性

配布物（commands/、skills/）について、docs-spec-rebuild-integrity Design（extension 経由）が定義する検査パターンに従い、構文健全性、文意保持、責務整合を診断する。
docs-spec-rebuild-integrity Design が検出パターンを定義し、本スキルが診断カテゴリ、共通証拠構造、finding 出力契約を正規所有する。
判定ロジック、検出手順、問題候補出力スキーマは `agentdev-req-structure-diagnostics` が所有し、本スキルは対象範囲の特定とルーティングを行う。

### 構文健全性検査パターン

docs-spec-rebuild-integrity Design が定義する5パターンを配布物整合性診断を提供する各 command（inspect-docs、inspect-skills）に共通で適用する。

| パターン | 横断スキャン観点 | 検出対象外 |
|----------|------------------|------------|
| frontmatter 重複 | 配布物 Markdown frontmatter の重複、破損 | 許容される重複（テンプレート等） |
| 見出し重複 | 同一文書内の H1/H2 等の主要見出しの意図せぬ重複 | 許容される重複（手順番号等） |
| Markdown 構文破損 | 正規表現破損、未対応フェンス、不正インラインコード等 | （該当なし） |
| 存在しない command 参照 | README listing と command 本文の相互参照で存在しない command を指す参照 | 実在する command 参照 |
| エンコーディング不整合 | UTF‑8 BOM 付きファイル、単一ファイル内の CRLF/LF 混在 | BOM なし UTF‑8 かつ単一改行コードで構成されたファイル |

存在しない command 参照の検出は README listing（agentdev command README の command 一覧）と command 本文（各 `*.md`）の相互参照について `/agentdev/*` 参照を抽出し、実在する command 一覧と照合する。
実在確認であった command 参照は検出対象外とする。

エンコーディング不整合の検出は配布物 Markdown の先頭3バイトから UTF‑8 BOM（`EF BB BF`）の有無を判定し、当該ファイル内の改行コード出現集合（CRLF、LF のいずれか、または両方）から混在を判定する。
BOM なし UTF‑8 かつ単一の改行コードで構成されたファイルは検出対象外とする。

### ルーティング先

判定ロジック、検出手順、問題候補出力スキーマ（7フィールド）は `agentdev-req-structure-diagnostics` が所有する。
本スキルは配布物統合性を次の Workflow Skill の工程・手順節でルーティングし、検出事項を共通 finding 出力契約（`finding-output-contract.md`）へ正規化する。

- `agentdev-workflow-inspect-docs`: 「配布物整合性検査・route 判定」工程（手順節「配布物整合性検査」、`references/distribution-check-and-output.md`）
- `agentdev-inspect-skills`（Capability Skill）: 「診断観点の評価・分類・route 提示」（手順節「配布物構文健全性、責務整合診断」。診断観点の詳細は同スキルの references）
