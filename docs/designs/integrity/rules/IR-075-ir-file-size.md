---
title: "IR-075: ir-file-size"
status: accepted
created: "2026-11-18"
updated: "2026-12-02"
detection_method_class: machine-check
---

# IR-075: ir-file-size

配布コマンド・SKILL.md・references/ の行数と UTF-8 バイト数を検査する
（DEC-065 決定5）。

## 検出対象

- `src/common/commands/**/*.md`、
  `src/common/skills/*/SKILL.md` および `src/common/skills/*/references/**/*.md`。
  コマンド配下のテンプレートを含む。

## 検出方法

1. YAML Frontmatter を含む総行数と UTF-8 実バイト数を算出する。
   末尾の単一改行は追加の空行と数えない。
2. SKILL.md と references/ の Markdown は
   250 行または 12,288 バイトを超過すると違反とする。
3. commands/ の Markdown は
   200 行または 10,240 バイトを超過すると違反とする。
4. 全違反のファイル、種別、行数、
   バイト数および上限を出力する。
   行数だけ、バイト数だけの超過も検出する。

## severity

strict（行数または UTF-8 バイト数の機械判定）。
検出違反の報告水準は error とする（RuleViolation.severity。正規整合性検査を失敗させる
hard fail。二段階執行の第 2 段階〔DEC-078 決定2〕）。

## exemption

対象の references/ は検査する。
YAML Frontmatter を含む総行数で判定する。

## 関連

- Decision: `docs/decisions/DEC-065.md`（決定5）、`docs/decisions/DEC-078.md`（決定1・2。二段階の報告水準: 配布対象の全件が上限内に収まるまでの間は advisory で報告し正規整合性検査は失敗させない、全件が収まった後は error として報告し hard fail 化）
- 要件: REQ-125-015、REQ-125-019
- 実装: `src/common/skills/repo-agentdev-integrity/rules/ir-075.ts`
