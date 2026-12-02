---
title: 現在稼働している自動生成契約
status: accepted
created: "2026-12-03"
updated: "2026-12-03"
---

# 現在稼働している自動生成契約

> 本ファイルは ../index-auto-generation.md（索引類自動生成 Design）から分離した単一トピックの詳細である。機構の契約と適用範囲は親 Design を正とする。

## 現在稼働している自動生成契約

本 Design が定義する機構は現在以下の契約で稼働している。

1. **現在 AUTOGEN されている領域**: frontmatter 由来で機械生成される件数、一覧、ステータス別ビュー等。
生成スクリプト `src/common/skills/repo-agentdev-integrity/scripts/generate_indexes.ts` が存在し、AUTOGEN ブロック（HTML コメント形式 `<!-- AUTOGEN:BEGIN:id=xxx --> ... <!-- AUTOGEN:END -->`）で囲まれた領域を上書きする。
検証エンジン既存資産（lib/cli_utils.ts・lib/minimal-yaml.ts・engine/context.ts 等の共通実装）を再利用する。
2. **現在人手管理されている領域**: 導出規則が未確定、混合領域、人手判断を含む領域。
後述「現在人手管理領域の3領域」参照。
3. **各領域の正規情報源**: frontmatter、各文書本文のセクション構造、宣言等。
4. **人手管理領域に対する整合性確認方法**: docs-check（IR-061）による検出、人手レビュー等。
5. **Decision frontmatter の supersede_note 由来の部分置換注記生成**: superseded Decision で frontmatter に `supersede_note` フィールドが存在する場合、decision 系 AUTOGEN ブロック（decision-status 表・superseded セクション）の該当 Decision 行へ部分置換注記を併記して生成する。`superseded_by` と `supersede_note` の両 frontmatter フィールドをデータ源とし、status 表・superseded セクション間で同一注記を出力する（部分置換注記の README 反映。CR-004 裁定の generator 経由反映）。
   注記の具体形式は `〔superseded by DEC-MMM。<supersede_note>〕`（`supersede_note` の内容をそのまま展開）とする。配置は status 表（decision-baseline-table）ではタイトルセル内のタイトル直後、superseded セクションでは bullet 行末とし、両ビューで同一文字列を付与する。
   `supersede_note` 未宣言（全体置換等）の場合は注記を付与しない。`supersede_note` が空値・空白のみの場合は部分置換注記を出力しない（空括弧・区切り文字のみの出力を禁止する）。`supersede_note` が YAML ブロックスカラ（`|`）形式の場合も改行を含む内容全体を正規展開して注記へ用いる。
6. **docs/INDEX.md Decision 静的表の AUTOGEN 生成**: docs/INDEX.md「## Decision」セクションの Decision 静的表（データ行は現行 Decision 実ファイルの frontmatter からの算出結果）を AUTOGEN ブロック `readme-decision-summary-table` の生成対象とする。行生成は DEC frontmatter 由来（リンク・title）とする。恒常規則: 「superseded by DEC-XXX」括弧注記の適用条件は `superseded_by` frontmatter を持つ全 DEC 行（status によらない）であり、注記文言のデータ源は `superseded_by` と `supersede_note` の両 frontmatter フィールドである。`supersede_note` を持つ DEC 行は、その内容を notes 記法〔...〕の部分置換詳細注記として title 直後に展開する。注記形式は title 直後の `title（superseded by DEC-NNN〔notes〕）` に正規化する（全角括弧。notes 記法〔...〕の部分置換詳細注記は notes 抽出合成〔後述節〕で title 直後に合成する）。notes 記法〔...〕の展開は、抽出合成結果と `supersede_note` 展開のいずれかが空の場合は当該部分を出力せず、`title（superseded by DEC-NNN）` 形式へ縮退する。区切り文字のみが残る出力を禁止する。

### docs/INDEX.md Decision 表の notes 記法抽出合成

docs/INDEX.md Decision 表の生成では、frontmatter から導出できない手動注記の保全のため、notes 記法の抽出合成を実装する。抽出合成関数は `extractRelatedReqNotes`（decisions/README の「## 関連 REQ」節専用の先行実装。AUTOGEN ブロック囲みの有無に依存せず見出しスコープで人手列を抽出する方式）と同様の方式を docs/README 用に新規実装する。

notes 記法の定義:

| 項目 | 定義 |
|---|---|
| 所在 | docs/INDEX.md「## Decision」セクション内の Decision 表の title セル |
| 構文 | title セル内の `〔...〕`（U+3014 開き括弧 / U+3015 閉じ括弧）で囲まれた部分置換詳細注記 |
| 抽出対象 | 各 DEC 行の title セルに手動記載された部分置換詳細注記（例: 部分置換注記「〔決定4 部分置換。決定1〜3は維持〕」）。frontmatter `supersede_note` 由来の注記と突合して合成し、title 直後に「superseded by DEC-XXX」括弧注記の一部として出力する |

