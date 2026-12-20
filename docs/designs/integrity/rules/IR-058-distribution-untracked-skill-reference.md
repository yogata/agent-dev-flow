---
title: "IR-058: distribution-untracked-skill-reference"
status: accepted
created: 2026-08-20
updated: "2026-12-20"
detection_method_class: machine-check
implementation_path: src/common/skills/repo-agentdev-integrity/rules/ir-058.ts
verification_path: src/common/skills/repo-agentdev-integrity/scripts/rules/rules.test.ts
---

# IR-058: distribution-untracked-skill-reference

| Field | Value |
|-------|-------|
| rule_id | IR-058 |
| description | 配布物（`src/common/commands/agentdev/**/*.md`、`src/common/skills/**/*.md`）が `.opencode/skills/` 配下にのみ存在し `src/common/skills/` に存在しないスキルを参照している場合、配布物の自己完結性（self-contained）違反として検出する（REQ-002-003、v2:ADR-0134）。検出時は `src/common/skills/` への昇格を促すメッセージを出力する。さらに REQ-010-090 拡張として、配布対象 Markdown 中の skill 名トークン（`agentdev-*`）の存在検査（既知集合に存在しないトークンの検出）を含む |
| severity | strict |
| category | integrity-rule-gap |
| detection_method | `src/common/skills/repo-agentdev-integrity/rules/ir-058.ts` が実装する。ステップ1: `.opencode/skills/` 配下のディレクトリ一覧から `src/common/skills/` に存在しないもの（projection-only）を抽出し、`repo-*` プレフィックス（REQ-001 repo-local）を除外する。ステップ2: 各 projection-only スキル名について、配布物ファイル群を走査し、パス参照（`.opencode/skills/<name>`、`src/common/skills/<name>`）、バッククォート参照（`` `<name>` ``）、日本語散文参照（`<name> スキル`、`<name>スキル`）、`load_skills` リテラル参照のいずれかで出現するか確認する。出現した場合は src 昇格を促す NG を出力する。ステップ3（REQ-010-090 拡張、検査コアは `rules/distribution-md-core.ts`）: 配布対象 Markdown（`DISTRIBUTION_MD_GLOBS`）から skill 名トークン（`agentdev-*`）を抽出し、既知集合（`src/common/skills` + tools/plugins 領域のエントリ）に存在しないトークンを `Unknown skill name token` として検出する。プレースホルダー語幹（`agentdev-sample` 等）と末尾ハイフン形は候補外 |
| affected_artifacts | [src/common/commands/agentdev/**/*.md, src/common/skills/**/*.md, .opencode/skills/<name>/] |
| related_req | [REQ-002-001, REQ-002-002, REQ-002-003, REQ-010-090] |
| related_design | [../integrity/integrity-rule-catalog.md, ../integrity/distribution-boundary.md] |
| gate_level | full-audit, delta-guard, impact-guard |
| false_positive_risk | 低。スキル名は kebab-case であり語境界マッチで偽陽性は限定的。`repo-*` プレフィックスは REQ-001 により repo-local として除外。ルールカタログ・IR-058 ルールファイル自体・runtime-package-boundary Design は検出語を正当に含むため exemption 対象とする |
| regression_test | `scripts/rules/rules.test.ts`（ir058 インメモリケース。旧 checker での describe 名は `IR-058 distribution-untracked-skill-reference`）。projection-only かつ配布物から参照されるスキルを置いた fixture で NG が出力されること、参照無し fixture で OK が出力されること、`repo-*` スキルは参照されても検出されないことを検証する。REQ-010-090 拡張は describe `IR-058 拡張: skill 名存在検査（REQ-010-090）`（異常系: 既知集合外トークン・正常系: 既知トークン・許容系: プレースホルダー語幹と末尾ハイフン・境界系: コードブロック内） |
| finding_route | intake |
| triage_action | 新規検出時は対象スキルを `src/common/skills/` へ昇格（REQ-002-001）。昇格基準、手順は `distribution-boundary.md`「配布物依存スキルの src 昇格」セクション参照（runtime-package-boundary.md から移管〔REQ-123-003〕）。repo-local 専用スキルとして扱う場合は `repo-*` プレフィックスへ rename するか、IR-058 exemption 登録の正当性を別途確認する |
| last_verified | 2026-07-03 |

## 検査項目

検査判定を 2 分岐とする:

1. 参照される skill 名が repo-* の場合: 従来どおり除外（本体専用の repo-local skill）
2. いずれでもない場合: strict fail。triage として src/common/skills/ への昇格（配布物依存スキル）を案内する

REQ-010-090 拡張（skill 名トークン存在検査）は上記と独立した検出であり、既知集合に存在しない `agentdev-*` トークンを strict fail として検出する。

per-skill exemption は本規定では新設しない（個別特例の正規経路化を禁止する）。既存の未宣言参照の是正完了まで、本検査の未宣言検出は triage 案内の提示に限定する。是正の期限・対象と管理は本 Design を所有せず、実装 execution contract が所有する。

## 検査対象範囲（scope）

| 区分 | パターン |
|------|----------|
| include | `src/common/commands/agentdev/**/*.md`、`src/common/skills/**/*.md` |
| projection source | `.opencode/skills/<name>/`（projection-only 抽出の対象） |
| token 検査（REQ-010-090 拡張） | 配布対象 Markdown（`DISTRIBUTION_MD_GLOBS`: `src/common/{commands,skills,tools,guards}/**/*.md`、`src/{opencode,senpi,codex,antigravity}/**/*.md`。tests と `agentdev-gh/local` を除く） |

## exemption（検出対象外）

| 対象 | 理由 |
|------|------|
| `integrity-rule-catalog.md` | 検出ルール自体の記述。スキル名を正当に言及する |
| `rules/IR-058-*.md`（本ファイル） | IR-058 ルール定義。スキル名を例示する |
| `runtime-package-boundary.md` | 配布境界 Design。境界例示としてスキル名を正当に記載する |
| `repo-*` プレフィックス | REQ-001 により repo-local 専用スキルとして配布対象外。配布物からの参照があっても consumer 配布を前提としない（別課題） |

## 検出パターン（reference 確認）

スキル名 `<name>` に対する参照検出正規表現（`buildIr058ReferencePattern`）は以下を出現とみなす。

| パターン | 例 |
|----------|-----|
| パス参照 | `.opencode/skills/japanese-tech-writing`、`src/common/skills/japanese-tech-writing` |
| バッククォート参照 | `` `japanese-tech-writing` `` |
| 日本語散文参照 | `japanese-tech-writing スキル`、`japanese-tech-writingスキル` |
| `load_skills` リテラル | `load_skills=["japanese-tech-writing"]` |

## 段階導入運用

本ルールは新規導入であり、baseline 0 で開始する。
full audit を即 fail gate 化する。
既知の正当な projection-only スキル（`repo-*`）は exemption 対象として検出対象外とする。

## See Also

- [integrity-rule-catalog.md](../integrity-rule-catalog.md)
- [rule-ownership.md](../rule-ownership.md)
- [../distribution-boundary.md](../distribution-boundary.md)（配布物依存スキルの src 昇格）

