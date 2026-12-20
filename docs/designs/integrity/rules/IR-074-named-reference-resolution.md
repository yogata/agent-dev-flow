---
title: "IR-074: named-reference-resolution"
status: accepted
created: 2026-12-20
updated: "2026-12-21"
detection_method_class: machine-check
implementation_path: [src/common/skills/repo-agentdev-integrity/rules/ir-074.ts, src/common/skills/repo-agentdev-integrity/rules/distribution-md-core.ts]
verification_path: src/common/skills/repo-agentdev-integrity/scripts/rules/rules.test.ts
---

# IR-074: named-reference-resolution

| Field | Value |
|-------|-------|
| rule_id | IR-074 |
| description | 配布対象 Markdown から Design 名・節名、Skill 名、Skill 内文書名（SKILL.md・references/*.md・scripts・templates）・節名、第N節による名前解決参照（「…」引用）が、所有者表現で絞り込んだ候補集合の中の実在する 1 つに解決することを検証する |
| severity | strict |
| category | broken-reference |
| detection_method | `buildNameIndex` + `checkNameReferences`（`src/common/skills/repo-agentdev-integrity/rules/distribution-md-core.ts`、`rules/ir-074.ts` から呼び出し）。Design 文書の identity index（docs/designs 配下の stem・frontmatter title・H1 由来 key）を構築し、引用連鎖（「…」）ごとに所有者表現から参照先候補を解決して見出し一致を検証する。詳細は「所有者表現の解決規約」節 |
| affected_artifacts | [src/common/{commands,skills,tools,guards}/**/*.md, src/{opencode,senpi,codex,antigravity}/**/*.md] |
| related_req | [REQ-010-090] |
| related_design | [../integrity-rule-catalog.md, ../distribution-boundary.md] |
| gate_level | full-audit |
| false_positive_risk | 低。文末（。）を挟んだ値の例示（「該当なし」「N/A」等）は所有者手掛かり無効により対象外。引用連鎖の解析は空白・括弧・引用符に加え読点（、）・句点（。）を境界クラスとし、文中の句読点を跨ぐ引用や同 Design の複数節引用（「現在の動作」節、同 Design「境界」節）を連鎖分断の誤検出にしない。backtick 内の「…」は対象外。見出し一致は生・強調除去・ラベル除去（`公開知識節：`）・番号除去・括弧除去の一致形を許容し、一致候補が複数ある場合は曖昧として報告する。IR-058 拡張の skill 名存在検査とプレースホルダー語幹・末尾ハイフンの除外基準を共有する |
| regression_test | `scripts/rules/rules.test.ts` describe `IR-074: named-reference-resolution（REQ-010-090）`。正常系（ラベル付き見出しの括弧付き引用・references docHint + 番号・括弧除去形・連鎖引用「A」と「B」・第N節）・異常系（実在しない節名・複数一致の曖昧）・境界系（文末を挟んだ値の例示）・許容系（backtick 内の「…」）・再現系（参照文書「題名」の「節名」の入れ子解決・Design `key` の逆順 Design 所有者表現・`、` 前置の逆順 Design・`、` 前置の同 Design 兄弟節引用）を同一ケースで保持 |
| finding_route | intake |
| triage_action | 所有者表現と参照先を実在する見出し・文書名へ一致させる。参照先の節名変更が意図される場合は参照元を後追い修正する |
| last_verified | 2026-12-20 |

## 検査項目

| # | 検査項目 | 失敗時 |
|---|----------|--------|
| 1 | 「…」引用が所有者表現で解決した参照先文書の見出し（一致形のいずれか）にちょうど 1 つ一致すること | strict fail（未解決） |
| 2 | 一致候補が複数ある場合に曖昧として報告すること | strict fail（曖昧） |
| 3 | 連鎖引用（「A」の「B」・「A」と「B」）は各段の解決範囲（節スコープ・兄弟参照）で解決すること | strict fail |

## 所有者表現の解決規約

所有者手掛かりと引用の間に文末（。）がある場合、手掛かりを無効とする（値の例示の誤認防止）。