初回 AUTOGEN 化時は現行静的表の title セル内 notes 記法を抽出して生成に反映する（手動注記の喪失を防止する。既存手動追記作業を消滅させ、手動注記の追記漏れ〔実績事象〕の構造的原因を除去するのが本機構の目的）。表上部の件数 caption は生成対象外の手動残置とする。

docs-check は検査対象不変原則（検査対象を直接修正しない）を維持し、生成スクリプトは docs-check から独立して動作する。

### AUTOGEN marker 検出契約

generate_indexes.ts の AUTOGEN marker 検出は、行全体が正規のHTMLコメントマーカー形式（`<!-- AUTOGEN:BEGIN:id=xxx -->` または `<!-- AUTOGEN:END -->`）に一致するかで判定する。
説明文中の backtick 囲み（インラインコード）AUTOGEN marker 記述を実 marker と誤認せず、行全体一致判定で自動的に除外する。
backtick 文脈判定のような部分一致ロジックは併用しない。
これにより正常な AUTOGEN block 認識の失敗と索引再生成の途中停止を防止する（PR #1718 の HTML コメント構文抽象化による暫定対応と置換）。
正例（正規マーカー行）、負例（backtick 囲み marker 文字列を含む説明文）、境界例（マーカー行に backtick が隣接する場合）を含む回帰テストが生成スクリプトに付属する。

### 旧語彙・語彙追随変更時の AUTOGEN 再生成（REQ-103-022）

旧語彙（廃止済み command、旧 lifecycle 名、旧成果物名）の除去・語彙追随により現行規範を変更した場合も、索引が実ファイルの状態からずれないことを保つ。語彙追随変更時には本 Design の生成規則に従い AUTOGEN ブロックを再生成し、再生成差分 0 件を検証の合格条件とする。

- 索引派生物は、語彙追随後の実ファイル frontmatter・状態から再生成される。対象は次のとおりである。
  - `docs/INDEX.md`
  - `docs/requirements/INDEX.md`
  - `docs/decisions/INDEX.md`
  - `docs/designs/INDEX.md`
  - `docs/designs/integrity/integrity-rule-catalog.md`
  - `docs/designs/integrity/rule-ownership.md`
- 語彙追随の検証経路の正は vocabulary-registry.md「旧語彙除去の検証経路（REQ-103-022）」節であり、本 Design は索引再生成の機構契約のみを扱う（重複所有しない）

### 現在人手管理領域の3領域

以下3領域は現在契約上の自動生成対象外（人手管理領域）として確定する。
これは「永久に自動化しない」決定ではなく、「現在実装されていない機能を実装済み契約として扱わない」決定である。
将来、導出規則と生成機構を別要件で確定すれば本 Design を更新できる自動生成拡張ポイントである。

- **Decision README トピック別ビュー**: 人手管理。導出規則未確定のため。
- **Decision README Decision Map**: 人手管理。各 Decision 本文の宣言から導出するが、導出規則が未確定のため。
- **docs/designs/INDEX.md**: 人手管理または既存生成部分のみ AUTOGEN。status 列は AUTOGEN 可能だが、責務列等の混合領域が大半のため、現状では一部列のみ AUTOGEN または人手管理。

Decision README 関連REQ表は自動生成（混合領域）へ移行済みである（前述「Decision 関連REQ表の自動生成」節）。旧 4領域構成からの移行に伴い、本節は3領域構成へ更新した。

## Decision 関連REQ表の自動生成

- decisions/INDEX.md の関連REQ表を AUTOGEN ブロック化し、Decision frontmatter の
  related_reqs から生成する
- 生成対象: 各 Decision の関連 REQ 列（既存の手動表の列構造を引き継ぐ）。
  「説明」列は frontmatter から導出できない人手判断列として保持する混合領域構成とする
  （生成処理は Decision/関連REQ 列のみ上書きし説明列を保存）
- 整合検査: frontmatter と AUTOGEN ブロックの不一致、および未宣言 Decision
  （related_reqs フィールド欠落）の検出を index 生成整合の機械検査へ組み込む
- 管理区分の変更（人手管理領域からの移動）に伴い、本 Design の適用範囲の管理区分記述
  （「現在人手管理される領域」等）、「自動生成の対象領域と生成元」表の関連REQ表行
  （人手管理 → 自動生成/混合への区分変更）、「現在人手管理領域の4領域」節
  （3領域への更新）を更新し、generate_indexes.ts への生成処理追加、IR-061 系整合検査の
  拡張を同一 Case で実施する

- `related_reqs` には現行 REQ を宣言する。
- 説明列（人手判断列）の編集は AUTOGEN ブロック外で行い、自動生成結果と矛盾させない

