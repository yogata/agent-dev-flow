---
title: "IR-079: docs-designs-markdown-link-resolution"
status: accepted
created: 2026-12-30
updated: "2026-12-30"
detection_method_class: machine-check
implementation_path: [src/common/skills/repo-agentdev-integrity/rules/ir-079.ts]
verification_path: src/common/skills/repo-agentdev-integrity/scripts/rules/rules.test.ts
---

# IR-079: docs-designs-markdown-link-resolution

| Field | Value |
|-------|-------|
| rule_id | IR-079 |
| description | docs/designs 配下の全 Markdown ファイルについて、コードブロックとインラインコードの外にある Markdown リンク（インライン形式 `[text](path)` と参照形式 `[text][ref]` + `[ref]: path`）の相対パス解決先が実在することを検証する |
| severity | strict |
| category | broken-reference |
| detection_method | `checkDocsDesignsMarkdownLinks`（`rules/ir-079.ts`）。抽出対象はコードブロック（行頭のバッククォート 3 つで開く囲み）とインラインコード（バッククォート囲み）の外にある Markdown リンクの href と参照形式の定義パス。href からフラグメント（`#...`）とクエリ（`?...`）を除去し、絶対 URL（`http://`・`https://`・`mailto:` 等のスキーム付き）とフラグメントのみのリンクを除外し、残りをリンク元ファイルの配置ディレクトリ相対に解決する。解決先が docs/reports/ 配下となるリンクは検査対象外とする（REQ-010-073）。アンカー（節・見出しの一致）は検査しない |
| affected_artifacts | [docs/designs/**/*.md] |
| related_req | [REQ-010-073] |
| related_design | [../integrity-rule-catalog.md, ../references/docs-check-scope.md] |
| gate_level | full-audit |
| false_positive_risk | 低。コード例・NG 見本としてコード囲みの内側に記されたリンク、監査履歴 Report（docs/reports/）へのリンク、絶対 URL、アンカーのみのリンクは検査対象から除外する。テンプレート変数（`{...}`・`<...>`）を含むパスはプレースホルダーとして除外する |
| regression_test | `scripts/rules/rules.test.ts` describe `IR-079: docs-designs-markdown-link-resolution（REQ-010-073）`。正常系（相対リンク解決・フラグメント付きリンク・参照形式リンク・ディレクトリへのリンク）・違反系（未解決の相対リンク・未解決の参照形式定義）・境界系（コードブロック内とインラインコード内のリンクは対象外・docs/reports/ 配下へのリンクは対象外・絶対 URL は対象外）・許容系（アンカーのみ・プレースホルダー）を同一ケースで保持 |
| finding_route | intake |
| triage_action | 参照先のパスを実在する位置へ修正する。Design の改名・移動に伴う参照切れは参照元を現行のパスへ更新する |
| last_verified | 2026-12-30 |

## 検査項目

| # | 検査項目 | 失敗時 |
|---|----------|--------|
| 1 | インライン形式の Markdown リンクの href が、フラグメントとクエリを除去したうえでリンク元ファイルの配置ディレクトリ相対に解決し、実在するファイルまたはディレクトリへ解決すること | error |
| 2 | 参照形式のリンク定義（`[ref]: path`）のパスが同一の規則で解決すること | error |
| 3 | アンカー（`#...`）の解決先は検査しない（対象外） | 対象外 |

## IR-062・IR-077 との分離

IR-062（reference-path-existence）は command 定義・SKILL.md・references/ の repo-native スコープのパス参照実在を、IR-077（distributed-markdown-path-reference）は配布対象 Markdown の backtick 内パスと Markdown リンクの実在を所有する。本ルール（IR-079）は docs/designs 配下の Markdown リンクの相対解決先実在を所有する。三者の抽出・解決は独立し、相互に包含しない。

## 廃止の再評価条件

REQ-010-073 が RETIRE された場合、または docs/designs 配下に Markdown リンクが存在しなくなった場合に、本ルールの廃止を再評価する。