| # | 所有者表現 | 解決先 |
|---|------------|--------|
| 1 | 本スキルの | 自己 skill の SKILL.md |
| 2 | 本 Gate・本コマンド 等（Design/Skill/文書以外の所有者） | 候補外（検査対象外） |
| 3 | 知識文書 `x` / 知識 doc / knowledge | `docs/knowledge/x.md` |
| 4 | `<identity key>` Design（docs/designs の stem・frontmatter title・H1 由来 key）+ 参照文書「題名」の後押し | 一致する docs/designs 配下の文書（docHint がある場合はその文書） |
| 4b | 逆順 Design 形: Design `<key>`（の） | 同上 |
| 5 | 本/同 … Design（自己 skill 関連 Design・直前言及 skill の Design） | skill 名から導いた docs/designs 配下の文書 |
| 6 | skill token（最右）+ 文書ヒント | backtick `.md` ヒント、`scripts|references|templates README` ヒント、参照文書「題名」（H1 一致 → 該当文書、節名一致 → SKILL.md の節スコープ）を順に適用。無ヒント時は SKILL.md |
| 7 | 文書名（`SKILL.md`、`references/x.md` 等）/ md リンク直後 | skill 内文書（basename 一致）/ リンク先 |

引用連鎖の解決:

| 形式 | 解決 |
|------|------|
| 「A」の「B」 | B は A の節スコープ内（入れ子） |
| 「A」と「B」 | B は A と同一参照先の全体範囲（兄弟） |
| 第N節「X」 | 番号付き見出し `N.` または N 番目の見出し |
| 参照文書「題名」の「節名」 | 題名で参照先文書を確定した後、節名をその文書全体範囲で解決する |

見出し一致形: 生の見出し名、強調除去、ラベル除去（`公開知識節：実行担当委譲契約…` → `実行担当委譲契約…`）、番号除去（`3. 設定手順` → `設定手順`）、括弧除去（`設定（詳細）` → `設定`）。

## exemption（許容条件）

| 対象 | 理由 |
|------|------|
| 文末（。）を挟んだ「…」 | 値の例示（「該当なし」等）であり引用ではない |
| backtick 内の「…」 | コード・書式例示であり引用ではない |
| コードブロック内部 | 検証エンジン共通の走査除外 |
| 本 Gate・本 workflow 等の所有者表現 | Design/Skill/文書以外の所有者は名前解決の対象外 |

## hard governance 追加 gate の充足（DEC-001 決定4 の7条件）

1. 既存統制と重複しない: IR-055 は導入先プロジェクト視点の未解決参照、IR-008 は references/ 実在であり、節名・文書名・Design 名の名前解決参照はどちらも包含しない
2. 既存統制を置換しない: 既存 IR の廃止・変更を伴わない新設である（IR-058 への skill 名存在検査の追加は、skill 名トークンという別対象の検査追加であり既存検出の変更ではない）
3. 削除/統合/interface 縮小との関係: IR-072 / IR-073 と収集・走査基盤を共有するが、名前解決ロジックは独立であり既存 interface を縮小しない
4. 実機能上の制約: 節名・文書名の名前解決参照切れは手順追従の失敗（参照先実在なき引用）に直結する
5. 機械的検証可能: 見出しインデックスの構築と一致形照合のみで意味判断を要しない
6. 運用コスト: 検証エンジンの既存実行経路に乗り、追加の実行基盤を要しない
7. 例外条件と false positive 抑制方式: 本ファイル「exemption（許容条件）」と「所有者表現の解決規約」に文書化済み

## See Also

- [integrity-rule-catalog.md](../integrity-rule-catalog.md)
- [rule-ownership.md](../rule-ownership.md)
- [IR-058-distribution-untracked-skill-reference.md](IR-058-distribution-untracked-skill-reference.md)（skill 名トークン存在検査の拡張先）
- [IR-072-markdown-bracket-quote-pairing.md](IR-072-markdown-bracket-quote-pairing.md)（同一収集基盤を共有する構文対照）
- [IR-073-distributed-markdown-path-reference.md](IR-073-distributed-markdown-path-reference.md)（同一収集基盤を共有するパス参照実在）
