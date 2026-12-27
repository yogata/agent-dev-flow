---
id: 2026-12-28-case-close-4546-command-skill-designs-have-no-last-verified-field
created_at: 2026-12-28T02:40:00+09:00
source: case-close capture (Epic #4546〔RU-0359〕の最終 case-close。監督指示「RU-0359 が変更した Design は実装と突き合わせて last_verified を更新」への対応時に観測)
status: unreviewed
---

# command / skill 系の Design 文書に検証日を記録する正規フィールドが存在しない (last_verified は integrity rule Design 固有)

- **課題**: 監督指示により RU-0359 が変更した Design 6 冊 (docs/designs/commands/case-open/references/script-invocation.md、docs/designs/commands/case-close/references/close-procedures.md、docs/designs/commands/case-close/references/script-invocation.md、docs/designs/commands/case-ready.md、docs/designs/commands/case-auto.md、docs/designs/skills/agentdev-epic-tracker.md) の `last_verified` を更新しようとしたが、6 冊の frontmatter は title / status / created / updated の 4 キーのみで `last_verified` は存在しない。`last_verified` は docs/designs/integrity/integrity-rule-catalog.md 36 行目の Field 表が定義する integrity rule Design (docs/designs/integrity/rules/IR-*.md) 固有の項目である。command / skill 系 Design の実装との突き合わせ (Design 確定) の証跡を Design 側に記録する正規フィールドは現状なく、証跡は Issue の完了記録コメントのみに残る (agentdev-design-file-manager「昇格評価の証跡は当該 Case の Issue への対応記録コメントに保存する」)。
- **期待する処分**: (a) command / skill 系 Design の frontmatter へ検証日フィールド (last_verified 相当) を導入するか (Design frontmatter 仕様〔IR-070〕と integrity-rule-catalog の整合、全 Design への横断適用を含む)、(b) 現行どおり Issue コメントを証跡の正とするか、を判断する。今回は無権限な新フィールドの追加は行わず、突き合わせ結果 (ACT-DESIGN-001〜010 の 10 箇所すべて一致) は Issue #4546 の完了記録コメントへ記録した。
- **出典**: Epic #4546 (RU-0359) の最終 case-close。監督指示 (2026-12-28) への対応。
- **実証根拠**: main 5b6ac99f1 (2026-12-28)。(1) `git grep -n last_verified -- docs/` のヒットは docs/designs/integrity/ 配下のみ (integrity-rule-catalog.md:36、references/catalog-rule-notes.md:76、rules/IR-*.md 22 ファイル)。(2) Design 6 冊の frontmatter 実読 (4 キーのみ)。(3) 先例 commit 86cb5866c「IR-016・IR-076 Design の Field 表を実装と突合し last_verified を更新 (Refs #4528)」は IR Design 2 冊の Field 表が対象。
