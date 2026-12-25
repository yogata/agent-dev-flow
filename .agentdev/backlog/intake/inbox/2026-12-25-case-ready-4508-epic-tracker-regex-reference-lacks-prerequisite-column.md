---
id: 2026-12-25-case-ready-4508-epic-tracker-regex-reference-lacks-prerequisite-column
created_at: 2026-12-25T14:40:00+09:00
source: case-ready capture (Root Case #4508〔RU-0355〕の case-ready。Epic 本文の実行構成表が agentdev-epic-tracker の解析と整合するかを確認した際に観測)
status: unreviewed
---

# agentdev-epic-tracker の references に記載された実行構成表の検索・置換パターンが前提列を含まず、同じ文書の表の例と整合しない

- **課題**: 配布 Skill `agentdev-epic-tracker` の `references/regex-and-merge-conflict.md` は、実行構成表の例を 4 列（`| Wave | Issue | 前提 | 状態 |`、行の例は `| 1 | #42 | - | pending |`）で示す一方、「行特定には、Wave 列の整数と Issue 列の `#N` のみを許容するパターンを使用する」として検索パターン `(\| \d+ \| #{child_issue} \| )pending (\|)` を掲げる。このパターンは Issue 列の直後に `pending` が来ることを要求するため、前提列を持つ現行の 4 列形式の行には一致しない。実装（`scripts/lib/tracking-table.ts`）は `rowPattern` で Issue 列までを照合し状態値は別に解析しており、前提列を保持したまま動作する。文書のパターンが実装と整合していないため、文書どおりに手動で置換しようとすると失敗するか、誤ったパターンでの運用を誘導する。
- **期待する処分**: references の検索・置換パターンを現行の 4 列形式（前提列を含む）へ更新するか、実装への参照だけを残してパターンの記載をやめる。判断は backlog-review に委ねる。反映先候補は `src/common/skills/agentdev-epic-tracker/references/regex-and-merge-conflict.md`（配布物のため agentdev-authoring Design の執筆基準に従う）。
- **出典**: `src/common/skills/agentdev-epic-tracker/references/regex-and-merge-conflict.md` の「テンプレート群との正規形一元化」節、「pending → completed」節、「pending → blocked/ failed」節。
- **実証根拠**: 同文書 24〜31 行（4 列の表の例）、44〜48 行、55〜58 行、62〜65 行（Issue 列の直後に `pending` を置く検索パターン）。実装 `src/common/skills/agentdev-epic-tracker/scripts/lib/tracking-table.ts` の 50〜51 行 (`rowPattern` は Issue 列までを照合)、96 行 (前提列を逐語保持する旨の注記)、121 行 (`rowLinePattern`)。観測日は 2026-12-25、main 49dc8432b。
