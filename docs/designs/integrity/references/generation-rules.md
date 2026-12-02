---
title: 索引自動生成の生成規則
status: accepted
created: "2026-12-03"
updated: "2026-12-03"
---

# 生成規則

> 本ファイルは ../index-auto-generation.md（索引類自動生成 Design）から分離した単一トピックの詳細である。機構の契約と適用範囲は親 Design を正とする。

## 生成規則

### 件数表明

件数表明は実ファイル frontmatter 値を集計した結果と一致すること。
人手で件数を記述せず、自動生成マーカーで囲んだ領域へスクリプトが集計結果を出力する。

例: `docs/decisions/INDEX.md` のキャプション「承認済みステータス（accepted）の DEC-001〜DEC-{NNN} Y件」は、`docs/decisions/DEC-*.md` のうち `status: accepted` を集計した結果でなければならない。

### 一覧の網羅性

各一覧表は実ファイル全体を網羅する。
追加、廃止、移動が発生した場合は生成タイミングで自動的に一覧へ反映される。
人手による一覧行の追加、削除は原則として行わない（自動生成マーカー外の編集領域のみ人手編集を許容する）。

例: `docs/decisions/INDEX.md` のステータス別ビュー「承認済み（accepted）」リストは、`docs/decisions/DEC-*.md` のうち `status: accepted` の全 Decision を漏れなく網羅しなければならない。
新規 Decision 追加時にリストだけが更新されない事態を構造的に防ぐ。

### ステータス別ビュー、トピック別ビュー

ステータス別ビューはDecision frontmatterから自動生成する。
トピック別ビュー、Decision Map は現在人手管理とし、実装されていない生成処理を現在契約として扱わない。
関連REQ表は「Decision 関連REQ表の自動生成」節のとおり自動生成（混合領域）とする。

### decision-baseline 索引生成（count キャプション・table 全件出力）

`decision-baseline-count` キャプションと `decision-baseline-table` の生成規則を次のとおり確定する。

- `decision-baseline-count` キャプションは accepted と proposed の2値形式（「現行の承認済み Decision はN件、提案中の Decision はM件」）で出力する。superseded 件数はキャプションへ含めない
- `decision-baseline-table` は現行 Decision 全件を accepted / proposed / superseded のステータス列付きで出力する（全件出力規則）。件数絞り込み・行の省略を行わない

### 計測日導出

AUTOGEN 計測ブロック（`req-metrics-measurement-example`、`spec-metrics-measurement-example` 等）の計測日は、実行時日付（`new Date()`）ではなく対象ドキュメント群の最終コミット日付から導出する。

- 計測日として対象ドキュメント群（REQ 実ファイル群、Design 実ファイル群等）の最終コミット日付の最大値を用いる
- 導出方式変更に伴い、計測日を含む AUTOGEN ブロックはドキュメント群に実変更がない限り鮮度を失わない
- 鮮度判定（IR-061、autogen-freshness-gate）への影響: 実行時日付起因の日次陳腐化検出（構造的再検出）が解消される。計測日は「対象ドキュメント群の鮮度」を表す指標として機能する

### 一致の検証

自動生成の実行有無にかかわらず、docs-check（検証エンジン cli.ts、IR-061）が索引類と実ファイルの整合性を検証する。
不整合を検出した場合、生成スクリプトの再実行または人手修正を促す。

### AUTOGEN block ID 命名パターン

AUTOGEN block ID は `{target}-{section}-{subsection}` 形式に従う。
各要件は以下のとおり。

- `target`: 索引ファイルの短縮名（catalog, rule-ownership, decision, req, docmap, req-metrics, spec-metrics, readme）
- `section`: 索引ファイル内の自動生成対象セクション（ir-entries, ir-crossref, baseline, status, active, retired, inventory, measurement-example, req-summary）
- `subsection`: 同一セクション内の複数ブロック識別子（pre-045, post-045, count, table, accepted, proposed, superseded, deprecated 等）

採用 ID 参照例:

| block ID | 索引ファイル |
|---|---|
| `catalog-ir-entries-pre-045` | integrity-rule-catalog.md |
| `catalog-ir-entries-post-045` | integrity-rule-catalog.md |
| `rule-ownership-ir-crossref` | rule-ownership.md |
| `decision-baseline-count`, `decision-baseline-table` | decisions/INDEX.md |
| `decision-status-accepted` 等（proposed/superseded/deprecated） | decisions/INDEX.md |
| `decision-status-accepted` 等（superseded 行の部分置換注記） | decisions/INDEX.md |
| `decision-related-req-table` | decisions/INDEX.md |
| `req-active-count`, `req-active-table` | requirements/INDEX.md |
| `readme-req-summary-count` | README.md |
| `readme-req-summary-table` | README.md |
| `readme-decision-summary-table` | README.md（Decision 静的表のデータ行。対象: docs/INDEX.md L87-129 相当の 43 行） |

新規 AUTOGEN block は本形式に従う。
camelCase、英語以外の混在等は許容しない。
旧 ADR 索引（docs/adr/README.md、`adr-*` block ID 群）は DEC-009（ADR から Decision への正規成果物モデル移行）で廃止済みであり、採用 ID として使用しない。

### appendix 表仕様（rule-ownership）

rule-ownership appendix は IR 別関連マッピング表を CSV ライクな Markdown 表形式で生成する。
列構成は以下の4列。

| 列 | 内容 | 備考 |
|---|---|---|
| IR ID | `IR-NNN` 形式 | ファイル名由来 |
| title | IR 個別ファイルの H1 から抽出したタイトル | セル内パイプ・改行はサニタイズ |
| Related REQ | `related_req` 値（カンマ区切り）、無ければ `-` | frontmatter または本文 Field/Value 表由来 |
| Related Design | `related_design` 値（カンマ区切り）、無ければ `-` | 同上 |

ヘッダー行と分離行は固定（`| IR ID | title | Related REQ | Related Design |` / `|-------|-------|-------------|--------------|`）。
セル内にパイプ・改行が現れる場合は表構造を保持するためサニタイズする（catalog と同一規則）。

