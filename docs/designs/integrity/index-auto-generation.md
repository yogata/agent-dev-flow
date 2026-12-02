---
title: 索引類自動生成 Design
status: accepted
created: 2026-07-19
updated: "2026-11-18"
---
<!-- ADF-COVERS(implementation): REQ-001-026, REQ-001-028 -->
<!-- ADF-COVERS(implementation): REQ-010-011 -->
<!-- ADF-COVERS(implementation): REQ-059-002, REQ-059-003 -->
<!-- ADF-COVERS(design): REQ-059-002, REQ-059-003 -->
<!-- ADF-COVERS(implementation): REQ-103-022 -->
<!-- ADF-COVERS(verification): REQ-103-022 -->
<!-- ADF-COVERS(design): REQ-103-022（旧語彙・語彙追随変更時の AUTOGEN 再生成の機構契約） -->

# 索引類自動生成 Design

探索入口の索引群（INDEX.md）、索引類、件数表明を実ファイルの frontmatter から再生成する機構を定義する。
人手更新に依存する件数や一覧の追記漏れを構造的に根絶し、実体と索引の不整合を発生させない。

本 Design は機構の契約を定義し、実装（生成スクリプト、CI 組込、pre-commit hook 等）は対象外とする。

## 適用範囲

- **現在自動生成される領域**: 実装済みAUTOGENブロックで生成される件数、一覧、status別ビュー、IR索引、関連マッピング、メトリクス例、Decision 関連REQ表（Decision 列・関連REQ列）
- **現在人手管理される領域**: ADRトピック別ビュー、Decision Map、REQ移行判定
- **現在混合管理される領域**: 自動生成列と人手管理列が同一表に共存し、生成実装が対象列だけを更新する領域。Decision 関連REQ表（Decision 列・関連REQ列は自動生成、「説明」列は人手管理）が該当する
- **対象外**: REQ、Decision、Design本文そのもの、および未実装の将来自動生成計画
## 自動生成の対象領域と生成元

| 索引類 | 現在の管理 | 生成元 |
|---|---|---|
| `docs/requirements/INDEX.md`のREQ一覧・件数 | 自動生成 | REQ frontmatter |
| `docs/decisions/INDEX.md`の基盤一覧・status別一覧・件数 | 自動生成 | Decision frontmatter |
| `docs/decisions/INDEX.md`のトピック別ビュー・Decision Map | 人手管理 | Decision本文と人手判断 |
| `docs/decisions/INDEX.md`の関連REQ表 | 混合管理（Decision 列・関連REQ列は自動生成、「説明」列は人手管理） | Decision frontmatter（related_reqs）と人手判断列 |
| `docs/designs/INDEX.md`のDesign一覧・status列 | 現行実装に従う混合管理 | Design frontmatterと人手管理列 |
| integrity rule catalogとrule ownershipのAUTOGENブロック | 自動生成 | 個別IR文書 |
| REQ/Designメトリクス計測例 | 自動生成 | 対象文書の計測結果 |
| `docs/INDEX.md`・`docs/requirements/INDEX.md` 等の散文言 REQ 件数記述（AUTOGEN ブロック外の自然文） | 人手管理（検出誘導付き） | 人手更新。REQ 新設・廃止時の乖離は triage 案内文が手動更新を強制する（旧 req-range-staleness〔IR-042〕は DEC-065 により廃止済み） |

管理区分を変更する場合は、本Design、生成実装、検査実装を同時に整合させる。

### 散文言 REQ 件数記述の扱い（手動更新強制）

`docs/INDEX.md`（「現行要件はN件である。」等）と `docs/requirements/INDEX.md`（「現在の要件判断では、以下N件を第一参照先とする。」等）の AUTOGEN ブロック外の自然文に含まれる REQ 件数表記は、本 Design の自動生成対象とせず人手管理領域とする。

