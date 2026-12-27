---
id: 2026-12-27-case-close-4536-design-last-verified-field-absent-in-design-schema
created_at: 2026-12-27T18:55:00+09:00
source: case-close capture (Epic #4536〔RU-0358〕の最終 case-close。Design 確定での実装との突合と、監督指示にあった `last_verified` の扱いの検討から)
status: unreviewed
---

# Design frontmatter に `last_verified` は存在しない (IR ルール文書の Field のみ)。Design 確定の最終検証日を保持する正規の場所が Design 本文と frontmatter のどちらにもない

- **課題**: Epic #4536 の最終 case-close の監督指示は「RU-0358 が変更した Design は実装と突き合わせて `last_verified` をその日に更新」だった。Design frontmatter の正規スキーマ (IR-070 の必須キー `title` / `status` / `created` / `updated`、agentdev-design-file-manager の CREATE 時 4 フィールド) に `last_verified` はなく、`docs/designs/**` の 170 件の frontmatter に 0 件である。`last_verified` は integrity-rule-catalog が IR ルール文書 (`docs/designs/integrity/rules/IR-*.md`) の Field 表に定める「最終検証日」であり、RU-0358 が変更した 4 Design (case-ready / case-run / numbering-policy / agentdev-traceability) は IR ルール文書ではない。case-close の Design 確定の証跡チャネルは design-lifecycle-application.md「accepted 昇格時の対応記録」(Issue の対応記録コメントに昇格日・評価契約根拠・対応 Case/PR・REQ との整合確認結果を保存) である。今回は 4 Design の `updated` が定義 PR #4537 で本日 (2026-12-27) 済みであり、突合結果 (4 件とも実装と整合) を Issue の QG-4 判定根拠コメントへ記録することで指示の意図を満たし、フィールドの新設 (スキーマ変更) は行わなかった。Design そのものに最終検証日を持たせるかどうかの正規判断が不在のまま、運用指示との間で語彙のずれが生じた。
- **期待する処分**: 次のいずれかを決める。(a) Design にも最終検証日を保持する: IR-070 の必須キー拡張、agentdev-design-file-manager の CREATE/APPEND/UPDATE 規定、case-close の Design 確定での更新手順を含む新規要求 (REQ・Design 変更を伴う)。(b) Design 確定の証跡は Issue コメントのみとし、運用指示の文言が Design の `last_verified` を参照しないようにする。選択は intake pipeline の判断に委ねる。
- **出典**: Epic #4536 の最終 case-close の監督指示。`docs/designs/integrity/rules/IR-070-design-frontmatter-required-keys.md`、`agentdev-design-file-manager` SKILL.md と `references/design-lifecycle-application.md`、`docs/designs/integrity/integrity-rule-catalog.md` (Field 表 `last_verified | date | 最終検証日`)。
- **実証根拠**: 最終 main (1abe45a13) で 2026-12-27 18:50 JST に実行。`git grep -l '^last_verified:' -- docs/designs` の 24 件はすべて `docs/designs/integrity/` 配下 (カタログ 2 件と IR ルール文書 22 件)。`git grep '^last_verified:' -- docs/designs` の Design 本文 0 件。4 Design の frontmatter は `title` / `status: accepted` / `created` / `updated: 2026-12-27` (numbering-policy は引用符なし)。`status: draft` の Design はテンプレート 2 件と `draft-artifacts.md` のみで、対象 REQ 行を implementation 役割で覆う draft Design は 0 件 (昇格対象なし)。
