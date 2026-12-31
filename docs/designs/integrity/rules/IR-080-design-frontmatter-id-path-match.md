---
title: "IR-080: design-frontmatter-id-path-match"
status: accepted
created: "2026-12-31"
updated: "2026-12-31"
detection_method_class: machine-check
implementation_path: [src/common/skills/repo-agentdev-integrity/rules/ir-080.ts]
verification_path: src/common/skills/repo-agentdev-integrity/scripts/rules/rules.test.ts
---

# IR-080: design-frontmatter-id-path-match

| Field | Value |
|-------|-------|
| rule_id | IR-080 |
| description | docs/designs 配下の Design 文書（IR-070 の除外規定適用後）の frontmatter に `id` が存在する場合、`id`（引用符除去後）が Design の配置パス（docs/designs/ からの子パス、拡張子なし）と一致することを検証する |
| severity | strict |
| category | document-drift |
| detection_method | `rules/ir-080.ts`。対象は docs/designs/**/*.md のうち IR-070 と同一の Design 文書集合（`rules/ir-070.ts` の `isExcludedDesignFile`・`hasDetectionSignalKey` による除外適用後）。frontmatter の抽出は `rules/ir-070.ts` の `extractFrontmatterLines`・`extractFrontmatterFields` を import して共用し（並行パーサーを書かない）、`id` 値には `stripYamlQuotes` を適用してから、ファイルパスから `docs/designs/` と `.md` を除いた値（例: `workflows/collaboration-loop`）と文字列完全一致で比較する。本文（frontmatter の外）は走査しない。frontmatter に `id` が存在しないファイル、frontmatter を抽出できないファイルは本ルールの比較対象外とする（必須キーの検査は IR-070） |
| affected_artifacts | [docs/designs/**/*.md] |
| related_req | [REQ-010-063] |
| related_design | [../integrity-rule-catalog.md, IR-007-skill-name-dir-match.md, IR-070-design-frontmatter-required-keys.md, ../targeted-docs-guard-implementation.md] |
| gate_level | full-audit |
| false_positive_risk | 低。Design frontmatter の必須キーは title / status / created / updated の 4 つで、id は必須キー外（IR-070）。id を持たない Design は比較対象外とし、id を持つ Design だけを照合する。引用符付きの id は引用符除去後に比較する。本文のコードブロック内の `id:` 行は走査しない。比較値は配置パスから機械的に導く |
| regression_test | `scripts/rules/rules.test.ts` describe `IR-080: design-frontmatter-id-path-match（REQ-010-063）`。正常系（id が配置パスと一致する Design、引用符付き id が引用符除去後に一致する Design）・違反系（id が配置パスと不一致の Design、id が空値の Design）・境界系（サブディレクトリ配下の Design の id にディレクトリ部が含まれない場合は不一致、拡張子付きの id は不一致、frontmatter 内に tab を含むファイルも IR-070 と同一に抽出され id が比較される）・許容系（id 欠落、frontmatter 抽出不能は対象外、本文コードブロック内の `id:` 行〔patterns.md・decision-lifecycle.md 型〕は対象外、IR-070 の除外対象〔references/ 配下など〕は違反とならない）・再現系（`docs/designs/workflows/collaboration-loop.md` の `id: collaboration-loop` 型の不一致）を同一 describe に保持 |
| finding_route | intake |
| triage_action | frontmatter id を配置パスと一致させる値へ修正するか、id を除去する（Design frontmatter の必須キーは IR-070） |
| last_verified | 2026-12-31 |

## 検査項目

| # | 検査項目 | 失敗時 |
|---|----------|--------|
| 1 | frontmatter `id`（引用符除去後）が `docs/designs/` からの子パス（拡張子なし）と一致すること | error |
| 2 | `id` キーが存在し値が空文字列の場合は不一致として扱う（IR-001 と同一の fail-closed） | error |
| 3 | frontmatter に `id` が存在しない Design、frontmatter を抽出できない Design は比較対象外（Design frontmatter の必須キーは IR-070） | 対象外 |
| 4 | IR-070 の除外対象（references/・audits/・baselines/ 配下、README.md・INDEX.md、baseline_for・audit_for のシグナルキーを持つファイル）は対象外 | 対象外 |

## IR-001・IR-007・IR-070 との分離

REQ の frontmatter id ↔ ファイル名は IR-001 が、SKILL.md の frontmatter name ↔ Skill ディレクトリ名（src/common/skills/**/SKILL.md）は IR-007 が、Design frontmatter の必須キーは IR-070 が所有する。SKILL.md の frontmatter 契約は name と description の 2 フィールドで id フィールドを持たず、REQ-010-063 の「SKILL.md の frontmatter id」は識別子フィールド name を指す。本ルール（IR-080）は Design frontmatter id ↔ 配置パスの一致のみを所有し、相互に包含しない。

## 廃止の再評価条件

REQ-010-063 が RETIRE された場合、または Design frontmatter 規約（REQ-001-008・IR-070）が変更され frontmatter `id` が禁止された場合に、本ルールの廃止を再評価する。

## hard governance 追加 gate の充足（DEC-001 決定4 の7条件）

1. 既存統制と重複しない: IR-001 は REQ の frontmatter id ↔ ファイル名、IR-007 は SKILL.md の frontmatter name ↔ ディレクトリ名、IR-070 は Design frontmatter の必須キーを検査し、Design frontmatter id ↔ 配置パスの一致はいずれも包含しない
2. 既存統制を置換しない: 既存 IR の廃止・変更を伴わない新設である
3. 削除/統合/interface 縮小との関係: IntegrityRule 型と IntegrityContext の既存 interface を使う範囲の追加であり、既存 interface を縮小しない
4. 実機能上の制約: REQ-010-063 が要求する恒常検査契約であり、REQ-001-008 は識別子の正を配置パスに置く。id は必須キー外で現行読取先を持たないため、不一致は将来の id 付与時の二重管理を予防する契約上の制約である
5. 機械的検証可能: frontmatter の id 抽出とパス文字列の完全一致照合のみで意味判断を要しない
6. 運用コスト: 検証エンジンの既存実行経路に乗り、追加の実行基盤を要しない
7. 例外条件と false positive 抑制方式: 本ファイル「検査項目」の対象外規定（id 欠落・frontmatter 解析不能）と Field-Value 表の false_positive_risk に文書化済み

## See Also

- [integrity-rule-catalog.md](../integrity-rule-catalog.md)
- [rule-ownership.md](../rule-ownership.md)
- [IR-001-req-frontmatter-id-filename.md](IR-001-req-frontmatter-id-filename.md)（REQ の id ↔ ファイル名）
- [IR-007-skill-name-dir-match.md](IR-007-skill-name-dir-match.md)（SKILL.md の name ↔ ディレクトリ名）
- [IR-070-design-frontmatter-required-keys.md](IR-070-design-frontmatter-required-keys.md)（Design frontmatter の必須キー）