- generate_indexes.ts への組み込み（パターン限定の機械置換）は行わない。prose 文面のパターン固定は REQ-094 の文章表現品質基準と矛盾するためである
- REQ 新設・廃止時に AUTOGEN 行（`readme-req-summary-count` 等）と散文言の件数が乖離した場合、旧 req-range-staleness（IR-042）は DEC-065 により廃止済みであるため、AUTOGEN 行と散文言の件数乖離は triage 案内文（固定表記を実際の REQ ファイル数に更新）が手動更新を強制する
- この構造により、REQ 新設時に AUTOGEN 行と散文言が同時に更新されるか、検出による案内で手動更新が強制される（Case #3312/#3315/#3314 で再発した REQ 件数乖離の構造的防止）
## 人手編集領域と自動生成領域の分離

各索引ファイルは以下の3領域に分離する。

1. **人手編集領域**: 章導入、説明文、規約への参照など、自動生成対象外の本文。自由に編集可能
2. **自動生成領域**: 件数表明、一覧表、ビュー分類。
自動生成マーカー（HTML コメントまたは固有の区切り行）で囲み、スクリプトが上書きする。
人手編集は禁止
3. **混合領域**: 一覧表のうち一部列のみ自動生成、他列は人手編集とする場合。生成スクリプトは当該列のみ上書きし、他列を保持する

自動生成マーカーの形式は実装の段階導入で確定する。
本 Design は領域分離の必要性のみを宣言する。

### 複数 AUTOGEN ブロック分割（catalog 2ブロック分割ポリシー）

1索引ファイル内で人手編集領域を挟むため、同一セクションに複数の AUTOGEN ブロックを分割して配置することを許容する。
代表例は catalog（`integrity-rule-catalog.md`）の IR エントリ一覧である。

catalog は欠番 IR-045（削除済み、ファイル不在）の欠番注記節を、rules/index.ts レジストリから生成する単一 AUTOGEN ブロック（`catalog-ir-entries`〔DEC-065 決定3〕）のブロック外手動領域へ残置する構成とする。
旧契約では人手編集領域（IR-045 削除注記）を中間に残置するため自動生成領域を `catalog-ir-entries-pre-045` と `catalog-ir-entries-post-045` の2ブロックへ分割していた（IR-046 は欠番。Epic #4126 Phase 4 で削除済み）。現行契約（DEC-065 決定3）は rules/index.ts レジストリからの単一 AUTOGEN ブロック（`catalog-ir-entries`）であり、欠番注記節はブロック外の手動領域へ残置する。
生成スクリプトは各ブロックを独立して上書きし、中間の人手編集領域を保持する。

一般則: 欠番、注記、章導入等の人手編集領域を自動生成領域の中間に配置する必要がある場合、自動生成領域を複数ブロックへ分割することを許容する。
分割時は各ブロック ID を `{target}-{section}-{subsection}` 形式で一意に識別する。

## 生成タイミング

生成は以下のいずれかのタイミングで実行する。
最終的なタイミングは実装の段階導入で確定する。

- pre-commit hook: commit 直前に生成し、差分があれば index へ追加して commit する
- CI（GitHub Actions）: PR 作成時に生成し、差分があればチェック失敗とする
- 手動 trigger: メンテナが明示的にスクリプトを実行する

いずれのタイミングでも、生成結果と実体の不整合を検出した場合は即時修正を要する。

## AUTOGEN計測日の導出基準

AUTOGEN計測日はgenerate_indexesの最終commitから導出し、git logの%cI（committer date）を基準とする。author dateとは区別し、squash merge等で両者が乖離する場合もcommitter dateを採用する。

## 関連情報

- 関連 REQ: REQ-001（文書・REQ 管理基準）、REQ-001（Design status 追跡と draft 放置検出）
- 関連 Design: `docs/designs/foundations/numbering-policy.md`（採番管理）、`docs/designs/integrity/integrity-rule-catalog.md`（整合性ルールカタログ）、`docs/designs/integrity/integrity-contracts.md`（整合性契約）
- 検査契約: IR-061（index generation consistency）
